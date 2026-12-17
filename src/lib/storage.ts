import { emptyData } from "./defaults";
import type { AppData } from "./types";

export const STORAGE_KEY = "facture-dz:data";

export class BackupError extends Error {}

export function parseData(raw: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BackupError("Le fichier n'est pas un JSON valide.");
  }
  if (!isRecord(parsed) || parsed.version !== 1) {
    throw new BackupError("Ce fichier n'est pas une sauvegarde Facture DZ.");
  }
  const base = emptyData();
  const company = isRecord(parsed.company) ? parsed.company : {};
  const numbering = isRecord(parsed.numbering) ? parsed.numbering : {};
  return {
    version: 1,
    company: { ...base.company, ...company },
    clients: Array.isArray(parsed.clients) ? (parsed.clients as AppData["clients"]) : [],
    docs: Array.isArray(parsed.docs) ? (parsed.docs as AppData["docs"]) : [],
    numbering: { ...base.numbering, ...numbering },
    defaultVatRate:
      typeof parsed.defaultVatRate === "number" ? parsed.defaultVatRate : base.defaultVatRate,
  };
}

export function loadData(store: Pick<Storage, "getItem"> = localStorage): AppData {
  const raw = store.getItem(STORAGE_KEY);
  if (!raw) return emptyData();
  try {
    return parseData(raw);
  } catch {
    return emptyData();
  }
}

export function saveData(data: AppData, store: Pick<Storage, "setItem"> = localStorage): void {
  store.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function backupFileName(date: string): string {
  return `facture-dz-sauvegarde-${date}.json`;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
