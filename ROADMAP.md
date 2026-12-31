
# Máltíðaplan — Development Roadmap

## 1. Product vision

Máltíðaplan is a personal meal planning application
designed around groceries available in Iceland,
initially using the Krónan Public API.

The application should make it easier to decide what
to eat, discover suitable ingredients, meet nutritional
goals, manage grocery expenses and reduce food waste.

The long-term vision is an intelligent meal planner
that connects real grocery products, recipes,
nutrition, ingredient preferences, meal planning
and shopping lists into one seamless experience.

### Product goals

- Reduce the time spent deciding what to eat.
- Make healthy eating easier.
- Make nutritional information accessible.
- Help users avoid unwanted ingredients and additives.
- Simplify grocery shopping.
- Make grocery costs more predictable.
- Reduce unnecessary purchases.
- Reduce food and ingredient waste.
- Support meal preparation and leftovers.
- Make meal planning sustainable and enjoyable.
- Minimize repetitive manual work.
- Generate personalized meal plans using AI.

### Product principles

- Icelandic-first experience.
- Dark, clean and accessible interface.
- Real grocery data rather than invented products.
- Accurate and transparent nutritional calculations.
- Configurable dietary and ingredient preferences.
- Practical functionality over unnecessary complexity.
- Personalization without excessive configuration.
- Automation without removing user control.
- Efficient and responsible API usage.
- Transparent handling of missing information.

## 2. Target experience

The intended user journey is:

1. Configure nutritional goals and food preferences.
2. Configure ingredients and additives to avoid.
3. Discover suitable, available grocery products.
4. Find or create suitable recipes.
5. Select meals for the upcoming week.
6. Adjust serving sizes.
7. Review nutritional totals.
8. Review estimated grocery costs.
9. Generate a consolidated shopping list.
10. Shop for the required ingredients.
11. Prepare meals and manage leftovers.
12. Reuse successful meal plans and recipes.

Eventually, AI should be able to assist with most
of these steps while allowing the user to review
and adjust the results.

The application must remain useful without AI.

## 3. Roadmap conventions

### Task status

- [x] Previously implemented or introduced.
- [ ] Not implemented or not yet verified.

Completed checkboxes in the initial roadmap reflect
previous development discussions and must be verified
against the actual codebase.

### Milestone status

- Complete
- In progress
- Planned
- Blocked
- Deferred

### Priorities

- P0: Required for the current milestone.
- P1: Important for the first usable release.
- P2: Valuable improvement.
- P3: Optional or experimental.

This roadmap describes intended functionality.

It does not authorize implementing every feature
without an explicit request.

Implementation conventions and technical constraints
are defined in AGENTS.md.

Inspect the actual codebase before marking tasks
as complete.

Update this roadmap when a milestone or meaningful
feature is completed.

Do not mark untested functionality as verified.

## 4. Current focus

Current milestone: Product catalogue.

### Immediate task

Implement category browsing as the primary way to
discover products.

Currently, selecting "Allar vörur" with an empty
search field does not display products.

Expected behavior:

- Categories are accessible immediately.
- Only categories that return products from the API are selectable.
- Selecting a leaf category loads its products.
- Availability filtering is enabled by default.
- Skráargatið filtering continues to work.
- Pagination continues to work.
- Nutrition loads for visible products.

Investigate the documented Krónan API capabilities
before selecting an implementation.

The API does not provide a separate unfiltered
catalogue endpoint. Do not use empty search as a
substitute for "Allar vörur"; use verified categories.

### Upcoming tasks

1. Implement product catalogue browsing.
2. Retrieve and display product categories.
3. Support category filtering.
4. Identify food and non-food categories.
5. Introduce shared application navigation.
6. Investigate ingredient information in the API.
7. Introduce a shared product details cache.
8. Implement ingredient exclusion filters.
9. Improve nutritional filtering and sorting.
10. Establish reliable ingredient and nutrition
    calculations.

## 5. Milestone 1 — Application foundation

Status: In progress; verification pending
Priority: P0

Goal:

Establish a maintainable technical and visual
foundation for the application.

### Project setup

- [x] Create Next.js application.
- [x] Configure TypeScript.
- [x] Configure Tailwind CSS v4.
- [x] Configure App Router.
- [x] Configure ESLint.
- [x] Configure source directory structure.
- [x] Configure import aliases.
- [ ] Verify Git repository configuration.
- [ ] Verify environment variable documentation.
- [x] Verify production build.
- [x] Maintain project README.
- [ ] Maintain AGENTS.md.
- [ ] Maintain ROADMAP.md.

### Design system

- [x] Establish Icelandic interface.
- [x] Configure Icelandic HTML language.
- [x] Introduce permanent dark mode.
- [x] Define semantic theme colors.
- [x] Establish emerald accent color.
- [x] Introduce reusable toggle component.
- [x] Establish consistent nutrition styling.
- [ ] Establish reusable button components.
- [ ] Establish reusable input components.
- [ ] Establish reusable filter components.
- [ ] Establish reusable dialog components.
- [ ] Establish reusable loading components.
- [ ] Establish reusable empty-state components.
- [ ] Establish reusable error-state components.
- [ ] Verify mobile layouts.
- [ ] Verify keyboard accessibility.
- [ ] Verify color contrast.

### API foundation

- [x] Add Krónan OpenAPI specification.
- [x] Generate TypeScript API types.
- [x] Create typed API client.
- [x] Configure server-side authentication.
- [x] Verify authentication.
- [x] Create internal API routes.
- [x] Configure remote product images.
- [x] Create shared product models.
- [x] Create product mapping functions.
- [ ] Review upstream error handling.
- [ ] Review rate-limit handling.
- [ ] Review API cache compliance.
- [ ] Review API data completeness.

### Testing

- [x] Introduce nutrition unit tests.
- [x] Introduce availability unit tests.
- [x] Verify Vitest installation.
- [x] Verify all existing unit tests pass.
- [x] Verify TypeScript checks pass.
- [x] Verify ESLint passes.
- [x] Verify production build succeeds.

### Completion criteria

- Application runs locally.
- Authentication works securely.
- Existing functionality is stable.
- No unresolved TypeScript or lint errors.
- Unit tests pass.
- Production build succeeds.
- No credentials are exposed to the client.
- Project documentation reflects the implementation.

## 6. Milestone 2 — Product catalogue

Status: In progress
Priority: P0

Goal:

Allow the user to browse and discover grocery
products without needing to know exactly what
to search for.

### Product browsing

- [x] Investigate catalogue browsing endpoints.
- [x] Decide against empty-query browsing.
- [x] Display category browsing controls on initial
      page load.
- [x] Restore category browsing after leaving search.
- [x] Support accurate category pagination.
- [x] Handle unavailable catalogue functionality
      transparently.

### Product search

- [x] Implement text search.
- [x] Implement debounced requests.
- [x] Cancel obsolete requests.
- [x] Add suggested search terms.
- [x] Add search loading skeletons.
- [x] Add search error states.
- [x] Add empty-result states.
- [x] Add pagination.
- [ ] Improve search result relevance.
- [x] Preserve search state when navigating.
- [x] Improve pagination edge cases.
- [x] Store product filters in URL parameters.
- [ ] Add clear-search functionality.
- [ ] Add clear-filters functionality.

### Product cards

- [x] Display product images.
- [x] Display product names.
- [x] Display brand when available.
- [x] Display prices.
- [x] Display estimated weight-based prices.
- [x] Display price information.
- [x] Display discounts.
- [x] Display product tags.
- [x] Display unavailable status.
- [x] Display nutritional information.
- [x] Display package sizes consistently.
- [x] Display comparable unit prices.
- [ ] Add product detail navigation.
- [ ] Display ingredient exclusion warnings.
- [ ] Display ingredient information availability.
- [x] Add favorite product action.

### Product categories

- [x] Retrieve category tree.
- [x] Display top-level categories.
- [x] Display subcategories.
- [x] Support nested category navigation.
- [x] Support category-based product browsing.
- [ ] Support category filtering with search
      where supported.
- [x] Display category breadcrumbs.
- [ ] Identify food categories.
- [ ] Identify non-food categories.
- [ ] Exclude non-food products from ingredient
      selection.
- [x] Handle unknown product categories.
- [ ] Allow browsing of all supported food categories.

Do not assume every Skráargatið product is food.

Use verified category information.

The current API returns products directly only for the
lowest category level. Parent categories are supported
by loading and combining their descendant leaf-category
results on demand, matching the public Krónan browsing
experience without fetching the full catalogue.

### Availability

- [x] Introduce availability helper.
- [x] Add availability toggle.
- [x] Enable availability filtering by default.
- [x] Hide temporarily unavailable products.
- [x] Hide products with invalid or zero prices.
- [x] Allow unavailable products to be displayed.
- [x] Filter cached Skráargatið products before
      pagination.
