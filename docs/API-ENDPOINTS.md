# Pactum Backend — Referencia de Endpoints para Integración

> **Base URL:** `http://<host>:<PORT>/api/v1.0` (por defecto `http://localhost:3001/api/v1.0`)
> **Autenticación:** `Authorization: Bearer <privy_jwt>` en todas las rutas marcadas como **Privada**.
> **Validación:** Todos los payloads se validan con **Zod (`nestjs-zod`)** y direcciones Solana con `ParseSolAddrPipe`.

---

## 1. Formato estándar de respuestas

### Respuesta simple (`200` / `201`)
```json
{
  "data": {},
  "message": "Operation completed successfully",
  "status": true
}
```

### Respuesta paginada (`200`)
```json
{
  "data": [],
  "message": "Items retrieved successfully",
  "status": true,
  "meta": {
    "total": 42,
    "totalPages": 5,
    "page": 1,
    "limit": 10,
    "hasPreviousPage": false,
    "hasNextPage": true
  }
}
```

### Respuesta de error (`4xx` / `5xx`)
```json
{
  "status": false,
  "data": null,
  "message": "Descriptive error message",
  "errors": ["Optional validation detail"]
}
```

---

## 2. Índice rápido

| Módulo | Método y Ruta | Auth | Rama |
|---|---|---|---|
| **Health** | `GET /health` | Pública | `feat/scaffold-project` |
| **Users** | `POST /users/sync` | Privada | `feat/users-sync` |
| **Users** | `GET /users/me` | Privada | `feat/users-me` |
| **Users** | `POST /users/attestation` | Privada | `feat/users-attestation` |
| **Users** | `POST /users/attestations` | Privada | `feat/sas-attestation` |
| **Marketplaces** | `GET /marketplaces` | Pública | `feat/marketplaces-list` |
| **Marketplaces** | `GET /marketplaces/:pda` | Pública | `feat/marketplaces-detail` |
| **Marketplaces** | `GET /marketplaces/:pda/roles/me` | Privada | `feat/marketplaces-roles-me` |
| **Offers** | `POST /offers/draft` | Privada | `feat/offers-draft` |
| **Offers** | `GET /offers` | Pública | `feat/offers-list` |
| **Offers** | `GET /offers/:pda` | Pública | `feat/offers-detail` |
| **Agreements** | `GET /agreements` | Privada | `feat/agreements-list` |
| **Agreements** | `GET /agreements/:pda` | Privada | `feat/agreements-detail` |
| **Agreements** | `POST /agreements/:pda/deliverable` | Privada | `feat/agreements-deliverable` |
| **Reviews** | `POST /agreements/:pda/reviews` | Privada | `feat/agreements-reviews` |

---

## 3. Health

### `GET /api/v1.0/health`
- **Auth:** Pública
- **Response `200`:**
```json
{
  "status": "ok",
  "data": "2026-11-28T19:00:00.000Z"
}
```

---

## 4. Users (`usersService`)

### `POST /api/v1.0/users/sync`
Crea o actualiza el usuario off-chain a partir del `privyDid` del JWT.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Request Body (`SyncUserDto`):**
  ```ts
  {
    email?: string;         // email válido (opcional)
    name?: string;          // 1..120 chars (opcional)
    walletAddress?: string; // Pubkey Solana válida; obligatoria si el JWT no incluye wallet_address ni linked_accounts Solana
  }
  ```
- **Response `200` (`data: User`):**
  ```json
  {
    "data": {
      "id": "uuid",
      "privyDid": "did:privy:...",
      "email": "alice@example.com",
      "name": "Alice",
      "walletAddress": "SolanaPubkeyBase58...",
      "isVerified": false,
      "attestation": null,
      "userMainAcc": null,
      "createdAt": "2026-11-28T19:00:00.000Z",
      "updatedAt": "2026-11-28T19:00:00.000Z"
    },
    "message": "User synced successfully",
    "status": true
  }
  ```
- **Errores:** `400` (`Wallet address is required` / validación Zod), `401` (JWT inválido o ausente).

---

### `GET /api/v1.0/users/me`
Devuelve el perfil del usuario autenticado y sus perfiles por marketplace (`clientProfiles` y `providerProfiles`).

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Response `200`:**
  ```json
  {
    "data": {
      "id": "uuid",
      "privyDid": "did:privy:...",
      "email": "alice@example.com",
      "name": "Alice",
      "walletAddress": "SolanaPubkeyBase58...",
      "isVerified": true,
      "attestation": "mock-attestation-...",
      "userMainAcc": null,
      "createdAt": "2026-11-28T19:00:00.000Z",
      "updatedAt": "2026-11-28T19:00:00.000Z",
      "clientProfiles": [],
      "providerProfiles": []
    },
    "message": "User profile retrieved successfully",
    "status": true
  }
  ```
