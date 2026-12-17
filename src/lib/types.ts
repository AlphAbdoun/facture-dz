export type DocKind = "invoice" | "quote";
export type DocStatus = "draft" | "issued" | "paid" | "cancelled";
export type PaymentMethod = "cash" | "cheque" | "transfer" | "card" | "edahabia" | "other";
export type TaxRegime = "real" | "ifu";

export interface Party {
  name: string;
  legalForm: string;
  activity: string;
  address: string;
  phone: string;
  email: string;
  rc: string;
  nif: string;
  nis: string;
  ai: string;
}

export interface Company extends Party {
  capital: string;
  bank: string;
  rib: string;
  regime: TaxRegime;
  logo: string | null;
  footer: string;
}

export interface Client extends Party {
  id: string;
  isConsumer: boolean;
  createdAt: string;
}

export interface Line {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPct: number;
  vatRate: number;
}

export interface Doc {
  id: string;
  kind: DocKind;
  number: string;
  status: DocStatus;
  issueDate: string;
  dueDate: string;
  clientId: string | null;
  client: Party & { isConsumer: boolean };
  lines: Line[];
  paymentMethod: PaymentMethod;
  notes: string;
  sourceQuoteId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NumberingSettings {
  invoicePrefix: string;
  quotePrefix: string;
  padding: number;
}

export interface AppData {
  version: 1;
  company: Company;
  clients: Client[];
  docs: Doc[];
  numbering: NumberingSettings;
  defaultVatRate: number;
}
