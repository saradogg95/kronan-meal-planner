# Máltíðaplan

Máltíðaplan is an unofficial Icelandic meal-planning application that uses
Krónan's public API to discover products and recipes, plan meals, estimate
costs and build shopping lists. It is not affiliated with or endorsed by
Krónan.

## Requirements

- Node.js compatible with the versions in `package.json`
- npm
- A Krónan API access token

## Configuration

Create `.env.local` in the project root:

```env
KRONAN_API_URL=https://api.kronan.is
KRONAN_ACCESS_TOKEN=your-token
```

The token is used only by server-side route handlers. Do not prefix it with
`NEXT_PUBLIC_`, commit it, or paste it into client-side code.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

The unit tests are independent of the live Krónan API and do not require real
credentials.

## Main features

- Icelandic dark-mode product explorer with category browsing, search,
  Skráargatið, availability, price, brand and nutrition filters.
- Ingredient exclusion filters with Icelandic/English aliases and E-numbers.
- Product details, nutrition, favorites, comparison and local cart support.
- Krónan recipe browsing, occasion filters, favorites, sorting, serving scaling
  and ingredient-conflict warnings.
- Weekly meal planning with servings, preparation planning, leftovers and
  nutrition/cost summaries.
- Shopping-list generation, aggregation, manual items, budgets, saved lists,
  progress tracking and Krónan-cart synchronization.

## Important limitations

- Krónan does not expose a separate unfiltered product catalogue endpoint;
  category browsing is used instead of treating an empty search as all products.
- Product availability and prices can be stale because caches are process-local.
- Nutrition measurement basis is not guaranteed by the API.
- Ingredient declarations may be missing or incomplete.
- User-created data is stored locally in the browser; there is no account or
  multi-device synchronization layer.

See [AGENTS.md](./AGENTS.md) for development conventions and
[ROADMAP.md](./ROADMAP.md) for planned work and known limitations.
