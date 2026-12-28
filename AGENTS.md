<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


# Máltíðaplan — Project Instructions

## 1. Project overview

Máltíðaplan is a personal meal planning web application
that integrates with the Krónan Public API in Iceland.

The long-term goal is to create an intelligent meal
planning application that helps users:

- Discover groceries and ingredients.
- Compare products and nutritional values.
- Find healthier food options.
- Discover and create recipes.
- Calculate nutritional values for meals.
- Plan meals for the week.
- Generate shopping lists.
- Estimate grocery costs.
- Reduce food waste.
- Generate personalized meal plans using AI.

The application is currently intended for personal use.

It is an unofficial application and is not affiliated
with, operated by, or endorsed by Krónan.

## 2. Language requirements

The application must be entirely in Icelandic.

Use Icelandic for:

- Headings.
- Navigation.
- Buttons.
- Form labels.
- Placeholders.
- Tooltips.
- Accessibility labels.
- Validation messages.
- Error messages displayed to users.
- Empty states.
- Loading messages.
- Settings.
- Dates, numbers and currency formatting.

Use English for:

- Source code.
- Variable names.
- Function names.
- Component names.
- TypeScript interfaces and types.
- Filenames and folder names.
- Code comments.
- Internal API errors.
- Developer documentation.
- Console logs.
- Unit test descriptions.

Do not introduce an internationalization library unless
support for additional languages is explicitly requested.

Use `lang="is"` on the root HTML element.

Use natural Icelandic rather than literal translations
from English.

### Icelandic terminology

Use consistent terminology throughout the application:

| English | Icelandic |
|---|---|
| Dashboard | Yfirlit |
| Products | Vörur |
| Product search | Vöruleit |
| Ingredients | Hráefni |
| Recipes | Uppskriftir |
| Weekly meal plan | Vikumatseðill |
| Shopping list | Innkaupalisti |
| Favorites | Uppáhald |
| Settings | Stillingar |
| Breakfast | Morgunmatur |
| Lunch | Hádegismatur |
| Dinner | Kvöldmatur |
| Snack | Millimál |
| Serving | Skammtur |
| Number of servings | Fjöldi skammta |
| Calories | Hitaeiningar |
| Nutrition | Næringargildi |
| Nutritional information | Næringarupplýsingar |
| Energy | Orka |
| Protein | Prótein |
| Carbohydrates | Kolvetni |
| Fat | Fita |
| Saturated fat | Mettuð fita |
| Sugars | Sykurtegundir |
| Fiber | Trefjar |
| Salt | Salt |
| Product categories | Vöruflokkar |
| Filters | Síur |
| Sort by | Raða eftir |
| Clear filters | Hreinsa síur |
| All products | Allar vörur |
| Available products only | Aðeins vörur á lager |
| Temporarily unavailable | Tímabundið uppselt |
| Price unavailable | Verð ekki tiltækt |
| On sale | Á tilboði |
| Estimated cost | Áætlaður kostnaður |
| Add ingredient | Bæta við hráefni |
| Add to shopping list | Bæta á innkaupalista |
| High protein | Próteinríkt |
| High fiber | Trefjaríkt |
| Keyhole | Skráargatið |
| Previous | Fyrri |
| Next | Næsta |

## 3. Technology stack

The existing application uses:

- Next.js with App Router.
- React.
- TypeScript.
- Tailwind CSS v4.
- npm.
- Node.js.
- openapi-fetch.
- openapi-typescript.
- server-only.
- ESLint.
- Vitest for unit testing.

Development takes place in VS Code on Windows.

Use PowerShell-compatible terminal commands.

Use the installed package versions in package.json
as the source of truth.

Do not unnecessarily upgrade dependencies or introduce
new frameworks.

Do not use npm --force or --legacy-peer-deps to bypass
dependency conflicts without explicit approval.

Prefer existing dependencies and native browser features
over introducing new packages.

## 4. Development principles

Prioritize:

- Simplicity.
- Maintainability.
- Readability.
- Type safety.
- Accessibility.
- Reusable components.
- Predictable behavior.
- Efficient API usage.
- Clear separation of concerns.

Avoid:

- Unnecessary abstractions.
- Premature optimization.
- Overengineering.
- Duplicate business logic.
- Large components with unrelated responsibilities.
- Unnecessary dependencies.
- Unrelated refactoring.
- Hardcoded API response assumptions.
- Mock data in production functionality.
- Silent error handling.
- Using `any` to bypass TypeScript errors.

Inspect existing files before making changes.

The actual codebase is the source of truth. These
instructions describe the intended architecture but
may not reflect every recent implementation change.

Preserve working functionality when adding features.

Do not overwrite unrelated user changes.

Keep changes focused on the requested task.

