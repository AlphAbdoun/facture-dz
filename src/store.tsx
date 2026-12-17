import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { demoData } from "./lib/demo";
import { emptyData } from "./lib/defaults";
import { loadData, saveData } from "./lib/storage";
import type { AppData, Client, Company, Doc, DocStatus, NumberingSettings } from "./lib/types";

export type Action =
  | { type: "company"; company: Company }
  | { type: "numbering"; numbering: NumberingSettings; defaultVatRate: number }
  | { type: "client/save"; client: Client }
  | { type: "client/delete"; id: string }
  | { type: "doc/save"; doc: Doc }
  | { type: "doc/delete"; id: string }
  | { type: "doc/status"; id: string; status: DocStatus }
  | { type: "replace"; data: AppData }
  | { type: "demo" }
  | { type: "reset" };

const upsert = <T extends { id: string }>(items: T[], item: T): T[] =>
  items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [item, ...items];

export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "company":
      return { ...state, company: action.company };
    case "numbering":
      return { ...state, numbering: action.numbering, defaultVatRate: action.defaultVatRate };
    case "client/save":
      return { ...state, clients: upsert(state.clients, action.client) };
    case "client/delete":
      return { ...state, clients: state.clients.filter((c) => c.id !== action.id) };
    case "doc/save":
      return { ...state, docs: upsert(state.docs, action.doc) };
    case "doc/delete":
      return {
        ...state,
        docs: state.docs.filter((d) => d.id !== action.id || d.status !== "draft"),
      };
    case "doc/status":
      return {
        ...state,
        docs: state.docs.map((d) =>
          d.id === action.id ? { ...d, status: action.status, updatedAt: new Date().toISOString() } : d,
        ),
      };
    case "replace":
      return action.data;
    case "demo":
      return demoData();
    case "reset":
      return emptyData();
  }
}

const StoreContext = createContext<{ data: AppData; dispatch: Dispatch<Action> } | null>(null);

/** "?demo" opens the app with sample data when nothing is saved yet. */
function initialData(): AppData {
  const data = loadData();
  const wantsDemo = new URLSearchParams(window.location.search).has("demo");
  return wantsDemo && !data.docs.length && !data.company.name ? demoData() : data;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, initialData);
  useEffect(() => saveData(data), [data]);
  return <StoreContext.Provider value={{ data, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
