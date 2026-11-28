// The Alder Household — November 2026 ledger.
// One source of truth: every figure the site shows is computed from this file.
// Amounts are dollars. Dates are ISO days in November 2026; "today" is Nov 28.

export const HOUSEHOLD = {
  name: "The Alder Household",
  month: "November 2026",
  today: "2026-11-28",
  members: [
    { name: "Mara Alder", role: "Mum" },
    { name: "Tomas Alder", role: "Dad" },
    { name: "June Alder", role: "Daughter, 9" },
    { name: "Milo Alder", role: "Son, 6" },
  ],
};

// kind: "in" = money arriving, "out" = spending, "aside" = moved to savings
// (a move between the family's own pots is not spending).
export const MOVEMENTS = [
  { id: "m01", date: "2026-11-01", what: "Salary — Mara", cat: "Income", kind: "in", amount: 5200.0 },
  { id: "m02", date: "2026-11-01", what: "Rent", cat: "Housing", kind: "out", amount: 1800.0 },
  { id: "m03", date: "2026-11-02", what: "Weekly shop — market", cat: "Food", kind: "out", amount: 96.4 },
  { id: "m04", date: "2026-11-02", what: "To emergency fund", cat: "Savings", kind: "aside", amount: 500.0 },
  { id: "m05", date: "2026-11-03", what: "Fuel", cat: "Transport", kind: "out", amount: 42.0 },
  { id: "m06", date: "2026-11-04", what: "Bus passes — Mara & Tomas", cat: "Transport", kind: "out", amount: 68.0 },
  { id: "m07", date: "2026-11-05", what: "Weekly shop — supermarket", cat: "Food", kind: "out", amount: 54.2 },
  { id: "m08", date: "2026-11-05", what: "School lunches — June & Milo", cat: "Kids", kind: "out", amount: 86.0 },
  { id: "m09", date: "2026-11-06", what: "Pharmacy", cat: "Health", kind: "out", amount: 28.4 },
  { id: "m10", date: "2026-11-07", what: "Freelance — Tomas", cat: "Income", kind: "in", amount: 640.0 },
  { id: "m11", date: "2026-11-08", what: "Cinema — family night", cat: "Fun", kind: "out", amount: 34.0 },
  { id: "m12", date: "2026-11-09", what: "Weekly shop — market", cat: "Food", kind: "out", amount: 128.75 },
  { id: "m13", date: "2026-11-10", what: "Electric bill", cat: "Utilities", kind: "out", amount: 132.0 },
  { id: "m14", date: "2026-11-11", what: "Internet", cat: "Utilities", kind: "out", amount: 79.0 },
  { id: "m15", date: "2026-11-12", what: "Weekly shop — supermarket", cat: "Food", kind: "out", amount: 61.3 },
  { id: "m16", date: "2026-11-13", what: "Streaming", cat: "Fun", kind: "out", amount: 15.99 },
  { id: "m17", date: "2026-11-14", what: "Energy provider refund", cat: "Income", kind: "in", amount: 120.0 },
  { id: "m18", date: "2026-11-15", what: "Fuel", cat: "Transport", kind: "out", amount: 38.5 },
  { id: "m19", date: "2026-11-16", what: "Weekly shop — market", cat: "Food", kind: "out", amount: 88.9 },
  { id: "m20", date: "2026-11-16", what: "To holiday fund", cat: "Savings", kind: "aside", amount: 200.0 },
  { id: "m21", date: "2026-11-17", what: "Water", cat: "Utilities", kind: "out", amount: 64.0 },
  { id: "m22", date: "2026-11-18", what: "School shoes — Milo", cat: "Kids", kind: "out", amount: 59.99 },
  { id: "m23", date: "2026-11-19", what: "Books — June", cat: "Fun", kind: "out", amount: 27.5 },
  { id: "m24", date: "2026-11-20", what: "Weekly shop — supermarket", cat: "Food", kind: "out", amount: 142.1 },
  { id: "m25", date: "2026-11-21", what: "Dentist — Mara", cat: "Health", kind: "out", amount: 95.0 },
  { id: "m26", date: "2026-11-22", what: "Parking", cat: "Transport", kind: "out", amount: 12.0 },
  { id: "m27", date: "2026-11-23", what: "Swimming lessons", cat: "Kids", kind: "out", amount: 45.0 },
  { id: "m28", date: "2026-11-24", what: "Weekly shop — market", cat: "Food", kind: "out", amount: 73.45 },
  { id: "m29", date: "2026-11-26", what: "Board game — family night", cat: "Fun", kind: "out", amount: 42.0 },
  { id: "m30", date: "2026-11-27", what: "Weekly shop — supermarket", cat: "Food", kind: "out", amount: 49.8 },
];

// Monthly plan per category. "Savings" is a plan to set aside, not a spending cap.
export const BUDGETS = [
  { cat: "Housing", planned: 1800 },
  { cat: "Food", planned: 720 },
  { cat: "Transport", planned: 340 },
  { cat: "Utilities", planned: 260 },
  { cat: "Fun", planned: 220 },
  { cat: "Health", planned: 180 },
  { cat: "Kids", planned: 300 },
  { cat: "Savings", planned: 800 },
];

// Recurring bills. paid is the state at "today" (Nov 28).
export const BILLS = [
  { id: "b1", name: "Rent", amount: 1800, due: "2026-11-01", paid: true },
  { id: "b2", name: "Gym", amount: 45, due: "2026-11-08", paid: true },
  { id: "b3", name: "Electric", amount: 132, due: "2026-11-12", paid: true },
  { id: "b4", name: "Internet", amount: 79, due: "2026-11-15", paid: true },
  { id: "b5", name: "Water", amount: 64, due: "2026-11-18", paid: true },
  { id: "b6", name: "Phone", amount: 96, due: "2026-11-20", paid: true },
  { id: "b7", name: "Home insurance", amount: 210, due: "2026-11-25", paid: true },
  { id: "b8", name: "Car insurance", amount: 118, due: "2026-11-28", paid: false },
];

export const GOALS = [
  { id: "g1", name: "Emergency fund", target: 6000, saved: 4120, note: "Six months of rent and bills" },
  { id: "g2", name: "Summer holiday", target: 1500, saved: 860, note: "Two weeks by the coast" },
  { id: "g3", name: "New bikes", target: 900, saved: 235, note: "One each for June and Milo" },
];

// Payoff time is computed in app.js from balance, APR and monthly payment.
export const DEBTS = [
  { id: "d1", name: "Credit card", balance: 1240, apr: 19.9, payment: 120 },
  { id: "d2", name: "Student loan — Tomas", balance: 3800, apr: 5.4, payment: 145 },
];

// Finished months; November is live and computed from MOVEMENTS.
export const HISTORY = [
  { month: "Jun", income: 5740, spent: 3420 },
  { month: "Jul", income: 5890, spent: 3610 },
  { month: "Aug", income: 5710, spent: 3380 },
  { month: "Sep", income: 6020, spent: 3590 },
  { month: "Oct", income: 5880, spent: 3470 },
];

export const CATEGORIES = ["Housing", "Food", "Transport", "Utilities", "Fun", "Health", "Kids"];