Do not implement future roadmap items unless they are
requested or necessary for the current feature.

When an architectural decision is needed, explain the
tradeoffs and choose the simplest maintainable solution.

## 5. Project structure

The project currently follows a structure similar to:

    api/
      kronan.openapi.yaml

    src/
      app/
        api/
          kronan/
            me/
              route.ts
            products/
              search/
                route.ts
              tags/
                route.ts
              by-tag/
                [slug]/
                  route.ts
              keyhole/
                route.ts
              nutrition/
                route.ts
        globals.css
        layout.tsx
        page.tsx

      components/
        products/
          ProductCard.tsx
          ProductExplorer.tsx
          ProductNutrition.tsx
        ui/
          Toggle.tsx

      hooks/
        useProductSearch.ts
        useProductNutrition.ts

      lib/
        formatters.ts
        kronan/
          availability.ts
          availability.test.ts
          client.ts
          types.ts
          models.ts
          mappers.ts
          tags.ts
          search.ts
          product-cache.ts
          nutrition-cache.ts
          nutrition.ts
          nutrition.test.ts

      types/
        kronan.ts

    .env.local
    AGENTS.md
    next.config.ts
    package.json

Inspect the actual project structure before creating
or replacing files.

Use the existing `@/` import alias.

Organize components by feature.

Place reusable generic UI components in:

    src/components/ui/

Place Krónan-specific data access and business logic in:

    src/lib/kronan/

Place reusable formatting functions in:

    src/lib/formatters.ts

Place client-side React hooks in:

    src/hooks/

Place server-side API routes in:

    src/app/api/

Do not put unrelated business logic directly into
React components.

## 6. Design system

### General visual direction

The application uses permanent dark mode for now.

The design should feel:

- Modern.
- Clean.
- Minimal.
- Calm.
- Practical.
- Consistent.
- Easy to scan.
- Comfortable for everyday use.

Use warm charcoal colors instead of a completely black
interface.

Use emerald green as the primary accent color.

Avoid excessive gradients, shadows, decorative colors,
animations and visual clutter.

Do not introduce a light mode or theme toggle unless
explicitly requested.

### Theme colors

Semantic theme tokens are defined in:

    src/app/globals.css

Current color palette:

    --background: #0c0a09;
    --foreground: #fafaf9;

    --surface: #1c1917;
    --surface-muted: #292524;
    --surface-hover: #36312e;

    --border: #44403c;
    --border-subtle: #292524;

    --secondary: #a8a29e;
    --muted: #8c8580;

    --accent: #10b981;
    --accent-foreground: #6ee7b7;
    --accent-surface: #052e25;
    --accent-border: #065f46;

    --danger: #f87171;
    --danger-surface: #450a0a;
    --danger-border: #7f1d1d;

    --warning: #fbbf24;

Use semantic Tailwind classes such as:

- bg-background
- bg-surface
- bg-surface-muted
- bg-surface-hover
- text-foreground
- text-secondary
- text-muted
- border-border
- border-border-subtle
- text-accent-foreground
- bg-accent-surface
- border-accent-border
- text-danger
- bg-danger-surface
- text-warning

Prefer semantic colors over hardcoded Tailwind palette
colors in individual components.

If a new semantic color is needed, define it centrally.

Tailwind CSS v4 uses `@theme inline` in globals.css.
This is intentional and should not be removed simply
because an editor reports an unknown CSS at-rule.

### Components

Use consistent:

- Border radii.
- Spacing.
- Typography.
- Button styles.
- Input styles.
- Loading skeletons.
- Empty states.
- Error states.
- Hover states.
- Focus states.
- Disabled states.

Reuse existing components where appropriate.

All interactive elements must be keyboard accessible.

Use semantic HTML and appropriate ARIA attributes.

Toggle components should expose their checked state
using accessible switch semantics.

Use responsive layouts that work on desktop, tablet
and mobile.

### Product cards

Product cards should display available information
such as:

- Product image.
- Product name.
- Brand.
- Package size or price information.
- Price.
- Discount information.
- Product tags.
- Skráargatið indicator.
- Nutritional information.
- Availability status.

Product cards should have dark surfaces.

Product image containers may use a light neutral
background because many grocery product images have
white backgrounds embedded in the image.

Use Next.js Image for product images.

Preserve the original product image proportions.

Use a fallback when a product has no image.

Do not distort or crop important product packaging.

### Nutritional information

All nutritional values must use the same neutral
foreground color.

Do not assign individual colors to protein,
carbohydrates, fat or fiber.

Use muted colors for nutrient labels and the normal
foreground color for nutrient values.

Calories may use a larger font size.

Use tabular numbers where appropriate.

The Skráargatið indicator should remain green.

