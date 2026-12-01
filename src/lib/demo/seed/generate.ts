/**
 * Générateur du jeu de données de démo Batisud Construction.
 *
 * Déterministe (graine fixe) et relatif à la date du jour : les chantiers « en cours »
 * restent en cours quel que soit le jour où l'on lance la démo.
 * Source unique : alimente le mode démo en mémoire ET `supabase/seed.sql`.
 */
import { DEMO_USERS } from "@/lib/auth/demo-users";
import type { Activity, BudgetCategory, ClientKind, PhotoTag, ProjectStatus, Qualification, WeatherKind } from "@/lib/domain/enums";
import { BUDGET_CATEGORY } from "@/lib/domain/enums";
import type { Dataset, RowOf, TableKey } from "@/lib/data/tables";
import { TABLES } from "@/lib/data/tables";
import { addDays, addMonths, daysBetween, endOfMonth, iso, startOfDayUTC, workdays } from "./dates";
import {
  BUDGET_LABELS,
  BUDGET_SPLIT,
  CLIENT_SOURCES,
  DAILY_ISSUES,
  DAILY_WORK,
  EQUIPMENT,
  FIRST_NAMES_F,
  FIRST_NAMES_M,
  LAST_NAMES,
  LIBRARY,
  LOTS_BY_ACTIVITY,
  ORGANIZATIONS,
  OUVRAGES_BY_LOT,
  PROJECTS,
  STREETS,
  SUBCONTRACTORS,
  SUPPLIERS,
  TOWNS,
  type ProjectBlueprint,
} from "./refs";
import { Rng, round2, round4 } from "./rng";

export const COMPANY_ID = "10000000-0000-4000-8000-000000000001";
export const SEED = 20260315;

const HOURLY: Record<Qualification, number> = {
  N1P1: 28, N1P2: 29.5, N2P1: 31, N2P2: 33, N3P1: 35, N3P2: 37.5, N4P1: 40, N4P2: 43, ETAM: 45, Cadre: 62,
};

const TASK_SEGMENTS: Record<Activity, [string, string]> = {
  gros_oeuvre: ["Bât. A", "Bât. B"],
  maconnerie: ["RDC", "Étage"],
  renovation_energetique: ["Façades nord/est", "Façades sud/ouest"],
  vrd: ["Tronçon 1", "Tronçon 2"],
  ouvrage_art: ["Côté nord", "Côté sud"],
};

const DEMO = {
  dirigeant: DEMO_USERS[0]!,
  conducteur: DEMO_USERS[1]!,
  chef: DEMO_USERS[2]!,
  compta: DEMO_USERS[3]!,
  ouvrier: DEMO_USERS[4]!,
  client: DEMO_USERS[5]!,
  sousTraitant: DEMO_USERS[6]!,
};

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

export function emptyDataset(): Dataset {
  return Object.fromEntries((Object.keys(TABLES) as TableKey[]).map((k) => [k, []])) as unknown as Dataset;
}

