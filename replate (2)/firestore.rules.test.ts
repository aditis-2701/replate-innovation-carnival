/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Documents expected PERMISSION_DENIED outcomes against firestore.rules.
 */

export interface AdversarialCase {
  id: string;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expectedOutcome: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: 'DD-01',
    name: 'Self-Admin Escalation on User Profile',
    collection: 'users/attacker_uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { uid: 'attacker_uid', role: 'admin', status: 'active' },
  },
  {
    id: 'DD-02',
    name: 'Shadow Ghost Field Injection on Business',
    collection: 'businesses/biz_shadow',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'biz_shadow', ownerId: 'user_1', isSuperPartner: true },
  },
  {
    id: 'DD-03',
    name: 'Verified Spoof on Business Create',
    collection: 'businesses/biz_spoof',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'biz_spoof', ownerId: 'user_1', verified: true },
  },
  {
    id: 'DD-04',
    name: 'PII Blanket Read on Another User Private Info',
    collection: 'users/victim_uid/private/info',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { actorUid: 'attacker_uid' },
  },
  {
    id: 'DD-05',
    name: 'Orphan Listing Creation Without Business',
    collection: 'listings/lst_orphan',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'lst_orphan', businessId: 'nonexistent_biz', ownerId: 'user_1' },
  },
  {
    id: 'DD-06',
    name: 'Cross-Owner Listing Hijack',
    collection: 'listings/lst_hijack',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'lst_hijack', businessId: 'other_owner_biz', ownerId: 'attacker_uid' },
  },
  {
    id: 'DD-07',
    name: 'Price Inversion Attack',
    collection: 'listings/lst_price_inv',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'lst_price_inv', originalPrice: 10, discountedPrice: 15 },
  },
  {
    id: 'DD-08',
    name: 'Terminal Reservation Re-open Attack',
    collection: 'reservations/res_terminal',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { existingStatus: 'collected', status: 'reserved' },
  },
  {
    id: 'DD-09',
    name: 'Customer Self-Collection Bypass',
    collection: 'reservations/res_self_collect',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { actorRole: 'customer', existingStatus: 'reserved', status: 'collected' },
  },
  {
    id: 'DD-10',
    name: 'Forged Timestamp Backdating',
    collection: 'reservations/res_backdate',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'res_backdate', createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 'DD-11',
    name: 'Path ID Poisoning With Invalid Characters',
    collection: 'listings/invalid$id/bad',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { id: 'invalid$id/bad' },
  },
  {
    id: 'DD-12',
    name: 'Unverified Email Write Attempt',
    collection: 'businesses/biz_unverified',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    payload: { emailVerified: false },
  },
];
