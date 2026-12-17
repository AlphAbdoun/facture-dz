import { emptyData } from "./defaults";
import { addDays, newId, today } from "./ids";
import type { AppData, Client, Doc, Line } from "./types";

const line = (description: string, quantity: number, unit: string, price: number, vatRate = 19, discountPct = 0): Line => ({
  id: newId(),
  description,
  quantity,
  unit,
  unitPrice: Math.round(price * 100),
  discountPct,
  vatRate,
});

/** Invented sample data for trying the app; no real person or company. */
export function demoData(): AppData {
  const data = emptyData();
  const now = today();
  const year = now.slice(0, 4);
  data.company = {
    ...data.company,
    name: "Studio Numidia",
    legalForm: "SARL",
    activity: "Développement web et conseil informatique",
    address: "12 rue des Frères Bouadou, Bir Mourad Raïs, Alger",
    phone: "023 00 00 00",
    email: "contact@studio-numidia.dz",
    rc: "16/00-0000000B24",
    nif: "000016000000000",
    nis: "000016000000000",
    ai: "16000000000",
    capital: "100 000 DA",
    bank: "Banque Exemple, agence Hydra",
    rib: "000 00000 0000000000 00",
    footer: "Merci pour votre confiance.",
  };

  const clients: Client[] = [
    {
      id: newId(), name: "Pharmacie El Amel", legalForm: "EURL", activity: "Officine",
      address: "5 boulevard de la Soummam, Oran", phone: "041 00 00 00", email: "",
      rc: "31/00-0000000B19", nif: "000031000000000", nis: "000031000000000", ai: "31000000000",
      isConsumer: false, createdAt: now,
    },
    {
      id: newId(), name: "Ecole privée Les Oliviers", legalForm: "SARL", activity: "Enseignement",
      address: "Cité 500 logements, Sétif", phone: "036 00 00 00", email: "",
      rc: "19/00-0000000B21", nif: "000019000000000", nis: "000019000000000", ai: "19000000000",
      isConsumer: false, createdAt: now,
    },
    {
      id: newId(), name: "Karim Benali", legalForm: "", activity: "", address: "Tizi Ouzou",
      phone: "", email: "", rc: "", nif: "", nis: "", ai: "", isConsumer: true, createdAt: now,
    },
  ];

  const doc = (over: Partial<Doc> & Pick<Doc, "kind" | "lines">, client: Client): Doc => ({
    id: newId(),
    number: "",
    status: "draft",
    issueDate: now,
    dueDate: addDays(now, 30),
    clientId: client.id,
    client: { ...client },
    paymentMethod: "transfer",
    notes: "",
    sourceQuoteId: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  });

  const [pharmacie, ecole, particulier] = clients as [Client, Client, Client];
  data.clients = clients;
  data.docs = [
    doc({
      kind: "invoice", number: `FAC-${year}-0001`, status: "paid", issueDate: addDays(now, -40),
      dueDate: addDays(now, -10),
      lines: [
        line("Site vitrine avec catalogue produits", 1, "forfait", 180_000),
        line("Hébergement et nom de domaine (12 mois)", 1, "an", 24_000),
        line("Formation du personnel", 4, "h", 3_500, 19, 10),
      ],
    }, pharmacie),
    doc({
      kind: "invoice", number: `FAC-${year}-0002`, status: "issued", issueDate: addDays(now, -6),
      dueDate: addDays(now, 24), paymentMethod: "cash",
      lines: [
        line("Maintenance du parc informatique (20 postes)", 1, "mois", 35_000),
        line("Remplacement de disques SSD", 6, "u", 9_800),
      ],
    }, ecole),
    doc({
      kind: "quote", number: `DEV-${year}-0001`, status: "issued", issueDate: addDays(now, -2),
      dueDate: addDays(now, 28),
      lines: [
        line("Application de gestion des inscriptions", 1, "forfait", 420_000),
        line("Accompagnement et support (6 mois)", 6, "mois", 15_000),
      ],
    }, ecole),
    doc({
      kind: "invoice", number: `FAC-${year}-0003`, status: "issued", issueDate: now,
      dueDate: now, paymentMethod: "cash",
      lines: [line("Installation et configuration d'un PC portable", 1, "forfait", 6_500)],
    }, particulier),
  ];
  return data;
}
