# collection-register

Personal library manager: Vue 3, TypeScript, Tailwind CSS 4, optional Supabase sync. `README.md` has the component map and a "which file owns which behaviour" table; check it before searching.

## Commands

- `npm test` and `npm run build` (includes the type check) must both pass before work is done.
- Pushing to `main` deploys to production (GitHub Pages).

## Gotchas

- `books` and `readingList` are separate arrays in `LibraryData`. Wishlist (`book-wish`) and purchased books live in `readingList`, so anything meant to cover "all books" must handle both.
- The `read` page shows books with status `returned`.
- `borrowerFilter` actually matches `book.author`.
- A new `Book` or `ReadingListItem` field also needs handling in `src/services/library-backup.ts`, which validates imported data. Keep new fields optional so existing saved data still loads.
- `src/collection-register-standalone/` and the `register-*`, `location-input` and `empty-state` components are legacy. Leave them alone unless asked.

## Conventions

- UI text is Traditional Chinese.
- Use the shared `Li*` controls from `src/li-components` and Tailwind classes.
- Filtering logic goes in `src/composables/useLibraryCatalog.ts`, not in components.
- Tests are in `scripts/*.test.mjs`; a new test file must be added to the `test` script in `package.json`.
- Commit subjects usually start with `Function:` or `Layout:`.
