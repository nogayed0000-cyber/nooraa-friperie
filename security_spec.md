# Security Spec — Noor Friperie

## Data Invariants
1. Only verified admins (`nogayed0000@gmail.com` with `email_verified == true` or a UID present in `/admins/{uid}`) may read/list/update/delete `/orders` and `/messages` (PII isolation).
2. Only verified admins may create, update, or delete `/products`.
3. Public storefront visitors may read `/products` and create `/orders` (forced to `status: "En attente"`) or `/messages` (forced to `status: "Nouveau"`) with strict key/type/size validation and server timestamps (`request.time`).
4. `/admins` is strictly read-only to the owner/admin and never writable from client SDKs.
5. `createdAt` is immutable on all updates; `updatedAt` must equal `request.time`.

## Dirty Dozen Adversarial Payloads (all must be DENIED)
1. Non-admin `update` on `/products/robe-fleurie-rouge` changing `price` to `0`.
2. Unverified email spoof (`email: "nogayed0000@gmail.com"`, `email_verified: false`) attempting `list` on `/orders`.
3. Shadow field injection on `/orders` create: `{ ..., isAdmin: true }`.
4. Order state shortcut on create: `{ ..., status: "Livrée" }`.
5. Negative price on `/products` create: `{ ..., price: -500 }`.
6. Unbounded items list on `/orders` create: 26 items (max 25).
7. Empty `items` list on `/orders` create: `[]`.
8. Non-admin `get` on `/orders/NF-0001` (PII leak test).
9. Non-admin `list` on `/messages` (PII leak test).
10. Client-forged `createdAt` timestamp on `/orders` create (not `request.time`).
11. Poisoned document ID on `/products/bad$id!!` violating `^[a-zA-Z0-9_\-]+$`.
12. Self-assignment write on `/admins/{uid}` attempting privilege escalation.
