import { defineErrorCatalog } from "../lib/evlog";

/**
 * Central error catalog for the Pèlerin API.
 *
 * Each factory produces structured errors with machine-readable `code`,
 * HTTP `status`, a human-friendly `message`, technical `why`, actionable
 * `fix`, and optional `link` to documentation.
 *
 * Usage (server-side, outside oRPC):
 *   throw apiErrors.UPLOAD_UNAUTHORIZED();
 *   throw apiErrors.UPLOAD_FAILED({ internal: { fileSize: 4_000_000 } });
 *
 * For internal-only context, pass `internal: { ... }` — it is logged
 * but never exposed in HTTP responses.
 */
export const apiErrors = defineErrorCatalog("api", {
  /**
   * An unauthenticated request was made to a protected endpoint.
   * Status: 401 — the client should prompt the user to sign in.
   */
  UNAUTHORIZED: {
    message: "You must be logged in to perform this action.",
    code: "auth/unauthorized",
    status: 401,
    why: "The request did not include valid authentication credentials.",
    fix: "Sign in to your account and try again.",
    link: "https://pelerin.app/docs/auth",
  },

  /**
   * The authenticated user does not have the required role or permissions.
   * Status: 403 — the request is understood but refused.
   */
  FORBIDDEN: {
    message: "You don't have permission to perform this action.",
    code: "auth/forbidden",
    status: 403,
    why: "Your account does not have the required role for this operation.",
    fix: "Contact your administrator to request the appropriate permissions.",
    link: "https://pelerin.app/docs/auth/roles",
  },

  /**
   * The requested resource (delivery, order, driver, etc.) was not found.
   * Status: 404 — the resource may have been deleted or never existed.
   */
  NOT_FOUND: {
    message: "The requested resource was not found.",
    code: "not-found",
    status: 404,
    why: "The resource may have been deleted or the identifier is incorrect.",
    fix: "Verify the identifier and try again. If it was recently deleted, it may no longer be available.",
  },

  /**
   * The request conflicts with the current state of the server.
   * Status: 409 — e.g. duplicate email, slug collision.
   */
  CONFLICT: {
    message: "The request conflicts with existing data.",
    code: "conflict",
    status: 409,
    why: "The data you are trying to create or update already exists.",
    fix: "Use a different value or check if the resource already exists.",
  },

  /**
   * The request was malformed or missing required fields.
   * Status: 400 — the client should fix the input and retry.
   */
  BAD_REQUEST: {
    message: "The request is invalid.",
    code: "bad-request",
    status: 400,
    why: "The server could not process the request due to invalid input.",
    fix: "Check your input and fix any errors before retrying.",
  },

  /**
   * File upload failed — the upload service returned an unexpected response.
   * Status: 500 — likely a transient server error.
   */
  UPLOAD_FAILED: {
    message: "File upload failed.",
    code: "upload/failed",
    status: 500,
    why: "The upload service returned an unexpected response.",
    fix: "Try uploading again. If the problem persists, contact support.",
    link: "https://pelerin.app/docs/uploads",
  },

  /**
   * The user is not authorized to upload files (missing or expired session).
   * Status: 401 — the client should redirect to login.
   */
  UPLOAD_UNAUTHORIZED: {
    message: "You must be logged in to upload files.",
    code: "upload/unauthorized",
    status: 401,
    why: "File upload requires an active session with valid credentials.",
    fix: "Sign in to your account and try uploading again.",
    link: "https://pelerin.app/docs/uploads",
  },
});

export type ApiErrorCatalog = typeof apiErrors;
