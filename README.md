# Workpaper & Review Note Tracker

A single-page dashboard for tracking audit workpaper completion and review
note (RN) clearance across an engagement — built to demonstrate the kind of
status-tracking / progress-visibility tooling used in audit and assurance
workflows (evidence tracking, milestone status, review-note aging).

**[View the live demo →](#deploying-to-github-pages)** *(add your GitHub
Pages link here once deployed)*

![Dashboard preview placeholder](docs/screenshot.png)

## What it does

- **Milestone stepper** — engagement-stage names are read directly from
  a config list in `data.js` (`MILESTONE_STAGES`), so you can rename or
  reorder stages to match your firm's actual methodology without
  touching any component code.
- **Manager + staff assignment** — every workpaper and every review note
  carries both a manager and a staff assignment (not a single
  "preparer"), matching how audit teams actually split responsibility.
  An alert banner flags any item missing either assignment.
- **Workpaper completion table** — every workpaper's completion %,
  assigned manager/staff, and status, filterable by manager, staff,
  status, or free-text search on reference/section/title.
- **Review note (RN) tracker** — open review notes with an aging chart
  (bucketed by days open) so overdue items are visible at a glance,
  each showing its assigned manager and staff.
- **KPI strip** — overall % complete, workpapers cleared, open RNs, and
  RNs overdue past a configurable threshold (default 5 business days).

## Why this exists

This started as a way to recreate, from scratch and with fully synthetic
data, the *kind* of engagement-status dashboard used day-to-day on audit
engagements — evidence/workpaper progress and review-note clearance are
two of the most common things audit teams track manually in trackers or
BI tools. This is an original build, not a copy of any employer's internal
tool, and contains no real client data, figures, or methodology.

## Tech stack

Deliberately dependency-light so it runs with **zero build step**:

- React 18 (UMD build via CDN) — no bundler, no `npm install` required
- Plain CSS (custom properties, no framework)
- All data is generated client-side from `data.js` with a seeded
  pseudo-random function, so the dashboard looks the same on every load

## Running it locally

Because it's plain static files, any of these work:

```bash
# Option 1 — just open it
open index.html          # macOS
start index.html         # Windows

# Option 2 — serve it (recommended, avoids any local file:// quirks)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploying to GitHub Pages

1. Push this repo to GitHub.
2. Repo **Settings → Pages → Source**: select the `main` branch, root
   folder.
3. Your dashboard will be live at
   `https://<your-username>.github.io/<repo-name>/`.

## Swapping in real data

Replace the contents of `data.js` with your own source — CSV export,
Google Sheets API, internal REST endpoint, etc. — as long as it populates
`window.__DEMO_DATA__` with the same shape:

```js
window.__DEMO_DATA__ = {
  WORKPAPERS: [{ ref, section, title, manager, staff, completion, status, milestone }],
  REVIEW_NOTES: [{ id, workpaperRef, note, manager, staff, daysOpen, status }],
  MANAGERS: ["..."],
  STAFF: ["..."],
  SECTIONS: [{ code, name }],
  STATUS: { NOT_STARTED, IN_PROGRESS, READY_FOR_REVIEW, CLEARED },
  MILESTONE_STAGES: ["Planning", "Fieldwork", "Manager Review", "Partner Review", "Wrap-up"],
};
```

To rename milestones to match your firm's methodology, just edit the
`MILESTONE_STAGES` array — the stepper on the dashboard regenerates from
it automatically, no component changes needed.

## Project structure

```
.
├── index.html      # entry point, loads React via CDN
├── style.css        # design tokens + layout
├── data.js          # synthetic sample data
├── app.js           # React components (no JSX — plain React.createElement,
│                      so no build/transpile step is needed)
└── README.md
```

## License

MIT — see [LICENSE](LICENSE).