- [x] Request nutrition only for visible products.
- [ ] Verify availability behavior across categories.
- [ ] Improve availability result counts where
      supported by the API.
- [ ] Review availability freshness limitations.
- [ ] Refresh availability when selecting ingredients
      for shopping lists where appropriate.

Availability is based on API information and
application-specific rules.

It is not a guarantee of physical stock.

### Product tags

- [x] Retrieve product tags.
- [x] Introduce shared tag constants.
- [x] Implement Skráargatið filter.
- [x] Implement combined Skráargatið and search.
- [x] Combine Skráargatið and availability filters.
- [x] Support additional relevant tags.
- [x] Support multiple compatible tag filters.
- [x] Display active tag filters.
- [x] Support removing individual tag filters.

### Completion criteria

- The product catalogue is useful without searching.
- Category browsing works.
- Search and supported filters work together.
- Unavailable products are hidden by default.
- Result counts accurately describe their scope.
- Pagination works reliably.
- API usage remains bounded and efficient.

## 7. Milestone 3 — Application navigation

Status: Planned
Priority: P1

Goal:

Create a shared application shell that supports
the growing feature set.

### Planned routes

| Route | Icelandic title |
|---|---|
| / | Yfirlit |
| /products | Vörur |
| /recipes | Uppskriftir |
| /meal-plan | Vikumatseðill |
| /shopping-list | Innkaupalisti |
| /favorites | Uppáhald |
| /settings | Stillingar |

Routes are proposals and may be adjusted during
implementation.

### Shared layout

- [ ] Create application shell.
- [ ] Create desktop sidebar.
- [ ] Create mobile navigation.
- [ ] Display active navigation item.
- [ ] Create shared page header.
- [ ] Establish consistent page widths.
- [ ] Establish consistent page spacing.
- [ ] Move product explorer to product page.
- [ ] Preserve product search state when appropriate.
- [ ] Create meaningful empty states for new pages.
- [ ] Provide accessible navigation controls.

### Dashboard

The dashboard should eventually provide:

- [ ] Today's planned meals.
- [ ] Upcoming meals.
- [ ] Weekly meal plan overview.
- [ ] Daily nutrition summary.
- [ ] Weekly grocery cost estimate.
- [ ] Shopping list progress.
- [ ] Quick access to frequently used recipes.
- [ ] Quick access to favorite products.
- [ ] Quick access to nutritional goals.
- [ ] Warnings for unavailable planned ingredients.
- [ ] Warnings for conflicting ingredient preferences.

Only display real, available application data.

Do not display invented dashboard statistics.

### Completion criteria

- Navigation works on desktop and mobile.
- Existing product functionality remains intact.
- Pages use consistent styling.
- Navigation does not trigger unnecessary API calls.
- Unimplemented features are clearly identified.

## 8. Milestone 4 — Advanced product discovery

Status: Planned
Priority: P1

Goal:

Help the user find suitable ingredients based on
nutrition, price, ingredient composition and
dietary preferences.

### Shared product details cache

Priority: P1

The existing nutrition integration retrieves full
product details but currently retains primarily
nutritional information.

Investigate extending or replacing the nutrition
cache with a shared product details cache.

- [ ] Inspect the product detail response schema.
- [ ] Identify available ingredient fields.
- [ ] Identify available allergen fields.
- [ ] Identify available package quantity fields.
- [ ] Identify available nutritional basis fields.
- [ ] Define shared product detail models.
- [ ] Cache nutritional information.
- [ ] Cache ingredient declarations.
- [ ] Cache allergen information where available.
- [ ] Cache package quantities.
- [ ] Cache relevant category information.
- [ ] Cache product descriptions.
- [ ] Cache product tags where appropriate.
- [ ] Reuse existing batch product detail requests.
- [ ] Deduplicate concurrent detail requests.
- [ ] Preserve bounded cache size.
- [ ] Define appropriate cache expiration rules.
- [ ] Handle missing product details.
- [ ] Preserve existing nutrition functionality.

Do not cache unrelated customer information.

Do not introduce full catalogue caching.

Only retain fields needed by application features.

Use appropriate freshness rules for different data.

Product availability and prices may require more
frequent refreshes than ingredient declarations
and nutritional information.

### Product filters

- [ ] Category.
- [ ] Availability.
- [ ] Skráargatið.
- [x] Price range.
- [x] Brand.
- [x] Icelandic products.
- [x] Organic products.
- [x] Vegan products.
- [x] Gluten-free products.
- [x] Lactose-free products.
- [x] Products on sale.
- [x] Low-price products.
- [ ] Protein content.
- [ ] Fiber content.
- [ ] Energy content.
- [ ] Fat content.
- [ ] Saturated fat content.
- [ ] Sugar content.
- [ ] Salt content.
- [ ] Ingredient exclusions.
- [x] Ingredient information availability.
- [x] Nutrition information availability.

### Ingredient exclusion filters

Priority: P1

Allow users to exclude products containing specific
ingredients, additives and sweeteners.

Ingredient exclusions must be independent of
nutritional filters and product tags.

#### Ingredient data

- [x] Investigate ingredient information in the
      Krónan API product detail response.
- [x] Retrieve ingredient text where available.
- [ ] Preserve original ingredient descriptions.
- [x] Normalize ingredient descriptions for matching.
- [x] Cache ingredient information efficiently.
- [ ] Distinguish ingredient declarations from
      marketing descriptions.
- [ ] Identify incomplete ingredient declarations.
- [ ] Distinguish missing ingredient information
      from confirmed ingredient matches.
- [ ] Investigate compound ingredient information.
- [ ] Investigate allergen information where available.

If the API does not provide ingredient declarations,
document the limitation.

Do not invent ingredient information or retrieve it
from unauthorized sources.

#### Ingredient filtering

- [x] Add ingredient exclusion filters.
- [ ] Support multiple excluded ingredients.
- [ ] Support custom ingredient exclusions.
- [x] Provide commonly excluded ingredient suggestions.
- [x] Support Icelandic ingredient names.
- [x] Support English ingredient names.
- [x] Support alternative ingredient names.
- [x] Support E-number matching.
- [x] Support case-insensitive matching.
- [x] Support Icelandic character normalization.
- [x] Support common punctuation variations.
- [x] Prevent incorrect partial-word matches.
- [x] Display active ingredient exclusions.
- [x] Remove individual ingredient exclusions.
- [x] Clear all ingredient exclusions.
- [ ] Combine exclusions with availability filtering.
- [ ] Combine exclusions with Skráargatið filtering.
- [ ] Combine exclusions with category filtering.
- [ ] Combine exclusions with nutritional filtering.
- [ ] Optionally hide products with missing ingredient
      information.
- [ ] Allow users to inspect excluded products.

#### Common ingredient exclusions

Examples of configurable exclusions:

| Ingredient | E-number |
|---|---|
| Aspartame / Aspartam | E951 |
| Acesulfame K / Asesúlfam K | E950 |
| Sucralose / Súkralósi | E955 |
| Saccharin / Sakkarín | E954 |
| Cyclamates | E952 |
| Aspartame-acesulfame salt | E962 |
| Monosodium glutamate | E621 |
| Sorbitol | E420 |
| Mannitol | E421 |
| Maltitol | E965 |
| Xylitol | E967 |
| Erythritol | E968 |
| Steviol glycosides | E960 family |

Other configurable exclusions may include:

- Palm oil.
- Specific preservatives.
- Specific colorings.
- Specific flavor enhancers.
- Specific sweeteners.
- Specific oils.
- Specific food ingredients.

These examples are not a list of inherently
unhealthy ingredients.

Exclusions reflect individual user preferences.

Do not limit users to predefined ingredients.

Verify aliases and E-number mappings before using
them in production matching logic.

#### Ingredient groups

Priority: P2

- [ ] Support excluding all configured sweeteners.
- [ ] Support excluding selected artificial sweeteners.
- [ ] Support excluding selected sugar alcohols.
- [ ] Support excluding selected colorings.
- [ ] Support excluding selected preservatives.
- [ ] Support excluding selected flavor enhancers.
- [ ] Support custom ingredient groups.
- [ ] Display which ingredients belong to a group.
- [ ] Allow individual group exceptions.

Ingredient groups must use explicit, verified
ingredient mappings.

Do not classify ingredients using arbitrary
E-number ranges.

#### Ingredient matching

Maintain centralized ingredient normalization
and alias matching logic.

For example, an aspartame exclusion should recognize:

- Aspartam.
- Aspartame.
- E951.
- E 951.
- E-951.
- Relevant compound additives containing aspartame,
  such as E962.

Use verified ingredient aliases.

Support relevant spelling and formatting variations.

Distinguish actual ingredient declarations from
unrelated product descriptions and marketing text.

Avoid incorrectly matching statements such as
"contains no aspartame" as ingredient declarations.

