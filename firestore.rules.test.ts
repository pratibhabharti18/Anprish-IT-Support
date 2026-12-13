// Payload-First Security TDD specification for Anprish Technology Firestore rules.
// Verifies the Dirty Dozen adversarial payloads against expected PERMISSION_DENIED outcomes.

export interface SecurityTestCase {
  id: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'authenticated_non_admin' | 'unverified_admin_email' | 'verified_admin';
  payload: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenCases: SecurityTestCase[] = [
  {
    id: 'DD-01-shadow-field-enquiry',
    collection: 'enquiries',
    operation: 'create',
    actor: 'anonymous',
    payload: { fullName: 'Test User', email: 'test@example.com', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02-quote-status-shortcut',
    collection: 'quotes',
    operation: 'create',
    actor: 'anonymous',
    payload: { fullName: 'Test User', status: 'approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03-unverified-email-spoof',
    collection: 'enquiries',
    operation: 'list',
    actor: 'unverified_admin_email',
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04-pii-non-admin-read',
    collection: 'customers',
    operation: 'get',
    actor: 'authenticated_non_admin',
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05-id-poisoning',
    collection: 'enquiries',
    operation: 'create',
    actor: 'anonymous',
    payload: { id: 'a'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06-oversized-message',
    collection: 'enquiries',
    operation: 'create',
    actor: 'anonymous',
    payload: { message: 'x'.repeat(10000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07-timestamp-forgery',
    collection: 'enquiries',
    operation: 'create',
    actor: 'anonymous',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08-self-admin-escalation',
    collection: 'admins',
    operation: 'create',
    actor: 'authenticated_non_admin',
    payload: { role: 'super_admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09-unbounded-array',
    collection: 'services',
    operation: 'create',
    actor: 'verified_admin',
    payload: { keyFeatures: Array.from({ length: 20 }, (_, i) => `Feature ${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10-unpublished-blog-scrape',
    collection: 'blogPosts',
    operation: 'get',
    actor: 'anonymous',
    payload: { published: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11-immutable-createdAt-mutation',
    collection: 'enquiries',
    operation: 'update',
    actor: 'verified_admin',
    payload: { createdAt: '2025-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12-payment-tampering',
    collection: 'payments',
    operation: 'update',
    actor: 'authenticated_non_admin',
    payload: { status: 'paid' },
    expected: 'PERMISSION_DENIED',
  },
];