Discounts may use the danger color.

Availability warnings may use the warning color.

## 7. Krónan Public API

### API documentation

The OpenAPI specification is expected to be located at:

    api/kronan.openapi.yaml

The specification is the primary reference for:

- Available endpoints.
- Request parameters.
- Response schemas.
- Authentication.
- Pagination.
- Supported filters.
- Product categories.
- Product tags.
- Product details.
- Nutritional information.
- Recipes.

Inspect the specification before implementing new API
integrations.

Do not invent endpoints, query parameters, category
slugs or response properties.

The documentation and actual API responses may differ.
Investigate discrepancies rather than hiding them with
unsafe TypeScript casts.

Generated API types are located at:

    src/types/kronan.ts

Do not manually modify generated API types.

Regenerate types from the OpenAPI specification when
necessary:

    npx openapi-typescript ./api/kronan.openapi.yaml -o ./src/types/kronan.ts

Use the existing generation script if one is defined
in package.json.

### Authentication

Environment variables are stored in:

    .env.local

Expected variables:

    KRONAN_API_URL=https://api.kronan.is
    KRONAN_ACCESS_TOKEN=<secret>

The API uses the following authorization header:

    Authorization: AccessToken <token>

Use the existing typed server-side API client:

    src/lib/kronan/client.ts

The client uses openapi-fetch and generated OpenAPI
types.

All authenticated Krónan API requests must happen
server-side.

Never:

- Expose the access token to the browser.
- Prefix the access token with NEXT_PUBLIC_.
- Hardcode credentials.
- Commit credentials to Git.
- Include credentials in documentation.
- Print credentials in console logs.
- Include credentials in API responses.
- Send credentials to AI services.
- Ask the user to paste credentials into chat.
- Read or disclose unrelated secrets.

Keep server-only modules protected using:

    import "server-only";

Client components should communicate with our own
Next.js API routes rather than directly with Krónan.

### API usage restrictions

Respect the Krónan Public API terms and conditions.

Do not:

- Bulk scrape the product catalogue.
- Circumvent rate limits.
- Retrieve unnecessary data.
- Repeatedly fetch unchanged data.
- Automatically crawl every category.
- Build a full mirror of the Krónan catalogue.
- Imply official affiliation with Krónan.
- Use the API for unauthorized commercial purposes.
- Access unrelated customer information.

The previously documented rate limit is approximately
200 requests per 200 seconds per user.

Verify the current API documentation before relying
on this limit.

Treat HTTP 429 responses appropriately.

Avoid aggressive retries.

Use debouncing, batching and bounded caching.

Retrieve data on demand.

Do not add background catalogue synchronization
without explicit approval and verification that it
is permitted.

### Customer data and write operations

The application currently focuses on reading product
and recipe information.

The authenticated API account may represent a shared
customer group.

Do not retrieve purchase history unless explicitly
requested.

Use:

    includePurchaseHistory: false

Do not automatically:

- Modify a Krónan shopping basket.
- Modify a shared shopping list.
- Place an order.
- Purchase products.
- Modify customer information.

Any future external write operation must be clearly
requested by the user.

Our own local shopping list should be separate from
Krónan's shopping basket unless integration is
explicitly implemented.

### Branding

The application is called Máltíðaplan.

Do not present the application as an official Krónan
product.

Maintain an appropriate unofficial-app disclaimer.

Do not use official logos or branding assets without
checking applicable usage requirements.

Product images and product information may be
displayed according to the API terms.

## 8. Existing API integration

The following Krónan endpoints have been identified
and used or discussed.

Verify exact request and response schemas against
the local OpenAPI specification.

### Authentication test

    GET /api/v1/me/

Authentication has previously been tested successfully.

### Product search

    POST /api/v1/products/search/

The existing search implementation uses parameters
similar to:

    {
      query: string,
      page: number,
      pageSize: 24,
      withDetail: true,
      includePurchaseHistory: false
    }

Search queries currently have a maximum length of
64 characters.

Regular text search currently requires at least
two characters.

Do not assume that empty search queries are supported.

The search response contains fields such as:

- count
- page
- pageCount
- hasNextPage
- hits

Search hits include fields such as:

- sku
- name
- price
- thumbnail
- priceInfo
- pricePerKilo
- baseComparisonUnit
- chargedByWeight
- temporaryShortage
- detail

The detail object may contain:

- discountedPrice
- discountPercent
- onSale
- tags

Search results do not necessarily contain full
product category or nutrition information.

### Product tags

    GET /api/v1/products/tags/

### Products by tag

    GET /api/v1/products/by-tag/{slug}/

The tag product response uses `results` rather than
the search response's `hits`.

Tagged products may contain:

