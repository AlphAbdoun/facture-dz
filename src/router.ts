import { useEffect, useState } from "react";

export type Route =
  | { page: "documents" }
  | { page: "editor"; id: string }
  | { page: "new"; kind: "invoice" | "quote" }
  | { page: "clients" }
  | { page: "settings" };

export function parseRoute(hash: string): Route {
  const [, page = "", arg = ""] = hash.replace(/^#/, "").split("/");
  if (page === "doc" && arg) return { page: "editor", id: arg };
  if (page === "new" && (arg === "invoice" || arg === "quote")) return { page: "new", kind: arg };
  if (page === "clients") return { page: "clients" };
  if (page === "settings") return { page: "settings" };
  return { page: "documents" };
}

export const navigate = (path: string): void => {
  window.location.hash = path;
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
