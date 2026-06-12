# 23 — Proof Photo Capture + Upload

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Driver captures a proof-of-delivery photo using the device camera and uploads it. Integrated into the delivery flow — photo is captured before or at the "Mark Delivered" step.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- Extend `deliveries.markDelivered` to accept optional `proof_photo` file upload. Or create a separate `deliveries.uploadProof` procedure.
- File validation: max 5MB, `image/jpeg` or `image/png`. Stored via the upload service (issue 19).
- After upload, `proof_photo_url` is set on the Delivery record.

**UI** (`apps/mobile`):

- On `/delivery/[id]`, when status = `in_transit`: show a camera button or "Add Proof Photo" button before the "Mark Delivered" button.
- Uses `<input type="file" accept="image/*" capture="environment">` for camera access on mobile.
- Photo preview shown after capture (thumbnail).
- Upload triggered on capture. Loading state during upload.
- "Mark Delivered" button becomes available only after photo is captured (or make it optional — decide based on UX preference; I recommend **optional** for MVP flexibility).

## Acceptance criteria

- [ ] Camera opens when tapping photo capture button (on mobile)
- [ ] Photo preview shown after capture
- [ ] Photo uploaded and `proof_photo_url` set on delivery record
- [ ] Upload loading state shown
- [ ] File size + type validation enforced (error for invalid files)

## Blocked by

- 19-file-upload-service — need upload provider
- 21-delivery-accept-pickup — need delivery in progress
