import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DocumentSheet } from "../components/DocumentSheet";
import { Field, Select, StatusBadge, TextArea, TextInput } from "../components/ui";
import { emptyParty } from "../lib/defaults";
import { PAYMENT_LABELS, VAT_RATES } from "../lib/fiscal";
import { addDays, formatDate, newId, today } from "../lib/ids";
import { formatDA, parseAmount, toDinars } from "../lib/money";
import { nextNumber } from "../lib/numbering";
import { computeTotals, lineTotals } from "../lib/totals";
import type { AppData, Doc, DocKind, Line, PaymentMethod } from "../lib/types";
import { navigate } from "../router";
import { useStore } from "../store";

const WALK_IN = "__walk_in__";

export function newDoc(kind: DocKind, data: AppData): Doc {
  const issueDate = today();
  const now = new Date().toISOString();
  return {
    id: newId(),
    kind,
    number: "",
    status: "draft",
    issueDate,
    dueDate: addDays(issueDate, 30),
    clientId: null,
    client: { ...emptyParty(), isConsumer: true },
    lines: [blankLine(data.defaultVatRate)],
    paymentMethod: "transfer",
    notes: "",
    sourceQuoteId: null,
    createdAt: now,
    updatedAt: now,
  };
}

const blankLine = (vatRate: number): Line => ({
  id: newId(),
  description: "",
  quantity: 1,
  unit: "u",
  unitPrice: 0,
  discountPct: 0,
  vatRate,
});

export function validateForIssue(doc: Doc, data: AppData): string[] {
  const errors: string[] = [];
  if (!data.company.name.trim()) errors.push("Renseignez le nom de votre entreprise dans les paramètres.");
  if (!doc.client.name.trim()) errors.push("Choisissez ou saisissez un client.");
  const filled = doc.lines.filter((l) => l.description.trim());
  if (!filled.length) errors.push("Ajoutez au moins une ligne avec une désignation.");
  if (filled.some((l) => l.quantity <= 0)) errors.push("Chaque quantité doit être supérieure à zéro.");
  if (doc.dueDate < doc.issueDate) errors.push("L'échéance ne peut pas précéder la date d'émission.");
  const latest = data.docs
    .filter((d) => d.kind === doc.kind && d.id !== doc.id && d.number && d.issueDate.slice(0, 4) === doc.issueDate.slice(0, 4))
    .reduce((max, d) => (d.issueDate > max ? d.issueDate : max), "");
  if (latest && doc.issueDate < latest) {
    errors.push(`La numérotation est chronologique : la date doit être au plus tôt le ${formatDate(latest)}.`);
  }
  return errors;
}

function MoneyInput({ value, onValue, label }: { value: number; onValue: (c: number) => void; label: string }) {
  const [text, setText] = useState(() => (value ? String(toDinars(value)) : ""));
  return (
    <input
      inputMode="decimal"
      aria-label={label}
      value={text}
      placeholder="0,00"
      onChange={(e) => {
        setText(e.target.value);
        const parsed = parseAmount(e.target.value);
        if (parsed !== null) onValue(parsed);
      }}
      onBlur={() => setText(value ? String(toDinars(value)).replace(".", ",") : "")}
    />
  );
}

function ScaledPreview({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(Math.min(1, entry.contentRect.width / 794));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="preview" ref={outer}>
      <div className="preview-inner" style={{ transform: `scale(${scale})`, height: 1123 * scale }}>
        {children}
      </div>
    </div>
  );
}