- sku
- name
- thumbnail
- price
- discountedPrice
- discountPercent
- onSale
- priceInfo
- pricePerKilo
- chargedByWeight
- baseComparisonUnit
- temporaryShortage
- categoryPath
- brand

Do not assume tagged product results include the
same fields as regular search results.

### Product details

    GET /api/v1/products/{sku}/

Use when detailed information about an individual
product is needed.

### Batch product details

    POST /api/v1/products/batch/

The request accepts a list of SKUs.

The documented maximum is 100 SKUs per request.

The response includes detailed products and missing
SKUs.

Use this endpoint instead of making individual
requests for every product on a page.

The existing nutrition integration uses this endpoint.

### Categories

The API provides product category information.

Category browsing has not yet been fully implemented.

Inspect the OpenAPI specification to determine:

- The category tree endpoint.
- Category identifiers and slugs.
- Supported category levels.
- Category product endpoints.
- Pagination.
- Supported search and filtering parameters.
- Whether an unfiltered catalogue endpoint exists.

Do not guess category identifiers.

### Recipes

The API includes recipe-related functionality.

Recipe integration is planned but has not yet been
implemented.

Inspect the documentation before adding it.

## 9. Product data models

Use generated API types for raw API data.

Use shared application models for UI components.

The existing shared product model is:

    ExplorerProduct

The existing paginated model is:

    ExplorerProductPage

These are defined in:

    src/lib/kronan/models.ts

The shared product model normalizes differences
between regular search and tagged product results.

Use existing mapping functions in:

    src/lib/kronan/mappers.ts

Do not make React components depend directly on
multiple incompatible API response formats.

Treat SKUs as strings.

SKUs may:

- Contain leading zeros.
- Contain non-numeric suffixes.
- Represent different product variants.

Do not convert SKUs to numbers.

Do not merge products based on similar names or
similar-looking SKUs.

Preserve meaningful null and undefined values.

Do not treat missing nutritional information as zero.

Do not treat unknown availability as confirmed
availability without documenting that decision.

## 10. Product tags

Use the existing constants in:

    src/lib/kronan/tags.ts

Previously observed tag slugs include:

| Slug | Icelandic name |
|---|---|
| keyhole | Skráargatið |
| has_health_cart_points | Heillakarfan |
| low_price | Ódýrt |
| bio | Lífrænt |
| icelandic | Íslenskt |
| vegan | Vegan |
| glutenfree | Glútenlaust |
| lactosefree | Laktósafrítt |
| frozen_goods | Frystivara |
| fairtrade | Fairtrade |
| new_product | Nýtt |
| season_best | Árstíðabundið |
| tooth_friendly | Tannvænt |
| evropublomid | Evrópublómið |
| kronan_recommends | Krónan mælir með |
| svanurinn | Svanurinn |

Do not hardcode tag slugs throughout components.

Use shared constants.

Prefer the names returned by the API when displaying
additional tags.

### Skráargatið

The Keyhole tag slug is:

    keyhole

The Icelandic display name is:

    Skráargatið

Skráargatið filtering must work:

- Without a search term.
- With a search term.
- With availability filtering.
- With pagination.
- Eventually with category filtering.

Do not infer Skráargatið eligibility from nutritional
values.

Use the tag supplied by Krónan.

Do not assume every tagged product is food.

Non-food products have previously appeared in
Skráargatið results.

## 11. Product search

The existing product explorer supports:

- Regular text search.
- Suggested search terms.
- Skráargatið browsing.
- Combined Skráargatið and text search.
- Availability filtering.
- Pagination.
- Loading skeletons.
- Error states.
- Empty states.
- Asynchronous nutritional information.

The existing hook is:

    src/hooks/useProductSearch.ts

Preserve search debouncing.

The current debounce duration is approximately
500 milliseconds for text searches.

Cancel obsolete requests using AbortController.

Prevent stale responses from replacing newer results.

Reset pagination when changing search terms or
filters that affect the result set.

Do not trigger unnecessary requests when changing
purely client-side filters.

Do not synchronously call setState inside an effect
merely to derive loading or reset existing data.

Derive loading and current results from the active
request key where appropriate.

Preserve the existing React hooks lint rules.

### Local search normalization

The existing local search helper is located at:

    src/lib/kronan/search.ts

It supports:

- Case-insensitive search.
- Accent-insensitive search.
- Icelandic character normalization.
- Searching multiple terms.
- Matching product names, brands and category paths.

Examples:

- haframjol should match haframjöl.
- kjuklingur should match kjúklingur.

Preserve Icelandic-friendly search behavior.

Local search is not necessarily equivalent to
Krónan's native search ranking.

Do not claim that the two search methods are identical.

## 12. Availability filtering

The product explorer includes an availability toggle:

    Aðeins vörur á lager

