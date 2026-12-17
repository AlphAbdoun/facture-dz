import { useState } from "react";
import { Field, PageHeader, TextInput } from "../components/ui";
import { emptyParty } from "../lib/defaults";
import { newId, today } from "../lib/ids";
import type { Client, Party } from "../lib/types";
import { useStore } from "../store";

const newClient = (): Client => ({ ...emptyParty(), id: newId(), isConsumer: false, createdAt: today() });

export function PartyFields<T extends Party>({
  value,
  onChange,
  showIds = true,
}: {
  value: T;
  onChange: (next: T) => void;
  showIds?: boolean;
}) {
  const set = (key: keyof Party) => (v: string) => onChange({ ...value, [key]: v });
  return (
    <div className="grid">
      <Field label="Nom ou raison sociale" wide>
        <TextInput value={value.name} onValue={set("name")} required />
      </Field>
      {showIds && (
        <>
          <Field label="Forme juridique" hint="SARL, EURL, SPA, personne physique...">
            <TextInput value={value.legalForm} onValue={set("legalForm")} />
          </Field>
          <Field label="Activité">
            <TextInput value={value.activity} onValue={set("activity")} />
          </Field>
        </>
      )}
      <Field label="Adresse" wide>
        <TextInput value={value.address} onValue={set("address")} />
      </Field>
      <Field label="Téléphone">
        <TextInput type="tel" value={value.phone} onValue={set("phone")} />
      </Field>
      <Field label="E-mail">
        <TextInput type="email" value={value.email} onValue={set("email")} />
      </Field>
      {showIds && (
        <>
          <Field label="RC" hint="Registre du commerce, ou n° de carte auto-entrepreneur">
            <TextInput value={value.rc} onValue={set("rc")} />
          </Field>
          <Field label="NIF" hint="Numéro d'identification fiscale">
            <TextInput value={value.nif} onValue={set("nif")} inputMode="numeric" />
          </Field>
          <Field label="NIS" hint="Numéro d'identification statistique">
            <TextInput value={value.nis} onValue={set("nis")} inputMode="numeric" />
          </Field>
          <Field label="AI" hint="Article d'imposition">
            <TextInput value={value.ai} onValue={set("ai")} inputMode="numeric" />
          </Field>
        </>
      )}
    </div>
  );
}

export function ClientsPage() {
  const { data, dispatch } = useStore();
  const [editing, setEditing] = useState<Client | null>(null);

  const usage = (id: string) => data.docs.filter((d) => d.clientId === id).length;

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle="Les documents gardent une copie du client au moment de l'émission."
        actions={
          <button className="btn primary" onClick={() => setEditing(newClient())}>
            Nouveau client
          </button>
        }
      />
      <div className="split">
        <div className="card table-card">
          <table className="list">
            <thead>
              <tr>
                <th>Client</th>
                <th>NIF</th>
                <th className="num">Documents</th>
              </tr>
            </thead>
            <tbody>
              {data.clients.map((c) => (
                <tr key={c.id} onClick={() => setEditing({ ...c })} className={editing?.id === c.id ? "selected" : ""}>
                  <td>
                    <strong>{c.name}</strong>
                    <span className="muted block">{c.isConsumer ? "Particulier" : c.address}</span>
                  </td>
                  <td className="mono">{c.nif || "-"}</td>
                  <td className="num">{usage(c.id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.clients.length && <p className="muted pad">Aucun client pour l'instant.</p>}
        </div>

        {editing && (
          <form
            className="card pad"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "client/save", client: editing });
              setEditing(null);
            }}
          >
            <h2 className="section-title">{data.clients.some((c) => c.id === editing.id) ? "Modifier le client" : "Nouveau client"}</h2>
            <label className="check">
              <input
                type="checkbox"
                checked={editing.isConsumer}
                onChange={(e) => setEditing({ ...editing, isConsumer: e.target.checked })}
              />
              Particulier (nom et adresse suffisent)
            </label>
            <PartyFields value={editing} onChange={setEditing} showIds={!editing.isConsumer} />
            <div className="actions">
              <button className="btn primary" type="submit">
                Enregistrer
              </button>
              <button className="btn ghost" type="button" onClick={() => setEditing(null)}>
                Fermer
              </button>
              {data.clients.some((c) => c.id === editing.id) && (
                <button
                  className="btn ghost danger"
                  type="button"
                  onClick={() => {
                    if (!window.confirm(`Supprimer ${editing.name} ? Les documents existants ne changent pas.`)) return;
                    dispatch({ type: "client/delete", id: editing.id });
                    setEditing(null);
                  }}
                >
                  Supprimer
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </>
  );
}