export function EditorPage({ initial, isNew }: { initial: Doc; isNew: boolean }) {
  const { data, dispatch } = useStore();
  const [doc, setDoc] = useState<Doc>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(!isNew);
  const locked = doc.status !== "draft";
  const totals = useMemo(
    () => computeTotals(doc.lines, doc.paymentMethod, data.company.regime),
    [doc.lines, doc.paymentMethod, data.company.regime],
  );

  useEffect(() => setDoc(initial), [initial]);

  const update = (patch: Partial<Doc>) => {
    setDoc((d) => ({ ...d, ...patch, updatedAt: new Date().toISOString() }));
    setSaved(false);
  };
  const updateLine = (id: string, patch: Partial<Line>) =>
    update({ lines: doc.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  const persist = (next: Doc) => {
    dispatch({ type: "doc/save", doc: next });
    setDoc(next);
    setSaved(true);
    if (isNew) navigate(`/doc/${next.id}`);
  };

  const cleanLines = (lines: Line[]) => lines.filter((l) => l.description.trim() || l.unitPrice);

  const issue = () => {
    const problems = validateForIssue(doc, data);
    setErrors(problems);
    if (problems.length) return;
    persist({
      ...doc,
      lines: cleanLines(doc.lines),
      status: "issued",
      number: nextNumber(data.docs, doc.kind, doc.issueDate, data.numbering),
    });
  };

  const setStatus = (status: Doc["status"], confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    dispatch({ type: "doc/status", id: doc.id, status });
    setDoc((d) => ({ ...d, status }));
  };

  const copyAs = (kind: DocKind) => {
    const base = newDoc(kind, data);
    const copy: Doc = {
      ...base,
      clientId: doc.clientId,
      client: { ...doc.client },
      lines: doc.lines.map((l) => ({ ...l, id: newId() })),
      paymentMethod: doc.paymentMethod,
      notes: doc.notes,
      sourceQuoteId: doc.kind === "quote" && kind === "invoice" ? doc.id : null,
    };
    dispatch({ type: "doc/save", doc: copy });
    navigate(`/doc/${copy.id}`);
  };

  const exportPdf = () => {
    const previous = document.title;
    document.title = [doc.number || "brouillon", doc.client.name].filter(Boolean).join(" ");
    window.print();
    document.title = previous;
  };

  const remove = () => {
    if (!window.confirm("Supprimer ce brouillon ?")) return;
    dispatch({ type: "doc/delete", id: doc.id });
    navigate("/");
  };

  const pickClient = (value: string) => {
    if (value === WALK_IN) {
      update({ clientId: null, client: { ...emptyParty(), isConsumer: true } });
      return;
    }
    const client = data.clients.find((c) => c.id === value);
    if (client) update({ clientId: client.id, client: { ...client } });
  };

  const isInvoice = doc.kind === "invoice";
  const source = doc.sourceQuoteId ? data.docs.find((d) => d.id === doc.sourceQuoteId) : undefined;

  return (
    <div className="editor">
      <div className="editor-form">
        <div className="editor-head">
          <button className="link" onClick={() => navigate("/")}>
            Documents
          </button>
          <h1>
            {isInvoice ? "Facture" : "Devis"} {doc.number && <span className="mono">{doc.number}</span>}
          </h1>
          <StatusBadge status={doc.status} />
          {!saved && !locked && <span className="muted small">Modifications non enregistrées</span>}
        </div>
        {source && <p className="muted small">Issue du devis {source.number}</p>}
        {locked && (
          <p className="callout">
            Ce document est émis : son contenu ne peut plus être modifié. Dupliquez-le pour en créer
            un nouveau{isInvoice ? ", ou annulez-le pour le marquer « facture annulée »" : ""}.
          </p>
        )}

        <fieldset disabled={locked}>
          <div className="grid">
            <Field label="Date d'émission">
              <TextInput type="date" value={doc.issueDate} onValue={(v) => update({ issueDate: v })} />
            </Field>
            <Field label={isInvoice ? "Échéance" : "Valable jusqu'au"}>
              <TextInput type="date" value={doc.dueDate} onValue={(v) => update({ dueDate: v })} />
            </Field>
            <Field label="Client" wide>
              <Select value={doc.clientId ?? WALK_IN} onValue={pickClient}>
                <option value={WALK_IN}>Particulier (saisie libre)</option>
                {data.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            {doc.clientId === null && (
              <>
                <Field label="Nom du client">
                  <TextInput
                    value={doc.client.name}
                    onValue={(v) => update({ client: { ...doc.client, name: v } })}
                  />
                </Field>
                <Field label="Adresse">
                  <TextInput
                    value={doc.client.address}
                    onValue={(v) => update({ client: { ...doc.client, address: v } })}
                  />
                </Field>
              </>
            )}
            {isInvoice && (
              <Field
                label="Mode de paiement"
                wide
                hint={doc.paymentMethod === "cash" ? "Le droit de timbre s'applique aux paiements en espèces." : undefined}
              >
                <Select
                  value={doc.paymentMethod}
                  onValue={(v) => update({ paymentMethod: v as PaymentMethod })}
                >
                  {Object.entries(PAYMENT_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </div>

          <h2 className="section-title">Lignes</h2>
          <div className="line-editor">
            <div className="line-row line-head">
              <span>Qté</span>
              <span>Unité</span>
              <span>P.U. HT (DA)</span>
              <span>Remise %</span>
              <span>{data.company.regime === "real" ? "TVA" : ""}</span>
              <span className="num">Total HT</span>
            </div>
            {doc.lines.map((l, i) => (
              <div className="line-row" key={l.id}>
                <input
                  className="line-desc"
                  aria-label={`Désignation ligne ${i + 1}`}
                  value={l.description}
                  placeholder="Prestation ou article"
                  onChange={(e) => updateLine(l.id, { description: e.target.value })}
                />
                <input
                  aria-label="Quantité"
                  type="number"
                  min="0"
                  step="any"
                  value={l.quantity}
                  onChange={(e) => updateLine(l.id, { quantity: Number(e.target.value) })}
                />
                <input
                  aria-label="Unité"
                  value={l.unit}
                  onChange={(e) => updateLine(l.id, { unit: e.target.value })}
                />
                <MoneyInput label="Prix unitaire" value={l.unitPrice} onValue={(c) => updateLine(l.id, { unitPrice: c })} />
                <input
                  aria-label="Remise"
                  type="number"
                  min="0"
                  max="100"
                  value={l.discountPct}
                  onChange={(e) => updateLine(l.id, { discountPct: Number(e.target.value) })}
                />
                {data.company.regime === "real" ? (
                  <select
                    aria-label="TVA"
                    value={l.vatRate}
                    onChange={(e) => updateLine(l.id, { vatRate: Number(e.target.value) })}
                  >
                    {VAT_RATES.map((r) => (
                      <option key={r} value={r}>
                        {r} %
                      </option>
                    ))}
                  </select>
                ) : (
                  <span />
                )}
                <span className="num mono">{formatDA(lineTotals(l).net, false)}</span>
                <button
                  className="icon-btn"
                  aria-label="Supprimer la ligne"
                  disabled={doc.lines.length === 1}
                  onClick={() => update({ lines: doc.lines.filter((x) => x.id !== l.id) })}
                >
                  ×
                </button>
              </div>
            ))}
            <button className="btn ghost small" onClick={() => update({ lines: [...doc.lines, blankLine(data.defaultVatRate)] })}>
              Ajouter une ligne
            </button>
          </div>

          <Field label="Notes (conditions, délais, mentions)" wide>
            <TextArea rows={3} value={doc.notes} onValue={(v) => update({ notes: v })} />
          </Field>
        </fieldset>

        <div className="totals-bar">
          <span>Total HT <strong>{formatDA(totals.net)}</strong></span>
          <span>TVA <strong>{formatDA(totals.vatTotal)}</strong></span>
          {totals.stamp > 0 && <span>Timbre <strong>{formatDA(totals.stamp)}</strong></span>}
          <span className="grand">Net à payer <strong>{formatDA(totals.payable)}</strong></span>
        </div>

        {errors.length > 0 && (
          <ul className="errors" role="alert">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        <div className="actions sticky">
          {doc.status === "draft" && (
            <>
              <button className="btn primary" onClick={issue}>
                Émettre {isInvoice ? "la facture" : "le devis"}
              </button>
              <button className="btn" onClick={() => persist({ ...doc, lines: doc.lines })}>
                Enregistrer le brouillon
              </button>
              {!isNew && (
                <button className="btn ghost danger" onClick={remove}>
                  Supprimer
                </button>
              )}
            </>
          )}
          {locked && (
            <button className="btn primary" onClick={exportPdf}>
              Exporter en PDF
            </button>
          )}
          {doc.status === "issued" && isInvoice && (
            <button className="btn" onClick={() => setStatus("paid")}>
              Marquer payée
            </button>
          )}
          {doc.status === "issued" && !isInvoice && (
            <button className="btn" onClick={() => copyAs("invoice")}>
              Convertir en facture
            </button>
          )}
          {locked && (
            <button className="btn ghost" onClick={() => copyAs(doc.kind)}>
              Dupliquer
            </button>
          )}
          {doc.status === "issued" && (
            <button
              className="btn ghost danger"
              onClick={() =>
                setStatus(
                  "cancelled",
                  `Annuler ${doc.number} ? Le document reste dans la série, marqué comme annulé.`,
                )
              }
            >
              Annuler
            </button>
          )}
          {doc.status === "paid" && (
            <button className="btn ghost" onClick={() => setStatus("issued")}>
              Marquer non payée
            </button>
          )}
        </div>
      </div>

      <ScaledPreview>
        <DocumentSheet doc={doc} company={data.company} />
      </ScaledPreview>
    </div>
  );
}
