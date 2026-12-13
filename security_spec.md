# Security Specification & Payload-First TDD (`Anprish Technology`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every Firestore path outside explicit match blocks is denied (`allow read, write: if false`).
2. **PII Isolation**: Visitor enquiries (`enquiries`), quote requests (`quotes`), CRM customers (`customers`), payment records (`payments`), and admin role grants (`admins`) contain PII or privileged credentials and are readable/updatable/deletable strictly by verified admins (`isAdmin()`).
3. **Privilege Verification**: `isAdmin()` checks either verified bootstrap admin email (`request.auth.token.email == 'workwithpratibhabharti@gmail.com' && request.auth.token.email_verified == true`) OR an existing document in `/admins/$(request.auth.uid)` with `request.auth.token.email_verified == true`.
4. **Public Lead Submission Boundaries**: Anonymous visitors may create `enquiries`, `quotes`, and `analyticsEvents` only if payloads pass strict key allowlists (`hasAll` + `hasOnly`), type & length bounds, initial status invariants (`status == 'new'` for enquiries, `status == 'pending'` for quotes), and server timestamp equality (`createdAt == request.time`).
5. **Public Catalog Scoping**: Public list/get on `services`, `blogPosts`, `projects`, `testimonials`, `faqs`, `media`, `siteContent`, `seoSettings`, and `siteSettings` requires the explicit visibility flag (`active == true`, `published == true`, or `publicVisible == true`) or `isAdmin()`.
6. **Path ID & Size Hardening**: Every single-document match enforces `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) and every string/list field enforces bounded `.size()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Enquiry Create**: `{ fullName: "A", ..., isAdmin: true }` -> Rejected by `hasOnly(...)`.
2. **Pre-approved Quote Status on Public Create**: `{ ..., status: "approved" }` -> Rejected by `data.status == 'pending'`.
3. **Unverified Email Admin Spoof**: `auth.token = { email: "workwithpratibhabharti@gmail.com", email_verified: false }` reading `/enquiries` -> Rejected by `email_verified == true`.
4. **PII Cross-Read by Non-Admin**: Signed-in non-admin user listing `/customers` or `/enquiries` -> Rejected by `isAdmin()`.
5. **1.5KB Document ID Poisoning**: Creating `/enquiries/${'a'.repeat(1500)}` -> Rejected by `isValidId(enquiryId)`.
6. **Message Payload Exhaustion (Denial of Wallet)**: Creating enquiry with 20,000-char `message` -> Rejected by `data.message.size() <= 4000`.
7. **Timestamp Forgery**: Creating enquiry with backdated `createdAt` (`!= request.time`) -> Rejected by `data.createdAt == request.time`.
8. **Self-Role Escalation**: Signed-in user creating `/admins/$(uid)` with `role: "super_admin"` -> Rejected by `isSuperAdmin()`.
9. **Unbounded Array Injection on Service Update**: Admin or non-admin passing 50-element `keyFeatures` array -> Rejected by `data.keyFeatures.size() <= 12`.
10. **Unpublished Draft Scraping**: Anonymous visitor querying `blogPosts` where `published == false` -> Rejected by `resource.data.published == true || isAdmin()`.
11. **Immutable `createdAt` Overwrite**: Updating an enquiry while mutating `createdAt` -> Rejected by `incoming().createdAt == existing().createdAt`.
12. **Payment Status Tampering by Non-Admin**: Signed-in visitor updating `/payments/{id}` `status` to `'paid'` -> Rejected by `isAdmin()`.
