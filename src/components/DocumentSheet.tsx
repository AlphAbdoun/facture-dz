import { PAYMENT_LABELS } from "../lib/fiscal";
import { formatDate } from "../lib/ids";
import { formatDA, formatQuantity } from "../lib/money";
import { computeTotals, lineTotals } from "../lib/totals";
import type { Company, Doc, Party } from "../lib/types";
import { amountToArabic } from "../lib/words-ar";
import { amountToFrench } from "../lib/words-fr";

interface Props {
  doc: Doc;
  company: Company;
}

function Identifiers({ party }: { party: Party }) {
  const items: [string, string][] = [
    ["RC", party.rc],
    ["NIF", party.nif],
    ["NIS", party.nis],
    ["AI", party.ai],
  ];
  const present = items.filter(([, v]) => v.trim());
  if (!present.length) return null;
  return (
    <dl className="ids">
      {present.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DocumentSheet({ doc, company }: Props) {
  const totals = computeTotals(doc.lines, doc.paymentMethod, company.regime);
  const isInvoice = doc.kind === "invoice";
  const title = isInvoice ? "Facture" : "Devis";
  const hasDiscount = doc.lines.some((l) => l.discountPct > 0);
  const watermark =
    doc.status === "cancelled" ? (isInvoice ? "Facture annulée" : "Devis annulé") : doc.status === "draft" ? "Brouillon" : null;
  const words = totals.payable;

  return (
    <article className="sheet">
      {watermark && <div className="watermark">{watermark}</div>}

      <header className="sheet-head">
        <div className="seller">
          {company.logo && <img className="logo" src={company.logo} alt="" />}
          <div>
            <h2>{company.name || "Votre entreprise"}</h2>
            <p>{[company.legalForm, company.capital && `au capital de ${company.capital}`].filter(Boolean).join(" ")}</p>
            <p>{company.activity}</p>
            <p>{company.address}</p>
            <p>{[company.phone, company.email].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        <div className="doc-title">
          <h1>{title}</h1>
          <p className="doc-number">{doc.number || "Numéro attribué à l'émission"}</p>
          <table className="meta">
            <tbody>
              <tr>
                <th>Date</th>
                <td>{formatDate(doc.issueDate)}</td>
              </tr>
              <tr>
                <th>{isInvoice ? "Échéance" : "Valable jusqu'au"}</th>
                <td>{formatDate(doc.dueDate)}</td>
              </tr>
              {isInvoice && (
                <tr>
                  <th>Paiement</th>
                  <td>{PAYMENT_LABELS[doc.paymentMethod]}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </header>

      <section className="parties">
        <div className="party">
          <h3>Émetteur</h3>
          <Identifiers party={company} />
        </div>
        <div className="party client">
          <h3>{isInvoice ? "Facturé à" : "Client"}</h3>
          <p className="party-name">{doc.client.name || "Client"}</p>
          {!doc.client.isConsumer && (
            <p>{[doc.client.legalForm, doc.client.activity].filter(Boolean).join(" · ")}</p>
          )}
          <p>{doc.client.address}</p>
          {!doc.client.isConsumer && <Identifiers party={doc.client} />}
        </div>
      </section>

      <table className="lines">
        <thead>
          <tr>
            <th className="desc">Désignation</th>
            <th>Qté</th>
            <th>Unité</th>
            <th>P.U. HT</th>
            {hasDiscount && <th>Remise</th>}
            {company.regime === "real" && <th>TVA</th>}
            <th>Total HT</th>
          </tr>
        </thead>
        <tbody>
          {doc.lines.map((l) => (
            <tr key={l.id}>
              <td className="desc">{l.description}</td>
              <td>{formatQuantity(l.quantity)}</td>
              <td>{l.unit}</td>
              <td>{formatDA(l.unitPrice, false)}</td>
              {hasDiscount && <td>{l.discountPct ? `${l.discountPct} %` : ""}</td>}
              {company.regime === "real" && <td>{l.vatRate} %</td>}
              <td>{formatDA(lineTotals(l).net, false)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="summary">
        <div className="words">
          <p className="words-label">
            Arrêté{isInvoice ? "e la présente facture" : " le présent devis"} à la somme de :
          </p>
          <p className="words-fr">{amountToFrench(words)}</p>
          <p className="words-ar" dir="rtl" lang="ar">
            {amountToArabic(words)}
          </p>
          {company.regime === "ifu" && (
            <p className="note">TVA non applicable, régime de l'impôt forfaitaire unique (IFU).</p>
          )}
        </div>
        <table className="totals">
          <tbody>
            {totals.discount > 0 && (
              <tr>
                <th>Remises</th>
                <td>- {formatDA(totals.discount)}</td>
              </tr>
            )}
            <tr>
              <th>Total HT</th>
              <td>{formatDA(totals.net)}</td>
            </tr>
            {totals.vat.map((g) => (
              <tr key={g.rate}>
                <th>TVA {g.rate} %</th>
                <td>{formatDA(g.amount)}</td>
              </tr>
            ))}
            <tr className="strong">
              <th>Total TTC</th>
              <td>{formatDA(totals.ttc)}</td>
            </tr>
            {totals.stamp > 0 && (
              <tr>
                <th>Droit de timbre</th>
                <td>{formatDA(totals.stamp)}</td>
              </tr>
            )}
            <tr className="grand">
              <th>Net à payer</th>
              <td>{formatDA(totals.payable)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {doc.notes && <p className="notes">{doc.notes}</p>}

      <footer className="sheet-foot">
        <div>
          {company.rib && (
            <p>
              <strong>RIB</strong> {company.rib}
              {company.bank && ` · ${company.bank}`}
            </p>
          )}
          {company.footer && <p>{company.footer}</p>}
        </div>
        <div className="stamp-box">Cachet et signature</div>
      </footer>
    </article>
  );
}
