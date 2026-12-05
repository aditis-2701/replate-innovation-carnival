# REPLATE Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Users can only create or modify their own `users/{userId}` and `users/{userId}/private/info` documents. No user may assign themselves `'admin'` privileges or modify `status: 'suspended'` on their own account.
2. **PII Isolation**: User email addresses and phone numbers are stored exclusively in `/users/{userId}/private/info` and are strictly readable only by the document owner or a verified admin.
3. **Business Ownership & Verification**: A `businesses/{businessId}` document must have `ownerId == request.auth.uid` on creation, `verified` must default to `false` for non-admin creators, and only an admin may toggle `verified` or `status: 'suspended'`.
4. **Listing Relational Integrity**: A `listings/{listingId}` document can only be created for an existing `businessId` whose `ownerId` matches `request.auth.uid` (or by an admin). `discountedPrice` must be strictly less than `originalPrice`, and `quantityAvailable` must be non-negative.
5. **Reservation & Inventory Safety**: A `reservations/{reservationId}` document must reference an existing `businessId` and `listingId`, match `customerId == request.auth.uid`, and start in `status == 'reserved'`. Once a reservation reaches terminal state (`collected` or `cancelled`), non-admins cannot mutate it.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps on creates/updates must equal `request.time`, and `createdAt` / `ownerId` / `customerId` are immutable after creation.
7. **Strict List Query Scoping**: `reservations`, `reports`, `rewardRedemptions`, and `users/{userId}/private` enforce `resource.data` ownership/admin checks directly inside `allow list`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Creating `/users/attacker` with `role: "admin"` -> `PERMISSION_DENIED`.
2. **Shadow Ghost Field Injection**: Creating `/businesses/biz_1` with an extra `isSuperPartner: true` key -> `PERMISSION_DENIED`.
3. **Verified Spoof on Business Create**: Non-admin creating `/businesses/biz_2` with `verified: true` -> `PERMISSION_DENIED`.
4. **PII Blanket Read**: Non-owner authenticated user attempting `get` or `list` on `/users/victim/private/info` -> `PERMISSION_DENIED`.
5. **Orphan Listing Creation**: Creating `/listings/lst_1` pointing to a non-existent `businessId: "missing_biz"` -> `PERMISSION_DENIED`.
6. **Cross-Owner Listing Hijack**: Creating `/listings/lst_2` for another user's `businessId` -> `PERMISSION_DENIED`.
7. **Price Inversion Attack**: Creating `/listings/lst_3` where `discountedPrice >= originalPrice` -> `PERMISSION_DENIED`.
8. **Terminal Reservation Tampering**: Customer updating a `collected` reservation back to `reserved` -> `PERMISSION_DENIED`.
9. **Unauthorized Reservation Collection**: Customer updating their own `reserved` order directly to `collected` (bypassing business partner) -> `PERMISSION_DENIED`.
10. **Forged Timestamp Backdating**: Creating a reservation with client-supplied `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Path ID Poisoning**: Creating `/listings/` with an invalid or oversized (>128 chars) ID containing `$` or `/` -> `PERMISSION_DENIED`.
12. **Unverified Email Spoof**: Request with unverified email token attempting privileged write -> `PERMISSION_DENIED`.
