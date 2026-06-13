"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Card, CardContent } from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Copy, MailPlus, Trash2, Users, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

const DRIVER_SKELETONS = ["dr-a", "dr-b", "dr-c"] as const;

function LoadingSkeletons() {
  return (
    <div className="space-y-3">
      {DRIVER_SKELETONS.map((key) => (
        <Skeleton className="h-20 w-full" key={key} />
      ))}
    </div>
  );
}

function EmptyState({ onInvite }: { onInvite: () => void }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12">
        <Users className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">
          No drivers yet. Invite your first driver to get started.
        </p>
        <Button onClick={onInvite} variant="outline">
          Invite a Driver
        </Button>
      </CardContent>
    </Card>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <AlertTriangle className="h-8 w-8 text-destructive" />
      <p className="text-center text-muted-foreground text-sm">{message}</p>
      <Button onClick={onRetry} variant="outline">
        Retry
      </Button>
    </div>
  );
}

type InviteResult =
  | { status: "invited"; inviteId: string; token: string }
  | { status: "already_invited"; inviteId: string; token: string }
  | { status: "already_exists"; message: string }
  | { status: "not_found" };

interface InviteDriverFormProps {
  inviteEmail: string;
  inviteError: string | null;
  inviteIsError: boolean;
  inviteIsPending: boolean;
  inviteResult: InviteResult | undefined;
  isMutating: boolean;
  onCopyLink: (token: string) => void;
  onDismiss: () => void;
  onEmailChange: (email: string) => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

function InviteDriverForm({
  inviteEmail,
  inviteError,
  inviteIsError,
  inviteIsPending,
  inviteResult,
  isMutating,
  onCopyLink,
  onDismiss,
  onEmailChange,
  onSubmit,
}: InviteDriverFormProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Invite a Driver</h2>
            <Button
              className="h-8 w-8"
              onClick={onDismiss}
              size="icon"
              type="button"
              variant="ghost"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="driver-email">Driver email</Label>
            <Input
              id="driver-email"
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="driver@example.com"
              required
              type="email"
              value={inviteEmail}
            />
          </div>

          <div className="flex gap-2">
            <Button disabled={isMutating || !inviteEmail.trim()} type="submit">
              {inviteIsPending ? "Sending…" : "Generate Invite Link"}
            </Button>
            <Button onClick={onDismiss} type="button" variant="outline">
              Cancel
            </Button>
          </div>

          {inviteIsError && (
            <p className="text-red-500 text-sm">{inviteError}</p>
          )}
        </form>

        {inviteResult?.status === "invited" && (
          <div className="mt-4 rounded-md border bg-muted/50 p-4">
            <p className="mb-2 font-medium text-sm">
              ✓ Invite created — share this link:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 break-all rounded bg-background px-3 py-2 text-xs">
                {typeof window === "undefined"
                  ? `/register?invite=${inviteResult.token}`
                  : `${window.location.origin}/register?invite=${inviteResult.token}`}
              </code>
              <Button
                onClick={() => onCopyLink(inviteResult.token)}
                size="sm"
                variant="outline"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}

        {inviteResult?.status === "already_invited" && (
          <div className="mt-4 rounded-md border bg-amber-50 p-4 dark:bg-amber-950/20">
            <p className="text-amber-700 text-sm dark:text-amber-400">
              This email was already invited.{" "}
              <button
                className="font-medium underline"
                onClick={() => onCopyLink(inviteResult.token)}
                type="button"
              >
                Copy link again
              </button>
            </p>
          </div>
        )}

        {inviteResult?.status === "already_exists" && (
          <div className="mt-4 rounded-md border bg-amber-50 p-4 dark:bg-amber-950/20">
            <p className="text-amber-700 text-sm dark:text-amber-400">
              {inviteResult.message}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface DriverCardProps {
  driver: {
    deliveryCount: number;
    email: string;
    id: string;
    name: string;
  };
  isRemoving: boolean;
  onCancelRemove: () => void;
  onConfirmRemove: (driverId: string) => void;
  onRequestRemove: (driverId: string) => void;
  showConfirm: boolean;
}

function DriverCard({
  driver,
  isRemoving,
  showConfirm,
  onConfirmRemove,
  onCancelRemove,
  onRequestRemove,
}: DriverCardProps) {
  return (
    <Card key={driver.id}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
          <span className="font-medium text-blue-600 text-sm">
            {driver.name.charAt(0).toUpperCase()}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-sm">{driver.name}</p>
          <p className="truncate text-muted-foreground text-xs">
            {driver.email}
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700 text-xs">
              Active
            </span>
            <span className="text-muted-foreground text-xs">
              {driver.deliveryCount} deliver
              {driver.deliveryCount === 1 ? "y" : "ies"}
            </span>
          </div>
        </div>

        {showConfirm ? (
          <div className="flex items-center gap-1">
            <Button
              disabled={isRemoving}
              onClick={() => onConfirmRemove(driver.id)}
              size="xs"
              variant="destructive"
            >
              Confirm
            </Button>
            <Button
              disabled={isRemoving}
              onClick={onCancelRemove}
              size="xs"
              variant="ghost"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            aria-label="Remove driver"
            onClick={() => onRequestRemove(driver.id)}
            size="icon-xs"
            variant="ghost"
          >
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

interface InviteCardProps {
  invite: {
    createdAt: Date;
    email: string;
    id: string;
    token: string;
  };
  isRevoking: boolean;
  onCancelRevoke: () => void;
  onConfirmRevoke: (inviteId: string) => void;
  onCopyLink: (token: string) => void;
  onRequestRevoke: (inviteId: string) => void;
  showConfirm: boolean;
}

function InviteCard({
  invite,
  isRevoking,
  showConfirm,
  onConfirmRevoke,
  onCancelRevoke,
  onCopyLink,
  onRequestRevoke,
}: InviteCardProps) {
  return (
    <Card key={invite.id}>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/10">
          <span className="font-medium text-amber-600 text-sm">
            {invite.email.charAt(0).toUpperCase()}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-sm">{invite.email}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-700 text-xs">
              Invited
            </span>
            <span className="text-muted-foreground text-xs">
              {new Date(invite.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            onClick={() => onCopyLink(invite.token)}
            size="xs"
            variant="outline"
          >
            <Copy className="mr-1 h-3 w-3" />
            Copy link
          </Button>
          {showConfirm ? (
            <div className="flex items-center gap-1">
              <Button
                disabled={isRevoking}
                onClick={() => onConfirmRevoke(invite.id)}
                size="xs"
                variant="destructive"
              >
                Confirm
              </Button>
              <Button
                disabled={isRevoking}
                onClick={onCancelRevoke}
                size="xs"
                variant="ghost"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              aria-label="Revoke invite"
              onClick={() => onRequestRevoke(invite.id)}
              size="icon-xs"
              variant="ghost"
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function DriversClient() {
  const queryClient = useQueryClient();
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [removeConfirmId, setRemoveConfirmId] = useState<string | null>(null);
  const [revokeConfirmId, setRevokeConfirmId] = useState<string | null>(null);

  const driversQuery = useQuery(orpc.drivers.list.queryOptions());
  const inviteMutation = useMutation(orpc.drivers.invite.mutationOptions());
  const removeMutation = useMutation(orpc.drivers.remove.mutationOptions());
  const revokeMutation = useMutation(
    orpc.drivers.revokeInvite.mutationOptions()
  );

  const data = driversQuery.data;
  const drivers = data?.drivers ?? [];
  const invites = data?.invites ?? [];

  const isMutating =
    inviteMutation.isPending ||
    removeMutation.isPending ||
    revokeMutation.isPending;

  const totalDrivers = drivers.length + invites.length;

  function copyInviteLink(token: string) {
    const base = window.location.origin;
    const link = `${base}/register?invite=${token}`;
    navigator.clipboard.writeText(link).then(
      () => toast.success("Invite link copied!"),
      () => toast.error(`Failed to copy. Link: ${link}`)
    );
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      return;
    }

    try {
      await inviteMutation.mutateAsync({ email: inviteEmail.trim() });
      setInviteEmail("");
      queryClient.invalidateQueries({
        queryKey: orpc.drivers.list.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  }

  async function handleRemove(driverId: string) {
    try {
      const result = await removeMutation.mutateAsync({ driverId });
      setRemoveConfirmId(null);

      if (result.status === "has_active_deliveries") {
        toast.error(result.message ?? "Driver has active deliveries.");
      } else {
        toast.success("Driver removed.");
      }
      queryClient.invalidateQueries({
        queryKey: orpc.drivers.list.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  }

  async function handleRevoke(inviteId: string) {
    try {
      await revokeMutation.mutateAsync({ inviteId });
      setRevokeConfirmId(null);
      toast.success("Invite revoked.");
      queryClient.invalidateQueries({
        queryKey: orpc.drivers.list.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  }

  // Early return: error state
  if (driversQuery.isError && !driversQuery.isPending) {
    return (
      <div className="space-y-6">
        <Header
          hasInviteForm={showInviteForm}
          invitesCount={invites.length}
          onOpenForm={() => setShowInviteForm(true)}
          totalDrivers={totalDrivers}
        />
        <ErrorState
          message={driversQuery.error?.message ?? "Failed to load drivers."}
          onRetry={() => driversQuery.refetch()}
        />
      </div>
    );
  }

  // Early return: loading state
  if (driversQuery.isPending) {
    return (
      <div className="space-y-6">
        <Header
          hasInviteForm={showInviteForm}
          invitesCount={invites.length}
          onOpenForm={() => setShowInviteForm(true)}
          totalDrivers={totalDrivers}
        />
        <LoadingSkeletons />
      </div>
    );
  }

  // Early return: empty state
  if (totalDrivers === 0 && !showInviteForm) {
    return (
      <div className="space-y-6">
        <Header
          hasInviteForm={showInviteForm}
          invitesCount={invites.length}
          onOpenForm={() => setShowInviteForm(true)}
          totalDrivers={totalDrivers}
        />
        <EmptyState onInvite={() => setShowInviteForm(true)} />
      </div>
    );
  }

  // Happy path: data loaded
  return (
    <div className="space-y-6">
      <Header
        hasInviteForm={showInviteForm}
        invitesCount={invites.length}
        onOpenForm={() => setShowInviteForm(true)}
        totalDrivers={totalDrivers}
      />

      {showInviteForm && (
        <InviteDriverForm
          inviteEmail={inviteEmail}
          inviteError={
            inviteMutation.isError
              ? (inviteMutation.error?.message ?? "Something went wrong.")
              : null
          }
          inviteIsError={inviteMutation.isError}
          inviteIsPending={inviteMutation.isPending}
          inviteResult={inviteMutation.data as InviteResult | undefined}
          isMutating={isMutating}
          onCopyLink={copyInviteLink}
          onDismiss={() => {
            setShowInviteForm(false);
            setInviteEmail("");
            inviteMutation.reset();
          }}
          onEmailChange={setInviteEmail}
          onSubmit={handleInvite}
        />
      )}

      <div className="space-y-2">
        {drivers.map((driver) => (
          <DriverCard
            driver={driver}
            isRemoving={removeMutation.isPending}
            key={driver.id}
            onCancelRemove={() => setRemoveConfirmId(null)}
            onConfirmRemove={handleRemove}
            onRequestRemove={(id) => setRemoveConfirmId(id)}
            showConfirm={removeConfirmId === driver.id}
          />
        ))}

        {invites.map((invite) => (
          <InviteCard
            invite={invite}
            isRevoking={revokeMutation.isPending}
            key={invite.id}
            onCancelRevoke={() => setRevokeConfirmId(null)}
            onConfirmRevoke={handleRevoke}
            onCopyLink={copyInviteLink}
            onRequestRevoke={(id) => setRevokeConfirmId(id)}
            showConfirm={revokeConfirmId === invite.id}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function Header({
  totalDrivers,
  invitesCount,
  hasInviteForm,
  onOpenForm,
}: {
  totalDrivers: number;
  invitesCount: number;
  hasInviteForm: boolean;
  onOpenForm: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-bold text-2xl tracking-tight">Drivers</h1>
        <p className="text-muted-foreground text-sm">
          {totalDrivers} driver{totalDrivers === 1 ? "" : "s"}
          {invitesCount > 0 && ` (${invitesCount} invited)`}
        </p>
      </div>
      {!hasInviteForm && (
        <Button onClick={onOpenForm}>
          <MailPlus className="mr-2 h-4 w-4" />
          Invite Driver
        </Button>
      )}
    </div>
  );
}
