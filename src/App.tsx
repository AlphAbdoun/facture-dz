import { useState } from "react";
import type { DocKind } from "./lib/types";
import { DocumentsPage } from "./pages/DocumentsPage";
import { ClientsPage } from "./pages/ClientsPage";
import { EditorPage, newDoc } from "./pages/EditorPage";
import { SettingsPage } from "./pages/SettingsPage";
import { useRoute, type Route } from "./router";
import { useStore } from "./store";

const NAV: { href: string; label: string; match: Route["page"][] }[] = [
  { href: "#/", label: "Documents", match: ["documents", "editor", "new"] },
  { href: "#/clients", label: "Clients", match: ["clients"] },
  { href: "#/settings", label: "Paramètres", match: ["settings"] },
];

function NewDocument({ kind }: { kind: DocKind }) {
  const { data } = useStore();
  const [fresh] = useState(() => newDoc(kind, data));
  return <EditorPage initial={fresh} isNew />;
}

function Page({ route }: { route: Route }) {
  const { data } = useStore();
  switch (route.page) {
    case "new":
      return <NewDocument key={route.kind} kind={route.kind} />;
    case "editor": {
      const doc = data.docs.find((d) => d.id === route.id);
      return doc ? (
        <EditorPage key={doc.id} initial={doc} isNew={false} />
      ) : (
        <p className="muted pad">Document introuvable.</p>
      );
    }
    case "clients":
      return <ClientsPage />;
    case "settings":
      return <SettingsPage />;
    case "documents":
      return <DocumentsPage />;
  }
}

export function App() {
  const route = useRoute();
  const { data } = useStore();
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="#/">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>
            Facture <b>DZ</b>
          </span>
        </a>
        <nav>
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className={item.match.includes(route.page) ? "active" : ""}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p>{data.company.name || "Entreprise non renseignée"}</p>
          <p className="muted small">Données enregistrées sur cet appareil, fonctionne hors ligne.</p>
        </div>
      </aside>
      <main className="content">
        <Page route={route} />
      </main>
    </div>
  );
}