The toggle is enabled by default.

Users can disable it to view unavailable products.

The reusable toggle component is:

    src/components/ui/Toggle.tsx

The shared availability helper is:

    src/lib/kronan/availability.ts

The current application-specific rule considers
a product available when:

    temporaryShortage === false
    AND
    price > 0

This is a conservative application rule.

It is not a guarantee of physical stock availability
and is not an official Krónan availability definition.

Keep availability logic centralized.

Do not duplicate it across components.

### Regular search availability

Regular search currently filters the retrieved page
locally.

Consequences:

- Some pages may show fewer than 24 products.
- The total count is the original API count.
- The UI should distinguish the total count from
  the number of visible products on the current page.
- An individual page may contain no available products.

Do not misrepresent the unfiltered total as an exact
available-product count.

Do not automatically fetch every search result page
to calculate a filtered count.

### Skráargatið availability

The Skráargatið collection is filtered before local
pagination.

The filtered count and page count should therefore
reflect the filtered collection.

Changing the availability filter should reset the
page when pagination is affected.

Preserve all products in the cache so that disabling
the filter restores unavailable products without
unnecessary upstream API requests.

### Nutrition requests

Only request nutrition for visible products.

Do not request nutrition for products hidden by
availability filters.

## 13. Caching and API efficiency

### General principles

Keep caches bounded.

Retrieve data on demand.

Do not use caching as a justification for bulk
catalogue retrieval.

Do not persist a full copy of Krónan's catalogue.

Do not introduce background polling unless requested
and justified.

Document cache freshness limitations.

### Skráargatið cache

The existing cache is located at:

    src/lib/kronan/product-cache.ts

Current intended behavior:

- Server-side in-memory cache.
- Approximately five-minute TTL.
- On-demand loading.
- Bounded pagination.
- Maximum of ten upstream pages as a safety limit.
- Deduplication by exact SKU.
- Concurrent refresh deduplication.
- Local filtering before pagination.

The Skráargatið collection was previously observed
to contain approximately 136 products.

This is historical information, not a fixed count.

Do not hardcode the number of products.

The existing bounded tag cache should not be
generalized into a full catalogue cache.

Verify that caching behavior remains consistent
with the current API terms.

### Nutrition cache

The existing nutrition cache is located at:

    src/lib/kronan/nutrition-cache.ts

Current intended behavior:

- Server-side in-memory cache.
- Approximately one-hour TTL.
- Maximum of 500 entries.
- Cache entries keyed by exact SKU.
- Batch requests for uncached products.
- Maximum of 100 SKUs per upstream request.
- Bounded cache eviction.

Missing nutrition is represented by null.

Do not replace missing nutrition with invented
nutritional values.

### Cache limitations

Current caches are process-local.

They may reset when:

- The development server restarts.
- Hot reloading recreates modules.
- The application is redeployed.

Multiple server instances may have separate caches.

Prices and availability may be stale within the
cache lifetime.

Do not describe cached availability as real-time
physical stock.

## 14. Nutritional information

Nutritional information is retrieved using the batch
product details endpoint.

Raw nutrition is represented approximately as:

    Record<string, string>

Example API response:

    {
      "energy": "1551 kJ / 368 kcal",
      "fat": "7 g",
      "saturatedFat": "1,3 g",
      "carbohydrates": "60 g",
      "sugars": "1,2 g",
      "dietaryFiber": "10 g",
      "protein": "12 g",
      "salt": "0,0 g"
    }

The raw nutrition object may be null.

Individual nutrient fields may be missing.

Do not assume every product contains every nutrient.

### Normalization

The existing normalization helper is located at:

    src/lib/kronan/nutrition.ts

The normalized nutrition model includes:

- energyKcal
- energyKj
- protein
- carbohydrates
- sugars
- fat
- saturatedFat
- dietaryFiber
- salt

Each normalized value is a number or null.

Support decimal commas and decimal points.

Preserve the distinction between:

- Missing value: null.
- Explicit zero: 0.
- Invalid or unsupported value: null.

Do not silently parse unsupported values into
misleading numbers.

For example:

- "0 g" is zero.
- Missing fiber is unknown.
- "<0,1 g" is not exactly 0,1 g.
- "Unknown" is not zero.
- Negative nutritional values should be rejected.

Keep raw nutrition available for display.

### Measurement basis

IMPORTANT:

The measurement basis of the nutritional values
has not yet been confirmed.

The observed values appear consistent with common
per-100-gram or per-100-milliliter nutrition labels,
but the API response does not explicitly establish
that basis.

Do not automatically assume:

- Per 100 g.
- Per 100 ml.
- Per serving.
- Per package.

Do not label nutritional values as per 100 g until
the measurement basis has been verified.

