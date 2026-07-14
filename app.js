(function () {
const { useState, useMemo } = React;
const { WORKPAPERS, REVIEW_NOTES, MANAGERS, STAFF, STATUS, MILESTONE_STAGES } = window.__DEMO_DATA__;

const STATUS_STYLE = {
  "Not started": { fg: "#5B6478", bg: "#EEF0F4", border: "#D7DAE2" },
  "In progress": { fg: "#8A5A0C", bg: "#FCF3E1", border: "#EFD6A5" },
  "Ready for review": { fg: "#1E5FA8", bg: "#E9F1FC", border: "#BFDAF5" },
  Cleared: { fg: "#0F6E5E", bg: "#E7F5F1", border: "#B7E1D4" },
  Open: { fg: "#8A5A0C", bg: "#FCF3E1", border: "#EFD6A5" },
  Overdue: { fg: "#A3291B", bg: "#FBEAE7", border: "#F0C3BA" },
};

function StampBadge({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE["Not started"];
  return React.createElement(
    "span",
    { className: "stamp", style: { color: s.fg, background: s.bg, borderColor: s.border } },
    status
  );
}

function ProgressBar({ value }) {
  const color = value >= 100 ? "#0F6E5E" : value >= 45 ? "#8A5A0C" : "#5B6478";
  return React.createElement(
    "div",
    { className: "progress-track" },
    React.createElement("div", { className: "progress-fill", style: { width: `${value}%`, background: color } })
  );
}

function KpiCard({ label, value, accent }) {
  return React.createElement(
    "div",
    { className: "kpi-card" },
    React.createElement("div", { className: "kpi-label" }, label),
    React.createElement("div", { className: "kpi-value", style: accent ? { color: accent } : undefined }, value)
  );
}

// Milestone stepper is generated directly from MILESTONE_STAGES in data.js —
// rename/reorder/add stages there and this updates automatically.
function MilestoneStepper({ overallPct }) {
  const activeIdx = Math.min(MILESTONE_STAGES.length - 1, Math.floor(overallPct / (100 / MILESTONE_STAGES.length)));
  return React.createElement(
    "div",
    { className: "stepper" },
    MILESTONE_STAGES.map((m, i) =>
      React.createElement(
        "div",
        { key: m, className: "step " + (i < activeIdx ? "done" : i === activeIdx ? "active" : "pending") },
        React.createElement("div", { className: "step-dot" }, i < activeIdx ? "\u2713" : i + 1),
        React.createElement("div", { className: "step-label" }, m)
      )
    )
  );
}

function RnAgingChart({ notes }) {
  const buckets = [
    { label: "0\u20132d", test: (d) => d >= 0 && d <= 2 },
    { label: "3\u20135d", test: (d) => d >= 3 && d <= 5 },
    { label: "6\u201310d", test: (d) => d >= 6 && d <= 10 },
    { label: "10d+", test: (d) => d > 10 },
  ];
  const openNotes = notes.filter((n) => n.status !== "Cleared");
  const counts = buckets.map((b) => openNotes.filter((n) => b.test(n.daysOpen)).length);
  const max = Math.max(1, ...counts);
  return React.createElement(
    "div",
    { className: "aging-chart" },
    buckets.map((b, i) =>
      React.createElement(
        "div",
        { key: b.label, className: "aging-col" },
        React.createElement(
          "div",
          { className: "aging-bar-wrap" },
          React.createElement("div", {
            className: "aging-bar",
            style: { height: `${(counts[i] / max) * 100}%`, background: i >= 2 ? "#A3291B" : "#8A5A0C" },
          })
        ),
        React.createElement("div", { className: "aging-count" }, counts[i]),
        React.createElement("div", { className: "aging-label" }, b.label)
      )
    )
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [manager, setManager] = useState("All");
  const [staff, setStaff] = useState("All");
  const [status, setStatus] = useState("All");

  const filtered = useMemo(() => {
    return WORKPAPERS.filter((w) => {
      if (manager !== "All" && w.manager !== manager) return false;
      if (staff !== "All" && w.staff !== staff) return false;
      if (status !== "All" && w.status !== status) return false;
      if (query && !(`${w.ref} ${w.section} ${w.title}`.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
  }, [query, manager, staff, status]);

  const overallPct = Math.round(WORKPAPERS.reduce((a, w) => a + w.completion, 0) / WORKPAPERS.length);
  const clearedCount = WORKPAPERS.filter((w) => w.status === STATUS.CLEARED).length;
  const unassignedWp = WORKPAPERS.filter((w) => !w.manager || !w.staff).length;
  const openRns = REVIEW_NOTES.filter((n) => n.status !== "Cleared");
  const overdueRns = REVIEW_NOTES.filter((n) => n.status === "Overdue");
  const unassignedRn = REVIEW_NOTES.filter((n) => !n.manager || !n.staff).length;

  return React.createElement(
    "div",
    { className: "shell" },

    React.createElement(
      "header",
      { className: "topbar" },
      React.createElement(
        "div",
        null,
        React.createElement("div", { className: "eyebrow" }, "FY2026 Interim \u2014 Engagement Ledger"),
        React.createElement("h1", null, "Workpaper & Review Note Tracker")
      ),
      React.createElement(
        "div",
        { className: "topbar-meta" },
        React.createElement("div", { className: "meta-item" }, "As of ", React.createElement("strong", null, new Date().toISOString().slice(0, 10))),
        React.createElement("div", { className: "meta-item" }, MANAGERS.length, " managers \u00b7 ", STAFF.length, " staff \u00b7 ", WORKPAPERS.length, " workpapers")
      )
    ),

    React.createElement(
      "section",
      { className: "kpi-row" },
      React.createElement(KpiCard, { label: "Overall completion", value: `${overallPct}%` }),
      React.createElement(KpiCard, { label: "Workpapers cleared", value: `${clearedCount} / ${WORKPAPERS.length}` }),
      React.createElement(KpiCard, { label: "Open review notes", value: openRns.length, accent: openRns.length ? "#8A5A0C" : undefined }),
      React.createElement(KpiCard, { label: "Overdue (>5 business days)", value: overdueRns.length, accent: overdueRns.length ? "#A3291B" : undefined })
    ),

    (unassignedWp > 0 || unassignedRn > 0)
      ? React.createElement(
          "div",
          { className: "alert-strip" },
          `Missing manager/staff assignment: ${unassignedWp} workpaper(s), ${unassignedRn} review note(s).`
        )
      : null,

    React.createElement(
      "section",
      { className: "card" },
      React.createElement("div", { className: "card-title" }, "Engagement milestone"),
      React.createElement(MilestoneStepper, { overallPct })
    ),

    React.createElement(
      "section",
      { className: "grid" },

      React.createElement(
        "div",
        { className: "card" },
        React.createElement(
          "div",
          { className: "card-header" },
          React.createElement("div", { className: "card-title" }, "Workpaper completion"),
          React.createElement(
            "div",
            { className: "filters" },
            React.createElement("input", {
              className: "input",
              placeholder: "Search ref, section, title\u2026",
              value: query,
              onChange: (e) => setQuery(e.target.value),
            }),
            React.createElement(
              "select",
              { className: "select", value: manager, onChange: (e) => setManager(e.target.value) },
              React.createElement("option", null, "All managers"),
              MANAGERS.map((m) => React.createElement("option", { key: m }, m))
            ),
            React.createElement(
              "select",
              { className: "select", value: staff, onChange: (e) => setStaff(e.target.value) },
              React.createElement("option", null, "All staff"),
              STAFF.map((s) => React.createElement("option", { key: s }, s))
            ),
            React.createElement(
              "select",
              { className: "select", value: status, onChange: (e) => setStatus(e.target.value) },
              React.createElement("option", null, "All statuses"),
              Object.values(STATUS).map((s) => React.createElement("option", { key: s }, s))
            )
          )
        ),
        React.createElement(
          "table",
          { className: "wp-table" },
          React.createElement(
            "thead",
            null,
            React.createElement(
              "tr",
              null,
              React.createElement("th", null, "Ref"),
              React.createElement("th", null, "Section / Title"),
              React.createElement("th", null, "Manager"),
              React.createElement("th", null, "Staff"),
              React.createElement("th", null, "Progress"),
              React.createElement("th", null, "Status")
            )
          ),
          React.createElement(
            "tbody",
            null,
            filtered.map((w) =>
              React.createElement(
                "tr",
                { key: w.ref },
                React.createElement("td", { className: "mono" }, w.ref),
                React.createElement(
                  "td",
                  null,
                  React.createElement("div", { className: "wp-section" }, w.section),
                  React.createElement("div", { className: "wp-sub" }, w.title)
                ),
                React.createElement("td", null, w.manager),
                React.createElement("td", null, w.staff),
                React.createElement(
                  "td",
                  { style: { minWidth: 140 } },
                  React.createElement(ProgressBar, { value: w.completion }),
                  React.createElement("div", { className: "progress-pct mono" }, `${w.completion}%`)
                ),
                React.createElement("td", null, React.createElement(StampBadge, { status: w.status }))
              )
            ),
            filtered.length === 0
              ? React.createElement("tr", null, React.createElement("td", { colSpan: 6, className: "empty-row" }, "No workpapers match this filter."))
              : null
          )
        )
      ),

      React.createElement(
        "div",
        { className: "card" },
        React.createElement("div", { className: "card-title" }, "Review note clearance"),
        React.createElement(RnAgingChart, { notes: REVIEW_NOTES }),
        React.createElement(
          "div",
          { className: "rn-list" },
          REVIEW_NOTES.map((n) =>
            React.createElement(
              "div",
              { key: n.id, className: "rn-row" },
              React.createElement(
                "div",
                { className: "rn-row-top" },
                React.createElement("span", { className: "mono rn-id" }, n.id),
                React.createElement(StampBadge, { status: n.status })
              ),
              React.createElement("div", { className: "rn-note" }, n.note),
              React.createElement(
                "div",
                { className: "rn-meta" },
                React.createElement("span", { className: "mono" }, n.workpaperRef),
                " \u00b7 manager: ",
                n.manager,
                " \u00b7 staff: ",
                n.staff,
                n.status !== "Cleared" ? ` \u00b7 open ${n.daysOpen}d` : ""
              )
            )
          )
        )
      )
    ),

    React.createElement(
      "footer",
      { className: "foot" },
      "Demo data is synthetic and generated client-side \u2014 no client information, real figures, or proprietary methodology is represented."
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
})();