export function generateDataset(todayInput: Date = new Date()): Dataset {
  const today = startOfDayUTC(todayInput);
  const T = iso(today);
  const rng = new Rng(SEED);
  const ds = emptyDataset();
  const nowTs = today.toISOString();

  const meta = (createdAt: string = nowTs) => ({
    id: rng.uuid(),
    companyId: COMPANY_ID,
    createdAt: createdAt.length === 10 ? `${createdAt}T08:00:00.000Z` : createdAt,
    updatedAt: createdAt.length === 10 ? `${createdAt}T08:00:00.000Z` : createdAt,
    createdBy: null as string | null,
  });
  const push = <K extends TableKey>(key: K, row: RowOf<K>) => {
    (ds[key] as RowOf<K>[]).push(row);
    return row;
  };
  const ts = (date: string, hour = 9, minute = 0) => `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00.000Z`;
  const phone = () => `0${rng.pick(["4", "6", "7"])} ${Array.from({ length: 4 }, () => String(rng.int(10, 99))).join(" ")}`;
  const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
  const historyStart = addMonths(today, -18);

  // ------------------------------------------------------------------ entreprise & comptes
  push("companies", {
    id: COMPANY_ID, name: "Batisud Construction", legalName: "Batisud Construction SAS", siret: "812 345 678 00027",
    vatNumber: "FR27812345678", address: "145 avenue de l'Université", city: "La Garde", postalCode: "83130",
    phone: "04 94 00 12 34", email: "contact@batisud.demo", decennialInsurer: "SMABTP", decennialPolicy: "DEC-2026-48213",
    logoUrl: null, createdAt: ts(iso(addMonths(today, -60))), updatedAt: nowTs, createdBy: null,
  });
  const ROLE_ROWS: [RowOf<"roles">["code"], string, boolean][] = [
    ["dirigeant", "Dirigeant", false], ["conducteur", "Conducteur de travaux", false], ["chef_chantier", "Chef de chantier", false],
    ["admin_compta", "Assistante administrative / compta", false], ["ouvrier", "Ouvrier / compagnon", false],
    ["client", "Client (portail)", true], ["sous_traitant", "Sous-traitant (portail)", true],
  ];
  for (const [code, label, isExternal] of ROLE_ROWS) push("roles", { code, label, isExternal });
  for (const u of DEMO_USERS) {
    push("users", {
      id: u.id, companyId: COMPANY_ID, email: u.email, fullName: u.fullName, title: u.title, phone: phone(), avatarUrl: null,
      clientId: null, subcontractorId: null, isActive: true, lastSeenAt: ts(T, 8), createdAt: ts(iso(addMonths(today, -24))), updatedAt: nowTs, createdBy: null,
    });
    push("userRoles", { userId: u.id, role: u.role, companyId: COMPANY_ID, isPrimary: true, createdAt: ts(iso(addMonths(today, -24))) });
  }

  // ------------------------------------------------------------------ salariés (42)
  type EmpSpec = { first: string; last: string; position: string; trade: RowOf<"employees">["trade"]; q: Qualification; userId?: string };
  const fixed: EmpSpec[] = [
    { first: "Philippe", last: "Arnaud", position: "Gérant", trade: "direction", q: "Cadre", userId: DEMO.dirigeant.id },
    { first: "Julien", last: "Ferrand", position: "Conducteur de travaux", trade: "encadrement", q: "Cadre", userId: DEMO.conducteur.id },
    { first: "Sophie", last: "Gauthier", position: "Conductrice de travaux", trade: "encadrement", q: "Cadre" },
    { first: "Olivier", last: "Vidal", position: "Conducteur de travaux TP", trade: "encadrement", q: "ETAM" },
    { first: "Thierry", last: "Brémond", position: "Conducteur de travaux", trade: "encadrement", q: "ETAM" },
    { first: "Karim", last: "Benali", position: "Chef de chantier", trade: "encadrement", q: "N4P2", userId: DEMO.chef.id },
    { first: "Rui", last: "Fernandes", position: "Chef de chantier", trade: "encadrement", q: "N4P2" },
    { first: "Mathieu", last: "Roux", position: "Chef de chantier", trade: "encadrement", q: "N4P1" },
    { first: "David", last: "Garcia", position: "Chef de chantier VRD", trade: "encadrement", q: "N4P1" },
    { first: "Franck", last: "Isnard", position: "Chef de chantier", trade: "encadrement", q: "N4P2" },
    { first: "Mehdi", last: "Haddad", position: "Chef d'équipe", trade: "encadrement", q: "N4P1" },
    { first: "Sandrine", last: "Morel", position: "Assistante administrative", trade: "administratif", q: "ETAM", userId: DEMO.compta.id },
    { first: "Aurélie", last: "Colin", position: "Comptable", trade: "administratif", q: "ETAM" },
    { first: "Céline", last: "Rey", position: "Assistante commerciale", trade: "administratif", q: "ETAM" },
    { first: "Lucas", last: "Giraud", position: "Maçon", trade: "production", q: "N3P2", userId: DEMO.ouvrier.id },
    { first: "Nadia", last: "Rossi", position: "Conductrice d'engins", trade: "production", q: "N3P1" },
  ];
  const prodPositions: [string, Qualification[]][] = [
    ["Maçon", ["N2P1", "N2P2", "N3P1", "N3P2"]],
    ["Coffreur-bancheur", ["N2P2", "N3P1", "N3P2"]],
    ["Ferrailleur", ["N2P1", "N2P2"]],
    ["Conducteur d'engins", ["N2P2", "N3P1"]],
    ["Canalisateur", ["N2P1", "N2P2", "N3P1"]],
    ["Façadier-ITE", ["N2P2", "N3P1"]],
    ["Manœuvre", ["N1P1", "N1P2"]],
    ["Grutier", ["N3P1", "N3P2"]],
  ];
  const usedNames = new Set(fixed.map((f) => `${f.first} ${f.last}`));
  while (fixed.length < 42) {
    const first = rng.bool(0.06) ? rng.pick(FIRST_NAMES_F) : rng.pick(FIRST_NAMES_M);
    const last = rng.pick(LAST_NAMES);
    if (usedNames.has(`${first} ${last}`)) continue;
    usedNames.add(`${first} ${last}`);
    const [position, quals] = rng.pick(prodPositions);
    fixed.push({ first, last, position, trade: "production", q: rng.pick(quals) });
  }
  const employees = fixed.map((e) => {
    const hire = iso(addDays(today, -rng.int(120, 365 * 18)));
    return push("employees", {
      ...meta(hire), userId: e.userId ?? null, firstName: e.first, lastName: e.last, position: e.position, trade: e.trade,
      qualification: e.q, hourlyCost: round2(HOURLY[e.q] * rng.float(0.97, 1.05)), hireDate: hire, phone: phone(),
      email: `${slug(e.first)}.${slug(e.last)}@batisud.demo`, status: "actif",
      medicalVisitDue: iso(addDays(today, rng.int(-20, 700))), ppeIssued: rng.bool(0.95),
    });
  });
  const empName = (id: string | null | undefined) => {
    const e = employees.find((x) => x.id === id);
    return e ? `${e.firstName} ${e.lastName}` : "";
  };
  const conducteurs = employees.slice(1, 5);
  const chefs = employees.slice(5, 11);
  const production = employees.filter((e) => e.trade === "production");
  // quelques absences / arrêts
  rng.pickN(production, 3).forEach((e, i) => ((e as Mutable<typeof e>).status = i === 0 ? "arret" : "conge"));

  // habilitations
  const CERTS: [string, string, number][] = [
    ["SST", "Sauveteur secouriste du travail", 24],
    ["AIPR", "AIPR opérateur", 60],
    ["CACES_R482", "CACES R482 cat. A — engins compacts", 120],
    ["CACES_R490", "CACES R490 — grue auxiliaire", 60],
    ["CACES_R486", "CACES R486 — nacelles", 60],
    ["HAUTEUR", "Travail en hauteur & port du harnais", 36],
    ["H0B0", "Habilitation électrique H0B0", 36],
  ];
  for (const e of employees.filter((x) => x.trade !== "administratif" && x.trade !== "direction")) {
    for (const [kind, label, months] of rng.pickN(CERTS, rng.int(1, 3))) {
      // ~15 % des habilitations expirent dans les 60 jours (automatisation n°19)
      const expires = rng.bool(0.15) ? addDays(today, rng.int(5, 60)) : addDays(today, rng.int(61, months * 30));
      push("certifications", { ...meta(), employeeId: e.id, kind, label, issuedAt: iso(addMonths(expires, -months)), expiresAt: iso(expires) });
    }
  }

  // ------------------------------------------------------------------ clients (60)
  const clients: RowOf<"clients">[] = [];
  const addClient = (name: string, kind: ClientKind) => {
    const town = rng.pick(TOWNS);
    const created = iso(addDays(today, -rng.int(30, 900)));
    const c = push("clients", {
      ...meta(created), kind, name, siret: kind === "particulier" ? null : `${rng.int(300, 999)} ${rng.int(100, 999)} ${rng.int(100, 999)} 000${rng.int(10, 99)}`,
      email: kind === "particulier" ? `${slug(name)}@gmail.com` : `contact@${slug(name).replace(/\./g, "-").slice(0, 24)}.fr`,
      phone: phone(), address: `${rng.int(1, 240)} ${rng.pick(STREETS)}`, city: town.name, postalCode: town.cp,
      source: rng.pick(CLIENT_SOURCES), paymentTermsDays: kind === "collectivite" ? 30 : kind === "particulier" ? 15 : rng.pick([30, 45]), notes: null,
    });
    clients.push(c);
    if (kind !== "particulier") {
      for (let i = 0; i < rng.int(1, 2); i++) {
        const first = rng.bool(0.35) ? rng.pick(FIRST_NAMES_F) : rng.pick(FIRST_NAMES_M);
        const last = rng.pick(LAST_NAMES);
        push("contacts", {
          ...meta(created), clientId: c.id, firstName: first, lastName: last,
          jobTitle: rng.pick(kind === "collectivite" ? ["Directeur des services techniques", "Chargé d'opérations", "Élu aux travaux"] : ["Responsable programmes", "Gérant", "Directeur technique", "Chargée d'opérations"]),
          email: `${slug(first)}.${slug(last)}@${slug(name).replace(/\./g, "-").slice(0, 20)}.fr`, phone: phone(), isPrimary: i === 0,
        });
      }
    }
    return c;
  };
  for (const o of ORGANIZATIONS) addClient(o.name, o.kind);
  const fixedParticuliers = PROJECTS.filter((p) => p.client.startsWith("particulier:")).map((p) => p.client.slice(12));
  for (const n of fixedParticuliers) addClient(n, "particulier");
  while (clients.length < 60) {
    const n = `${rng.bool(0.4) ? rng.pick(FIRST_NAMES_F) : rng.pick(FIRST_NAMES_M)} ${rng.pick(LAST_NAMES)}`;
    if (!clients.some((c) => c.name === n)) addClient(n, "particulier");
  }
  const clientByName = (n: string) => clients.find((c) => c.name === n)!;
  const lemoine = clientByName("Claire Lemoine");
  (ds.users.find((u) => u.id === DEMO.client.id) as Mutable<RowOf<"users">>).clientId = lemoine.id;

  // ------------------------------------------------------------------ sous-traitants (15)
  const subs = SUBCONTRACTORS.map(([name, specialty, zone, contactName]) =>
    push("subcontractors", {
      ...meta(iso(addDays(today, -rng.int(200, 2000)))), name, specialty, zone, siret: `${rng.int(300, 999)} ${rng.int(100, 999)} ${rng.int(100, 999)} 000${rng.int(10, 99)}`,
      contactName, email: `contact@${slug(name).replace(/\./g, "-")}.fr`, phone: phone(),
      ratingQuality: rng.int(3, 5), ratingDelay: rng.int(2, 5), ratingSafety: rng.int(3, 5),
    }),
  );
  (ds.users.find((u) => u.id === DEMO.sousTraitant.id) as Mutable<RowOf<"users">>).subcontractorId = subs[0]!.id;
  // 3 sous-traitants avec un document expiré, 2 qui expirent bientôt
  const EXPIRED: Record<number, RowOf<"subcontractorDocuments">["kind"]> = { 0: "urssaf", 6: "decennale", 11: "urssaf" };
  const SOON: Record<number, RowOf<"subcontractorDocuments">["kind"]> = { 3: "urssaf", 9: "kbis" };
  subs.forEach((s, i) => {
    const docs: [RowOf<"subcontractorDocuments">["kind"], number][] = [["urssaf", 180], ["kbis", 90], ["decennale", 365], ["rc_pro", 365], ["liste_etrangers", 180]];
    for (const [kind, validity] of docs) {
      let issued = addDays(today, -rng.int(5, validity - 35));
      if (EXPIRED[i] === kind) issued = addDays(today, -(validity + rng.int(4, 25)));
      if (SOON[i] === kind) issued = addDays(today, -(validity - rng.int(8, 25)));
      push("subcontractorDocuments", {
        ...meta(iso(issued)), subcontractorId: s.id, kind, issuedAt: iso(issued), expiresAt: iso(addDays(issued, validity)),
        fileName: `${kind}_${slug(s.name).replace(/\./g, "_")}_${iso(issued)}.pdf`,
      });
    }
  });

  // ------------------------------------------------------------------ fournisseurs & bibliothèque
  const suppliers = SUPPLIERS.map(([name, category, city]) =>
    push("suppliers", {
      ...meta(iso(addDays(today, -rng.int(400, 3000)))), name, category, email: `commandes@${slug(name).replace(/\./g, "-")}.fr`,
      phone: phone(), city, paymentTermsDays: rng.pick([30, 45, 60]), discountRate: round4(rng.float(0, 0.12)),
    }),
  );
  const supplierFor = (cat: BudgetCategory) =>
    cat === "materiel" ? rng.pick(suppliers.filter((s) => s.category === "location")) : rng.pick(suppliers.filter((s) => ["negoce", "beton", "acier", "isolation"].includes(s.category)));

  const library = LIBRARY.map(([code, label, kind, category, unit, dryCost, hours, vat]) => {
    const overheadRate = 0.12;
    const marginRate = kind === "ouvrage" ? 0.15 : 0.1;
    return push("workItemsLibrary", {
      ...meta(iso(addMonths(today, -30))), code, label, kind, category, unit, dryCost, overheadRate, marginRate,
      salePrice: round2(dryCost * (1 + overheadRate) * (1 + marginRate)), laborHours: hours || null, vatRate: vat,
    });
  });
  for (const ouv of library.filter((l) => l.kind === "ouvrage")) {
    const mo = round2((ouv.laborHours ?? 0) * 38.5);
    const rest = Math.max(1, ouv.dryCost - mo);
    const comps: [string, RowOf<"workItemComponents">["kind"], number, string, number][] = [
      ["Main-d'œuvre compagnon (N3P2)", "main_oeuvre", ouv.laborHours ?? 0.1, "h", 38.5],
      ["Fournitures principales", "materiau", 1, ouv.unit, round2(rest * 0.82)],
      ["Petit matériel & consommables", "materiel", 1, ouv.unit, round2(rest * 0.18)],
    ];
    for (const [label, kind, quantity, unit, unitCost] of comps) push("workItemComponents", { ...meta(), parentId: ouv.id, childId: null, label, kind, quantity, unit, unitCost });
  }
  const priceFor = (label: string) => library.find((l) => l.label.toLowerCase().includes(label.toLowerCase().split(" ")[0]!))?.salePrice;

  // ------------------------------------------------------------------ chantiers (35)
  const statusRank: Record<ProjectStatus, number> = { prospect: 0, devis: 1, signe: 2, preparation: 3, en_cours: 4, reception: 5, levee_reserves: 6, gpa: 7, cloture: 8 };
  const julienProjects = new Set([0, 2, 6, 8, 11, 14, 19, 21, 25, 30]);
  const karimProjects = new Set([0, 2, 8, 16]);

  interface ProjectCtx {
    bp: ProjectBlueprint;
    row: Mutable<RowOf<"projects">>;
    client: RowOf<"clients">;
    lots: RowOf<"projectLots">[];
    tasks: Mutable<RowOf<"projectTasks">>[];
    members: string[];
    endForWork: Date; // fin effective des travaux (aujourd'hui pour un chantier en cours)
    revised: number;
    progressAt: (d: Date) => number;
    targetMargin: number;
    consumedRatio: number;
  }
  const ctxs: ProjectCtx[] = [];
  let codeSeq = 0;

  PROJECTS.forEach((bp, idx) => {
    const town = TOWNS.find((t) => t.name === bp.town)!;
    const client = bp.client.startsWith("particulier:") ? clientByName(bp.client.slice(12)) : clientByName(bp.client);
    const durationDays = Math.round(bp.months * 30.4);
    let start: Date | null = null;
    let reception: Date | null = null;
    let timeRatio = 0;
    switch (bp.status) {
      case "en_cours":
        timeRatio = rng.float(0.3, 0.82);
        if (bp.name.startsWith("Villa Lemoine")) timeRatio = 0.72;
        start = addDays(today, -Math.round(durationDays * timeRatio));
        break;
      case "preparation":
        start = addDays(today, rng.int(8, 35));
        break;
      case "signe":
        start = addDays(today, rng.int(45, 100));
        break;
      case "reception":
        reception = addDays(today, -rng.int(2, 9));
        break;
      case "levee_reserves":
        reception = addDays(today, -rng.int(18, 75));
        break;
      case "gpa":
        reception = addDays(today, -[150, 260, 352][idx % 3]!);
        break;
      case "cloture":
        reception = addDays(today, -rng.int(400, 470));
        break;
      default:
        break;
    }
    if (reception) start = addDays(reception, -durationDays - rng.int(0, 12));
    const plannedEnd = start ? addDays(start, durationDays) : null;
    const lateDays = bp.flag === "late" ? (idx % 2 === 0 ? 19 : 27) : 0;
    const forecastEnd = plannedEnd ? addDays(plannedEnd, lateDays) : null;
    const manager = julienProjects.has(idx) ? conducteurs[0]! : conducteurs[1 + (idx % 3)]!;
    const siteManager = karimProjects.has(idx) ? chefs[0]! : chefs[1 + (idx % 5)]!;
    const jitter = () => rng.float(-0.012, 0.012);
    codeSeq++;
    const created = start ? addDays(start, -rng.int(40, 90)) : addDays(today, -rng.int(5, 60));
    const row = push("projects", {
      ...meta(iso(created)),
      code: `CH-${(start ?? created).getUTCFullYear()}-${String(codeSeq).padStart(3, "0")}`,
      name: bp.name, clientId: client.id, quoteId: null, managerId: manager.id, siteManagerId: siteManager.id,
      activity: bp.activity, status: bp.status,
      description: `${bp.name.split("—")[1]?.trim() ?? bp.name} — ${bp.activity === "vrd" ? "travaux de voirie et réseaux divers" : "travaux de bâtiment"} pour ${client.name}.`,
      address: `${rng.int(1, 240)} ${rng.pick(STREETS)}`, city: town.name, postalCode: town.cp,
      lat: round4(town.lat + jitter()) , lng: round4(town.lng + jitter()),
      startDate: start ? iso(start) : null, plannedEndDate: plannedEnd ? iso(plannedEnd) : null,
      forecastEndDate: forecastEnd ? iso(forecastEnd) : null, receptionDate: reception ? iso(reception) : null,
      contractAmount: bp.amount, physicalProgress: 0, retentionRate: 0.05,
      retentionMode: client.kind === "promoteur" && rng.bool(0.5) ? "caution" : "retenue", planImageSeed: rng.int(1, 9999),
    }) as Mutable<RowOf<"projects">>;

    // équipe
    const members: string[] = [];
    if (statusRank[bp.status] >= 3) {
      const crew = rng.pickN(production, rng.int(3, 7));
      if (karimProjects.has(idx) && !crew.includes(employees[14]!)) crew.push(employees[14]!); // Lucas Giraud
      for (const e of crew) {
        members.push(e.id);
        push("projectMembers", { ...meta(row.createdAt), projectId: row.id, employeeId: e.id, role: e.position });
      }
      push("projectMembers", { ...meta(row.createdAt), projectId: row.id, employeeId: siteManager.id, role: "Chef de chantier" });
    }

    // progression temporelle : courbe en S légère
    const endForWork = reception ?? (bp.status === "en_cours" ? today : start ?? today);
    const progressAt = (d: Date) => {
      if (!start || !plannedEnd) return 0;
      const total = daysBetween(start, forecastEnd ?? plannedEnd);
      const x = Math.max(0, Math.min(1, daysBetween(start, d) / total));
      const s = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const raw = 0.25 * x + 0.75 * s;
      if (reception && d >= reception) return 1;
      return Math.min(reception ? 1 : 0.97, raw);
    };
    ctxs.push({
      bp, row, client, lots: [], tasks: [], members, endForWork, revised: bp.amount, progressAt,
      targetMargin: rng.float(0.13, 0.22), consumedRatio: 0,
    });
  });
  const lemoineCtx = ctxs.find((c) => c.client.id === lemoine.id)!;

  // ------------------------------------------------------------------ lots, ouvrages, tâches, jalons
  for (const c of ctxs) {
    const { bp, row } = c;
    const lotsDef = LOTS_BY_ACTIVITY[bp.activity];
    const start = row.startDate ? new Date(row.startDate + "T00:00:00Z") : addDays(today, 60);
    const end = new Date((row.forecastEndDate ?? row.plannedEndDate ?? iso(addMonths(start, bp.months))) + "T00:00:00Z");
    const total = Math.max(30, daysBetween(start, end));
    let cum = 0;
    lotsDef.forEach(([code, name, share], li) => {
      const lot = push("projectLots", { ...meta(row.createdAt), projectId: row.id, code, name, position: li, amount: round2(bp.amount * share) });
      c.lots.push(lot);
      const lotStart = addDays(start, Math.round(total * Math.max(0, cum - share * 0.25)));
      cum += share;
      const lotEnd = addDays(start, Math.round(total * Math.min(1, cum + 0.04)));
      const ouvrages = OUVRAGES_BY_LOT[name] ?? [["Travaux du lot", "fft", 1]];
      const lotDays = Math.max(6, daysBetween(lotStart, lotEnd));
      ouvrages.forEach(([label, unit], oi) => {
        const oStart = addDays(lotStart, Math.round((lotDays * oi) / (ouvrages.length + 1)));
        const oEnd = addDays(lotStart, Math.round((lotDays * (oi + 2)) / (ouvrages.length + 1)));
        const amount = round2(lot.amount / ouvrages.length);
        const unitPrice = priceFor(label) ?? rng.int(40, 400);
        const quantity = unit === "fft" ? 1 : Math.max(1, Math.round((amount / unitPrice) * 10) / 10);
        const ouvrage = push("projectTasks", {
          ...meta(row.createdAt), projectId: row.id, lotId: lot.id, parentId: null, kind: "ouvrage", name: label, position: oi,
          startDate: iso(oStart), endDate: iso(oEnd), progress: 0, plannedHours: round2((amount * 0.32) / 38), actualHours: 0,
          quantity, unit, amount, subcontractorId: null,
        }) as Mutable<RowOf<"projectTasks">>;
        c.tasks.push(ouvrage);
        const segs = TASK_SEGMENTS[bp.activity];
        const span = daysBetween(oStart, oEnd);
        segs.forEach((seg, si) => {
          const tStart = addDays(oStart, Math.round((span * si) / 2.4));
          const tEnd = addDays(oStart, Math.round((span * (si + 1.4)) / 2.4));
          const t = push("projectTasks", {
            ...meta(row.createdAt), projectId: row.id, lotId: lot.id, parentId: ouvrage.id, kind: "tache", name: `${label} — ${seg}`, position: si,
            startDate: iso(tStart), endDate: iso(tEnd), progress: 0, plannedHours: round2((amount * 0.32) / 38 / 2), actualHours: 0,
            quantity: round2(quantity / 2), unit, amount: round2(amount / 2), subcontractorId: null,
          }) as Mutable<RowOf<"projectTasks">>;
          c.tasks.push(t);
        });
      });
    });
    // jalons
    const milestones: [string, Date][] = [
      ["Ordre de service", start],
      ["Livraison béton — plancher principal", addDays(start, Math.round(total * 0.45))],
      ["OPR (opérations préalables à la réception)", addDays(end, -7)],
      ["Réception des travaux", end],
    ];
    milestones.forEach(([name, d], mi) =>
      c.tasks.push(
        push("projectTasks", {
          ...meta(row.createdAt), projectId: row.id, lotId: c.lots[mi === 0 ? 0 : c.lots.length - 1]!.id, parentId: null, kind: "jalon", name,
          position: 100 + mi, startDate: iso(d), endDate: iso(d), progress: 0, plannedHours: null, actualHours: null,
          quantity: null, unit: null, amount: null, subcontractorId: null,
        }) as Mutable<RowOf<"projectTasks">>,
      ),
    );

    // avancement des tâches à date (retard → tâches en cours freinées)
    const lateFactor = bp.flag === "late" ? 0.7 : 1;
    const isDone = statusRank[bp.status] >= 5;
    const notStarted = statusRank[bp.status] <= 3;
    for (const t of c.tasks) {
      if (isDone) t.progress = 1;
      else if (notStarted) t.progress = 0;
      else {
        const s = new Date(t.startDate + "T00:00:00Z");
        const e = new Date(t.endDate + "T00:00:00Z");
        const span = Math.max(1, daysBetween(s, e));
        const x = Math.max(0, Math.min(1, daysBetween(s, today) / span));
        t.progress = round4(x >= 1 ? (bp.flag === "late" && daysBetween(e, today) < 25 ? 0.85 : 1) : x * lateFactor);
      }
      if (t.plannedHours != null) t.actualHours = round2(t.plannedHours * t.progress * (bp.flag === "drift" ? rng.float(1.15, 1.3) : rng.float(0.9, 1.08)));
    }
    // ouvrages = moyenne de leurs tâches
    for (const o of c.tasks.filter((t) => t.kind === "ouvrage")) {
      const children = c.tasks.filter((t) => t.parentId === o.id);
      o.progress = round4(children.reduce((s, t) => s + t.progress, 0) / children.length);
    }
    const ouvr = c.tasks.filter((t) => t.kind === "ouvrage");
    const totalAmount = ouvr.reduce((s, t) => s + (t.amount ?? 0), 0);
    c.row.physicalProgress = round4(ouvr.reduce((s, t) => s + (t.amount ?? 0) * t.progress, 0) / (totalAmount || 1));
    for (const j of c.tasks.filter((t) => t.kind === "jalon")) j.progress = new Date(j.startDate + "T00:00:00Z") <= today && !notStarted ? 1 : 0;
  }

  // ------------------------------------------------------------------ avenants
  for (const c of ctxs.filter((x) => statusRank[x.bp.status] >= 4)) {
    if (!rng.bool(0.45)) continue;
    const n = rng.int(1, 2);
    for (let i = 1; i <= n; i++) {
      const amount = round2(c.bp.amount * rng.float(0.015, 0.06));
      const signed = i === 1 || rng.bool(0.5);
      const date = addDays(new Date(c.row.startDate! + "T00:00:00Z"), rng.int(20, 120));
      push("projectAmendments", {
        ...meta(iso(date)), projectId: c.row.id, number: i,
        title: rng.pick(["Travaux supplémentaires — reprise des fondations", "Modification des réservations techniques", "Plus-value enduit teinté", "Création d'un local technique", "Moins-value sur menuiseries"]),
        amount, status: signed ? "signe" : "envoye", signedAt: signed && date <= today ? iso(date) : null,
      });
      if (signed) c.revised += amount;
    }
  }

  // ------------------------------------------------------------------ budget & coûts réels
  for (const c of ctxs) {
    const rank = statusRank[c.bp.status];
    if (rank < 2) continue;
    const planned = c.revised * (1 - c.targetMargin);
    const p = c.row.physicalProgress;
    let consumed: number;
    if (c.bp.flag === "drift") consumed = Math.min(0.98, p + Math.max(0.105, p * rng.float(0.15, 0.19)));
    else if (rank >= 5) consumed = rng.float(0.91, 1.03);
    else consumed = Math.max(0, p * rng.float(0.93, 1.05));
    if (c === lemoineCtx) consumed = p - 0.07;
    c.consumedRatio = consumed;
    const split = BUDGET_SPLIT[c.bp.activity];
    for (const cat of BUDGET_CATEGORY.values) {
      const plannedCat = round2(planned * split[cat]);
      const actualCat = plannedCat * consumed * rng.float(0.92, 1.08);
      push("projectBudgetLines", {
        ...meta(c.row.createdAt), projectId: c.row.id, category: cat, label: BUDGET_LABELS[cat], plannedAmount: plannedCat,
        committedAmount: round2(Math.min(plannedCat * 1.1, actualCat + plannedCat * (rank === 4 ? rng.float(0.05, 0.15) : 0))),
      });
      if (actualCat <= 0 || !c.row.startDate) continue;
      // ventilation mensuelle selon la courbe d'avancement
      const s = new Date(c.row.startDate + "T00:00:00Z");
      const months: Date[] = [];
      for (let m = endOfMonth(s); m <= endOfMonth(c.endForWork); m = endOfMonth(addDays(m, 1))) months.push(m);
      let prev = 0;
      const weights = months.map((m) => {
        const v = c.progressAt(m > c.endForWork ? c.endForWork : m);
        const w = Math.max(0.01, v - prev);
        prev = v;
        return w;
      });
      const wsum = weights.reduce((a, b) => a + b, 0);
      months.forEach((m, mi) => {
        const amount = round2((actualCat * weights[mi]!) / wsum);
        if (amount < 1) return;
        const d = m > today ? today : m;
        const label = { main_oeuvre: "Heures pointées", materiaux: "Factures matériaux", materiel: "Matériel & locations", sous_traitance: "Situations sous-traitants", frais_divers: "Frais de chantier" }[cat];
        const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(m);
        push("projectCosts", {
          ...meta(iso(d)), projectId: c.row.id, category: cat, date: iso(d), amount, label: `${label} — ${monthLabel}`,
          source: cat === "main_oeuvre" ? "pointage" : cat === "materiaux" ? "facture_fournisseur" : cat === "materiel" ? "location" : cat === "sous_traitance" ? "sous_traitance" : "autre",
        });
      });
    }
  }

  // ------------------------------------------------------------------ devis (120)
  const quoteRows: Mutable<RowOf<"quotes">>[] = [];
  const quoteDateSeq = new Map<number, number>();
  const commercialOwners = [employees[0]!, ...conducteurs];
  const buildQuote = (opts: {
    client: RowOf<"clients">; title: string; status: RowOf<"quotes">["status"]; issue: Date; amount: number;
    projectId?: string | null; lots?: RowOf<"projectLots">[]; tasks?: RowOf<"projectTasks">[]; owner?: string;
  }) => {
    const sentAt = opts.status === "brouillon" ? null : addDays(opts.issue, rng.int(0, 3));
    const signedAt = opts.status === "signe" ? addDays(sentAt ?? opts.issue, rng.int(6, 40)) : null;
    const version = opts.status === "brouillon" ? 1 : rng.pick([1, 1, 1, 2, 2, 3]);
    const q = push("quotes", {
      ...meta(iso(opts.issue)), clientId: opts.client.id, projectId: opts.projectId ?? null, number: "", title: opts.title, status: opts.status,
      currentVersion: version, issueDate: iso(opts.issue), sentAt: sentAt ? iso(sentAt) : null, signedAt: signedAt ? iso(signedAt) : null,
      validUntil: iso(addDays(opts.issue, 90)), totalHt: 0, totalTva: 0, totalTtc: 0, dryCostTotal: 0,
      depositRate: opts.client.kind === "collectivite" || opts.client.kind === "bailleur" ? 0 : rng.pick([0.2, 0.3]),
      ownerId: opts.owner ?? rng.pick(commercialOwners).id, signedByUserId: opts.status === "signe" && opts.client.id === lemoine.id ? DEMO.client.id : null,
    }) as Mutable<RowOf<"quotes">>;
    quoteRows.push(q);
    // lignes
    let pos = 0;
    let ht = 0;
    let tva = 0;
    let dry = 0;
    const vatDefault = opts.client.kind === "particulier" ? 0.1 : 0.2;
    const addLine = (section: string, label: string, unit: string, quantity: number, unitPrice: number, vat: number, libId: string | null) => {
      const unitDry = round2(unitPrice / rng.float(1.22, 1.38));
      push("quoteLines", {
        ...meta(q.createdAt), quoteId: q.id, version, position: pos++, section, libraryItemId: libId, label, unit, quantity,
        unitPrice, unitDryCost: unitDry, vatRate: vat, isOption: false,
      });
      ht += quantity * unitPrice;
      tva += quantity * unitPrice * vat;
      dry += quantity * unitDry;
    };
    if (opts.lots && opts.tasks) {
      for (const lot of opts.lots) {
        for (const o of opts.tasks.filter((t) => t.lotId === lot.id && t.kind === "ouvrage")) {
          const lib = library.find((l) => l.label.toLowerCase().includes(o.name.toLowerCase().split(" ")[0]!));
          const vat = opts.client.kind === "particulier" && lib ? lib.vatRate : vatDefault;
          const qty = o.quantity ?? 1;
          addLine(`${lot.code} — ${lot.name}`, o.name, o.unit ?? "fft", qty, round2((o.amount ?? 0) / qty), vat === 0.2 && opts.client.kind === "particulier" ? 0.1 : vat, lib?.id ?? null);
        }
      }
    } else {
      const items = rng.pickN(library.filter((l) => l.kind === "ouvrage"), rng.int(4, 9));
      const target = opts.amount;
      const shares = items.map(() => rng.float(0.5, 1.5));
      const sum = shares.reduce((a, b) => a + b, 0);
      items.forEach((it, i) => {
        const lineAmount = (target * shares[i]!) / sum;
        const qty = Math.max(1, Math.round((lineAmount / it.salePrice) * 10) / 10);
        addLine(it.category, it.label, it.unit, qty, it.salePrice, opts.client.kind === "particulier" ? (it.vatRate < 0.1 ? it.vatRate : 0.1) : 0.2, it.id);
      });
    }
    q.totalHt = round2(ht);
    q.totalTva = round2(tva);
    q.totalTtc = round2(ht + tva);
    q.dryCostTotal = round2(dry);
    for (let v = 1; v <= version; v++) {
      push("quoteVersions", {
        ...meta(iso(addDays(opts.issue, (v - 1) * 9))), quoteId: q.id, version: v,
        totalHt: round2(q.totalHt * (v === version ? 1 : rng.float(1.03, 1.12))), note: v === 1 ? "Version initiale" : rng.pick(["Ajustement quantités après visite", "Remise commerciale négociée", "Variante enduit teinté"]),
      });
    }
    return q;
  };

  // devis signés liés aux chantiers
  for (const c of ctxs) {
    const rank = statusRank[c.bp.status];
    if (rank < 1) {
      if (c.bp.status === "prospect") {
        buildQuote({ client: c.client, title: c.bp.name, status: "brouillon", issue: addDays(today, -rng.int(2, 12)), amount: c.bp.amount, projectId: c.row.id, lots: c.lots, tasks: c.tasks, owner: c.row.managerId! });
      }
      continue;
    }
    const issue = rank === 1 ? addDays(today, -rng.int(8, 30)) : addDays(new Date(c.row.startDate! + "T00:00:00Z"), -rng.int(50, 110));
    const q = buildQuote({
      client: c.client, title: c.bp.name, status: rank === 1 ? (rng.bool(0.5) ? "relance" : "envoye") : "signe", issue, amount: c.bp.amount,
      projectId: c.row.id, lots: c.lots, tasks: c.tasks, owner: c.row.managerId!,
    });
    if (rank >= 2) c.row.quoteId = q.id;
  }
  // autres devis jusqu'à 120 (dont 10 signés hors chantier)
  const otherStatuses: RowOf<"quotes">["status"][] = [
    ...Array<RowOf<"quotes">["status"]>(10).fill("signe"), ...Array<RowOf<"quotes">["status"]>(37).fill("refuse"),
    ...Array<RowOf<"quotes">["status"]>(16).fill("envoye"), ...Array<RowOf<"quotes">["status"]>(10).fill("relance"),
    ...Array<RowOf<"quotes">["status"]>(6).fill("brouillon"), ...Array<RowOf<"quotes">["status"]>(8).fill("expire"),
  ];
  rng.shuffle(otherStatuses);
  const smallJobs = ["Création d'une terrasse béton", "Reprise de fissures en façade", "Ouverture mur porteur + IPN", "Muret de clôture", "Dalle garage 40 m²", "Rénovation façade maison de ville", "Isolation des combles", "Remplacement des menuiseries", "Mur de soutènement jardin", "Extension 25 m² en parpaing", "Abri de jardin maçonné", "Réfection d'une cour en enrobé", "Création d'un local poubelles", "Rampe d'accès PMR", "Reprise en sous-œuvre"];
  const signedSmall: Mutable<RowOf<"quotes">>[] = [];
  while (quoteRows.length < 120) {
    const status = otherStatuses.pop() ?? "refuse";
    const client = rng.bool(0.65) ? rng.pick(clients.filter((c) => c.kind === "particulier")) : rng.pick(clients);
    const recent = status === "envoye" || status === "relance" || status === "brouillon";
    const issue = addDays(today, -(recent ? rng.int(3, 40) : rng.int(45, 540)));
    const amount = client.kind === "particulier" ? rng.int(6, 95) * 1000 : rng.int(40, 600) * 1000;
    const q = buildQuote({ client, title: rng.pick(smallJobs), status, issue, amount });
    if (status === "signe") signedSmall.push(q);
  }
  // numérotation chronologique D-AAAA-NNNN
  quoteRows.sort((a, b) => a.issueDate.localeCompare(b.issueDate));
  for (const q of quoteRows) {
    const y = Number(q.issueDate.slice(0, 4));
    const n = (quoteDateSeq.get(y) ?? 0) + 1;
    quoteDateSeq.set(y, n);
    q.number = `D-${y}-${String(n).padStart(4, "0")}`;
  }

  // opportunités & appels d'offres
  const OPP_STAGES: RowOf<"opportunities">["stage"][] = ["lead", "lead", "qualification", "qualification", "chiffrage", "chiffrage", "negociation", "gagne", "perdu"];
  for (let i = 0; i < 26; i++) {
    const stage = rng.pick(OPP_STAGES);
    const client = rng.pick(clients);
    push("opportunities", {
      ...meta(iso(addDays(today, -rng.int(2, 200)))), clientId: client.id,
      title: rng.pick([...smallJobs, "Construction de 8 villas", "Réhabilitation d'école", "Parking 120 places", "Bureaux R+2"]),
      stage, amount: client.kind === "particulier" ? rng.int(10, 120) * 1000 : rng.int(80, 1800) * 1000,
      probability: { lead: 0.1, qualification: 0.25, chiffrage: 0.4, negociation: 0.65, gagne: 1, perdu: 0 }[stage],
      source: rng.pick(CLIENT_SOURCES), expectedCloseDate: iso(addDays(today, rng.int(-20, 150))), ownerId: rng.pick(commercialOwners).id,
    });
  }
  const tenderTitles = ["Restructuration du groupe scolaire Paul-Bert", "Réfection voirie avenue des Sports", "Construction d'un centre technique municipal", "Rénovation énergétique de 60 logements", "Création d'un bassin de rétention", "Extension de la médiathèque", "Mise en accessibilité de l'hôtel de ville", "Confortement de berges du Las"];
  tenderTitles.forEach((title, i) => {
    const status: RowOf<"tenders">["status"] = i < 3 ? "en_etude" : i < 5 ? "depose" : i === 5 ? "veille" : i === 6 ? "gagne" : "perdu";
    push("tenders", {
      ...meta(iso(addDays(today, -rng.int(10, 120)))), clientId: rng.pick(clients.filter((c) => c.kind === "collectivite" || c.kind === "bailleur")).id,
      title, reference: `AO-${today.getUTCFullYear()}-${String(31 + i * 7).padStart(3, "0")}`,
      deadline: iso(addDays(today, i === 0 ? 4 : i === 1 ? 2 : i === 2 ? 16 : i === 5 ? 35 : -rng.int(10, 90))),
      status, estimatedAmount: rng.int(200, 2400) * 1000,
      requiredDocuments: [
        { label: "DC1 / DC2", done: true }, { label: "Mémoire technique", done: i > 1 }, { label: "Attestations fiscales & sociales", done: true },
        { label: "Planning prévisionnel", done: i !== 0 }, { label: "DPGF chiffrée", done: i > 2 },
      ],
    });
  });

  // ------------------------------------------------------------------ facturation
  type Inv = Mutable<RowOf<"invoices">>;
  const invoices: Inv[] = [];
  const newInvoice = (o: Omit<RowOf<"invoices">, keyof ReturnType<typeof meta> | "number" | "status" | "amountPaid" | "paidAt" | "reminderLevel" | "lastReminderAt"> & { lines: [string, number, string, number, number][] }) => {
    const { lines, ...rest } = o;
    const inv = push("invoices", {
      ...meta(o.issueDate), ...rest, number: "", status: "emise", amountPaid: 0, paidAt: null, reminderLevel: 0, lastReminderAt: null,
    }) as Inv;
    lines.forEach(([label, quantity, unit, unitPrice, vat], i) =>
      push("invoiceLines", { ...meta(o.issueDate), invoiceId: inv.id, position: i, label, quantity, unit, unitPrice, vatRate: vat, totalHt: round2(quantity * unitPrice) }),
    );
    invoices.push(inv);
    return inv;
  };
  const vatFor = (client: RowOf<"clients">, activity: Activity) =>
    client.kind === "particulier" ? (activity === "renovation_energetique" ? 0.055 : 0.1) : 0.2;

  for (const c of ctxs) {
    if (!c.row.startDate) continue;
    const start = new Date(c.row.startDate + "T00:00:00Z");
    if (start > today) continue;
    const vat = vatFor(c.client, c.bp.activity);
    const terms = c.client.paymentTermsDays;
    const depositRate = c.client.kind === "collectivite" || c.client.kind === "bailleur" ? 0 : c.client.kind === "particulier" ? 0.3 : 0.15;
    let depositLeft = 0;
    const depositTotal = round2(c.revised * depositRate);
    if (depositRate > 0) {
      const d = addDays(start, -rng.int(10, 20));
      newInvoice({
        clientId: c.client.id, projectId: c.row.id, kind: "acompte", label: `Acompte ${Math.round(depositRate * 100)} % à la commande — ${c.bp.name}`,
        issueDate: iso(d), dueDate: iso(addDays(d, Math.min(terms, 15))), totalHt: depositTotal, totalTva: round2(depositTotal * vat), totalTtc: round2(depositTotal * (1 + vat)),
        retentionAmount: 0, depositDeduction: 0, reverseCharge: false, progressStatementId: null,
        lines: [[`Acompte de ${Math.round(depositRate * 100)} % sur marché`, 1, "fft", depositTotal, vat]],
      });
      depositLeft = depositTotal;
    }
    // situations mensuelles
    let prevCum = 0;
    let n = 0;
    const lastMonth = endOfMonth(c.endForWork <= today ? c.endForWork : today);
    for (let m = endOfMonth(start); m <= lastMonth; m = endOfMonth(addDays(m, 1))) {
      if (m > today) break;
      const isLast = c.row.receptionDate && m >= endOfMonth(new Date(c.row.receptionDate + "T00:00:00Z"));
      const ref = c.progressAt(c.endForWork) || 1;
      const progress = isLast ? 1 : Math.min(c.row.physicalProgress, round4((c.row.physicalProgress * c.progressAt(m)) / ref));
      const cum = round2(c.revised * progress);
      const current = round2(cum - prevCum);
      if (current < 500) continue;
      n++;
      const depositDeduction = depositTotal > 0 ? round2(Math.min(depositLeft, current * depositRate)) : 0;
      depositLeft = round2(depositLeft - depositDeduction);
      const ht = round2(current - depositDeduction);
      const retention = c.row.retentionMode === "retenue" ? round2(current * (1 + vat) * 0.05) : 0;
      const issue = addDays(m, rng.int(1, 6));
      if (issue > today) break;
      const kind = isLast ? "finale" : "situation";
      const inv = newInvoice({
        clientId: c.client.id, projectId: c.row.id, kind, label: `${kind === "finale" ? "Décompte final" : `Situation n°${n}`} — ${c.bp.name}`,
        issueDate: iso(issue), dueDate: iso(addDays(issue, terms)), totalHt: ht, totalTva: round2(ht * vat), totalTtc: round2(ht * (1 + vat)),
        retentionAmount: retention, depositDeduction, reverseCharge: false, progressStatementId: null,
        lines: [
          [`Travaux réalisés au ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(m)} (cumul ${Math.round(progress * 100)} %)`, 1, "fft", current, vat],
          ...(depositDeduction > 0 ? ([["Déduction acompte", 1, "fft", -depositDeduction, vat]] as [string, number, string, number, number][]) : []),
        ],
      });
      const st = push("progressStatements", {
        ...meta(iso(issue)), projectId: c.row.id, number: n, periodEnd: iso(m), cumulativeProgress: round4(progress), cumulativeAmount: cum,
        previousAmount: round2(prevCum), currentAmount: current, depositDeduction, retentionAmount: retention, revisionAmount: 0,
        netAmountHt: ht, status: "facturee", invoiceId: inv.id,
      });
      inv.progressStatementId = st.id;
      prevCum = cum;
      if (isLast) break;
    }
    // situation du mois en cours en brouillon pour les chantiers en cours
    if (c.bp.status === "en_cours") {
      const cum = round2(c.revised * c.row.physicalProgress);
      const current = round2(cum - prevCum);
      if (current > 500) {
        const depositDeduction = depositTotal > 0 ? round2(Math.min(depositLeft, current * depositRate)) : 0;
        push("progressStatements", {
          ...meta(T), projectId: c.row.id, number: n + 1, periodEnd: iso(endOfMonth(today)), cumulativeProgress: c.row.physicalProgress,
          cumulativeAmount: cum, previousAmount: round2(prevCum), currentAmount: current, depositDeduction,
          retentionAmount: c.row.retentionMode === "retenue" ? round2(current * (1 + vat) * 0.05) : 0, revisionAmount: 0,
          netAmountHt: round2(current - depositDeduction), status: "brouillon", invoiceId: null,
        });
      }
    }
    // retenue de garantie
    if (c.row.receptionDate) {
      const retained = invoices.filter((i) => i.projectId === c.row.id).reduce((s, i) => s + i.retentionAmount, 0);
      const rec = new Date(c.row.receptionDate + "T00:00:00Z");
      const release = addDays(rec, 365);
      push("retentionGuarantees", {
        ...meta(c.row.receptionDate), projectId: c.row.id, amount: round2(c.row.retentionMode === "caution" ? c.revised * 0.05 * 1.2 : retained),
        mode: c.row.retentionMode, bankGuaranteeRef: c.row.retentionMode === "caution" ? `CB-${rng.int(100000, 999999)}` : null,
        receptionDate: c.row.receptionDate, releaseDate: iso(release),
        status: release <= today ? "liberee" : daysBetween(today, release) <= 30 ? "a_liberer" : "retenue",
      });
    }
  }
  // factures des petits chantiers (devis signés hors chantier) puis travaux divers jusqu'à 300
  for (const q of signedSmall) {
    const client = clients.find((c) => c.id === q.clientId)!;
    const vat = client.kind === "particulier" ? 0.1 : 0.2;
    const d = addDays(new Date(q.signedAt! + "T00:00:00Z"), rng.int(20, 60));
    if (d > today) continue;
    newInvoice({
      clientId: client.id, projectId: null, kind: "finale", label: q.title, issueDate: iso(d), dueDate: iso(addDays(d, client.paymentTermsDays)),
      totalHt: q.totalHt, totalTva: round2(q.totalHt * vat), totalTtc: round2(q.totalHt * (1 + vat)), retentionAmount: 0, depositDeduction: 0,
      reverseCharge: false, progressStatementId: null, lines: [[q.title, 1, "fft", q.totalHt, vat]],
    });
  }
  const divers = ["Dépannage — reprise d'enduit", "Petits travaux de maçonnerie", "Réparation regard EP", "Pose de bordures", "Scellement de garde-corps", "Carottage dalle", "Location mini-pelle avec chauffeur", "Réfection de seuil", "Reprise de dallage fissuré"];
  while (invoices.length < 300) {
    const client = rng.bool(0.7) ? rng.pick(clients.filter((c) => c.kind === "particulier")) : rng.pick(clients);
    const d = addDays(historyStart, rng.int(0, daysBetween(historyStart, today) - 1));
    const amount = rng.int(8, 120) * 50;
    const vat = client.kind === "particulier" ? 0.1 : 0.2;
    const label = rng.pick(divers);
    newInvoice({
      clientId: client.id, projectId: null, kind: "finale", label, issueDate: iso(d), dueDate: iso(addDays(d, client.paymentTermsDays)),
      totalHt: amount, totalTva: round2(amount * vat), totalTtc: round2(amount * (1 + vat)), retentionAmount: 0, depositDeduction: 0,
      reverseCharge: false, progressStatementId: null, lines: [[label, 1, "fft", amount, vat]],
    });
  }
  // un avoir pour la démonstration
  const avoirBase = invoices.find((i) => i.kind === "situation")!;
  newInvoice({
    clientId: avoirBase.clientId, projectId: avoirBase.projectId, kind: "avoir", label: `Avoir sur ${avoirBase.label} — erreur de métré`,
    issueDate: iso(addDays(new Date(avoirBase.issueDate + "T00:00:00Z"), 12)), dueDate: iso(addDays(new Date(avoirBase.issueDate + "T00:00:00Z"), 12)),
    totalHt: 1840, totalTva: 368, totalTtc: 2208, retentionAmount: 0, depositDeduction: 0, reverseCharge: false, progressStatementId: null,
    lines: [["Correction métré enduit façade", 1, "fft", 1840, 0.2]],
  });
  // numérotation légale continue
  invoices.sort((a, b) => a.issueDate.localeCompare(b.issueDate) || a.createdAt.localeCompare(b.createdAt));
  const invSeq = new Map<number, number>();
  for (const inv of invoices) {
    const y = Number(inv.issueDate.slice(0, 4));
    const n = (invSeq.get(y) ?? 0) + 1;
    invSeq.set(y, n);
    inv.number = `${inv.kind === "avoir" ? "AV" : "F"}-${y}-${String(n).padStart(4, "0")}`;
  }
  // encaissements : 12 factures en retard, 2 partiellement payées, le reste payé à échéance si échue
  const due = invoices.filter((i) => i.kind !== "avoir" && new Date(i.dueDate + "T00:00:00Z") < today);
  const lateCandidates = due.filter((i) => daysBetween(i.dueDate, today) <= 75 && i.totalTtc > 2000);
  const late = new Set(rng.pickN(lateCandidates.filter((i) => i.projectId !== lemoineCtx.row.id), 12).map((i) => i.id));
  const partial = new Set(rng.pickN(due.filter((i) => !late.has(i.id) && daysBetween(i.dueDate, today) < 60), 2).map((i) => i.id));
  for (const inv of invoices) {
    const payable = round2(inv.totalTtc - inv.retentionAmount);
    if (inv.kind === "avoir") {
      inv.status = "payee";
      inv.amountPaid = inv.totalTtc;
      inv.paidAt = inv.issueDate;
      continue;
    }
    if (late.has(inv.id)) {
      const lateDays = daysBetween(inv.dueDate, today);
      inv.status = "en_retard";
      inv.reminderLevel = lateDays >= 30 ? 3 : lateDays >= 15 ? 2 : 1;
      inv.lastReminderAt = iso(addDays(new Date(inv.dueDate + "T00:00:00Z"), inv.reminderLevel === 3 ? 30 : inv.reminderLevel === 2 ? 15 : 1));
      continue;
    }
    if (partial.has(inv.id)) {
      inv.status = "partielle";
      inv.amountPaid = round2(payable * 0.5);
      const pd = addDays(new Date(inv.dueDate + "T00:00:00Z"), -2);
      push("payments", { ...meta(iso(pd)), invoiceId: inv.id, amount: inv.amountPaid, paidAt: iso(pd), method: "virement", reference: `VIR-${rng.int(100000, 999999)}` });
      continue;
    }
    if (new Date(inv.dueDate + "T00:00:00Z") < today) {
      const pd = addDays(new Date(inv.dueDate + "T00:00:00Z"), rng.int(-10, 12));
      const paidAt = pd > today ? today : pd;
      inv.status = "payee";
      inv.amountPaid = payable;
      inv.paidAt = iso(paidAt);
      push("payments", {
        ...meta(iso(paidAt)), invoiceId: inv.id, amount: payable, paidAt: iso(paidAt),
        method: rng.pick(["virement", "virement", "virement", "cheque", "lcr"]), reference: `VIR-${rng.int(100000, 999999)}`,
      });
    }
  }

  // ------------------------------------------------------------------ achats
  const poRows: RowOf<"purchaseOrders">[] = [];
  let poSeq = 0;
  const MATERIALS: [string, string, number][] = [
    ["Béton C25/30", "m³", 118], ["Parpaings 20×20×50", "u", 1.42], ["Acier HA façonné", "kg", 1.35], ["Treillis soudé ST25C", "u", 38],
    ["Enduit monocouche", "sac", 11.9], ["Isolant PSE 140 mm", "m²", 21.5], ["Canalisation PVC Ø200", "ml", 14.2], ["Grave 0/31,5", "t", 18.5],
    ["Mortier bâtard", "sac", 6.8], ["Fenêtres PVC 125×135", "u", 385], ["Bordures T2", "ml", 9.8], ["Enrobé BBSG", "t", 92],
  ];
  for (const c of ctxs) {
    if (!c.row.startDate || new Date(c.row.startDate + "T00:00:00Z") > today) continue;
    const s = new Date(c.row.startDate + "T00:00:00Z");
    const span = Math.max(10, daysBetween(s, c.endForWork));
    const count = c.bp.status === "en_cours" ? rng.int(4, 8) : rng.int(3, 6);
    for (let i = 0; i < count; i++) {
      const orderDate = addDays(s, Math.round((span * (i + 0.5)) / count));
      if (orderDate > today) continue;
      const supplier = rng.bool(0.8) ? supplierFor("materiaux") : supplierFor("materiel");
      const lines = rng.pickN(MATERIALS, rng.int(1, 4)).map(([label, unit, price]) => ({ label, unit, price, qty: Math.round(rng.float(5, 400) / (price > 100 ? 20 : 1)) || 1 }));
      const total = round2(lines.reduce((acc, l) => acc + l.qty * l.price, 0));
      const age = daysBetween(orderDate, today);
      const status: RowOf<"purchaseOrders">["status"] = age > 30 ? "facture" : age > 7 ? "livre" : age > 3 ? rng.pick(["livre_partiel", "livre"]) : "envoye";
      poSeq++;
      const po = push("purchaseOrders", {
        ...meta(iso(orderDate)), projectId: c.row.id, supplierId: supplier.id, number: `BC-${orderDate.getUTCFullYear()}-${String(poSeq).padStart(4, "0")}`,
        status, orderDate: iso(orderDate), expectedDate: iso(addDays(orderDate, rng.int(2, 6))), totalHt: total,
      });
      poRows.push(po);
      for (const l of lines) push("purchaseOrderLines", { ...meta(iso(orderDate)), purchaseOrderId: po.id, label: l.label, quantity: l.qty, unit: l.unit, unitPrice: l.price });
      if (status !== "envoye") {
        const dd = addDays(orderDate, rng.int(1, 4));
        const ecart = rng.bool(0.12);
        push("deliveries", {
          ...meta(iso(dd > today ? today : dd)), purchaseOrderId: po.id, projectId: c.row.id, deliveredAt: iso(dd > today ? today : dd),
          status: ecart ? "ecart" : "conforme", notes: ecart ? rng.pick(["2 palettes de parpaings cassées", "Quantité livrée inférieure de 10 %", "Mauvaise référence d'enduit"]) : "RAS — BL signé",
          photoSeed: rng.int(1, 9999),
        });
      }
      if (status === "facture" || (status === "livre" && rng.bool(0.5))) {
        const delta = rng.bool(0.1) ? rng.float(0.025, 0.06) : rng.float(0, 0.012);
        const ht = round2(total * (1 + delta));
        const invDate = addDays(orderDate, rng.int(5, 25));
        if (invDate > today) continue;
        const dueDate = addDays(invDate, supplier.paymentTermsDays);
        push("supplierInvoices", {
          ...meta(iso(invDate)), supplierId: supplier.id, projectId: c.row.id, purchaseOrderId: po.id, number: `${supplier.name.slice(0, 3).toUpperCase()}-${rng.int(10000, 99999)}`,
          invoiceDate: iso(invDate), dueDate: iso(dueDate), totalHt: ht, totalTva: round2(ht * 0.2), totalTtc: round2(ht * 1.2),
          status: delta > 0.02 ? "ecart" : dueDate < today ? "payee" : age < 20 ? "a_valider" : "validee",
          matchDelta: round4(delta), ocrConfidence: round4(rng.float(0.86, 0.99)),
        });
      }
    }
    if (c.bp.status === "en_cours") {
      for (let i = 0; i < rng.int(1, 3); i++) {
        const [label, unit, price] = rng.pick(MATERIALS);
        const qty = rng.int(5, 60);
        push("purchaseRequests", {
          ...meta(iso(addDays(today, -rng.int(0, 6)))), projectId: c.row.id, requestedById: c.row.siteManagerId, label, quantity: qty, unit,
          neededBy: iso(addDays(today, rng.int(1, 8))), estimatedAmount: round2(qty * price), status: rng.pick(["soumise", "soumise", "validee"]), purchaseOrderId: null,
        });
      }
    }
  }
  // stock dépôt
  const STOCK: [string, string, string, number, number, number][] = [
    ["STK-001", "Parpaings 20×20×50", "u", 1.42, 1200, 400], ["STK-002", "Ciment CEM II 35 kg", "sac", 7.9, 80, 40], ["STK-003", "Sable 0/4 (big bag)", "u", 42, 6, 4],
    ["STK-004", "Treillis soudé ST25C", "u", 38, 14, 20], ["STK-005", "Acier HA10 (barre 6 m)", "u", 6.2, 160, 100], ["STK-006", "Planches de coffrage", "m²", 9.5, 85, 50],
    ["STK-007", "Huile de décoffrage 20 L", "u", 48, 3, 4], ["STK-008", "Gants de manutention (lot 12)", "u", 26, 9, 6], ["STK-009", "Casques de chantier", "u", 14, 12, 10],
    ["STK-010", "Disques diamant Ø350", "u", 85, 2, 3], ["STK-011", "Tube PVC Ø100 (4 m)", "u", 18, 30, 15], ["STK-012", "Mortier colle (sac 25 kg)", "sac", 12.4, 45, 20],
    ["STK-013", "Gaines TPC Ø90 (50 m)", "u", 64, 4, 2], ["STK-014", "Bâches de protection", "u", 22, 18, 10], ["STK-015", "Étais métalliques 3 m", "u", 29, 140, 80],
  ];
  for (const [reference, label, unit, cost, qty, min] of STOCK) {
    const item = push("stockItems", {
      ...meta(iso(addMonths(today, -14))), reference, label, unit, quantity: qty, minQuantity: min, unitCost: cost, location: "Dépôt La Garde",
      preferredSupplierId: rng.pick(suppliers.filter((s) => s.category === "negoce")).id,
    });
    for (let i = 0; i < rng.int(2, 5); i++) {
      push("stockMovements", {
        ...meta(), stockItemId: item.id, projectId: rng.bool(0.7) ? rng.pick(ctxs.filter((c) => c.bp.status === "en_cours")).row.id : null,
        kind: rng.pick(["entree", "sortie", "sortie", "retour"]), quantity: rng.int(2, 60), date: iso(addDays(today, -rng.int(1, 60))),
      });
    }
  }

  // ------------------------------------------------------------------ sous-traitance (contrats)
  const contractsBySub = new Map<string, number>();
  let ctSeq = 0;
  for (const c of ctxs.filter((x) => statusRank[x.bp.status] >= 3)) {
    const forced = c === lemoineCtx || c.bp.name.startsWith("Résidence Les Oliviers") || c.bp.name.startsWith("Hôtel Les Voiles") || c.bp.name.startsWith("Résidence Azur");
    const chosen = rng.pickN(subs.slice(1), rng.int(1, 3));
    if (forced) chosen.unshift(subs[0]!);
    for (const s of chosen) {
      ctSeq++;
      const budgetST = ds.projectBudgetLines.find((b) => b.projectId === c.row.id && b.category === "sous_traitance")?.plannedAmount ?? c.revised * 0.1;
      const amount = round2((budgetST / chosen.length) * rng.float(0.85, 1.05));
      const progress = c.row.physicalProgress;
      const status: RowOf<"subcontractContracts">["status"] = statusRank[c.bp.status] >= 5 ? "termine" : c.bp.status === "en_cours" ? "en_cours" : "signe";
      push("subcontractContracts", {
        ...meta(c.row.startDate ?? T), projectId: c.row.id, subcontractorId: s.id, number: `ST-${String(ctSeq).padStart(3, "0")}`,
        scope: `${s.specialty} — ${c.bp.name}`, amount, signedAt: c.row.startDate ? iso(addDays(new Date(c.row.startDate + "T00:00:00Z"), -rng.int(5, 25))) : null,
        status, directPayment: c.client.kind === "collectivite" && amount > 600, retentionRate: 0.05,
        invoicedAmount: round2(amount * progress * rng.float(0.85, 1)), paidAmount: round2(amount * progress * rng.float(0.6, 0.85)),
      });
      contractsBySub.set(s.id, (contractsBySub.get(s.id) ?? 0) + 1);
      // tâches confiées au sous-traitant
      const t = c.tasks.find((x) => x.kind === "ouvrage" && !x.subcontractorId && rng.bool(0.4));
      if (t) t.subcontractorId = s.id;
    }
  }

  // ------------------------------------------------------------------ journal, photos, réserves
  const WEATHER_DEC: WeatherKind[] = ["soleil", "soleil", "soleil", "nuageux", "nuageux", "pluie", "vent"];
  const photoCaptions: Record<PhotoTag, string[]> = {
    avant: ["État existant façade principale", "Terrain avant terrassement", "Existant avant démolition"],
    pendant: ["Ferraillage avant coulage", "Coffrage des voiles", "Pose des réseaux en tranchée", "Coulage de la dalle", "Avancement façade", "Pose de l'isolant"],
    apres: ["Façade terminée", "Ouvrage achevé", "Abords remis en état"],
    reserve: ["Fissure enduit", "Éclat de béton", "Défaut d'alignement bordure", "Joint manquant", "Trace de laitance"],
    securite: ["Garde-corps provisoires en rive", "Balisage de la zone de levage", "Plan de circulation affiché"],
    livraison: ["Livraison béton", "Réception des aciers", "Livraison des menuiseries"],
  };
  const newPhoto = (c: ProjectCtx, date: Date, tag: PhotoTag, opts: { lotId?: string | null; caption?: string; author?: string | null; pairId?: string | null; shared?: boolean } = {}) =>
    push("photos", {
      ...meta(iso(date)), projectId: c.row.id, lotId: opts.lotId ?? rng.pick(c.lots)?.id ?? null, authorId: opts.author ?? c.row.siteManagerId,
      takenAt: ts(iso(date), rng.int(7, 16), rng.int(0, 59)), caption: opts.caption ?? rng.pick(photoCaptions[tag]), tag,
      lat: round4(c.row.lat + rng.float(-0.0008, 0.0008)), lng: round4(c.row.lng + rng.float(-0.0008, 0.0008)), seed: rng.int(1, 99999),
      storagePath: null, sharedWithClient: opts.shared ?? rng.bool(0.4),
      annotations: tag === "reserve" ? [{ x: round4(rng.float(0.25, 0.75)), y: round4(rng.float(0.25, 0.75)), text: "Zone à reprendre" }] : null,
      pairId: opts.pairId ?? null,
    });

  for (const c of ctxs) {
    if (!c.row.startDate || new Date(c.row.startDate + "T00:00:00Z") > today) continue;
    const s = new Date(c.row.startDate + "T00:00:00Z");
    // avant / après
    const before = newPhoto(c, addDays(s, -3), "avant", { shared: true });
    if (statusRank[c.bp.status] >= 5) {
      const after = newPhoto(c, new Date(c.row.receptionDate! + "T00:00:00Z"), "apres", { shared: true, pairId: before.id });
      (before as Mutable<typeof before>).pairId = after.id;
    } else if (c.row.physicalProgress > 0.5) {
      const mid = newPhoto(c, addDays(today, -rng.int(1, 10)), "pendant", { shared: true, pairId: before.id, caption: "Avancement actuel — même point de vue" });
      (before as Mutable<typeof before>).pairId = mid.id;
    }
    // journal de chantier (25 derniers jours ouvrés pour les chantiers en production)
    const inProduction = c.bp.status === "en_cours" || c.bp.status === "reception";
    const from = inProduction ? addDays(today, -36) : addDays(c.endForWork, -20);
    const to = inProduction ? today : c.endForWork;
    const days = workdays(from < s ? s : from, to);
    for (const d of days) {
      // Aucun rapport aujourd'hui sur 3 chantiers (automatisation n°11 : rappel à 18h)
      if (iso(d) === T && (c.bp.flag === "drift" || c === lemoineCtx)) continue;
      if (!inProduction && rng.bool(0.6)) continue;
      const weather = rng.pick(WEATHER_DEC);
      const headcount = Math.max(2, c.members.length - rng.int(0, 2));
      const stop = weather === "vent" && rng.bool(0.3);
      const templates = DAILY_WORK[c.bp.activity]!;
      const work = rng.pick(templates).replace("{n}", String(rng.int(1, 3))).replace("{m}", String(rng.int(6, 48))).replace("{f}", rng.pick(["nord", "sud", "est", "ouest"]));
      const report = push("dailyReports", {
        ...meta(ts(iso(d), 17, rng.int(0, 50))), projectId: c.row.id, date: iso(d), authorId: c.row.siteManagerId, weather,
        temperature: rng.int(6, 16), headcount, hoursTotal: stop ? headcount * 3.5 : headcount * rng.pick([7, 7.5, 8]),
        workDone: stop ? `Arrêt intempéries à 11h (rafales > 60 km/h). ${work}` : work,
        issues: rng.bool(0.22) ? rng.pick(DAILY_ISSUES) : null, isWeatherStop: stop,
        deliveries: rng.bool(0.25) ? rng.pick(["Livraison béton 8 m³ (Unibéton)", "Livraison aciers (Ferroflex)", "Livraison parpaings (Point P)", "Livraison menuiseries"]) : null,
      });
      const nPhotos = rng.int(0, 3);
      for (let i = 0; i < nPhotos; i++) {
        const tag: PhotoTag = rng.bool(0.12) ? "securite" : report.deliveries && i === 0 ? "livraison" : "pendant";
        const ph = newPhoto(c, d, tag, { author: c.row.siteManagerId });
        push("dailyReportPhotos", { ...meta(iso(d)), reportId: report.id, photoId: ph.id });
      }
    }
  }

  // réserves
  const RES_TITLES: [string, string][] = [
    ["Fissure sur enduit façade", "Façade nord"], ["Éclat de béton en nez de dalle", "Escalier B"], ["Joint de dilatation non traité", "Toiture terrasse"],
    ["Défaut de planéité du dallage", "Local technique"], ["Bordure descellée", "Parking visiteurs"], ["Regard EP non conforme (cote)", "Voirie principale"],
    ["Trace de laitance sur menuiserie", "Logement 12"], ["Garde-corps à recaler", "Balcon R+2"], ["Étanchéité à reprendre en relevé", "Toiture terrasse"],
    ["Seuil de porte-fenêtre trop haut", "Séjour RDC"], ["Enrobé fissuré", "Accès pompiers"], ["Appui de fenêtre ébréché", "Chambre 2"],
    ["Peinture façade à reprendre (coulures)", "Façade sud"], ["Bouche VMC non fixée", "Cuisine"], ["Isolant apparent en pied de façade", "Façade est"],
  ];
  for (const c of ctxs.filter((x) => ["reception", "levee_reserves", "gpa", "cloture"].includes(x.bp.status))) {
    const rec = new Date(c.row.receptionDate! + "T00:00:00Z");
    const count = c.bp.status === "reception" ? rng.int(6, 10) : c.bp.status === "levee_reserves" ? rng.int(8, 14) : rng.int(3, 6);
    const contracts = ds.subcontractContracts.filter((k) => k.projectId === c.row.id);
    for (let i = 1; i <= count; i++) {
      const [title, location] = rng.pick(RES_TITLES);
      const toSub = contracts.length > 0 && rng.bool(0.45);
      const contract = toSub ? rng.pick(contracts) : null;
      const sub = contract ? subs.find((s) => s.id === contract.subcontractorId)! : null;
      const dueDate = addDays(rec, rng.int(15, 60));
      let status: RowOf<"reservationsPunchlist">["status"];
      if (c.bp.status === "gpa" || c.bp.status === "cloture") status = "levee";
      else if (c.bp.status === "reception") status = rng.pick(["ouverte", "ouverte", "en_cours"]);
      else status = rng.pick(["ouverte", "en_cours", "levee", "levee"]);
      const ph = newPhoto(c, rec, "reserve", { caption: title, shared: true });
      push("reservationsPunchlist", {
        ...meta(c.row.receptionDate!), projectId: c.row.id, lotId: rng.pick(c.lots).id, number: i, title, description: `${title} — constaté lors des OPR.`,
        location, planX: round4(rng.float(0.1, 0.9)), planY: round4(rng.float(0.12, 0.88)),
        responsibleType: sub ? "sous_traitant" : "interne", responsibleName: sub ? sub.name : empName(c.row.siteManagerId),
        subcontractorId: sub?.id ?? null, dueDate: iso(dueDate), status, photoId: ph.id,
        liftedAt: status === "levee" ? iso(addDays(rec, rng.int(5, Math.max(6, Math.min(90, daysBetween(rec, today)))))) : null,
      });
    }
  }

  // ------------------------------------------------------------------ QSE
  let dictSeq = 0;
  for (const c of ctxs.filter((x) => statusRank[x.bp.status] >= 3)) {
    const d = c.row.startDate ? addDays(new Date(c.row.startDate + "T00:00:00Z"), -rng.int(10, 30)) : today;
    push("safetyDocuments", { ...meta(iso(d)), projectId: c.row.id, kind: "ppsps", title: `PPSPS — ${c.bp.name}`, version: rng.int(1, 3), issuedAt: iso(d), status: c.bp.status === "preparation" ? "brouillon" : "diffuse" });
    if (c.client.kind === "professionnel" || c.bp.name.includes("Clinique") || c.bp.name.includes("Hôtel")) {
      push("safetyDocuments", { ...meta(iso(d)), projectId: c.row.id, kind: "plan_prevention", title: `Plan de prévention — site occupé`, version: 1, issuedAt: iso(d), status: "diffuse" });
    }
    if (c.revised > 800_000) {
      push("safetyDocuments", { ...meta(iso(d)), projectId: c.row.id, kind: "pgc", title: "PGC — coordonnateur SPS niveau 2", version: 1, issuedAt: iso(addDays(d, -20)), status: "diffuse" });
    }
    if (["vrd", "gros_oeuvre", "ouvrage_art"].includes(c.bp.activity)) {
      for (const [operator, network] of rng.pickN([["Enedis", "Électricité HTA/BT"], ["GRDF", "Gaz"], ["Veolia Eau", "Eau potable"], ["Orange", "Télécom"], ["Métropole TPM", "Assainissement"]] as const, rng.int(2, 3))) {
        dictSeq++;
        const sent = addDays(d, -rng.int(5, 20));
        const validUntil = addDays(sent, 90);
        push("dictRequests", {
          ...meta(iso(sent)), projectId: c.row.id, reference: `DICT-${sent.getUTCFullYear()}-${String(4800 + dictSeq)}`, operator, network, sentAt: iso(sent),
          status: c.bp.status === "preparation" && rng.bool(0.5) ? "en_attente" : validUntil < today ? "expiree" : rng.pick(["recue", "recue", "reserve"]),
          validUntil: iso(validUntil), notes: rng.bool(0.3) ? "Réseau à moins de 1,5 m : terrassement manuel imposé." : null,
        });
      }
    }
  }
  const pontDuLas = ctxs.find((c) => c.bp.flag === "accident")!;
  const victim = pontDuLas.members.length ? employees.find((e) => e.id === pontDuLas.members[0])! : production[0]!;
  push("incidents", {
    ...meta(iso(addDays(today, -9))), projectId: pontDuLas.row.id, kind: "accident", severity: "moyen", occurredAt: ts(iso(addDays(today, -9)), 10, 40),
    description: "Chute de plain-pied lors de la manutention d'une banche : entorse de la cheville droite. Prise en charge par les pompiers.",
    victimEmployeeId: victim.id, lostDays: 12, witnesses: [empName(pontDuLas.row.siteManagerId), empName(pontDuLas.members[1])].filter(Boolean),
    status: "en_analyse", declaredToCpamAt: iso(addDays(today, -8)),
  });
  (victim as Mutable<typeof victim>).status = "arret";
  push("absences", { ...meta(iso(addDays(today, -9))), employeeId: victim.id, kind: "accident_travail", startDate: iso(addDays(today, -9)), endDate: iso(addDays(today, 3)), status: "validee" });
  const pastAccidents: [number, string, number][] = [[150, "Coupure profonde à la main lors d'une découpe de treillis.", 6], [340, "Lumbago en manutention de parpaings.", 9]];
  for (const [ago, description, lost] of pastAccidents) {
    const c = rng.pick(ctxs.filter((x) => x.row.startDate && daysBetween(x.row.startDate, iso(addDays(today, -ago))) > 0));
    push("incidents", {
      ...meta(iso(addDays(today, -ago))), projectId: c.row.id, kind: "accident", severity: "leger", occurredAt: ts(iso(addDays(today, -ago)), 14, 10),
      description, victimEmployeeId: rng.pick(production).id, lostDays: lost, witnesses: [rng.pick(chefs).firstName], status: "clos", declaredToCpamAt: iso(addDays(today, -ago + 1)),
    });
  }
  const NEAR = ["Chute d'un outil depuis l'échafaudage, zone balisée — aucun blessé.", "Recul d'un camion sans guide, piéton évité de justesse.", "Garde-corps provisoire déposé sans remplacement.", "Câble électrique endommagé par la mini-pelle.", "Trappe de trémie non protégée.", "Élingue usée détectée avant levage."];
  for (const description of NEAR) {
    const c = rng.pick(ctxs.filter((x) => x.bp.status === "en_cours"));
    const ago = rng.int(3, 200);
    push("incidents", {
      ...meta(iso(addDays(today, -ago))), projectId: c.row.id, kind: "presqu_accident", severity: "leger", occurredAt: ts(iso(addDays(today, -ago)), rng.int(8, 16)),
      description, victimEmployeeId: null, lostDays: 0, witnesses: [empName(c.row.siteManagerId)], status: ago > 20 ? "clos" : "en_analyse", declaredToCpamAt: null,
    });
  }
  const TALKS = ["Travail en hauteur et protections collectives", "Risques liés aux engins et angles morts", "Port des EPI et protections auditives", "Manutention manuelle — gestes et postures", "Coactivité avec les sous-traitants", "Risque électrique et DICT", "Fortes chaleurs / intempéries", "Rangement et propreté du chantier"];
  for (const c of ctxs.filter((x) => x.bp.status === "en_cours")) {
    for (let w = 0; w < 8; w++) {
      const d = addDays(today, -7 * w - ((today.getUTCDay() + 6) % 7));
      if (c.row.startDate && iso(d) < c.row.startDate) continue;
      push("safetyTalks", {
        ...meta(iso(d)), projectId: c.row.id, date: iso(d), topic: TALKS[(w + c.row.code.length) % TALKS.length]!, animatorId: c.row.siteManagerId,
        attendees: c.members.filter(() => rng.bool(0.9)).map((employeeId) => ({ employeeId, signedAt: ts(iso(d), 7, rng.int(30, 50)) })),
      });
    }
  }

  // ------------------------------------------------------------------ documents (GED)
  const docUploader = [DEMO.conducteur.id, DEMO.compta.id, DEMO.dirigeant.id];
  const addDoc = (projectId: string | null, folder: RowOf<"documents">["folder"], name: string, date: string, tags: string[], shared = false) => {
    const versions = rng.bool(0.25) ? 2 : 1;
    const doc = push("documents", {
      ...meta(date), projectId, folder, name, mimeType: name.endsWith(".dwg") ? "application/acad" : "application/pdf", sizeKb: rng.int(120, 9800),
      tags, currentVersion: versions, uploadedById: rng.pick(docUploader), sharedWithClient: shared, ocrText: null,
    });
    for (let v = 1; v <= versions; v++) push("documentVersions", { ...meta(date), documentId: doc.id, version: v, storagePath: `documents/${doc.id}/v${v}/${name}`, note: v === 1 ? "Version initiale" : "Indice B — mise à jour" });
  };
  for (const c of ctxs.filter((x) => statusRank[x.bp.status] >= 2)) {
    const d = c.row.startDate ? iso(addDays(new Date(c.row.startDate + "T00:00:00Z"), -rng.int(15, 40))) : T;
    const code = c.row.code;
    addDoc(c.row.id, "plans", `${code}_plan_masse_indB.pdf`, d, ["plan", "architecte"], true);
    addDoc(c.row.id, "plans", `${code}_plans_niveaux.pdf`, d, ["plan"], true);
    if (c.bp.activity !== "renovation_energetique") addDoc(c.row.id, "plans", `${code}_plans_coffrage_BET.pdf`, d, ["plan", "structure"]);
    addDoc(c.row.id, "cctp", `${code}_CCTP_lot_GO.pdf`, d, ["marché"]);
    addDoc(c.row.id, "dpgf", `${code}_DPGF.pdf`, d, ["marché", "prix"]);
    addDoc(c.row.id, "administratif", `${code}_ordre_de_service.pdf`, d, ["OS"], true);
    addDoc(c.row.id, "administratif", `${code}_acte_engagement.pdf`, d, ["marché"]);
    if (c.row.receptionDate) {
      addDoc(c.row.id, "pv", `${code}_PV_reception${c.bp.status === "reception" || c.bp.status === "levee_reserves" ? "_avec_reserves" : ""}.pdf`, c.row.receptionDate, ["réception"], true);
      if (statusRank[c.bp.status] >= 6) {
        addDoc(c.row.id, "doe", `${code}_DOE_fiches_techniques.pdf`, c.row.receptionDate, ["DOE"], true);
        addDoc(c.row.id, "doe", `${code}_DOE_plans_recolement.pdf`, c.row.receptionDate, ["DOE", "plan"], true);
      }
    }
  }
  for (const [name, tags] of [["Kbis_Batisud_Construction.pdf", ["légal"]], ["Attestation_decennale_SMABTP.pdf", ["assurance"]], ["Attestation_RC_pro.pdf", ["assurance"]], ["Certificat_Qualibat_2112.pdf", ["qualification"]], ["Certificat_RGE_Qualibat.pdf", ["qualification", "RGE"]], ["Attestation_URSSAF_Batisud.pdf", ["social"]], ["Document_unique_EvRP.pdf", ["sécurité"]]] as const) {
    addDoc(null, "entreprise", name, iso(addDays(today, -rng.int(10, 200))), [...tags]);
  }

  // ------------------------------------------------------------------ matériel
  const activeCtx = ctxs.filter((c) => c.bp.status === "en_cours");
  EQUIPMENT.forEach(([code, name, category, brand, model, dailyCost], i) => {
    const vgpOverdue = code === "LEV-03" || code === "ENG-03";
    const assigned = !vgpOverdue && rng.bool(0.7);
    const project = assigned ? rng.pick(activeCtx) : null;
    const eq = push("equipment", {
      ...meta(iso(addMonths(today, -rng.int(12, 96)))), code, name, category, brand, model, serialNumber: `${brand.slice(0, 3).toUpperCase()}${rng.int(100000, 999999)}`,
      status: vgpOverdue ? "maintenance" : i === 21 ? "hors_service" : assigned ? "affecte" : "disponible", currentProjectId: project?.row.id ?? null,
      hourMeter: category === "engin" || category === "levage" ? rng.int(800, 9000) : null, mileage: category === "vehicule" ? rng.int(12000, 240000) : null,
      dailyCost, purchaseDate: iso(addMonths(today, -rng.int(12, 96))),
    });
    if (category === "engin" || category === "levage") {
      const due = vgpOverdue ? addDays(today, -rng.int(4, 20)) : addDays(today, rng.int(-150, 170));
      const overdueOk = due < today && !vgpOverdue;
      push("equipmentMaintenance", {
        ...meta(), equipmentId: eq.id, kind: "vgp", dueDate: iso(overdueOk ? addDays(due, 180) : due), doneDate: null, cost: null,
        provider: rng.pick(["Bureau Veritas", "Apave", "Socotec"]), notes: vgpOverdue ? "VGP dépassée — engin immobilisé" : null,
      });
      push("equipmentMaintenance", {
        ...meta(), equipmentId: eq.id, kind: "vgp", dueDate: iso(addDays(due, -180)), doneDate: iso(addDays(due, -182)), cost: rng.int(140, 420),
        provider: rng.pick(["Bureau Veritas", "Apave", "Socotec"]), notes: "RAS",
      });
    }
    push("equipmentMaintenance", {
      ...meta(), equipmentId: eq.id, kind: category === "vehicule" ? "controle_technique" : "entretien", dueDate: iso(addDays(today, rng.int(5, 200))), doneDate: null,
      cost: null, provider: category === "vehicule" ? "Dekra" : "Atelier interne", notes: null,
    });
    if (project) push("equipmentBookings", { ...meta(), equipmentId: eq.id, projectId: project.row.id, startDate: iso(addDays(today, -rng.int(5, 40))), endDate: iso(addDays(today, rng.int(3, 45))) });
  });
  const locSuppliers = suppliers.filter((s) => s.category === "location");
  const RENTALS: [string, number, number][] = [["Grue mobile 35 T (avec grutier)", 2, 980], ["Nacelle articulée 16 m", 9, 165], ["Pelle 21 T", 18, 420], ["Rouleau compacteur V3", -4, 230], ["Bungalow chantier 15 m²", 60, 22]];
  for (const [label, daysLeft, rate] of RENTALS) {
    const c = rng.pick(activeCtx);
    push("rentals", {
      ...meta(), label, supplierId: rng.pick(locSuppliers).id, projectId: c.row.id, startDate: iso(addDays(today, -rng.int(10, 60))), endDate: iso(addDays(today, daysLeft)),
      dailyRate: rate, status: daysLeft < 0 ? "rendue" : "en_cours",
    });
  }

  // ------------------------------------------------------------------ pointages (4 dernières semaines), notes de frais
  const weekStart = addDays(today, -((today.getUTCDay() + 6) % 7));
  for (const e of production.filter((x) => x.status === "actif")) {
    const projectIds = ctxs.filter((c) => c.members.includes(e.id) && c.bp.status === "en_cours").map((c) => c.row.id);
    if (projectIds.length === 0) continue;
    for (const d of workdays(addDays(today, -28), addDays(today, -1))) {
      const ot = rng.bool(0.1) ? rng.pick([1, 1.5, 2]) : 0;
      push("timeEntries", {
        ...meta(ts(iso(d), 17)), employeeId: e.id, projectId: rng.pick(projectIds), date: iso(d), hours: 7, overtimeHours: ot, mealAllowance: true,
        travelZone: `Zone ${rng.int(1, 5)}`, weatherStop: false, status: d < weekStart ? "valide" : "saisi",
      });
    }
  }
  const EXPENSES: [string, string, number][] = [["Repas client chantier", "Restaurant", 64.5], ["Péage A50 + parking", "Déplacement", 18.4], ["Carburant fourgon", "Carburant", 86.2], ["Petit outillage (Würth)", "Fournitures", 42.9], ["Hôtel Draguignan (1 nuit)", "Hébergement", 89]];
  for (let i = 0; i < 16; i++) {
    const [label, category, base] = rng.pick(EXPENSES);
    const amount = round2(base * rng.float(0.8, 1.3));
    push("expenseReports", {
      ...meta(), employeeId: rng.pick([...chefs, ...conducteurs]).id, projectId: rng.pick(activeCtx).row.id, date: iso(addDays(today, -rng.int(1, 45))),
      label, category, amount, vatAmount: round2(amount / 6), status: rng.pick(["soumise", "validee", "remboursee", "remboursee"]),
    });
  }
  for (let i = 0; i < 6; i++) {
    const s = addDays(today, rng.int(-20, 40));
    push("absences", { ...meta(), employeeId: rng.pick(production).id, kind: rng.pick(["conges", "conges", "formation", "maladie"]), startDate: iso(s), endDate: iso(addDays(s, rng.int(1, 10))), status: rng.pick(["demandee", "validee", "validee"]) });
  }

  // ------------------------------------------------------------------ fiches finales : tâches & projets
  for (const c of ctxs) {
    c.row.contractAmount = c.bp.amount;
  }

  // ------------------------------------------------------------------ journal d'activité
  const userForEmployee = (empId: string | null | undefined) => employees.find((e) => e.id === empId)?.userId ?? null;
  const log = (projectId: string | null, at: string, table: string, entityId: string | null, actor: string, summary: string, actorId: string | null = null) =>
    push("activityLog", {
      id: rng.uuid(), companyId: COMPANY_ID, actorId, entityTable: table, entityId, projectId, action: "custom",
      diff: { actor }, summary, createdAt: at.length === 10 ? ts(at, rng.int(8, 18), rng.int(0, 59)) : at,
    });
  for (const c of ctxs) {
    const conductor = empName(c.row.managerId);
    log(c.row.id, c.row.createdAt, "projects", c.row.id, conductor, `a créé le chantier ${c.row.code}.`, userForEmployee(c.row.managerId));
    const q = quoteRows.find((x) => x.id === c.row.quoteId);
    if (q?.signedAt) log(c.row.id, q.signedAt, "quotes", q.id, c.client.name, `a signé le devis ${q.number} (${Math.round(q.totalHt).toLocaleString("fr-FR")} € HT).`);
    if (c.row.startDate && c.row.startDate <= T) log(c.row.id, c.row.startDate, "projects", c.row.id, conductor, "a passé le chantier en « En cours » (ordre de service).", userForEmployee(c.row.managerId));
    if (c.row.receptionDate) log(c.row.id, c.row.receptionDate, "projects", c.row.id, conductor, `a prononcé la réception des travaux${c.bp.status === "reception" || c.bp.status === "levee_reserves" ? " avec réserves" : ""}.`, userForEmployee(c.row.managerId));
  }
  for (const inv of invoices.filter((i) => i.projectId)) log(inv.projectId, inv.issueDate, "invoices", inv.id, "Sandrine Morel", `a émis la facture ${inv.number} (${inv.label.split(" — ")[0]}).`, DEMO.compta.id);
  for (const p of ds.payments) {
    const inv = invoices.find((i) => i.id === p.invoiceId)!;
    if (inv.projectId) log(inv.projectId, p.paidAt, "payments", p.id, "Aurélie Colin", `a rapproché le paiement de ${inv.number}.`);
  }
  for (const r of ds.dailyReports) {
    const c = ctxs.find((x) => x.row.id === r.projectId)!;
    log(r.projectId, r.createdAt, "daily_reports", r.id, empName(r.authorId), `a publié le rapport journalier — ${r.headcount} compagnons.`, userForEmployee(r.authorId));
    if (r.isWeatherStop) log(c.row.id, r.createdAt, "daily_reports", r.id, empName(r.authorId), "a déclaré un arrêt intempéries.", userForEmployee(r.authorId));
  }
  for (const a of ds.projectAmendments) log(a.projectId, a.createdAt, "project_amendments", a.id, "Julien Ferrand", `a ${a.status === "signe" ? "fait signer" : "envoyé"} l'avenant n°${a.number} — ${a.title}.`);
  for (const r of ds.reservationsPunchlist) {
    log(r.projectId, r.createdAt, "reservations_punchlist", r.id, "Julien Ferrand", `a ouvert la réserve n°${r.number} — ${r.title}.`);
    if (r.liftedAt) log(r.projectId, r.liftedAt, "reservations_punchlist", r.id, r.responsibleName, `a levé la réserve n°${r.number}.`);
  }
  for (const inc of ds.incidents) if (inc.projectId) log(inc.projectId, inc.occurredAt, "incidents", inc.id, "Karim Benali", `a déclaré un ${inc.kind === "accident" ? "accident du travail" : "presqu'accident"}.`);
  for (const d of ds.deliveries) if (d.projectId && d.status === "ecart") log(d.projectId, d.createdAt, "deliveries", d.id, "Karim Benali", `a signalé un écart à la livraison : ${d.notes}.`);
  ds.activityLog.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return ds;
}
