import { useMemo, useState } from "react";
import { PageHeader, StatusBadge } from "../components/ui";
import { formatDate, today } from "../lib/ids";
import { formatDA } from "../lib/money";
import { computeTotals } from "../lib/totals";
import type { DocKind } from "../lib/types";
import { navigate } from "../router";
import { useStore } from "../store";

type Filter = "all" | DocKind;

export function DocumentsPage() {
  const { data, dispatch } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const year = today().slice(0, 4);

  const rows = useMemo(
    () =>
      data.docs
        .map((doc) => ({ doc, totals: computeTotals(doc.lines, doc.paymentMethod, data.company.regime) }))
        .filter(({ doc }) => filter === "all" || doc.kind === filter)
        .filter(({ doc }) => {
          const q = query.trim().toLowerCase();
          return !q || doc.number.toLowerCase().includes(q) || doc.client.name.toLowerCase().includes(q);
        })
        .sort((a, b) => b.doc.issueDate.localeCompare(a.doc.issueDate) || b.doc.number.localeCompare(a.doc.number)),
    [data.docs, data.company.regime, filter, query],
  );

  const stats = useMemo(() => {
    let billed = 0;
    let paid = 0;
    let pending = 0;
    for (const doc of data.docs) {
      if (doc.kind !== "invoice" || !doc.issueDate.startsWith(year)) continue;
      if (doc.status !== "issued" && doc.status !== "paid") continue;
      const { payable } = computeTotals(doc.lines, doc.paymentMethod, data.company.regime);
      billed += payable;
      if (doc.status === "paid") paid += payable;
      else pending += payable;
    }
    return { billed, paid, pending };
  }, [data.docs, data.company.regime, year]);

  if (!data.docs.length) {
    return (
      <div className="empty">
        <h1>Vos factures, sans papier et sans connexion</h1>
        <p>
          Créez des devis et des factures conformes, avec TVA, droit de timbre et montant en lettres.
          Tout reste sur cet appareil.
        </p>
        <div className="actions">
          <button className="btn primary" onClick={() => navigate("/new/invoice")}>
            Nouvelle facture
          </button>
          <button className="btn" onClick={() => navigate("/settings")}>
            Renseigner mon entreprise
          </button>
          <button className="btn ghost" onClick={() => dispatch({ type: "demo" })}>
            Charger un exemple
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle={`${data.docs.length} document${data.docs.length > 1 ? "s" : ""}`}
        actions={
          <>
            <button className="btn" onClick={() => navigate("/new/quote")}>
              Nouveau devis
            </button>
            <button className="btn primary" onClick={() => navigate("/new/invoice")}>
              Nouvelle facture
            </button>
          </>
        }
      />

      <section className="stats">
        <div className="stat">
          <span>Facturé en {year}</span>
          <strong>{formatDA(stats.billed)}</strong>
        </div>
        <div className="stat">
          <span>Encaissé</span>
          <strong className="ok">{formatDA(stats.paid)}</strong>
        </div>
        <div className="stat">
          <span>En attente</span>
          <strong className="warn">{formatDA(stats.pending)}</strong>
        </div>
      </section>

      <div className="toolbar">
        <div className="tabs" role="tablist">
          {(["all", "invoice", "quote"] as const).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              className={filter === f ? "tab active" : "tab"}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Tous" : f === "invoice" ? "Factures" : "Devis"}
            </button>
          ))}
        </div>
        <input
          className="search"
          type="search"
          placeholder="Rechercher un numéro ou un client"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="card table-card">
        <table className="list">
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Client</th>
              <th>Date</th>
              <th className="num">Net à payer</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ doc, totals }) => (
              <tr key={doc.id} onClick={() => navigate(`/doc/${doc.id}`)} tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && navigate(`/doc/${doc.id}`)}>
                <td>
                  <span className={`kind kind-${doc.kind}`}>{doc.kind === "invoice" ? "Facture" : "Devis"}</span>
                  <span className="mono">{doc.number || "Brouillon"}</span>
                </td>
                <td>{doc.client.name || "Sans client"}</td>
                <td>{formatDate(doc.issueDate)}</td>
                <td className="num mono">{formatDA(totals.payable)}</td>
                <td>
                  <StatusBadge status={doc.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="muted pad">Aucun document ne correspond.</p>}
      </div>
    </>
  );
}
