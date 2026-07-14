(function () {
// ============================================================
// SAMPLE DATA — entirely fictitious, for demo purposes only.
// No client names, real figures, or proprietary methodology
// are represented here. Swap this file for your own data
// source (CSV import, API, Google Sheet, etc).
// ============================================================

// -----------------------------------------------------------
// EDIT THIS to match your firm's actual milestone naming.
// The stepper on the dashboard is generated directly from this
// list — order matters (left -> right), nothing else needs to
// change if you rename or add/remove a stage.
// -----------------------------------------------------------
const MILESTONE_STAGES = [
  "Planning",
  "Fieldwork",
  "Manager Review",
  "Partner Review",
  "Wrap-up",
];

// Two separate pools so "manager" and "staff" are never the same
// person on a given item — edit freely to match your team roster.
const MANAGERS = ["R. Tan", "A. Kumar", "M. Chen"];
const STAFF = ["J. Lim", "S. Wu", "K. Ong", "D. Ho"];

const SECTIONS = [
  { code: "1000", name: "Cash & Equivalents" },
  { code: "1200", name: "Accounts Receivable" },
  { code: "1400", name: "Inventory" },
  { code: "1600", name: "Property, Plant & Equipment" },
  { code: "2000", name: "Accounts Payable" },
  { code: "2400", name: "Accrued Liabilities" },
  { code: "3000", name: "Revenue" },
  { code: "3200", name: "Payroll & Benefits" },
  { code: "4000", name: "Tax Provision" },
  { code: "4400", name: "Related Party Transactions" },
];

const STATUS = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  READY_FOR_REVIEW: "Ready for review",
  CLEARED: "Cleared",
};

// Deterministic pseudo-random so the demo looks the same every load
function seeded(i) {
  const x = Math.sin(i * 999) * 10000;
  return x - Math.floor(x);
}

function stageForCompletion(pct) {
  const idx = Math.min(MILESTONE_STAGES.length - 1, Math.floor(pct / (100 / MILESTONE_STAGES.length)));
  return MILESTONE_STAGES[idx];
}

const WORKPAPERS = SECTIONS.flatMap((section, sIdx) => {
  const count = 2 + (sIdx % 3); // 2-4 workpapers per section
  return Array.from({ length: count }, (_, wIdx) => {
    const i = sIdx * 10 + wIdx;
    const r = seeded(i + 1);
    const completion =
      r < 0.15 ? 0 : r < 0.45 ? Math.round(20 + seeded(i + 2) * 50) : r < 0.8 ? 100 : Math.round(70 + seeded(i + 3) * 25);
    let status = STATUS.IN_PROGRESS;
    if (completion === 0) status = STATUS.NOT_STARTED;
    else if (completion >= 100) status = seeded(i + 4) > 0.4 ? STATUS.CLEARED : STATUS.READY_FOR_REVIEW;
    return {
      ref: `WP-${section.code}.${wIdx + 1}`,
      section: section.name,
      title: [
        "Lead schedule & tie-out",
        "Substantive testing sample",
        "Cut-off procedures",
        "Confirmation & reconciliation",
        "Analytical review",
      ][wIdx % 5],
      manager: MANAGERS[i % MANAGERS.length],
      staff: STAFF[i % STAFF.length],
      completion: Math.min(100, completion),
      status,
      milestone: stageForCompletion(Math.min(100, completion)),
    };
  });
});

const RN_NOTES = [
  "Confirm bank confirmation reply matches GL balance",
  "Tie aging schedule to subledger total",
  "Obtain evidence of subsequent cash receipt",
  "Reperform recalculation of depreciation expense",
  "Clarify related-party pricing methodology with client",
  "Support cut-off sample selection rationale",
  "Reconcile physical count variance",
  "Trace journal entry to supporting invoice",
  "Update sampling methodology memo",
  "Follow up on outstanding PBC item",
  "Validate revenue recognition for Q4 contracts",
  "Resolve rounding difference in tax provision roll-forward",
];

const REVIEW_NOTES = RN_NOTES.map((note, i) => {
  const r = seeded(i + 50);
  const daysOpen = Math.round(r * 14);
  const cleared = r > 0.55;
  return {
    id: `RN-${String(i + 1).padStart(3, "0")}`,
    workpaperRef: WORKPAPERS[(i * 3) % WORKPAPERS.length].ref,
    note,
    manager: MANAGERS[(i + 1) % MANAGERS.length], // raised / to be cleared by
    staff: STAFF[i % STAFF.length], // assigned to action
    daysOpen: cleared ? 0 : daysOpen,
    status: cleared ? "Cleared" : daysOpen > 5 ? "Overdue" : "Open",
  };
});

window.__DEMO_DATA__ = {
  WORKPAPERS,
  REVIEW_NOTES,
  MANAGERS,
  STAFF,
  SECTIONS,
  STATUS,
  MILESTONE_STAGES,
};
})();
