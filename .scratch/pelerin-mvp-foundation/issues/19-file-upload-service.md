# 19 — File Upload Service

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

A file upload service for proof-of-delivery photos. Choose and integrate a provider, expose an upload endpoint.

**Provider selection:**

- Evaluate and pick one: uploadthing (free tier), Cloudflare R2 (S3-compatible, generous free tier), or direct S3.
- Preference: simplest setup for MVP, free tier adequate for demo.

**Implementation** (`packages/api/src/uploads/` or a new package `packages/uploads/`):

- Interface:
```ts
interface UploadProvider {
  upload(params: { file: File; key: string }): Promise<{ url: string }>;
  delete(params: { key: string }): Promise<void>;
}
```
- Implement for the chosen provider.
- Expose via an oRPC procedure: `uploads.getUploadUrl` (returns a presigned URL or handles direct upload).

**For proof photos specifically:**

- Enforce: max 5MB, `image/jpeg` and `image/png` only.
- Store with key pattern: `customers/{customer_id}/deliveries/{delivery_id}/proof.jpg`.

## Acceptance criteria

- [ ] Upload provider selected and integrated
- [ ] File upload works end-to-end (upload → get URL back)
- [ ] File size and type validation enforced
- [ ] Uploaded file accessible via URL
- [ ] `bun x ultracite check` passes

## Blocked by

- 04-db-schemas — need project structure