- **Errores:** `401`, `404` (`User not found`).

---

### `POST /api/v1.0/users/attestation`
*(Mock testing)* Emite una attestation de verificación off-chain y marca `isVerified = true`.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Request Body:** Ninguno
- **Response `200`:**
  ```json
  {
    "data": {
      "isVerified": true,
      "attestation": "mock-attestation-550e8400-e29b-41d4-a716-446655440000"
    },
    "message": "Attestation issued successfully",
    "status": true
  }
  ```
- **Errores:** `401`, `404` (`User not found`).

---

### `POST /api/v1.0/users/attestations`
Emite una atestación real en Solana Attestation Service (SAS) para la wallet del usuario autenticado, deriva el `Identity PDA` de `pactum-core`, y actualiza `isVerified = true` y `attestation = attestationPda` en base de datos.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Request Body (`IssueSasAttestationDto`, opcional):**
  ```ts
  {
    documentId?: string; // 1..128 chars (default: "pactum-kyc-<walletAddress>")
    kycLevel?: number;   // 0..255 (default: 1)
    expiry?: number;     // unix timestamp >= 0 (default: 0)
  }
  ```
- **Response `200`:**
  ```json
  {
    "data": {
      "isVerified": true,
      "attestation": "2c21HnjmLWya7FKtPF5YCvyVvzZKUqzjfXDoZ23X9XF2",
      "sasProgramId": "22zoJMtdu4tQc2PzL74ZUT7FrwgB1Udec8DdW4yw4BdG",
      "credentialPda": "FJun3PokfoqR3a2UppkPL4SoeYrXk5PgF12fDmn8iM8P",
      "schemaPda": "FcGCaqkRZebfvogMB5w4x7oFYLmTLJQQ1vEomVxkPSLw",
      "attestationPda": "2c21HnjmLWya7FKtPF5YCvyVvzZKUqzjfXDoZ23X9XF2",
      "identityPda": "64Xx4oCeDopTEgMy66tFZP6dczZXXGMNcrqWxWfMTtxU",
      "documentId": "pactum-kyc-HDAdwQWfT98S4JhyZ6dngceCsvNf9ndnFiuq8AAqhL5X",
      "signature": "5sig...",
      "alreadyExists": false
    },
    "message": "SAS attestation issued successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `404` (`User not found`), `500` (signer no configurado o error RPC).

---

## 5. Marketplaces (`marketplacesService`)

### `GET /api/v1.0/marketplaces`
Lista paginada de marketplaces indexados.

- **Auth:** Pública
- **Query Params (`MarketplaceQueryDto`):**
  - `activeOnly?: "true" | "false"` (opcional)
  - `limit?: number` (`1..100`, default `10`)
  - `offset?: number` (`>= 0`, default `0`)
- **Response `200` (Paginada, `data: Marketplace[]`):**
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "marketId": "1",
        "pda": "MarketplacePdaBase58...",
        "name": "Design Services",
        "committee": "CommitteePubkeyBase58...",
        "disputeMode": "Hybrid",
        "integratorPolicy": "Permissionless",
        "clientRequiresKyc": false,
        "minJuryFee": "0",
        "isActive": true,
        "createdAt": "2026-11-28T19:00:00.000Z",
        "updatedAt": "2026-11-28T19:00:00.000Z"
      }
    ],
    "message": "Marketplaces retrieved successfully",
    "status": true,
    "meta": {
      "total": 1,
      "totalPages": 1,
      "page": 1,
      "limit": 10,
      "hasPreviousPage": false,
      "hasNextPage": false
    }
  }
  ```

---

### `GET /api/v1.0/marketplaces/:pda`
Detalle de un marketplace con conteo de proveedores y ofertas activas.

- **Auth:** Pública
- **Path Param:** `pda` (Pubkey Solana válida)
- **Response `200`:**
  ```json
  {
    "data": {
      "id": "uuid",
      "marketId": "1",
      "pda": "MarketplacePdaBase58...",
      "name": "Design Services",
      "committee": "CommitteePubkeyBase58...",
      "disputeMode": "Hybrid",
      "integratorPolicy": "Permissionless",
      "clientRequiresKyc": false,
      "minJuryFee": "0",
      "isActive": true,
      "createdAt": "2026-11-28T19:00:00.000Z",
      "updatedAt": "2026-11-28T19:00:00.000Z",
      "providersCount": 12,
      "activeOffersCount": 28
    },
    "message": "Marketplace retrieved successfully",
    "status": true
  }
  ```