Do not assume every free-text declaration can be
interpreted with complete certainty.

Do not infer ingredient absence from:

- Nutritional values.
- Product names.
- Product images.
- Skráargatið.
- Dietary tags.
- Sugar-free labels.
- Organic labels.

Use deterministic matching where possible.

Keep ingredient matching independent of AI.

#### Ingredient information status

Distinguish between:

1. Contains an excluded ingredient.
2. No excluded ingredient detected in available data.
3. Ingredient information unavailable or insufficient.

Missing ingredient information must not be interpreted
as confirmation that a product is ingredient-free.

Allow users to configure whether products with
unknown ingredient information should be displayed.

Clearly label products with unknown ingredient
information.

Do not describe a product as guaranteed free of an
ingredient based solely on incomplete API data.

#### Ingredient filtering interface

Use Icelandic terminology.

Suggested interface labels:

- Innihaldsefni
- Útilokuð innihaldsefni
- Bæta við innihaldsefni
- Leita að innihaldsefni
- Hreinsa útilokanir
- Fela vörur sem vantar innihaldslýsingu
- Innihaldslýsing ekki tiltæk
- Inniheldur útilokað innihaldsefni
- Sýna útilokaðar vörur

The interface should allow:

- Selecting common exclusions.
- Searching available ingredient suggestions.
- Entering custom ingredients.
- Selecting multiple exclusions.
- Removing individual exclusions.
- Clearing all exclusions.
- Inspecting matching ingredients.
- Configuring unknown ingredient handling.

Avoid requiring users to enter every alternative
name or E-number manually.

#### Product card and detail integration

- [ ] Display ingredient declarations.
- [ ] Highlight matching excluded ingredients.
- [ ] Display ingredient information availability.
- [ ] Explain why a product was excluded.
- [ ] Allow users to inspect excluded products.
- [ ] Display warnings for saved products containing
      excluded ingredients.
- [ ] Display ingredient and allergen information
      separately where appropriate.
- [ ] Display original ingredient information without
      silently altering its meaning.

#### API efficiency

- [ ] Reuse batch product detail requests.
- [ ] Avoid separate requests for each ingredient.
- [ ] Reuse shared product detail caches.
- [ ] Avoid retrieving details for products already
      excluded by cheaper filters.
- [ ] Clearly communicate the scope of filtering.

Do not retrieve the entire product catalogue to
perform ingredient filtering.

If filtering is limited to the current page,
communicate this limitation accurately.

Do not present unfiltered API counts as exact
ingredient-filtered counts.

#### Ingredient exclusion tests

- [ ] Test Icelandic ingredient names.
- [ ] Test English ingredient names.
- [ ] Test E-number aliases.
- [ ] Test E-number formatting variations.
- [ ] Test compound additives.
- [ ] Test multiple exclusions.
- [ ] Test custom exclusions.
- [ ] Test missing ingredient information.
- [ ] Test incomplete ingredient information.
- [ ] Test incorrect partial-word matches.
- [ ] Test negative marketing statements.
- [ ] Test ingredient group matching.
- [ ] Test combined product filters.
- [ ] Test unknown ingredient handling.
- [ ] Test pagination with excluded products.

#### Completion criteria

- Users can exclude specific ingredients.
- Alternative names and E-numbers are recognized.
- Multiple exclusions work together.
- Missing information is handled transparently.
- Existing product filters continue working.
- Ingredient filtering does not introduce excessive
  API requests.
- Matching logic is independently tested.

### Sorting

- [x] Relevance.
- [x] Product name.
- [x] Lowest price.
- [x] Highest price.
- [x] Lowest comparable unit price.
- [x] Highest protein content.
- [x] Highest fiber content.
- [x] Lowest energy content.
- [x] Lowest sugar content.
- [x] Largest discount.

Only compare nutritional values when their
measurement bases are compatible.

Only compare unit prices when their units are
compatible.

Clearly distinguish page-local sorting from
global result sorting.

### Product comparison

Priority: P2

- [x] Select products for comparison.
- [x] Compare nutritional information.
- [x] Compare ingredient declarations.
- [x] Compare excluded ingredient matches.
- [x] Compare package sizes.
- [x] Compare prices.
- [ ] Compare comparable unit prices.
- [x] Compare product tags.
- [ ] Compare protein per 100 kcal.
- [ ] Compare fiber per 100 kcal.
- [ ] Compare estimated cost per gram of protein.
- [ ] Compare estimated cost per gram of fiber.

Derived comparisons require verified measurement
bases and compatible units.

### Favorites

- [ ] Favorite products.
- [ ] Remove favorite products.
- [ ] Browse favorite products.
- [x] Search favorite products.
- [x] Refresh favorite product availability.
- [x] Refresh favorite product prices.
- [ ] Refresh relevant ingredient information.
- [x] Warn when favorite products conflict with
      saved ingredient exclusions.

### Completion criteria

- Filters have clearly defined scopes.
- Sorting does not misrepresent page-local results
  as global results.
- Ingredient exclusions work reliably where
  ingredient data is available.
- Nutritional comparisons are accurate.
- Missing data is handled explicitly.
- No bulk catalogue retrieval is introduced.

## 9. Milestone 5 — Ingredients and nutrition engine

Status: Planned
Priority: P1

Goal:

Establish reliable ingredient quantities, unit
conversions, nutritional calculations, ingredient
validation and cost calculations.

This milestone is a prerequisite for accurate
recipe and meal plan totals.

### Product details

- [ ] Create product detail page or dialog.
- [ ] Retrieve individual product details.
- [ ] Display product description.
- [ ] Display full nutritional information.
- [ ] Display ingredient declarations.
- [ ] Display allergen information where available.
- [ ] Display excluded ingredient matches.
- [ ] Display package quantity.
- [ ] Display quantity units.
- [ ] Display product categories.
- [ ] Display product tags.
- [ ] Display current availability.
- [ ] Display relevant price information.
- [ ] Add product favorite action.
- [ ] Add product to recipe action.
- [ ] Add product to shopping list action.

### Nutrition data

- [x] Retrieve batch product details.
- [x] Retrieve nutritional information.
- [x] Cache nutrition by SKU.
- [x] Normalize decimal values.
- [x] Normalize energy values.
- [x] Normalize macronutrients.
- [x] Preserve missing nutritional values.
- [x] Display raw nutritional information.
- [ ] Verify nutritional measurement basis.
- [ ] Support nutrition per 100 g.
- [ ] Support nutrition per 100 ml.
- [ ] Support nutrition per serving when documented.
- [ ] Distinguish raw and prepared nutrition
      where relevant.
- [ ] Track nutritional data completeness.
- [ ] Support additional nutrients where available.

### Nutritional measurement basis

The measurement basis of the nutritional values
has not yet been confirmed.

Do not automatically assume that API values are:

- Per 100 g.
- Per 100 ml.
- Per serving.
- Per package.

Verify the measurement basis before implementing
portion-based calculations.

Distinguish weight from volume.

Do not assume that 1 ml equals 1 g for all products.

### Ingredient model

- [ ] Define reusable ingredient model.
- [ ] Associate ingredients with product SKUs.
- [ ] Support custom ingredients.
- [ ] Support ingredient quantities.
- [ ] Support ingredient units.
- [ ] Support ingredient notes.
- [ ] Support optional ingredients.
- [ ] Support ingredient substitutions.
- [ ] Associate ingredient declarations where available.
- [ ] Track ingredient information completeness.
- [ ] Track nutritional information completeness.

### Measurement units

- [ ] Grams.
- [ ] Kilograms.
- [ ] Milliliters.
- [ ] Liters.
- [ ] Individual units.
- [ ] Packages.
- [ ] Teaspoons where conversion is known.
- [ ] Tablespoons where conversion is known.
- [ ] Other cooking units where conversion is known.

Do not convert between weight and volume without
appropriate product-specific conversion data.

### Nutrition calculations

- [ ] Calculate energy for ingredient quantities.
- [ ] Calculate protein for ingredient quantities.
- [ ] Calculate carbohydrates for quantities.
- [ ] Calculate fat for ingredient quantities.
- [ ] Calculate fiber for ingredient quantities.
- [ ] Calculate sugars for ingredient quantities.
- [ ] Calculate saturated fat for quantities.
- [ ] Calculate salt for ingredient quantities.
- [ ] Calculate additional nutrients.
- [ ] Aggregate ingredient nutrition.
- [ ] Calculate nutrition per serving.
- [ ] Handle incomplete nutritional information.
- [ ] Add comprehensive calculation unit tests.

### Ingredient validation engine