Do not implement portion-based calculations or
recipe nutrition totals using an unverified basis.

Before implementing nutritional calculations:

- Inspect the API documentation.
- Inspect relevant product detail fields.
- Verify the measurement basis.
- Distinguish weight from volume.
- Handle missing information explicitly.

Do not assume that 1 ml equals 1 g for all products.

### Nutrition UI

The existing nutrition component is:

    src/components/products/ProductNutrition.tsx

It displays:

- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Fiber.

An expandable section displays all available raw
nutritional information.

All nutritional values use the same foreground color.

Missing values are displayed using an em dash.

Do not show missing nutrition as zero.

Nutrition is loaded asynchronously after product
search results are displayed.

A nutrition request failure must not prevent the
product cards from being displayed.

## 15. Formatting

Use shared formatting functions from:

    src/lib/formatters.ts

### Currency

Use Icelandic króna formatting.

Examples:

    213 kr.
    1.299 kr.
    12.500 kr.

Do not display:

    ISK 1,299
    1299.00 kr.

Use deterministic formatting that produces the same
output during server and client rendering.

Avoid hydration mismatches caused by inconsistent
locale formatting.

### Nutritional values

Use Icelandic decimal commas.

Examples:

    12 g
    0,3 g
    5,25 g
    368 kcal

Avoid unnecessary trailing zeros.

Display missing values as:

    —

### Product quantities

Use the API's actual quantity and unit information.

Do not assume all products are sold by weight.

Distinguish:

- Grams.
- Kilograms.
- Milliliters.
- Liters.
- Individual units.
- Packages.

Products charged by weight may have estimated prices.

Display an appropriate Icelandic approximation
indicator, such as:

    u.þ.b.

Do not treat estimated prices as guaranteed prices.

## 16. React and Next.js conventions

Use Server Components by default.

Use Client Components only when needed for:

- React state.
- Effects.
- Browser APIs.
- Interactive controls.
- Client-side data fetching.

Add `"use client"` only where necessary.

Keep secrets and authenticated API calls in
server-only modules.

Use App Router conventions.

Use Next.js Route Handlers for our internal API.

Validate incoming API request parameters.

Return appropriate HTTP status codes.

Do not expose upstream credentials or sensitive
internal errors.

Use Icelandic messages in the UI.

Use English messages for internal API errors and
developer logs.

Use stable React keys.

Use exact product SKUs as keys where appropriate.

Avoid hydration mismatches.

Do not suppress hydration warnings to hide
underlying problems.

Use Next.js Image with configured remote image
patterns for Krónan product images.

The existing image hostname is:

    media.kronan.is

Inspect next.config.ts before changing image
configuration.

## 17. Testing and quality assurance

After implementing a feature, run:

    npm run lint
    npx tsc --noEmit
    npm run test

Inspect package.json to confirm the available scripts.

Use the project's existing Vitest configuration.

Do not assume the latest Vitest version is compatible
with the installed Node.js types.

Vitest 3 was previously suggested because of a
dependency conflict with a newer Vitest version.

Do not upgrade packages merely to run existing tests.

### Unit testing

Add unit tests for meaningful business logic,
especially:

- Nutrition parsing.
- Decimal normalization.
- Missing nutrition.
- Availability filtering.
- Product mapping.
- Search normalization.
- Pagination calculations.
- Future portion calculations.
- Future recipe nutrition calculations.
- Future shopping list aggregation.

Prefer testing pure functions.

Do not make unit tests depend on live Krónan API
requests or real credentials.

Use representative fixtures for API responses.

Do not include private customer information in
test fixtures.

### Manual testing

When modifying product search or filtering, verify:

- Initial page load.
- Regular search.
- Clearing search.
- Skráargatið browsing.
- Combined text and tag search.
- Availability toggle.
- Pagination.
- Empty results.
- Loading states.
- Error states.
- Missing product images.
- Missing nutritional information.
- Nutrition loading.
- Icelandic text.
- Dark mode.
- Responsive layouts.
- Keyboard accessibility.

Do not claim tests passed unless they were actually
executed successfully.

Report any checks that could not be run.

## 18. Current application status

The following functionality has been implemented or
introduced during development.

Inspect the actual codebase to confirm its current
state.

### Foundation

- Next.js application.
- TypeScript.
- Tailwind CSS v4.
- Icelandic interface.
- Dark mode.
- Semantic theme colors.
- Shared formatting utilities.

### Krónan integration

- OpenAPI-generated TypeScript types.
- Typed server-side API client.
- Environment-based authentication.
- Successful authentication test.
- Product search.
- Product tags.
- Products by tag.
- Batch product details.
- Remote product images.

### Product explorer

