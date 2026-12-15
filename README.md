# CNAPP Dashboard

A dynamic CNAPP (Cloud Native Application Protection Platform) dashboard built
for the AccuKnox Front-End Trainee assignment.

The dashboard is rendered entirely from a local JSON structure: categories and
their widgets are defined in `src/data/dashboard.json`, and the UI maps over
them — no section or widget is hard-coded in the markup.

## Sections

- CSPM Executive Dashboard
- CWPP Dashboard
- Registry Scan

## Features

- Categories and widgets rendered dynamically from JSON (`categories` → `widgets`)
- Add a widget to any category from the add-widget dialog:
  - Toggle existing widgets on/off with checkboxes
  - Create a brand-new widget with a name and text
- Remove a widget from its category with the × button on its card
- Search/filter widgets by name inside the widget list (case-insensitive)
- Sidebar layout with category navigation and a live widget count
- Share-row and column visualisations drawn from each widget's `data`
- Empty states for categories/widgets with no data
- Local state only — no backend required
- Responsive layout

## Tech stack

- React 18 + Vite
- Plain CSS (no UI library, no chart library — charts are plain CSS)

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Live demo


## Notes

- Widget names and numbers are sample/dummy data, as allowed by the assignment.
- State is a single source of truth: the JSON object lives in React state, and
  adding/removing a widget produces a new immutable copy of it
  (`src/state.js`). Search only filters the view and never mutates the state.