- [ ] Define reusable ingredient exclusion model.
- [ ] Define centralized ingredient alias dictionary.
- [ ] Validate individual products.
- [ ] Validate custom ingredients.
- [ ] Validate compound ingredients.
- [ ] Validate recipe ingredients.
- [ ] Validate ingredient substitutions.
- [ ] Validate meal plan ingredients.
- [ ] Return matching excluded ingredients.
- [ ] Return unknown ingredient information status.
- [ ] Distinguish strict exclusions from preferences.
- [ ] Provide understandable validation messages.
- [ ] Add comprehensive validation unit tests.

Use the same ingredient validation logic throughout
the application.

Do not duplicate exclusion rules in product,
recipe, meal plan and AI components.

### Cost calculations

- [ ] Calculate estimated ingredient usage cost.
- [ ] Calculate estimated package purchase cost.
- [ ] Distinguish usage cost from purchase cost.
- [ ] Handle weight-based prices.
- [ ] Handle package-based prices.
- [ ] Handle missing prices.
- [ ] Handle discounted prices.
- [ ] Handle incompatible quantity units.
- [ ] Add comprehensive cost calculation tests.

Example:

A 500 g package costs 500 kr.

A recipe uses 100 g.

Estimated ingredient usage cost: 100 kr.
Estimated package purchase cost: 500 kr.

Both values are useful but must not be confused.

### Completion criteria

- Nutrition calculations use verified measurement
  bases.
- Quantity conversions are reliable.
- Missing information is never treated as zero.
- Ingredient exclusions use reusable validation logic.
- Estimated costs are clearly labeled.
- Calculation logic is independently tested.
- Recipe and meal planning features can reuse the
  same calculation and validation engines.

## 10. Milestone 6 — Recipes

Status: Planned
Priority: P1

Goal:

Allow the user to discover, create, save and
reuse recipes connected to real grocery products.

### Krónan recipes

- [ ] Investigate recipe API endpoints.
- [ ] Retrieve recipe listings.
- [ ] Implement recipe search.
- [ ] Display recipe images.
- [ ] Display recipe descriptions.
- [ ] Display recipe ingredients.
- [ ] Display preparation instructions.
- [ ] Display cooking time where available.
- [ ] Display serving sizes.
- [x] Identify associated grocery products.
- [x] Handle missing or unavailable products.
- [ ] Preserve recipe source attribution.
- [ ] Validate recipes against ingredient exclusions.
- [x] Identify recipes with unknown ingredient data.

### Custom recipes

- [ ] Create recipes.
- [ ] Edit recipes.
- [ ] Delete recipes with confirmation.
- [ ] Duplicate recipes.
- [ ] Add recipe names.
- [ ] Add recipe descriptions.
- [ ] Add preparation instructions.
- [ ] Add preparation time.
- [ ] Add cooking time.
- [ ] Add number of servings.
- [ ] Select ingredients from product catalogue.
- [ ] Add custom ingredients.
- [ ] Edit ingredient quantities.
- [ ] Edit ingredient units.
- [ ] Add recipe notes.
- [ ] Add recipe tags.
- [ ] Add optional ingredients.
- [ ] Add ingredient substitutions.
- [ ] Save recipe changes.

### Recipe nutrition

- [ ] Calculate total recipe nutrition.
- [ ] Calculate nutrition per serving.
- [ ] Display calories.
- [ ] Display protein.
- [ ] Display carbohydrates.
- [ ] Display fat.
- [ ] Display fiber.
- [ ] Display additional nutrients.
- [ ] Indicate incomplete nutrition totals.
- [ ] Recalculate when ingredients change.
- [ ] Recalculate when servings change.

### Recipe ingredient validation

- [x] Validate selected products against exclusions.
- [ ] Validate custom ingredients.
- [ ] Validate compound ingredients.
- [x] Identify excluded ingredients within products.
- [ ] Warn about strict ingredient conflicts.
- [ ] Warn about flexible preference conflicts.
- [ ] Identify unknown ingredient information.
- [ ] Suggest suitable replacement products.
- [ ] Validate replacement products.
- [ ] Revalidate recipes when preferences change.
- [ ] Revalidate recipes when relevant product
      ingredient information changes.

Do not silently delete or modify saved recipes when
ingredient preferences change.

Explain the conflict and allow the user to review it.

### Recipe costs

- [x] Calculate estimated total ingredient cost.
- [x] Calculate estimated cost per serving.
- [ ] Calculate estimated purchase cost.
- [ ] Identify ingredients already owned when
      inventory functionality becomes available.
- [x] Indicate missing product prices.
- [x] Indicate unavailable ingredients.
- [x] Refresh estimated costs on demand.

### Recipe organization

- [x] Favorite recipes.
- [x] Search saved recipes.
- [ ] Filter recipes by meal type.
- [x] Filter recipes by cooking time.
- [ ] Filter recipes by nutritional content.
- [ ] Filter recipes by estimated cost.
- [ ] Filter recipes by dietary preferences.
- [x] Filter recipes by ingredient exclusions.
- [ ] Filter recipes by available ingredients.
- [ ] Filter recipes by ingredient information
      completeness.
- [ ] Filter recipes suitable for meal preparation.

### Serving adjustments

- [x] Scale recipes to different serving counts.
- [x] Scale ingredient quantities.
- [ ] Preserve compatible units.
- [ ] Recalculate nutritional totals.
- [ ] Recalculate estimated costs.
- [ ] Handle practical rounding of quantities.

### Completion criteria

- Recipes can be discovered and created.
- Recipes can be saved and edited.
- Ingredients can reference real grocery products.
- Serving adjustments work.
- Nutrition and cost calculations are transparent.
- Ingredient conflicts are identified.
- Recipes are reusable in meal plans.

## 11. Milestone 7 — Weekly meal planning

Status: Planned
Priority: P1

Goal:

Create an easy-to-use weekly planner that combines
meals, recipes, nutrition, preferences and costs.

### Weekly calendar

- [ ] Display Monday through Sunday.
- [ ] Navigate between weeks.
- [ ] Return to current week.
- [ ] Display current day.
- [ ] Support Icelandic date formatting.
- [ ] Support desktop calendar layout.
- [ ] Support mobile day-based layout.

### Meal types

- [ ] Morgunmatur.
- [ ] Hádegismatur.
- [ ] Kvöldmatur.
- [ ] Millimál.
- [x] Support configurable meal types.
- [x] Support meals eaten away from home.
- [x] Support intentionally unplanned meals.

### Meal planning

- [ ] Add recipes to meals.
- [ ] Add individual products to meals.
- [ ] Add custom meals.
- [ ] Remove planned meals.
- [ ] Move meals between days.
- [ ] Copy meals between days.
- [ ] Adjust serving sizes.
- [x] Duplicate a day's meal plan.
- [ ] Duplicate an entire week.
- [x] Save reusable meal plan templates.
- [ ] Clear a week with confirmation.
- [ ] Add meal notes.
- [x] Lock meals that should not change.

### Nutritional summaries

- [ ] Calculate nutrition per meal.
- [ ] Calculate nutrition per day.
- [ ] Calculate nutrition per week.
- [ ] Calculate average daily nutrition.
- [ ] Display daily calories.
- [ ] Display daily protein.
- [ ] Display daily carbohydrates.
- [ ] Display daily fat.
- [ ] Display daily fiber.
- [ ] Indicate incomplete nutritional totals.
- [ ] Compare nutrition against configured targets.
- [ ] Identify days that differ substantially
      from configured targets.

### Ingredient preference validation

- [x] Validate meals against saved exclusions.
- [x] Identify recipes containing excluded ingredients.
- [x] Identify products with unknown ingredient data.
- [x] Display meal-level ingredient warnings.
- [x] Display weekly ingredient conflict summary.
- [ ] Suggest suitable ingredient substitutions.
- [ ] Revalidate meals when preferences change.
- [ ] Prevent automatic suggestions from violating
      strict ingredient exclusions.

Do not silently remove existing planned meals.

Allow the user to review and resolve conflicts.

### Cost summaries

- [ ] Estimate cost per meal.
- [ ] Estimate daily ingredient cost.
- [ ] Estimate weekly ingredient cost.
- [ ] Estimate weekly grocery purchase cost.
- [ ] Indicate missing price information.
- [ ] Compare costs against a grocery budget.

### Meal preparation

Priority: P1 for basic functionality.
Priority: P2 for advanced optimization.

- [x] Identify meals suitable for preparation
      in advance.
- [ ] Support batch cooking.
- [x] Schedule meal preparation days.
- [ ] Support multiple servings from one recipe.
- [ ] Assign prepared servings to future meals.
- [ ] Track planned leftovers.
- [ ] Avoid counting the same prepared ingredients
      multiple times in shopping lists.
- [ ] Display preparation notes.
- [x] Display quantities to prepare.
- [ ] Distinguish preparation day from consumption day.
- [ ] Support configurable meal preparation frequency.

### Ingredient reuse