- Search input.
- Debounced search.
- Suggested search terms.
- Product cards.
- Product prices.
- Discounts.
- Product tags.
- Skráargatið filter.
- Combined Skráargatið and text search.
- Availability toggle enabled by default.
- Pagination.
- Loading skeletons.
- Error states.
- Empty states.

### Nutrition

- Batch nutritional information retrieval.
- Nutrition caching.
- Normalized nutritional values.
- Neutral nutrition styling.
- Expandable raw nutritional information.
- Nutrition unit tests.

### Caching

- Bounded Skráargatið cache.
- Bounded nutrition cache.
- Local filtering of cached Skráargatið products.

## 19. Current issue and next development task

The immediate issue is that selecting "Allar vörur"
with an empty search field displays no products.

The existing implementation requires either:

- A selected product tag.
- A search query containing at least two characters.

As a result, "Allar vörur" currently behaves as a
search mode instead of a catalogue browsing mode.

### Desired behavior

When opening the application:

- Allar vörur is selected by default.
- Aðeins vörur á lager is enabled by default.
- Products should be displayed immediately.
- Searching should be optional.
- Clearing the search should restore product browsing.
- Skráargatið filtering should continue working.
- Availability filtering should continue working.
- Pagination should continue working.
- Nutrition should continue loading for visible products.

### Implementation instructions

First inspect:

    api/kronan.openapi.yaml
    src/hooks/useProductSearch.ts
    src/components/products/ProductExplorer.tsx
    src/app/api/kronan/products/

Determine whether Krónan provides:

1. An unfiltered paginated product catalogue endpoint.
2. A documented empty-query search mode.
3. Category-based paginated product browsing.

Prefer an official paginated catalogue endpoint
if one exists.

Only use empty search queries if the documentation
or a controlled request confirms they are supported.

If catalogue browsing requires categories, implement
a suitable category browsing experience.

Do not invent a wildcard search query.

Do not retrieve the entire catalogue to simulate
pagination.

Do not fetch every category simultaneously.

Do not silently substitute a single category while
labeling it "Allar vörur".

If the API cannot support true all-product browsing,
explain the limitation and use an accurate browsing
label or category selection experience.

Preserve all existing functionality.

Do not redesign unrelated components.

Run the available quality checks after implementing
the fix.

## 20. Development roadmap

The following roadmap describes intended future
functionality.

It is not authorization to implement everything
at once.

### Phase 1 — Product catalogue

- Fix initial product browsing.
- Retrieve the product category tree.
- Implement category navigation.
- Support category filtering.
- Identify food and non-food categories.
- Exclude non-food products from ingredient selection.
- Combine compatible filters.
- Improve product sorting.
- Improve pagination.

Do not classify products as food solely based on
Skráargatið or nutritional information.

Use verified category data.

### Phase 2 — Application layout

Introduce a shared responsive application layout.

Planned navigation:

- Yfirlit
- Vörur
- Uppskriftir
- Vikumatseðill
- Innkaupalisti
- Uppáhald
- Stillingar

Use a sidebar on suitable desktop screen sizes.

Provide an appropriate mobile navigation experience.

Use shared layout components.

Keep the dark design system.

### Phase 3 — Advanced product filtering

Potential filters:

- Availability.
- Product categories.
- Skráargatið.
- Price range.
- Protein.
- Fiber.
- Calories.
- Dietary preferences.
- Product tags.
- Brand.

Potential sorting:

- Relevance.
- Price.
- Unit price.
- Protein.
- Fiber.
- Calories.
- Name.

Clearly distinguish filters applied to:

- The entire result set.
- A bounded cached collection.
- The current page only.

Do not present page-local filtering or sorting as
global catalogue filtering or sorting.

Do not implement global nutritional filtering by
fetching nutrition for every product in the catalogue.

### Phase 4 — Product details and ingredients

- Individual product detail views.
- Detailed nutritional information.
- Product descriptions.
- Package sizes.
- Ingredient selection.
- Ingredient quantities.
- Favorite products.
- Ingredient substitutions.

Verify product quantity and nutritional measurement
basis before performing calculations.

### Phase 5 — Recipes

- Retrieve Krónan recipes.
- Browse and search recipes.
- Display recipe details.
- Create custom recipes.
- Edit custom recipes.
- Save favorite recipes.
- Select ingredients.
- Configure serving sizes.
- Scale ingredient quantities.
- Calculate estimated recipe costs.
- Calculate recipe nutrition after measurement
  assumptions have been verified.

Do not invent missing ingredient nutrition.

### Phase 6 — Weekly meal planning

