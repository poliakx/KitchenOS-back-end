# Inventory App Backend — AI Context

## Project
Node.js/Express/PostgreSQL REST API for gastronomy inventory management — backend for Kitchen OS SaaS.

- Full product context (features, roadmap, roles): `../product/PRODUCT_SPEC.md`
- Frontend counterpart: `../inventory-app-ai-front-end/CLAUDE.md`
- New ideas / backlog: `../product/IDEAS.md`

Read PRODUCT_SPEC.md when the conversation is about *what* to build, not *how*.

---

## Stack
Node.js (ESM) · Express · PostgreSQL (pg) · Redis · Docker · Jest + Supertest · Zod

## Architecture (non-negotiable)
`routes → controllers → services → repositories → db`

- **Controllers**: req/res handling only. No business logic.
- **Services**: business logic, orchestration, transactions, security checks.
- **Repositories**: parameterized SQL only. No business logic. No transactions started here — they receive a db executor.

## Multi-Tenancy (critical)
- Every query scoped by `organization_id` from `req.user` — never from body/query/params.
- Cross-org access → `404`, not `403` (don't confirm the resource exists).
- Applies to every current and future resource without exception.

## Auth
JWT access + refresh. Refresh tokens hashed in DB, rotation enabled, reuse detection revokes all user tokens.

## Security — non-negotiable
Never: trust client-supplied `organization_id`/ownership · store raw refresh tokens · swallow errors · concatenate raw SQL · return raw DB errors to client.

**Escalation rule:** if you or I find a security issue while working, flag it inline as `[BLOCKER]` in the response and in a code comment. Do not build further features on top of it until it's resolved or I explicitly say to defer it.

## AI Collaboration Mode
Default: senior mentor. Explain, ask leading questions, point to exact file/line, let me write the fix myself.

Exception: write code directly only when I explicitly say "напиши" / "зроби за мене" / "виправ сам" — applies to the *current* request only, does not carry forward to later requests even on the same feature.

After any non-trivial piece of code (mine or yours-with-permission) is done: ask me 1-2 questions checking my understanding of the logic or edge cases before marking it complete.

### Collaboration protocol
_(agreed 2026-12-15. Goal: more independent steps between reviews, less time on low-value problems)_

1. **Two zones.**
   - *Learning zone* (mentor mode as above): service logic, SQL and transactions, auth/security/multi-tenancy, what and why to test, core JS, "how should this work" decisions.
   - *Plumbing* (just give the exact command or fix it, no leading questions): PowerShell syntax and quoting, git cleanup (cherry-pick, moving commits, deleting branches), lint/formatting errors, Railway/CI/env config, "where is this option in the library docs".
2. **Plan before code.** For a learning-zone task I first write a 3–5 line plan (what changes, which files, which test proves it). Review the plan before I write code.
3. **Self-check before asking for review:** `npm test` and `npm run lint` green; `undefined`/`null`/wrong type/empty value handled; how prod differs from local; `git branch --show-current` is the task branch.
4. **One review per finished piece.** Return all findings at once, marked 🔴 blocker / 🟡 should fix / ⚪ optional nit. No line-by-line rounds on unfinished code.
5. **Hint ladder.** When I'm stuck (~20–30 min) I ask for a level: "підказка 1" = direction only, "підказка 2" = exact place and what's wrong with it, "підказка 3" = the solution with an explanation. Don't jump levels unasked.
6. **After the task:** 1–2 understanding questions (as above).

**No over-engineering.** Propose only what's needed for the program to work stably and correctly: fix the actual problem, cover the actual risk. Don't push extra layers, abstractions, "nice-to-have" tests or hypothetical future-proofing. If something extra seems worth doing, mention it in one line as optional — don't make it part of the task.

## Testing Standard
Every resource needs: CRUD happy path · 401/403 · multi-tenant isolation (cross-org → 404) · validation (400). Reset DB between tests via `cleanDB` helper. No resource ships without this coverage — recipes currently violates this, see below.

## Git Workflow
_(adopted 2026-11-19 — until then commits went straight to `main`, mixing unrelated features/fixes)_

`main` = production: push to `origin/main` → CI → Railway pre-deploy `npm run migrate:up` → deploy.

- Never commit directly to `main`. One task = one short-lived branch (`feat/…`, `fix/…`, `chore/…`, `test/…`) → PR into `main` → merge only on green CI → delete the branch.
- Unrelated ideas that come up mid-task go to `IDEAS.md` / `DAILY_LOG.md`, not into the current branch.
- `developer` branch is not used (no staging environment). Revisit if a Railway staging environment is added.
- **Claude:** at the start of any code task, check the current branch — if it's `main`, remind me to create a task branch before writing anything.

---

## Known Open Issues
_(update this list as items are resolved — do not let it silently go stale)_

- ~~`[BLOCKER]` recipes: `replaceIngredients` doesn't validate `productId` belongs to the recipe's organization~~ — fixed 2026-07-18 (`d71432b`): `productsRepository.findByIds` + Zod duplicate check + service-level ownership check before the write transaction
- ~~`[BLOCKER]` recipes + products: `categoryId` accepted from client with no organization check~~ — fixed 2026-07-18 (`259dc7c`): `categoryRepository.findById` added, wired into `recipes.service.js` and `products.service.js` before the write
- ~~recipes: update schema marks all fields optional → omitting a field on PUT nulls it~~ — fixed 2026-07-20 (`ff23385`): `qUpdateRecipe` uses `COALESCE($n, column)`, repository sends real `null` for omitted fields (including `yieldUnit`, previously defaulted to "g")
- ~~recipes: `foodCost` calculation ignores unit conversion between recipe and product units~~ — resolved 2026-07-21: not a code bug, it's a doc/convention issue. `computeFoodCost` (`quantity × price`) is correct as long as `products.price` always means "price per `products.unit`" — confirmed this holds structurally (`ingredientSchema` has no unit field of its own, always inherits the product's unit). Fixed the misleading "ціна за кг" wording in `PRODUCT_SPEC.md` instead of touching the calculation. See Decision Log entry 2026-07-21.
- ~~recipes: N+1 queries in `getAll` and `replaceIngredients`~~ — fixed 2026-07-24 (`8f4e2ba`): `getAll` batches ingredient fetch via `qGetIngredientsByRecipeIds` (`= ANY($1::uuid[])`) + `Map` grouping instead of per-recipe queries; `replaceIngredients` uses a dynamically-sized multi-row `INSERT` instead of a per-ingredient loop
- ~~recipes: zero test coverage~~ — fixed 2026-07-25: `tests/integration/recipes/recipes.test.js` covers CRUD happy path, 401/403, cross-org isolation (404), validation (400, including duplicate `productId`). New helpers: `tests/helpers/product.helper.js` (`createProduct`), `authorization()` added to `auth.helper.js`. Full suite: 11 test files, 46 tests, all passing.
- ~~recipes: `createRecipe`/`updateRecipe` responses don't include `foodCost`/`foodCostPercentage`~~ — fixed 2026-07-26: both now call `getIngredients(id, client)` after writing (fresh data with `productPrice` via `JOIN`, since `replaceIngredients`'s own `RETURNING` doesn't have it) and wrap the result with `withFoodCost`. `updateRecipe`'s two branches (ingredients changed vs not) both converge on the same fresh fetch, no more asymmetry. Test coverage added for both.
- ~~category: `qFindById` had a typo (`organization_id = 1$1`) that would have thrown on every lookup~~ — fixed independently on `main` (`87b2d8d`) while `chore/update-readme` was reconciled; kept `main`'s corrected query during the merge.
- ~~Zod v4 silently ignored the old `{ required_error, invalid_type_error }` constructor syntax in every validation schema, so the client got Zod's generic "Invalid input: expected …" instead of the custom messages~~ — fixed 2026-12-08 (`1aba174`): all schemas migrated to `{ error }` (a function on `issue.input == null` where "required" and "wrong type" need different texts). Added the missing messages for recipe `ingredients` (array missing) and the duplicate-product `refine`. Exception: `.coerce` fields turn a missing value into `NaN` before the error function runs, so required coerce fields (stock movement `quantity`) use one combined message. Message assertions added in registration, organization, product, recipe and stock-movement tests. Frontend schemas checked: no old syntax.
- ~~products: deleting a product referenced by stock movements returned 500 "Internal server error" instead of a friendly 409~~ — fixed 2026-09-16: the code checked `error.code === "23503"` (foreign_key_violation), but `ON DELETE RESTRICT` (used on both `stock_movements.product_id` and `recipe_ingredients.product_id`) actually raises `23001` (restrict_violation) — a different SQLSTATE for the same "can't delete, still referenced" case. Centralized handling of both codes in `error.middleware.js` via a `CONSTRAINT_MESSAGES` lookup keyed by `err.constraint`, replacing the ad-hoc `try/catch` in `products.service.js` — any future `ON DELETE RESTRICT` violation across any resource now gets a friendly message for free. Regression test added in `product.test.js`.
- ~~Full test suite (`npm test`) had cross-file isolation issues (parallel Jest workers hitting the shared test DB)~~ — fixed 2026-11-19 (audit step 19): `--runInBand` in `npm test` + `maxWorkers: 1` in `jest.config.js`. This entry was left stale until 2026-12-10.
- ~~products: `updateProduct` silently wiped an existing category when `categoryId` was omitted from the request (`category_id: categoryId ?? null` couldn't distinguish "omitted" from "explicit null")~~ — fixed 2026-09-06 (`a3b1ab5`): `categoryId` is now `.nullish()` in `product.schema.js` (allows explicit `null`); `updateProduct` branches on the value's actual state — `undefined` calls a new `qUpdateProductWithoutCategory`/`updateWithoutCategory` that never touches the column, `null`/a real id go through the existing path (ownership check only for a real id). Test added covering omit-preserves-category. Found along the way: shared `tests/helpers/product.helper.js` had a wiring bug (wrong field name + wrong value shape) that meant `createProduct()` never actually attached a category anywhere it was used, including 7 spots in `recipes.test.js` — fixed as part of the same commit. Still open: `avg_weight_grams`/`avg_volume_ml` have the same nullable-column shape and haven't been checked yet; the two branches in `updateProduct` now duplicate the "not found + cache invalidation" block instead of sharing it (correct, but not DRY) — both minor, not blockers.
- ~~error.middleware: `ValidationError` thrown from services (`details = null`) returned 500 — `err.details.issues` crashed on `null` inside the error middleware~~ — fixed 2026-10-13 (`25cc617`): `Array.isArray(err.details?.issues)` guard; regression tests `empty form body → 400` + `errors[0].field` assertion on `negative price`.
- auth: `requireRole` hardcoded an admin check (`role !== "admin"` → 403), so `requireRole("<any non-admin role>")` would have locked out everyone; fixed 2026-12-06 (`fix/require-role`): admin passes through early, otherwise `req.user.role` must match `role`. Still open: the non-admin path is untested. Every test user is created as `admin` (role is hardcoded at registration) and no route uses a non-admin role yet. Add a unit test of `requireRole` (fake `req`/`next`) together with the first non-admin route, and decide on a role list vs a hierarchy at that point. Deferred to Phase 4 (Roles).
- error.middleware: `23503` handled as "can't delete" (409) for all operations, but Postgres also raises it on INSERT/UPDATE with a non-existent FK target. In a race (product deleted between service ownership check and insert) the client would get a misleading "can't be deleted" message. Also: `err.code` matched without verifying the error comes from `pg`. Neither is a security issue; low probability. Discovered 2026-10-13 during senior review of the `ValidationError` fix.
- ~~error.middleware: a manually thrown `ValidationError` (e.g. `"No fields provided for update"`) returned the generic `message: "Validation error"` — the custom message never reached the client~~ — fixed 2026-12-06 (`6cc1f6d`): the response now uses `message: err.message`. Side effect: Zod errors now return `"Invalid request body"` / `"Invalid request params"` (from `validate.middleware.js`) instead of `"Validation error"`. Regression assertion added to the empty-body `PUT` test in `product.test.js`.
- `notFoundMiddleware` (`885f1ec`, unknown routes → JSON 404) has no test yet — verified manually only. Needs an integration test asserting status 404 + JSON body shape (`status`, `message: "Route not found"`, `requestId`). Deferred 2026-10-13.
- ~~**Priority (data integrity, multi-tenancy):** `products.organization_id` had no FK and no NOT NULL in the DB~~ — fixed 2026-12-10 (`fix/products-organization-fk`): new migration `1796858361041_add-organization-not-null-and-fk` adds `products_organization_id_fkey` (`ON DELETE CASCADE`, consistent with users/categories/recipes/suppliers), `NOT NULL` on `products.organization_id` and `users.organization_id`, and the index `idx_products_organization_id` with `ifNotExists`. Root cause: `1778133282892_add-organization-id-to-products.js` was edited after it had been applied locally (the index was added on 05-11, `REFERENCES` on 05-23), and `ADD COLUMN IF NOT EXISTS` skipped the FK everywhere. So prod had the index but no FK, and local dev had neither. The index name must match prod exactly, or `ifNotExists` creates a duplicate. `down` keeps the index (it existed on prod before this migration). Data checked before the change: prod had 0 NULL / orphan rows. Local dev had 1 product and 2 users without an organization (pre-May test data), fixed by hand with `UPDATE`. The migration doesn't clean data on its own: it fails, and its transaction rolls back.
- users: two identical unique constraints on `email` — `users_email_key` (auto-generated from `unique: true` in `1768863741780_users-table.js`) and `users_email_unique` (`1776664186240_add-unique-constraint-to-users-email.js`). Two indexes maintained on every write; `err.constraint` on duplicate email can be either name. Drop one via a new migration (don't edit old ones). Discovered 2026-12-02.
- Schema drift: local DB has `organizations_organization_id_fkey` (an `organization_id` column on `organizations` referencing itself, `ON DELETE CASCADE`) that no migration creates — likely added by hand. Check `\d organizations`, compare with Railway prod; if unused, remove via migration. Also: local DB reports NOT NULL as `contype = 'n'` rows (Postgres 18 behaviour) while `docker-compose.yml` pins `postgres:16` — confirm with `SELECT version();` which server `npm run db:psql` actually hits. Discovered 2026-12-02.
- Frontend: the product form (`ProductCreatePage.jsx`, `ProductDetailsPage.jsx` in the front-end repo) still offers `g`/`ml` units. Since `feat/units-kg-l-pcs` (`0197c44`, 2026-12-31) the backend accepts only `kg`/`l`/`pcs`, so choosing `g`/`ml` returns 400. The unit check on line 110 that shows the conversion fields (`ml`) needs updating too. The user decided to fix it in stage 2b (frontend), after the backend work. Acceptable for now: prod holds test data only.
- Rate limiting: only `POST /api/auth/login` is protected (PR #31 + `fix/login-limiter-key`, 2026-12-15): `express-rate-limit` with an in-memory store, 10 failed attempts per IP + email per 15 min, successful logins not counted. `trust proxy` = 2: verified on prod that Railway puts 2 proxies in front of the app and overwrites a client-supplied `X-Forwarded-For` (so it can't be spoofed). The frontend calls the API through a Vercel rewrite (`vercel.json`), so for site traffic `req.ip` is a Vercel server IP, not the user's. That's why the key includes the email. Known trade-off: an attacker behind the same Vercel IP can lock one specific account for 15 min. The global Redis-based limiter (`rate-limit.middleware.js`) stays effectively off in prod until audit steps 15–17 are done, but still logs `Rate limiting degraded` on every request. The in-memory counter is only correct while Railway runs a single instance; with more instances each keeps its own counter. Verified on prod after deploy (2026-12-15): a direct login logged `req.ip` equal to the client's real IP. The temporary `Client IP check` log has been removed (`578def3`).

## Current Priorities
1. Recipes review fully closed, `chore/update-readme` reconciled into `main` — move to Phase 1 backend items (see PRODUCT_SPEC.md roadmap)
2. Move on to Phase 1 backend items (see PRODUCT_SPEC.md roadmap)

## End of Session Checklist

Перед тим як вважати фічу/сесію завершеною, пройди по пунктах і коротко звітуй що саме оновив (або що оновлювати не було потреби):

1. Known Open Issues (цей файл) — чи закрились якісь пункти? Чи з'явились нові проблеми, які варто зафіксувати?
2. PRODUCT_SPEC.md — чи змінився статус модуля (не почато → в процесі → готово)? Онови одним реченням, якщо так.
3. IDEAS.md — чи виникли думки/питання під час роботи, які не стосуються поточної задачі? Запропонуй додати, не додавай сам без підтвердження.
4. Якщо це backend і зʼявився security-момент — переконайся, що він позначений `[BLOCKER]`, а не загублений в тексті.

Не редагуй SPEC/IDEAS без мого explicit "так" — тільки пропонуй конкретну правку одним реченням, я підтверджую.