- [ ] Identify ingredients shared across recipes.
- [ ] Identify partially used grocery packages.
- [ ] Suggest meals using remaining ingredients.
- [ ] Calculate ingredient requirements across
      the entire week.
- [ ] Minimize unnecessary ingredient variety.
- [ ] Balance meal variety against ingredient reuse.
- [ ] Identify opportunities to use full packages.
- [ ] Account for planned leftovers.
- [ ] Avoid duplicate purchases.

Example:

A 1 kg package of chicken breast is purchased.

- Monday: 400 g for chicken and vegetables.
- Wednesday: 300 g for chicken pasta.
- Friday: 300 g for a chicken and quinoa bowl.

Total used: 1 kg.
Unused quantity: 0 g.

The application should eventually help identify
these opportunities automatically.

### Completion criteria

- A complete week of meals can be planned.
- Meals can reference saved recipes.
- Serving sizes are configurable.
- Nutrition totals are calculated reliably.
- Ingredient conflicts are visible.
- Meal plans can be saved and reopened.
- Meal plans can generate shopping lists.
- Basic meal preparation and ingredient reuse
  are supported.

## 12. Milestone 8 — Shopping lists and budgeting

Status: Planned
Priority: P1

Goal:

Turn planned meals into a practical grocery
shopping list with estimated purchase costs.

### Shopping list generation

- [ ] Generate list from selected meal plan.
- [ ] Generate list for a selected date range.
- [ ] Generate list from individual recipes.
- [ ] Aggregate matching ingredients.
- [ ] Aggregate compatible quantities.
- [ ] Preserve incompatible units separately.
- [ ] Account for recipe serving sizes.
- [ ] Account for planned leftovers.
- [ ] Group items by grocery category.
- [ ] Identify unavailable products.
- [ ] Identify missing product prices.
- [ ] Identify excluded ingredient conflicts.
- [ ] Identify unknown ingredient information.
- [ ] Suggest suitable replacement products.

### Shopping list management

- [ ] Add manual shopping items.
- [ ] Remove items.
- [ ] Edit quantities.
- [ ] Edit notes.
- [ ] Mark items as purchased.
- [ ] Unmark purchased items.
- [ ] Display shopping progress.
- [ ] Hide completed items.
- [ ] Clear completed items.
- [ ] Save shopping lists.
- [ ] Reopen previous shopping lists.
- [ ] Preserve manual changes when regenerating
      a list.
- [ ] Refresh product availability on demand.
- [ ] Refresh product prices on demand.
- [ ] Review ingredient information when replacing
      a product.

### Package calculations

- [ ] Determine required ingredient quantity.
- [ ] Determine available package size.
- [ ] Calculate required number of packages.
- [ ] Round package quantities appropriately.
- [ ] Estimate total purchased quantity.
- [ ] Estimate unused quantity.
- [ ] Support weight-based products.
- [ ] Handle unknown package sizes.
- [ ] Identify opportunities to use unused quantities.

### Grocery budgeting

- [ ] Display estimated total shopping cost.
- [ ] Display estimated cost by category.
- [ ] Display estimated cost of remaining items.
- [ ] Configure weekly grocery budget.
- [ ] Configure monthly grocery budget.
- [ ] Compare shopping estimate against budget.
- [ ] Identify expensive ingredients.
- [ ] Suggest lower-cost alternatives when
      suitable alternatives are available.
- [ ] Validate alternatives against ingredient
      exclusions.
- [ ] Compare package purchase costs.
- [ ] Compare compatible unit prices.

Do not suggest cheaper alternatives that violate
strict ingredient exclusions.

### Export and sharing

Priority: P2

- [ ] Copy shopping list as text.
- [x] Print shopping list.
- [x] Export shopping list.
- [x] Share shopping list.

### Krónan shopping integration

Priority: P3
Status: Deferred

Potential future functionality:

- Transfer selected items to Krónan.
- Synchronize with a Krónan shopping list.
- Open relevant product pages.

External write operations require explicit user
approval and verification of API permissions.

Automatic purchasing and order placement are
outside the initial project scope.

### Completion criteria

- Meal plans generate usable shopping lists.
- Matching ingredients are combined correctly.
- Package quantities are calculated when possible.
- Purchase costs are distinguished from usage costs.
- Ingredient conflicts are visible.
- Users can manually adjust generated lists.
- Lists can be saved and used while shopping.

## 13. First usable release — MVP

Target:

Complete the essential P0 and P1 functionality
from milestones 1–9.

The minimum viable product should support:

### Product discovery

- [ ] Reliable product catalogue browsing.
- [ ] Product search.
- [ ] Product categories.
- [ ] Availability filtering.
- [ ] Skráargatið filtering.
- [ ] Useful nutritional filters.
- [ ] Product nutritional information.
- [ ] Ingredient declarations where available.
- [ ] Configurable ingredient exclusion filters.
- [ ] Saved ingredient exclusions.
- [ ] Transparent handling of missing ingredient data.

### Recipes

- [ ] Saved custom recipes.
- [ ] Ingredient selection.
- [ ] Ingredient quantities.
- [ ] Accurate recipe nutrition calculations.
- [ ] Adjustable recipe serving sizes.
- [ ] Recipe ingredient validation.
- [ ] Estimated recipe costs.

### Meal planning

- [ ] Weekly meal planning.
- [ ] Configurable meal types.
- [ ] Daily nutritional summaries.
- [ ] Basic nutritional targets.
- [ ] Basic meal preparation planning.
- [ ] Basic ingredient reuse.
- [ ] Ingredient exclusion validation.

### Shopping

- [ ] Shopping list generation.
- [ ] Shopping list management.
- [ ] Ingredient aggregation.
- [ ] Estimated grocery purchase costs.
- [ ] Basic grocery budget settings.

### Application foundation

- [ ] Persistent user-created data.
- [ ] Persistent basic preferences.
- [ ] Responsive Icelandic dark-mode interface.
- [ ] Reliable navigation.
- [ ] Appropriate error handling.
- [ ] Passing quality checks.

The MVP does not require:

- AI integration.
- Advanced product comparisons.
- Every optional nutritional filter.
- Advanced ingredient group functionality.
- Pantry management.
- Historical analytics.
- External shopping integration.
- Household collaboration.
- Multi-store support.

The MVP should be useful without any AI integration.

Ingredient exclusion functionality depends on
sufficient ingredient information being available
from authorized data sources.

If this information is unavailable, document the
limitation rather than inventing ingredient data.

## 14. Milestone 9 — Personalization

Status: Planned

Basic preferences: P1
Advanced personalization: P2

Goal:

Make the application adapt to the user's lifestyle,
nutritional goals, food preferences and budget.

### Nutritional goals

- [ ] Configure daily calorie target.
- [ ] Configure daily protein target.
- [ ] Configure daily fiber target.
- [ ] Configure carbohydrate target if desired.
- [ ] Configure fat target if desired.
- [ ] Support optional target ranges.
- [ ] Support different targets on different days.
- [ ] Display progress toward configured targets.
- [ ] Allow individual targets to be disabled.

Avoid treating every nutrient as a strict target.

Allow users to choose which metrics matter to them.

Do not prescribe medical nutrition targets.

### Food preferences

- [ ] Favorite ingredients.
- [ ] Disliked ingredients.
- [ ] Excluded ingredients.
- [ ] Dietary preferences.
- [ ] Allergies.
- [ ] Intolerances.
- [ ] Preferred cuisines.
- [ ] Preferred meal types.
- [ ] Preferred product brands.
- [ ] Preferred protein sources.
- [ ] Preferred level of meal variety.

Distinguish allergies and strict exclusions from
ordinary food dislikes.

Never guarantee allergen safety based solely on
incomplete product information.

### Persistent ingredient exclusions

Priority: P1

- [ ] Save preferred ingredient exclusions.
- [ ] Add custom excluded ingredients.
- [ ] Edit saved ingredient exclusions.
- [ ] Remove saved ingredient exclusions.
- [ ] Save ingredient group exclusions.
- [ ] Automatically apply saved exclusions when
      browsing products.
- [ ] Display which exclusions are active.
- [ ] Allow explicit temporary overrides where
      appropriate.
- [ ] Configure handling of unknown ingredient data.
- [ ] Apply exclusions when discovering recipes.
- [ ] Apply exclusions when selecting ingredients.
- [ ] Apply exclusions when suggesting substitutions.
- [ ] Apply exclusions when generating meal plans.
- [ ] Apply exclusions when suggesting shopping
      list alternatives.
- [ ] Warn when saved products contain excluded
      ingredients.
- [x] Warn when saved recipes contain excluded
      ingredients.
- [ ] Recheck ingredient information when relevant
      product data is refreshed.

Distinguish between:

#### Strict ingredient exclusions

Ingredients that must not be included in automatic
recommendations or generated meal plans.

Strict exclusions must not be silently overridden.

Unknown ingredient information must be handled
according to explicit user settings.

