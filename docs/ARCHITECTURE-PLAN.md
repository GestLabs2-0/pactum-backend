# Pactum Backend — Planificación de Arquitectura (MVP & Stage 2)

> **Estado:** Proyecto base creado (`NestJS 10 + Fastify + TypeORM + PostgreSQL + @solana/kit + Biome`). Sin módulos de dominio implementados todavía.
> **Referencia del protocolo:** `../docs/architecture/pactum-programs-spec.md`

---

## 1. Principios de diseño

1. **Alineado 1:1 con los 5 programas Anchor de Pactum** (`config`, `core`, `treasury`, `escrow`, `disputes`).
2. **Indexado off-chain obligatorio:** `UserMainAcc` no almacena listas de mercados on-chain para evitar `realloc` y perfilado trivial; PostgreSQL indexa `Marketplace`, `Offer`, `Agreement` y `Dispute` para lecturas rápidas.
3. **Cero fricción para Dev3pack (MVP):**
   - Autenticación vía **Privy** (JWT + wallet embebida Solana).
   - **Sin verificador KYC externo por ahora:** la verificación de identidad se aprueba internamente desde un botón (`POST /identity/verify`) sin integrar proveedores externos todavía.

---

## 2. Estructura de módulos propuesta (`src/`)

| Módulo | Responsabilidad | Prioridad MVP |
|---|---|---|
| `health/` | Endpoints de liveness/readiness (`/health`). | Must |
| `auth/` | Validación de JWT de Privy (`PrivyAuthGuard`) y vínculo con `UserMainAcc`. | Must |
| `identity/` | Verificación interna con un botón (`POST /identity/verify`) y emisión/consulta de estado para mercados con `requires_identity`. | Must |
| `marketplaces/` | Creación/indexado de `Marketplace` (`dispute_mode`, `requires_identity`) y registro de perfiles (`Client`, `Provider`, `Judge`). | Must |
| `agreements/` | Flujo de `Agreement` + `EscrowVault` (`OneTime`, `Milestones`, `DateRange`): propuesta, fondeo, entrega, liberación optimista. | Must |
| `offers/` | Metadata off-chain de `Offer` (`contentRef`, `stateHash`, título, descripción). | Should |
| `disputes/` | Ventana P2P de 24h, evidencia off-chain con hash anclado y `ArbiterRegistry`. | Should (P2P primero) |
| `indexer/` | Sincronización de eventos/cuentas on-chain hacia PostgreSQL (post-TX en MVP o listener RPC/Helius). | Must (ligero) |
| `shared/` | Configuración (`@nestjs/config`), cliente RPC `@solana/kit`, datasource TypeORM, Swagger y filtros globales. | Must |

---

## 3. Alcance sugerido para la hackathon (Dev3pack)

- **Dentro del MVP:** `health`, `auth` (Privy), `identity` (botón interno), `marketplaces`, `agreements` (escrow + liberación + disputa P2P de 24h) y sincronización inmediata tras confirmar cada transacción en el frontend.
- **Diferido a Stage 2:** KYC externo (Didit/SAS completo), jurado descentralizado VRF (`JuryPool`) completo y listener de indexado continuo de alta carga.
