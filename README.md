# Analytics Dashboard

A React/TypeScript analytics dashboard SPA for testing KOND agent workflows.

## Stack

- React 18 + TypeScript
- Vite (bundler)
- Zustand (state management)
- react-router-dom (routing)
- Vitest + @testing-library/react (testing)

## Pages

- **Dashboard** — overview with metric cards, line/bar/pie charts
- **Reports** — filterable, sortable, paginated data table with export
- **Data Sources** — manage API connections (add, remove, test)
- **Alerts** — threshold-based alert rules (CRUD, enable/disable)
- **Settings** — user preferences (theme, date format, notifications)

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Type-check + production build
npm run test     # Run tests (vitest)
npm run lint     # Lint source files
```

## Known Rough Edges (intentional)

- No error boundaries on Reports and Alerts pages
- DataSources and Alerts pages duplicate fetch/retry logic instead of using the shared API client
- AlertRuleEditor component has zero test coverage