#### Flexible ingredient preferences

Ingredients the user prefers to avoid but may
accept in certain circumstances.

Flexible preferences may be relaxed with the user's
knowledge and approval.

#### Ordinary food dislikes

Foods the user generally does not enjoy.

These preferences influence meal selection without
necessarily excluding every product containing
small quantities of the ingredient.

#### Allergies and intolerances

These require separate, explicit handling.

Do not treat allergy safety as ordinary ingredient
preference matching.

Do not guarantee allergen safety based on incomplete
or potentially outdated product information.

Account for relevant precautionary allergen
statements where data is available.

Users should verify product packaging when allergen
safety matters.

### Lifestyle preferences

- [ ] Household size.
- [ ] Default number of servings.
- [ ] Meals per day.
- [ ] Preferred cooking time.
- [ ] Preferred meal preparation days.
- [ ] Preferred meal preparation frequency.
- [ ] Preferred number of repeated meals.
- [ ] Meals eaten away from home.
- [ ] Available cooking equipment.
- [ ] Cooking experience.
- [ ] Preferred recipe complexity.
- [ ] Preferred amount of daily cooking.

### Financial preferences

- [ ] Weekly grocery budget.
- [ ] Monthly grocery budget.
- [ ] Preference for discounted products.
- [ ] Preference for low-cost products.
- [ ] Preference for minimizing food waste.
- [ ] Balance between convenience and cost.
- [ ] Preference for using full grocery packages.

### Personalization rules

- [ ] Strict dietary exclusions.
- [ ] Strict ingredient exclusions.
- [ ] Flexible ingredient preferences.
- [ ] Ordinary food dislikes.
- [ ] Nutritional target priorities.
- [ ] Budget priorities.
- [ ] Cooking time constraints.
- [ ] Meal variety preferences.
- [ ] Preference for ingredient reuse.
- [ ] Preference for batch cooking.
- [ ] Preference for leftovers.
- [ ] Configurable handling of unknown product data.

### Settings interface

- [ ] Create nutritional goals settings.
- [ ] Create ingredient exclusion settings.
- [ ] Create food preference settings.
- [ ] Create household settings.
- [ ] Create meal preparation settings.
- [ ] Create budget settings.
- [ ] Display active preferences clearly.
- [ ] Allow individual settings to be reset.
- [ ] Save changes persistently.

Suggested Icelandic settings sections:

- Næringarmarkmið
- Innihaldsefni
- Matarvenjur
- Mataróskir
- Ofnæmi og óþol
- Heimilið
- Matarundirbúningur
- Fjárhagsáætlun

### Completion criteria

- Preferences can be saved and edited.
- Saved ingredient exclusions are applied consistently.
- Strict exclusions are distinguishable from
  flexible preferences.
- Users remain in control of their goals.
- Unknown ingredient data is handled transparently.
- No personal preferences are hardcoded into
  shared business logic.

## 15. Milestone 10 — AI meal planning

Status: Planned
Priority: P2

Goal:

Generate practical, personalized meal plans using
real grocery products, saved recipes, verified
nutrition data, ingredient exclusions and user
preferences.

AI should enhance the existing meal planning
workflow rather than replace reliable business
logic.

### AI architecture

- [ ] Select appropriate AI integration.
- [ ] Evaluate expected usage costs.
- [ ] Configure secure server-side AI client.
- [ ] Define structured meal plan output.
- [ ] Define structured recipe output.
- [ ] Validate generated output.
- [ ] Resolve product references to actual SKUs.
- [ ] Validate ingredient quantities.
- [ ] Validate ingredient exclusions.
- [ ] Validate nutritional calculations.
- [ ] Validate estimated costs.
- [ ] Handle incomplete AI responses.
- [ ] Handle AI service failures.
- [ ] Minimize personal data sent to AI services.
- [ ] Minimize unnecessary product data sent to AI.

Do not rely on AI-generated arithmetic when
deterministic calculations are available.

Do not send Krónan access tokens to AI services.

### AI weekly meal planning

- [ ] Generate a full weekly meal plan.
- [ ] Generate meals for selected days.
- [ ] Generate individual meals.
- [ ] Respect nutritional targets.
- [ ] Respect dietary restrictions.
- [ ] Respect strict ingredient exclusions.
- [ ] Respect flexible ingredient preferences.
- [ ] Respect food dislikes.
- [ ] Respect grocery budget.
- [ ] Respect household size.
- [ ] Respect cooking time constraints.
- [ ] Use available grocery products.
- [ ] Use saved recipes where appropriate.
- [ ] Balance meal variety and repetition.
- [ ] Reuse ingredients efficiently.
- [ ] Account for batch cooking.
- [ ] Account for leftovers.
- [ ] Account for preferred meal preparation days.
- [ ] Minimize unused grocery package quantities.
- [ ] Prioritize suitable products with sufficiently
      complete ingredient information.

### AI recipe generation

- [ ] Generate recipes from selected ingredients.
- [ ] Generate recipes based on nutrition goals.
- [ ] Generate recipes based on budget.
- [ ] Generate recipes respecting ingredient exclusions.
- [ ] Generate quick meals.
- [ ] Generate meal preparation recipes.
- [ ] Suggest ingredient substitutions.
- [ ] Suggest ways to use leftover ingredients.
- [ ] Suggest recipes using pantry ingredients when
      inventory functionality is available.
- [ ] Save approved generated recipes.

### AI interaction

- [ ] Explain why meals were selected.
- [ ] Explain estimated nutritional tradeoffs.
- [ ] Explain estimated cost tradeoffs.
- [ ] Explain ingredient preference tradeoffs.
- [ ] Regenerate individual meals.
- [ ] Regenerate selected days.
- [ ] Lock meals that should not change.
- [ ] Request a cheaper meal plan.
- [ ] Request a higher-protein meal plan.
- [ ] Request a higher-fiber meal plan.
- [ ] Request simpler meals.
- [ ] Request more variety.
- [ ] Request more ingredient reuse.
- [ ] Request fewer cooking days.
- [ ] Request meals without selected ingredients.
- [ ] Review generated plans before saving.

### AI validation

- [ ] Verify referenced products exist.
- [ ] Verify availability when relevant.
- [ ] Verify referenced recipes exist.
- [ ] Check strict dietary exclusions.
- [ ] Validate products against saved ingredient
      exclusions.
- [ ] Recognize ingredient aliases and E-numbers.
- [ ] Validate ingredients within compound products.
- [ ] Validate suggested ingredient substitutions.
- [ ] Respect strict ingredient exclusions.
- [ ] Prioritize flexible ingredient preferences.
- [ ] Handle unknown ingredient information according
      to user settings.
- [ ] Check ingredient quantities.
- [ ] Calculate nutrition independently.
- [ ] Calculate estimated costs independently.
- [ ] Detect missing product data.
- [ ] Detect incompatible units.
- [ ] Identify unsatisfied constraints.
- [ ] Explain when ingredient exclusions prevent
      a suitable meal plan from being generated.
- [ ] Explain when nutritional targets cannot
      be satisfied.
- [ ] Explain when budget constraints cannot
      be satisfied.

AI must not override strict ingredient exclusions
to satisfy nutritional targets, budget constraints
or meal variety.

Ingredient validation should use deterministic
application logic and verified product data rather
than relying solely on AI interpretation.

### AI optimization

Priority: P2

Potential optimization objectives:

- Meet calorie targets.
- Meet protein targets.
- Meet fiber targets.
- Respect ingredient exclusions.
- Minimize grocery purchase costs.
- Minimize unused ingredients.
- Minimize cooking time.
- Minimize meal preparation frequency.
- Maximize suitable ingredient reuse.
- Maintain appropriate meal variety.
- Prioritize available products.
- Reuse favorite recipes.

Allow users to configure which objectives matter
most to them.

Do not treat every objective as equally important.

Strict restrictions take precedence over flexible
optimization objectives.

### Completion criteria

- AI generates usable, editable meal plans.
- Generated plans reference verified data.
- Strict ingredient exclusions are respected.
- Unknown ingredient information is handled
  according to user settings.
- Nutrition and cost calculations are deterministic.
- Users can approve, reject and modify suggestions.
- AI failures do not break manual meal planning.
- AI credentials and personal data are handled
  securely.

## 16. Future enhancements

These features are optional and should be evaluated
after the core application is useful.

### Pantry and inventory

Priority: P2

- [ ] Track ingredients already owned.
- [ ] Track ingredient quantities.
- [ ] Track purchase dates.
- [ ] Track expiration dates.
- [ ] Identify ingredients nearing expiration.
- [ ] Suggest meals using existing ingredients.
- [ ] Subtract owned ingredients from shopping lists.
- [ ] Track freezer inventory.
- [ ] Track prepared meals.
- [ ] Track leftover portions.
- [ ] Update inventory after meals are prepared.
- [ ] Track opened grocery packages.
- [ ] Identify ingredients requiring replenishment.
- [ ] Maintain relevant ingredient exclusion warnings.

