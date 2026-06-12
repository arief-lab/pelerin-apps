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
  const inviteResult = inviteMutation.data;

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

  const isMutating =
    inviteMutation.isPending ||
    removeMutation.isPending ||
    revokeMutation.isPending;

  const totalDrivers = drivers.length + invites.length;

  if (driversQuery.isError && !driversQuery.isPending) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-bold text-2xl tracking-tight">Drivers</h1>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 py-12">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-center text-muted-foreground text-sm">
            {driversQuery.error?.message ?? "Failed to load drivers."}
          </p>
          <Button onClick={() => driversQuery.refetch()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">Drivers</h1>
          <p className="text-muted-foreground text-sm">
            {totalDrivers} driver{totalDrivers === 1 ? "" : "s"}
            {invites.length > 0 && ` (${invites.length} invited)`}
          </p>
        </div>
        {!showInviteForm && (
          <Button onClick={() => setShowInviteForm(true)}>
            <MailPlus className="mr-2 h-4 w-4" />
            Invite Driver
          </Button>
        )}
      </div>

      {/* Invite form */}
      {showInviteForm && (
        <Card>
          <CardContent className="pt-6">
            <form className="space-y-4" onSubmit={handleInvite}>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Invite a Driver</h2>
                <Button
                  className="h-8 w-8"
                  onClick={() => {
                    setShowInviteForm(false);
                    setInviteEmail("");
                    inviteMutation.reset();
                  }}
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
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="driver@example.com"
                  required
                  type="email"
                  value={inviteEmail}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  disabled={isMutating || !inviteEmail.trim()}
                  type="submit"
                >
                  {inviteMutation.isPending
                    ? "Sending…"
                    : "Generate Invite Link"}
                </Button>
                <Button
                  onClick={() => {
                    setShowInviteForm(false);
                    setInviteEmail("");
                  }}
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>

              {inviteMutation.isError && (
                <p className="text-red-500 text-sm">
                  {inviteMutation.error?.message ?? "Something went wrong."}
                </p>
              )}
            </form>

            {/* Invite result */}
            {inviteResult && inviteResult.status === "invited" && (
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
                    onClick={() => copyInviteLink(inviteResult.token)}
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
                    onClick={() => copyInviteLink(inviteResult.token)}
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
      )}

      {/* Content */}
      {driversQuery.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((n) => (
            <Skeleton className="h-20 w-full" key={n} />
          ))}
        </div>
      ) : null}

      {!driversQuery.isPending && totalDrivers === 0 && !showInviteForm ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Users className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground">
              No drivers yet. Invite your first driver to get started.
            </p>
            <Button onClick={() => setShowInviteForm(true)} variant="outline">
              Invite a Driver
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {/* Active drivers */}
          {drivers.map((driver) => (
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

                {removeConfirmId === driver.id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      onClick={() => handleRemove(driver.id)}
                      size="xs"
                      variant="destructive"
                    >
                      Confirm
                    </Button>
                    <Button
                      onClick={() => setRemoveConfirmId(null)}
                      size="xs"
                      variant="ghost"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    aria-label="Remove driver"
                    onClick={() => setRemoveConfirmId(driver.id)}
                    size="icon-xs"
                    variant="ghost"
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Pending invites */}
          {invites.map((invite) => (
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
                    onClick={() => copyInviteLink(invite.token)}
                    size="xs"
                    variant="outline"
                  >
                    <Copy className="mr-1 h-3 w-3" />
                    Copy link
                  </Button>
                  {revokeConfirmId === invite.id ? (
                    <div className="flex items-center gap-1">
                      <Button
                        onClick={() => handleRevoke(invite.id)}
                        size="xs"
                        variant="destructive"
                      >
                        Confirm
                      </Button>
                      <Button
                        onClick={() => setRevokeConfirmId(null)}
                        size="xs"
                        variant="ghost"
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      aria-label="Revoke invite"
                      onClick={() => setRevokeConfirmId(invite.id)}
                      size="icon-xs"
                      variant="ghost"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
