# Pactum Backend — Plan de Desarrollo por Endpoints

> Documento vivo de referencia para el desarrollo de `pactum-backend`.
> Complementa `RULES.md`, `docs/ARCHITECTURE-PLAN.md` y `../docs/architecture/pactum-backend-mvp.md`.

---

## 1. Convenciones de respuesta y arquitectura

- **Patrón modular / hexagonal (`RULES.md`):**
  - `<service>/app/schemas/` (DTOs con `zod` + `nestjs-zod`)
  - `<service>/app/<service>Core.ts` y `compositionRoot.ts`
  - `<service>/ports/drivers/` y `ports/drivens/`
  - `<service>/adapters/drivers/<name>.controller.ts` y `adapters/drivens/`
  - `<service>/entities/` y `<service>/<service>.module.ts`
- **Formato de respuesta (`src/shared/utils/buildResponse.ts`, patrón `stayke-backend`):**
  - Respuesta simple: `buildResponse(data, message, status)` → `{ data, message, status }`
  - Respuesta paginada: `buildPaginatedResponse(data, message, status, { skip, limit, total })` → `{ data, message, status, meta: { total, totalPages, page, limit, hasPreviousPage, hasNextPage } }`
  - Errores HTTP: `HttpExceptionFilter` → `{ status: false, data: null, message, errors? }`
- **Prefijo global:** `/api/v1.0` (`src/main.ts`).
- **Autenticación:** Rutas privadas protegidas con `JwtAuthGuard` (JWT de Privy vía JWKS) y `@CurrentUser()`.

---

## 2. Decisiones de esquema ORM (ajustadas)

- **`offers`**: sin `stateHash` ni `contentRef`; la metadata se guarda directamente en JSONB (`metadata`) con estructura predefinida.
- **`agreements`**: sin `stateHash`; incluye acuerdos estándar (`agreements`) y acuerdos por rango de fechas (`date_range_agreements` / `DateRangeAgreement`).
- **`marketplaces`**: incluye `marketplaces`, `marketplace_providers`, `marketplace_clients`, `marketplace_integrators` y `marketplace_arbiters`.
- **Módulos tentativos (fase posterior):** `disputesService` (`disputes`, `marketplace_judges`) y `chatService` (`conversations`, `messages`).

---

## 3. Flujo de trabajo Git y calidad (`RULES.md`)

- **Un endpoint = un feature separado en su propia rama:**
  - Crear rama dedicada desde `main` (o rama base acordada): `feat/<modulo>-<accion>`
  - Implementar puerto driver/driven, core, schema Zod, repo, controller y tests (unitarios + e2e).
  - Ejecutar checks en orden:
    1. `pnpm lint`
    2. `pnpm test:unit`
    3. `pnpm test:e2e`
    4. `pnpm build:clean`
    5. `pnpm build`
  - Commits convencionales (sin `Co-Authored-By` ni atribución de IA).
  - **Hacer `git push` de la rama al culminar el trabajo.**

---

## 4. Backlog de endpoints por rama

### Auth (transversal previo a rutas privadas)
- [ ] `feat/auth-privy-jwks` — Verificación JWT de Privy vía JWKS en `JwtAuthGuard` + `@CurrentUser()`.

### `usersService`
- [ ] `feat/users-sync` — `POST /users/sync`
- [ ] `feat/users-me` — `GET /users/me`
- [ ] `feat/users-attestation` — `POST /users/attestation` *(mock testing)*

### `marketplacesService`
- [ ] `feat/marketplaces-list` — `GET /marketplaces`
- [ ] `feat/marketplaces-detail` — `GET /marketplaces/:pda`
- [ ] `feat/marketplaces-roles-me` — `GET /marketplaces/:pda/roles/me`

### `offersService`
- [ ] `feat/offers-draft` — `POST /offers/draft` *(metadata JSON off-chain sin `contentRef`/`stateHash`)*
- [ ] `feat/offers-list` — `GET /offers?marketplacePda=...`
- [ ] `feat/offers-detail` — `GET /offers/:pda`

### `agreementsService` & `reviewsService`
- [ ] `feat/agreements-list` — `GET /agreements?role=client|provider`
- [ ] `feat/agreements-detail` — `GET /agreements/:pda`
- [ ] `feat/agreements-deliverable` — `POST /agreements/:pda/deliverable`
- [ ] `feat/agreements-reviews` — `POST /agreements/:pda/reviews`

### `indexerService`
- [ ] `feat/indexer-sync-worker` — Worker de sincronización Anchor (`pactum-core` / `pactum-escrow`) + `indexed_events`

### `disputesService` & `chatService` *(tentativos)*
- [ ] `feat/disputes-detail` — `GET /disputes/:agreementPda`
- [ ] `feat/chat-messages-list` — `GET /disputes/:agreementPda/messages`
- [ ] `feat/chat-messages-create` — `POST /disputes/:agreementPda/messages`