### Food waste reduction

Priority: P2

- [ ] Identify unused purchased ingredients.
- [ ] Suggest recipes using remaining ingredients.
- [ ] Optimize ingredient reuse across meals.
- [ ] Prefer recipes that use full packages.
- [ ] Estimate potential leftover quantities.
- [ ] Suggest freezing suitable leftovers.
- [ ] Prioritize ingredients nearing expiration.
- [ ] Suggest alternatives that reduce waste.
- [ ] Identify recurring sources of food waste.

### Historical insights

Priority: P3

- [ ] Track historical meal plans.
- [ ] Track estimated grocery spending.
- [ ] Track frequently prepared recipes.
- [ ] Track favorite meals.
- [ ] Track planned nutritional trends.
- [ ] Identify expensive recurring ingredients.
- [ ] Compare weekly grocery estimates.
- [ ] Track ingredient reuse.
- [ ] Track estimated unused grocery quantities.
- [ ] Track meal preparation patterns.

Planned nutrition must not be presented as actual
food consumption unless consumption is tracked.

Estimated grocery costs must not be presented as
actual spending unless actual purchases are recorded.

### Recipe imports

Priority: P3

- [ ] Import recipes from URLs.
- [ ] Import recipes from pasted text.
- [ ] Import recipes from supported files.
- [ ] Match imported ingredients to grocery products.
- [ ] Review imported quantities and instructions.
- [ ] Preserve source attribution.
- [ ] Validate imported ingredients against exclusions.
- [ ] Identify unknown ingredient information.

### Additional grocery stores

Priority: P3

- [ ] Investigate official APIs from other stores.
- [ ] Support multiple grocery providers.
- [ ] Compare equivalent grocery products.
- [ ] Compare compatible unit prices.
- [ ] Compare estimated shopping basket costs.
- [ ] Support store preferences.
- [ ] Normalize ingredient information across stores.
- [ ] Normalize nutritional information across stores.
- [ ] Preserve provider-specific product identifiers.

Only use authorized data sources.

Do not introduce unauthorized scraping.

### Household collaboration

Priority: P3

- [ ] Support multiple household members.
- [ ] Support different serving requirements.
- [ ] Support shared meal plans.
- [ ] Support shared shopping lists.
- [ ] Support individual dietary preferences.
- [ ] Support individual ingredient exclusions.
- [ ] Support household-level grocery budgets.
- [ ] Identify conflicting household preferences.
- [ ] Support individual nutritional goals.

### Mobile experience

Priority: P3

- [ ] Evaluate Progressive Web App support.
- [ ] Add installable application experience.
- [ ] Improve mobile shopping mode.
- [ ] Consider offline access to saved shopping lists.
- [ ] Consider optional notifications.
- [ ] Consider barcode scanning where supported.

A separate native mobile application is not
currently planned.

## 17. Data persistence

Status: Architectural decision pending
Priority: P1

Persistent storage becomes necessary when introducing
saved preferences, recipes, meal plans, favorites
and shopping lists.

Evaluate persistence before implementing features
that require saved user data.

### Data requiring persistence

- User preferences.
- Nutritional goals.
- Ingredient exclusions.
- Custom ingredient aliases where supported.
- Ingredient group preferences.
- Unknown ingredient handling preferences.
- Food dislikes.
- Dietary preferences.
- Favorite products.
- Favorite recipes.
- Custom recipes.
- Recipe ingredients.
- Weekly meal plans.
- Planned meals.
- Shopping lists.
- Shopping list items.
- Grocery budgets.
- Meal preparation preferences.
- Future pantry inventory.
- Future meal plan templates.

### Architecture considerations

- [ ] Evaluate local browser storage.
- [ ] Evaluate IndexedDB if appropriate.
- [ ] Evaluate a lightweight database.
- [ ] Determine backup requirements.
- [ ] Determine data portability requirements.
- [ ] Determine whether authentication is needed.
- [ ] Determine whether multi-device access is needed.
- [ ] Determine whether household sharing is needed.
- [ ] Define data migration strategy.
- [ ] Define data export strategy.
- [ ] Define handling of sensitive dietary information.

Start with the simplest solution that meets actual
requirements.

Do not introduce unnecessary cloud infrastructure.

Keep user-created data separate from externally
sourced product data.

Do not persist a complete copy of Krónan's product
catalogue.

### Product references

Saved recipes, favorites and shopping lists should
reference stable product identifiers where possible.

Determine how to handle:

- Products that become unavailable.
- Products that are removed from the catalogue.
- Products with changed prices.
- Products with changed package sizes.
- Products with changed nutritional information.
- Products with changed ingredient declarations.
- Products that conflict with newly saved exclusions.

Do not silently replace saved products with
different products.

## 18. Cross-cutting quality requirements

These requirements apply throughout development.

### Performance

- [ ] Avoid unnecessary API requests.
- [ ] Preserve debounced search.
- [ ] Preserve request cancellation.
- [ ] Use batch endpoints where appropriate.
- [ ] Keep caches bounded.
- [ ] Load detailed data on demand.
- [ ] Reuse product detail requests.
- [ ] Avoid repeated ingredient parsing.
- [ ] Apply inexpensive filters before expensive
      detail-dependent filters where appropriate.
- [ ] Avoid unnecessary client-side rendering.
- [ ] Optimize product image loading.
- [ ] Monitor slow interactions.

### Accessibility

- [ ] Keyboard navigation.
- [ ] Visible focus indicators.
- [ ] Accessible form labels.
- [ ] Accessible toggle states.
- [ ] Accessible filter controls.
- [ ] Appropriate heading hierarchy.
- [ ] Meaningful alternative text.
- [ ] Screen-reader-friendly status messages.
- [ ] Sufficient text contrast.
- [ ] Responsive layouts.
- [ ] Reduced-motion considerations.
- [x] Accessible dialogs.
- [ ] Accessible validation messages.

Do not communicate ingredient warnings or
availability solely through color.

### Reliability

- [ ] Handle missing API data.
- [ ] Handle unavailable products.
- [ ] Handle network failures.
- [ ] Handle rate limits.
- [ ] Handle expired credentials.
- [ ] Handle incomplete nutrition.
- [ ] Handle incomplete ingredient information.
- [ ] Handle missing prices.
- [ ] Handle incompatible measurement units.
- [ ] Handle stale cached data.
- [ ] Handle changed product information.
- [ ] Prevent obsolete requests from overwriting
      current results.
- [ ] Handle conflicting user preferences.
- [ ] Preserve saved data when upstream requests fail.

### Security and privacy

- [ ] Keep credentials server-side.
- [ ] Validate internal API requests.
- [ ] Avoid exposing sensitive errors.
- [ ] Avoid logging sensitive data.
- [ ] Respect Krónan API terms.
- [ ] Minimize stored personal data.
- [ ] Protect sensitive dietary information.
- [ ] Minimize personal data sent to AI services.
- [ ] Prevent unauthorized external write operations.
- [ ] Avoid exposing shared customer information.

### Testing

- [ ] Maintain unit tests for business logic.
- [ ] Add regression tests for resolved bugs.
- [ ] Test product mapping.
- [ ] Test availability filtering.
- [ ] Test category filtering.
- [ ] Test ingredient normalization.
- [ ] Test ingredient alias matching.
- [ ] Test ingredient exclusion logic.
- [ ] Test unknown ingredient handling.
- [ ] Test combined filters.
- [ ] Test pagination.
- [ ] Test nutritional calculations.
- [ ] Test unit conversions.
- [ ] Test recipe scaling.
- [ ] Test recipe ingredient validation.
- [ ] Test cost calculations.
- [ ] Test shopping list aggregation.
- [ ] Test preference persistence.
- [ ] Test AI output validation when implemented.
- [ ] Consider integration tests.
- [ ] Consider end-to-end tests for core workflows.

Do not make unit tests depend on live API requests
or real credentials.

## 19. Known limitations and technical debt

### Current limitations

- Allar vörur browsing uses the API's empty-query
  product search mode; the API does not expose a
  separate unfiltered catalogue endpoint.
- Category browsing is not implemented.
- Regular search availability filtering is
  page-local.
- Regular search counts include unavailable products.
- Some Skráargatið results may be non-food products.
- Nutritional measurement basis is not verified.
- Some products have missing nutritional information.
- Some products have missing or inconsistent
  package information.
- Ingredient declaration availability has not
  been verified.
- Ingredient exclusion filtering is not implemented.
- Allergen information availability has not
  been verified.
- Cached availability may be stale.
- Caches are process-local.
- Persistent user data storage has not been selected.
- AI integration has not been implemented.

### Technical debt to review

