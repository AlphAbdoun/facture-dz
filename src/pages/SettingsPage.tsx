import { useRef, useState } from "react";
import { Field, PageHeader, Select, TextArea, TextInput } from "../components/ui";
import { VAT_RATES } from "../lib/fiscal";
import { today } from "../lib/ids";
import { BackupError, backupFileName, parseData } from "../lib/storage";
import type { Company, NumberingSettings, TaxRegime } from "../lib/types";
import { useStore } from "../store";
import { PartyFields } from "./ClientsPage";

const MAX_LOGO_BYTES = 300 * 1024;

export function SettingsPage() {
  const { data, dispatch } = useStore();
  const [company, setCompany] = useState<Company>(data.company);
  const [numbering, setNumbering] = useState<NumberingSettings>(data.numbering);
  const [vat, setVat] = useState(data.defaultVatRate);
  const [message, setMessage] = useState<string | null>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const save = () => {
    dispatch({ type: "company", company });
    dispatch({ type: "numbering", numbering, defaultVatRate: vat });
    setMessage("Paramètres enregistrés.");
  };

  const onLogo = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_LOGO_BYTES) {
      setMessage("Le logo doit faire moins de 300 Ko.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCompany((c) => ({ ...c, logo: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFileName(today());
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const restored = parseData(await file.text());
      if (!window.confirm("Remplacer toutes les données de cet appareil par cette sauvegarde ?")) return;
      dispatch({ type: "replace", data: restored });
      setCompany(restored.company);
      setNumbering(restored.numbering);
      setVat(restored.defaultVatRate);
      setMessage(`Sauvegarde restaurée : ${restored.docs.length} documents, ${restored.clients.length} clients.`);
    } catch (err) {
      setMessage(err instanceof BackupError ? err.message : "Lecture du fichier impossible.");
    }
  };

  return (
    <>
      <PageHeader
        title="Paramètres"
        subtitle="Ces informations apparaissent sur chaque document."
        actions={
          <button className="btn primary" onClick={save}>
            Enregistrer
          </button>
        }
      />
      {message && <p className="callout" role="status">{message}</p>}

      <section className="card pad">
        <h2 className="section-title">Entreprise</h2>
        <PartyFields value={company} onChange={setCompany} />
        <div className="grid">
          <Field label="Capital social">
            <TextInput value={company.capital} onValue={(v) => setCompany({ ...company, capital: v })} />
          </Field>
          <Field label="Régime fiscal">
            <Select value={company.regime} onValue={(v) => setCompany({ ...company, regime: v as TaxRegime })}>
              <option value="real">Réel (avec TVA)</option>
              <option value="ifu">IFU (sans TVA)</option>
            </Select>
          </Field>
          <Field label="Banque">
            <TextInput value={company.bank} onValue={(v) => setCompany({ ...company, bank: v })} />
          </Field>
          <Field label="RIB">
            <TextInput value={company.rib} onValue={(v) => setCompany({ ...company, rib: v })} />
          </Field>
          <Field label="Pied de page" wide>
            <TextArea rows={2} value={company.footer} onValue={(v) => setCompany({ ...company, footer: v })} />
          </Field>
          <Field label="Logo (PNG ou JPG, 300 Ko max)" wide>
            <div className="logo-field">
              {company.logo && <img src={company.logo} alt="Logo actuel" />}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={(e) => onLogo(e.target.files?.[0])} />
              {company.logo && (
                <button className="btn ghost small" type="button" onClick={() => setCompany({ ...company, logo: null })}>
                  Retirer
                </button>
              )}
            </div>
          </Field>
        </div>
      </section>

      <section className="card pad">
        <h2 className="section-title">Numérotation et TVA</h2>
        <div className="grid">
          <Field label="Préfixe des factures" hint={`Exemple : ${numbering.invoicePrefix}-${today().slice(0, 4)}-0001`}>
            <TextInput value={numbering.invoicePrefix} onValue={(v) => setNumbering({ ...numbering, invoicePrefix: v.toUpperCase() })} />
          </Field>
          <Field label="Préfixe des devis">
            <TextInput value={numbering.quotePrefix} onValue={(v) => setNumbering({ ...numbering, quotePrefix: v.toUpperCase() })} />
          </Field>
          <Field label="Taux de TVA par défaut">
            <Select value={String(vat)} onValue={(v) => setVat(Number(v))}>
              {VAT_RATES.map((r) => (
                <option key={r} value={r}>
                  {r} %
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </section>

      <section className="card pad">
        <h2 className="section-title">Sauvegarde</h2>
        <p className="muted">
          Les données restent dans ce navigateur. Exportez une sauvegarde régulièrement pour les garder en
          sécurité ou les déplacer vers un autre appareil.
        </p>
        <div className="actions">
          <button className="btn" onClick={exportBackup}>
            Exporter une sauvegarde
          </button>
          <button className="btn" onClick={() => importInput.current?.click()}>
            Restaurer une sauvegarde
          </button>
          <input
            ref={importInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => importBackup(e.target.files?.[0])}
          />
          <button
            className="btn ghost danger"
            onClick={() => {
              if (window.confirm("Effacer toutes les données de cet appareil ? Pensez à exporter une sauvegarde avant.")) {
                dispatch({ type: "reset" });
                window.location.hash = "/";
              }
            }}
          >
            Tout effacer
          </button>
        </div>
      </section>
    </>
  );
}
