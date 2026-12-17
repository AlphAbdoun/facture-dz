import type { AppData, Company, Party } from "./types";

export const emptyParty = (): Party => ({
  name: "",
  legalForm: "",
  activity: "",
  address: "",
  phone: "",
  email: "",
  rc: "",
  nif: "",
  nis: "",
  ai: "",
});

export const emptyCompany = (): Company => ({
  ...emptyParty(),
  capital: "",
  bank: "",
  rib: "",
  regime: "real",
  logo: null,
  footer: "",
});

export const emptyData = (): AppData => ({
  version: 1,
  company: emptyCompany(),
  clients: [],
  docs: [],
  numbering: { invoicePrefix: "FAC", quotePrefix: "DEV", padding: 4 },
  defaultVatRate: 19,
});