- [ ] Improve pagination when filtered pages are empty.
- [ ] Handle out-of-range pages after cache refresh.
- [ ] Review stale search results when revisiting
      previous request keys.
- [x] Improve normalization of punctuation-only
      search queries.
- [x] Review upstream HTTP 429 propagation.
- [ ] Review concurrent nutrition request deduplication.
- [x] Review nutrition cache eviction strategy.
- [x] Evaluate shared product details cache.
- [ ] Review unsupported nutrition value formats.
- [ ] Review nutrition energy parsing edge cases.
- [ ] Review unknown product availability handling.
- [ ] Review semantic theme coverage.
- [ ] Extract reusable components when duplication
      becomes meaningful.
- [ ] Review cache behavior against current API terms.

Technical debt should be prioritized according to
its impact on correctness, reliability and
development speed.

Do not perform unrelated refactoring solely to
complete this list.

## 20. Open architectural decisions

| Decision | Required before | Status |
|---|---|---|
| Catalogue browsing strategy | Product catalogue | Decided: empty-query product search |
| Category filtering strategy | Advanced discovery | Pending |
| Ingredient declaration availability | Ingredient filtering | Pending |
| Shared product details cache | Ingredient filtering | Pending |
| Ingredient alias model | Ingredient filtering | Pending |
| Unknown ingredient handling defaults | Ingredient filtering | Pending |
| Allergen information availability | Allergy-related features | Pending |
| Nutrition measurement basis | Nutrition calculations | Pending |
| Ingredient unit model | Recipes | Pending |
| Persistent storage | Saved preferences and recipes | Pending |
| Authentication requirements | Multi-user functionality | Deferred |
| Multi-device synchronization | Multi-device functionality | Deferred |
| AI provider and cost model | AI meal planning | Deferred |
| Pantry inventory model | Pantry management | Deferred |
| External shopping integration | Krónan write operations | Deferred |

Record important decisions and their reasoning
when they are made.

Do not make architectural decisions prematurely.

## 21. Architecture direction

The intended application architecture consists of
reusable layers.

### External data layer

Responsible for:

- Krónan API authentication.
- Product retrieval.
- Category retrieval.
- Product tag retrieval.
- Recipe retrieval.
- Batch product detail retrieval.
- API error handling.
- Rate-limit handling.

### Product data layer

Responsible for:

- Product models.
- Product mapping.
- Search.
- Pagination.
- Category filtering.
- Availability filtering.
- Product tags.
- Product details caching.
- Data freshness.

### Ingredient validation engine

Responsible for:

- Ingredient normalization.
- Ingredient alias matching.
- E-number matching.
- Ingredient exclusion matching.
- Compound ingredient validation.
- Unknown ingredient handling.
- Preference conflict detection.

### Nutrition engine

Responsible for:

- Nutrition normalization.
- Measurement basis validation.
- Unit conversions.
- Ingredient nutrition calculations.
- Recipe nutrition calculations.
- Meal nutrition calculations.
- Daily and weekly totals.

### Cost engine

Responsible for:

- Ingredient usage costs.
- Package purchase costs.
- Unit price comparisons.
- Package quantity calculations.
- Recipe cost estimates.
- Meal plan cost estimates.
- Shopping list cost estimates.

### Recipe layer

Responsible for:

- Recipe discovery.
- Custom recipes.
- Ingredient selection.
- Serving adjustments.
- Recipe validation.
- Recipe persistence.

### Meal planning layer

Responsible for:

- Weekly schedules.
- Planned meals.
- Meal preparation.
- Leftovers.
- Ingredient reuse.
- Nutrition summaries.
- Cost summaries.
- Preference validation.

### Shopping list layer

Responsible for:

- Ingredient aggregation.
- Compatible quantity conversion.
- Package calculations.
- Shopping list management.
- Availability warnings.
- Ingredient exclusion warnings.
- Purchase cost estimates.

### Personalization layer

Responsible for:

- Nutritional goals.
- Ingredient exclusions.
- Dietary preferences.
- Food dislikes.
- Household settings.
- Budget settings.
- Meal preparation preferences.

### AI layer

Responsible for:

- Suggesting suitable meals.
- Generating recipes.
- Generating meal plans.
- Suggesting substitutions.
- Optimizing ingredient reuse.
- Optimizing costs.
- Explaining recommendations.

AI should use the existing application capabilities.

AI must not replace deterministic nutrition,
ingredient validation, cost or quantity calculations.

## 22. Definition of done

A feature is complete when:

- The requested behavior is implemented.
- Existing functionality remains intact.
- User-facing text is Icelandic.
- Styling follows the existing design system.
- Loading, empty and error states are handled.
- Missing data is handled correctly.
- Ingredient information uncertainty is handled
  appropriately where relevant.
- Accessibility has been considered.
- Relevant unit tests have been added or updated.
- ESLint passes.
- TypeScript checks pass.
- Relevant tests pass.
- Important limitations are documented.
- The roadmap reflects the new status.

Do not mark a feature complete solely because
the code has been written.

Do not claim tests passed unless they were actually
executed successfully.

## 23. Development workflow

For each new task:

1. Identify the relevant roadmap milestone.
2. Read AGENTS.md.
3. Inspect the current implementation.
4. Identify relevant API constraints.
5. Identify dependencies and prerequisites.
6. Implement the smallest useful feature.
7. Add or update relevant tests.
8. Run quality checks.
9. Review important edge cases.
10. Update roadmap progress.
11. Summarize changes and remaining limitations.

Keep development incremental.

Prefer completing one reliable feature over
starting several unfinished features.

Do not implement unrelated roadmap features
without an explicit request.

## 24. Progress log

### Initial foundation

- Created Next.js application.
- Configured TypeScript and Tailwind CSS.
- Integrated Krónan Public API.
- Verified API authentication.
- Implemented product search.
- Implemented product cards.
- Implemented product tags.
- Implemented Skráargatið filtering.
- Implemented bounded product caching.
- Implemented batch nutritional information.
- Implemented nutrition normalization.
- Introduced Icelandic interface.
- Introduced dark mode.
- Introduced availability filtering.

### Current development

- Initial product browsing is implemented through the documented
  empty-query product search flow.
- Category browsing and filtering are implemented.
- Preparing shared application navigation.
- Recipe search, category, favorite, cooking-time and ingredient
  filters are preserved in URL parameters.
- Added API-backed recipe sorting by popularity and cooking time.
- Added a single action to clear all active recipe filters.
- Added removable active-filter chips to the recipe explorer.
- Saved shopping lists now preserve purchased-item progress when reopened.
- Added a responsive, keyboard-accessible mobile navigation menu.
- Mobile navigation now exposes expanded state and closes after selection.
- Shopping-list display preference for hiding purchased items is persistent.
- Shopping-list date ranges now show validation for reversed dates.
- Recipe listing now exposes rate-limit responses with a user-friendly message.
- Concurrent nutrition requests now share one in-flight batch refresh.
- Clearing purchased shopping-list items now requires confirmation.
- Product cards now use a dedicated detail button instead of nested button semantics.
- Product-tag URLs now display consistent Icelandic tag names.
- Added a Frystivara quick filter using the verified product tag.
- Product batch/cache routes now preserve upstream HTTP 429 responses.
- Nutrition cache eviction now follows least-recently-used order.
- Punctuation-only product searches now avoid unnecessary API requests.
- Product detail requests now share concurrent SKU refreshes and use LRU eviction.
- Simplified product discovery and weekly planning by removing secondary filters,
  search suggestions, optional meal flags and the weekly nutrition summary from the main UI.

### Roadmap additions

- Added configurable ingredient exclusions.
- Added ingredient alias and E-number matching.
- Added handling of missing ingredient declarations.
- Added shared product details cache proposal.
- Added persistent ingredient exclusion preferences.
- Added recipe ingredient validation.
- Added meal plan ingredient validation.
- Added shopping list ingredient validation.
- Added AI ingredient exclusion validation.
- Promoted basic ingredient exclusions to MVP scope.
- Promoted basic meal preparation and ingredient
  reuse to MVP scope.
- Added a product filter for products with usable
  nutritional information.

These roadmap additions describe planned features,
not completed implementations.

Add new entries when meaningful milestones or
features are completed.

Use actual completion dates when known.

## 25. Out of scope for now

- Commercial grocery marketplace.
- Automatic grocery purchasing.
- Automatic order placement.
- Unauthorized catalogue scraping.
- Full local mirror of grocery catalogue data.
- Social media functionality.
- Public recipe community.
- Advertising.
- Subscription billing.
- Native mobile applications.
- Medical dietary diagnosis.
- Automated medical nutrition prescriptions.
- Guaranteed allergen safety based on API data.
- Hardcoded personal ingredient restrictions.
- AI-generated nutritional values presented as
  verified product information.

Revisit these only if the project scope changes.