- **Errores:** `400` (`Invalid marketplace PDA`), `404` (`Marketplace not found`).

---

### `GET /api/v1.0/marketplaces/:pda/roles/me`
Devuelve los perfiles de `client` y `provider` del usuario autenticado dentro de ese marketplace.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Path Param:** `pda` (Pubkey Solana válida)
- **Response `200`:**
  ```json
  {
    "data": {
      "client": null,
      "provider": {
        "id": "uuid",
        "userId": "uuid",
        "marketplaceId": "uuid",
        "pda": "ProviderPdaBase58...",
        "authority": "WalletBase58...",
        "offerCount": 2,
        "completedAgreements": 5,
        "cancelledAgreements": 0,
        "disputesWon": 0,
        "disputesLost": 0,
        "totalReviews": 4,
        "totalScore": 19,
        "isBanned": false
      }
    },
    "message": "Marketplace roles retrieved successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `404` (`Marketplace not found` / `User not found`).

---

## 6. Offers (`offersService`)

### `POST /api/v1.0/offers/draft`
Guarda un borrador off-chain de oferta (`status: "Draft"`) con su `metadata` JSONB (sin `contentRef` ni `stateHash`).

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Request Body (`CreateOfferDraftDto`):**
  ```ts
  {
    marketplacePda: string;       // 32..44 chars
    basePrice: string;            // u64 en unidades base USDC como string
    providerBond?: string;        // opcional (default "0")
    requiredClientBond?: string;  // opcional (default "0")
    approvalWindowSecs: number;   // entero positivo
    metadata: {
      title: string;
      summary: string;
      category: string;
      deliverables: string[];
      tags: string[];
      imageUrl?: string;          // URL válida opcional
    };
  }
  ```
- **Response `201`:**
  ```json
  {
    "data": {
      "draftId": "uuid",
      "metadata": {
        "title": "Smart Contract Audit",
        "summary": "Full security review",
        "category": "security",
        "deliverables": ["Report PDF"],
        "tags": ["solana", "audit"]
      },
      "status": "Draft"
    },
    "message": "Offer draft created successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `404` (`User not found` / `Marketplace not found` / `Provider profile not found in marketplace`).

---

### `GET /api/v1.0/offers`
Lista paginada de ofertas `Active` de un marketplace, con resumen del proveedor y promedio de calificación (`ratingAvg`).

- **Auth:** Pública
- **Query Params (`ListOffersQueryDto`):**
  - `marketplacePda: string` (obligatorio, Pubkey Solana válida)
  - `limit?: number` (`1..100`, default `10`)
  - `offset?: number` (`>= 0`, default `0`)
- **Response `200` (Paginada):**
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "pda": "OfferPdaBase58...",
        "offerId": 1,
        "pricingType": "Fixed",
        "basePrice": "1000000",
        "providerBond": "0",
        "requiredClientBond": "0",
        "approvalWindowSecs": "86400",
        "juryFee": "0",
        "metadata": {
          "title": "Smart Contract Audit",
          "summary": "Full security review",
          "category": "security",
          "deliverables": ["Report PDF"],
          "tags": ["solana"]
        },
        "status": "Active",
        "provider": {
          "id": "uuid",
          "authority": "ProviderWalletBase58...",
          "completedAgreements": 5,
          "ratingAvg": 4.75
        }
      }
    ],
    "message": "Offers retrieved successfully",
    "status": true,
    "meta": {
      "total": 1,
      "totalPages": 1,
      "page": 1,
      "limit": 10,
      "hasPreviousPage": false,
      "hasNextPage": false
    }
  }
  ```
- **Errores:** `400`, `404` (`Marketplace not found`).

---

### `GET /api/v1.0/offers/:pda`
Detalle completo de una oferta (`marketplace`, `marketplaceProvider`) más las últimas 10 reseñas del proveedor (`recentReviews`).

- **Auth:** Pública
- **Path Param:** `pda` (Pubkey Solana válida)
- **Response `200`:**
  ```json
  {
    "data": {
      "id": "uuid",
      "pda": "OfferPdaBase58...",
      "pricingType": "Fixed",
      "basePrice": "1000000",
      "status": "Active",
      "metadata": {},
      "marketplace": {},
      "marketplaceProvider": {},
      "recentReviews": []
    },
    "message": "Offer retrieved successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `404` (`Offer not found`).

---

## 7. Agreements y Reviews (`agreementsService` / `reviewsService`)

### `GET /api/v1.0/agreements`
Lista paginada de acuerdos (`fixed` y `date_range`) del usuario autenticado filtrados por rol.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Query Params (`ListAgreementsQueryDto`):**
  - `role: "client" | "provider"` (obligatorio)
  - `limit?: number` (`1..100`, default `10`)
  - `offset?: number` (`>= 0`, default `0`)
- **Response `200` (Paginada):**
  ```json
  {
    "data": [
      {
        "id": "uuid",
        "kind": "fixed",
        "pda": "AgreementPdaBase58...",
        "vaultPda": "VaultPdaBase58...",
        "totalAmount": "1000000",
        "status": "Funded",
        "offerTitle": "Smart Contract Audit",
        "counterpartyWallet": "CounterpartyBase58...",
        "createdAt": "2026-11-28T19:00:00.000Z"
      }
    ],
    "message": "Agreements retrieved successfully",
    "status": true,
    "meta": {
      "total": 1,
      "totalPages": 1,
      "page": 1,
      "limit": 10,
      "hasPreviousPage": false,
      "hasNextPage": false
    }
  }
  ```
- **Errores:** `400`, `401`, `404` (`User not found`).

---

### `GET /api/v1.0/agreements/:pda`
Detalle completo de un `Agreement` (`kind: "fixed"`) o `DateRangeAgreement` (`kind: "date_range"`). Solo accesible para el cliente o proveedor participante.

- **Auth:** Privada (`Bearer <privy_jwt>`)
- **Path Param:** `pda` (Pubkey Solana válida)
- **Response `200`:**
  ```json
  {
    "data": {
      "kind": "fixed",
      "id": "uuid",
      "pda": "AgreementPdaBase58...",
      "vaultPda": "VaultPdaBase58...",
      "totalAmount": "1000000",
      "status": "Submitted",
      "deliverableHash": "sha256hex...",
      "deliverableNote": {
        "summary": "Delivered repo",
        "url": "https://example.com/deliverable"
      },
      "clientReviewed": false,
      "providerReviewed": false,
      "offer": {},
      "marketplaceClient": {},
      "marketplaceProvider": {}
    },
    "message": "Agreement retrieved successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `403` (`Access denied to this agreement`), `404` (`User not found` / `Agreement not found`).

---

### `POST /api/v1.0/agreements/:pda/deliverable`
Registra la nota de entregable del proveedor y devuelve el `deliverableHash` (SHA-256 hex) para firmar `submit_milestone` on-chain.

- **Auth:** Privada (`Bearer <privy_jwt>`) — **solo el proveedor del acuerdo**
- **Path Param:** `pda` (Pubkey Solana válida)
- **Request Body (`SubmitDeliverableDto`):**
  ```ts
  {
    summary: string; // mínimo 1 char
    url?: string;    // URL válida opcional
  }
  ```
- **Response `200`:**
  ```json
  {
    "data": {
      "deliverableHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "deliverableNote": {
        "summary": "Delivered repository and audit report",
        "url": "https://example.com/report"
      }
    },
    "message": "Deliverable registered successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `403` (`Only the provider can submit deliverables`), `404` (`User not found` / `Agreement not found`).

---

### `POST /api/v1.0/agreements/:pda/reviews`
Crea una reseña (`ProviderReview` si califica el cliente, o `ClientReview` si califica el proveedor) y marca `clientReviewed` / `providerReviewed = true`.

- **Auth:** Privada (`Bearer <privy_jwt>`) — cliente o proveedor del acuerdo
- **Path Param:** `pda` (Pubkey Solana válida)
- **Request Body (`CreateReviewDto`):**
  ```ts
  {
    rating: number;  // entero 1..5
    comment: string; // mínimo 1 char
  }
  ```
- **Response `201`:**
  ```json
  {
    "data": {
      "id": "uuid",
      "agreementId": "uuid",
      "reviewerWallet": "ReviewerWalletBase58...",
      "rating": 5,
      "comment": "Great delivery",
      "createdAt": "2026-11-28T19:00:00.000Z",
      "updatedAt": "2026-11-28T19:00:00.000Z"
    },
    "message": "Review submitted successfully",
    "status": true
  }
  ```
- **Errores:** `400`, `401`, `403` (`Access denied to review this agreement`), `404` (`User not found` / `Agreement not found`), `409` (`Review already submitted for this agreement`).

---

## 8. Endpoints tentativos (Fase 2 — aún no expuestos)

Definidos en la arquitectura como tentativos (`disputesService` y `chatService` actualmente tienen solo el scaffold de módulos y entidades):

- `GET /api/v1.0/disputes/:agreementPda`
- `GET /api/v1.0/disputes/:agreementPda/messages`
- `POST /api/v1.0/disputes/:agreementPda/messages`
