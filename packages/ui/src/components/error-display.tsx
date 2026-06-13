"use client";

import { type ParsedError, parseError } from "evlog";
import {
  AlertTriangle,
  Ban,
  FileX,
  Lock,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { cn } from "../lib/utils";
import { Button } from "./button";

/** Human-readable label for a given error code. */
export function getErrorCodeLabel(code: string | undefined): string {
  switch (code) {
    case "auth/unauthorized":
      return "Authentication required";
    case "auth/forbidden":
      return "Permission denied";
    case "not-found":
      return "Not found";
    case "conflict":
      return "Already exists";
    case "bad-request":
      return "Invalid request";
    case "upload/failed":
      return "Upload failed";
    case "upload/unauthorized":
      return "Authentication required";
    default:
      return "Error";
  }
}

/**
 * Returns an action type for the error code.
 * - `"sign-in"`: show a "Go to sign in" button
 * - `"retry"`: show a retry button
 * - `"contact-admin"`: show a "Contact admin" message
 * - `undefined`: no action
 */
export function getErrorCodeAction(
  code: string | undefined
): "sign-in" | "retry" | "contact-admin" | undefined {
  switch (code) {
    case "auth/unauthorized":
    case "upload/unauthorized":
      return "sign-in";
    case "auth/forbidden":
      return "contact-admin";
    case "upload/failed":
      return "retry";
    default:
      return;
  }
}

/** Icon component for a given error code. */
function ErrorCodeIcon({ code }: { code: string | undefined }) {
  const className = "h-8 w-8";
  switch (code) {
    case "auth/unauthorized":
    case "upload/unauthorized":
      return <Lock className={cn(className, "text-amber-500")} />;
    case "auth/forbidden":
      return <Ban className={cn(className, "text-red-500")} />;
    case "not-found":
      return <FileX className={cn(className, "text-muted-foreground")} />;
    case "conflict":
      return <AlertTriangle className={cn(className, "text-amber-500")} />;
    case "bad-request":
      return <AlertTriangle className={cn(className, "text-amber-500")} />;
    case "upload/failed":
      return <Upload className={cn(className, "text-red-500")} />;
    default:
      return <AlertTriangle className={cn(className, "text-destructive")} />;
  }
}

interface ErrorActionButtonProps {
  action: ReturnType<typeof getErrorCodeAction>;
  onRetry?: () => void;
}

function ErrorActionButton({ action, onRetry }: ErrorActionButtonProps) {
  const router = useRouter();

  switch (action) {
    case "sign-in":
      return (
        <Button onClick={() => router.push("/login")} variant="outline">
          Go to sign in
        </Button>
      );
    case "retry":
      return (
        <Button onClick={onRetry} variant="outline">
          <RefreshCw className="mr-2 h-3 w-3" />
          Try again
        </Button>
      );
    case "contact-admin":
      return (
        <p className="text-muted-foreground text-xs">
          Contact your administrator to request access.
        </p>
      );
    default:
      return null;
  }
}

export interface ErrorDisplayProps {
  /** Additional CSS classes for the container. */
  className?: string;
  /** The raw error object (from catch, mutation.error, query.error, etc.) */
  error: unknown;
  /**
   * Optional override for the error message. Useful when the error has a
   * generic message and you want to show something more contextual.
   */
  message?: string;
  /** Called when the user clicks "Retry" or "Try again". */
  onRetry?: () => void;
  /**
   * Visual variant.
   * - `"inline"`: renders a small red text (for inline form errors)
   * - `"card"`: renders a full card with icon, message, why, fix, and action
   */
  variant?: "inline" | "card";
}

/**
 * Renders an error with structured fields extracted via `parseError`.
 *
 * Branches on `parsed.code` to show contextual icons, labels, and actions:
 * - `auth/unauthorized` → "Go to sign in" button
 * - `auth/forbidden` → "Contact admin" message
 * - `not-found` → Simple not-found message
 * - `conflict` → Warning message
 * - `upload/failed` → "Try again" button
 * - Other → Generic error display
 */
export function ErrorDisplay({
  error,
  message: messageOverride,
  onRetry,
  variant = "inline",
  className,
}: ErrorDisplayProps) {
  const parsed = parseError(error) as ParsedError;
  const code = parsed.code;
  const message = messageOverride ?? parsed.message ?? "Something went wrong";
  const codeLabel = getErrorCodeLabel(code);

  if (variant === "inline") {
    return (
      <p className={cn("text-red-500 text-sm", className)}>
        {codeLabel === "Error" ? "" : `${codeLabel}: `}
        {message}
        {parsed.fix ? ` ${parsed.fix}` : ""}
      </p>
    );
  }

  const action = getErrorCodeAction(code);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-xl border px-6 py-10 text-center",
        className
      )}
    >
      <ErrorCodeIcon code={code} />
      <div className="space-y-1">
        <p className="font-semibold text-sm">{codeLabel}</p>
        <p className="text-muted-foreground text-sm">{message}</p>
        {parsed.why && (
          <p className="text-muted-foreground text-xs">{parsed.why}</p>
        )}
        {parsed.fix && (
          <p className="text-muted-foreground text-xs">{parsed.fix}</p>
        )}
      </div>
      <ErrorActionButton action={action} onRetry={onRetry} />
    </div>
  );
}
