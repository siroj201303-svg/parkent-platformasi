# Parkent Platformasi Security Spec (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Admin Authority**: Only verified admins (`siroj201303@gmail.com` with `email_verified == true` or UIDs explicitly listed in `/admins/{uid}`) may create, update, or delete `products`, `news`, and `taxis`.
2. **PII Isolation**: Customer orders (`/orders/{orderId}`) and taxi bookings (`/taxiBookings/{bookingId}`) contain personal phone numbers and addresses. Only the owning verified user (`resource.data.userId == request.auth.uid`) or an admin may read (`get` / `list`) them.
3. **Identity Integrity**: Every user-created order or taxi booking MUST set `userId == request.auth.uid`, `status == 'new'` (or `'requested'`), and server timestamps `createdAt == request.time`, `updatedAt == request.time`.
4. **State & Immutability**: Customers cannot jump an order straight to `'completed'` on creation, cannot alter `total`/`userId`/`createdAt`, and cannot cancel an order once it reaches `'completed'` or `'cancelled'`.
5. **No Ghost Fields or Oversized Strings**: Every document enforces `keys().hasAll(...) && keys().hasOnly(...)` on creation and strict `affectedKeys().hasOnly(...)` on updates, plus `.size()` limits on every string and array.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Unauthenticated Product Write**: Anonymous client attempts `create` on `/products/prod-hack` -> DENIED.
2. **Non-Admin Product Create**: Verified non-admin user attempts `create` on `/products/prod-hack` -> DENIED.
3. **Unverified Admin Email Spoof**: User with `email == 'siroj201303@gmail.com'` and `email_verified == false` attempts `create` on `/products/prod-1` -> DENIED.
4. **Ghost Field Shadow Write**: Admin attempts `create` on `/products/prod-1` with extra field `isFeaturedHack: true` -> DENIED (`hasOnly` rejects).
5. **Oversized ID Poisoning**: Admin attempts `create` on `/products/${'a'.repeat(200)}` -> DENIED (`isValidId` rejects >128 chars or invalid regex).
6. **Negative Price / Type Poisoning**: Admin attempts `update` on `/products/prod-1` with `price: -500` or `price: "free"` -> DENIED (`isValidProduct` rejects).
7. **Order Identity Spoofing**: Authenticated user A creates `/orders/ord-1` with `userId: "user-B"` -> DENIED (`incoming().userId == request.auth.uid` rejects).
8. **Order Initial Status Bypass**: Authenticated user creates `/orders/ord-1` with `status: "completed"` -> DENIED (create requires `status == 'new'`).
9. **Client Timestamp Forgery**: Authenticated user creates `/orders/ord-1` with `createdAt: Timestamp(2020-01-01)` -> DENIED (`createdAt == request.time` rejects).
10. **PII Cross-User Read / List**: Authenticated user A attempts `get` or unfiltered `list` on `/orders` belonging to user B -> DENIED (`resource.data.userId == request.auth.uid || isAdmin()` rejects).
11. **Terminal Order Tampering**: Non-admin user attempts `update` on a `'completed'` order to change `status: 'cancelled'` -> DENIED (terminal state lock rejects).
12. **Self-Assigned Admin Escalation**: Non-superadmin user attempts `create` on `/admins/{ownUid}` -> DENIED (only `isSuperAdmin()` may write `/admins`).