- Weekly calendar.
- Breakfast.
- Lunch.
- Dinner.
- Snacks.
- Add recipes to individual meals.
- Add custom meals.
- Adjust serving sizes.
- Daily nutrition summaries.
- Weekly nutrition summaries.
- Estimated weekly food costs.
- Meal preparation planning.
- Leftover management.

The interface should make meal planning easy and
avoid unnecessary manual work.

### Phase 7 — Shopping lists

- Generate shopping lists from meal plans.
- Combine matching ingredients.
- Aggregate compatible quantities.
- Convert compatible units.
- Group items by category.
- Mark items as purchased.
- Add custom shopping items.
- Estimate grocery costs.
- Account for package sizes where possible.
- Account for estimated weight-based prices.

Do not combine incompatible measurement units.

Do not automatically place orders.

Keep local shopping lists separate from external
Krónan shopping baskets.

### Phase 8 — Personalization

Potential user preferences:

- Daily calorie targets.
- Protein targets.
- Fiber targets.
- Dietary preferences.
- Allergies.
- Disliked ingredients.
- Favorite ingredients.
- Food budget.
- Household size.
- Preferred cooking time.
- Meal preparation frequency.
- Number of meals per day.

Keep preferences configurable.

Do not hardcode personal preferences into shared
business logic.

Do not make medical or nutritional claims based
solely on product tags.

### Phase 9 — AI meal planning

Potential functionality:

- Generate personalized weekly meal plans.
- Suggest recipes using available ingredients.
- Suggest ingredient substitutions.
- Prioritize available groceries.
- Respect dietary preferences.
- Respect budget constraints.
- Consider nutritional targets.
- Reduce ingredient waste.
- Reuse ingredients across multiple meals.
- Account for leftovers.

AI-generated recommendations should use verified
product and recipe data.

Do not invent:

- Product SKUs.
- Product availability.
- Product prices.
- Product nutritional values.
- Recipe ingredients presented as API facts.

Validate generated meal plans before displaying
calculated totals.

Keep AI service credentials server-side.

Never send the Krónan access token to an AI service.

Minimize the personal data sent to external services.

AI integration is a future feature and should not
be added until explicitly requested.

## 21. Data persistence

The current application primarily uses API data and
temporary in-memory caches.

A persistent database has not been selected.

Do not introduce a database without a clear need
and an explicit architectural decision.

Future persistent data may include:

- Custom recipes.
- Favorite products.
- Favorite recipes.
- Weekly meal plans.
- Shopping lists.
- User preferences.

Keep externally sourced Krónan data separate from
user-created data.

Do not store unnecessary personal information.

Do not persist a complete copy of the Krónan
catalogue.

When persistence is needed, discuss the simplest
appropriate solution before introducing infrastructure.

## 22. Working with the project owner

The project owner is a software developer and wants
to understand important implementation decisions.

When completing a task:

- Inspect the existing implementation first.
- Implement the requested feature directly.
- Preserve unrelated functionality.
- Explain significant architectural decisions.
- Identify any important limitations.
- Run relevant checks.
- Summarize the changes.
- List the files created or modified.
- Report test results accurately.

Keep explanations practical and concise.

Do not explain every basic programming concept
unless requested.

Do not provide complete replacement files when
direct workspace editing is available.

Do not ask unnecessary clarification questions
when the codebase and these instructions establish
a reasonable solution.

Ask before making consequential decisions involving:

- New infrastructure.
- New databases.
- Paid external services.
- Major architectural changes.
- Breaking dependency upgrades.
- Destructive operations.
- External account modifications.
- Purchasing or ordering products.
- Handling sensitive personal data.

Do not commit, push, deploy or publish changes
unless explicitly requested.

Do not revert existing user changes.

If something cannot be implemented correctly
because of API limitations, explain the limitation
rather than implementing a misleading workaround.

The goal is to build Máltíðaplan incrementally,
with each feature providing a reliable foundation
for the next.


## Ingredient information and exclusions

Ingredient information is separate from nutritional
information.

Use verified ingredient declarations from the API
where available.

Maintain centralized ingredient normalization,
alias matching and exclusion logic.

Support Icelandic names, English names, alternative
names and verified E-numbers.

Do not hardcode the project owner's personal
ingredient exclusions into shared business logic.

Ingredient exclusions must be configurable.

Distinguish between:

- Confirmed ingredient matches.
- No matches detected in available ingredient data.
- Missing or insufficient ingredient information.

Never interpret missing ingredient information
as proof that an ingredient is absent.

Do not infer ingredient absence from Skráargatið,
nutritional values or dietary tags.

Use deterministic ingredient matching for product
filtering, recipe validation and AI meal plan
validation.

Reuse existing batch product detail requests where
possible.

Do not introduce bulk catalogue retrieval to support
ingredient filtering.

Clearly communicate the scope and limitations of
ingredient filtering.
