"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { Switch } from "@pèlerin-apps/ui/components/switch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

export default function StorefrontConfigClient() {
  const queryClient = useQueryClient();

  const configQuery = useQuery(
    orpc.storefront.getConfigForAdmin.queryOptions()
  );

  const updateMutation = useMutation(
    orpc.storefront.updateConfig.mutationOptions()
  );

  const config = configQuery.data;

  const [brandName, setBrandName] = useState("");
  const [brandColor, setBrandColor] = useState("#000000");
  const [logoUrl, setLogoUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Sync form state with fetched data on first load
  useEffect(() => {
    if (config && !initialized) {
      setBrandName(config.brandName ?? "");
      setBrandColor(config.brandColor ?? "#000000");
      setLogoUrl(config.logoUrl ?? "");
      setIsActive(config.isActive);
      setInitialized(true);
    }
  }, [config, initialized]);

  const isPending = configQuery.isPending;
  const hasError = configQuery.isError && !isPending;

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        brandName: brandName || undefined,
        brandColor,
        logoUrl: logoUrl || undefined,
        isActive,
      });
      toast.success("Storefront settings saved.");

      // Also invalidate the public config for the storefront
      queryClient.invalidateQueries({
        queryKey: orpc.storefront.getConfig.key(),
      });
      queryClient.invalidateQueries({
        queryKey: orpc.storefront.getConfigForAdmin.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  };

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-red-500 text-sm">
          Failed to load storefront settings. Please try again.
        </p>
        <Button
          onClick={() =>
            queryClient.invalidateQueries({
              queryKey: orpc.storefront.getConfigForAdmin.key(),
            })
          }
          variant="outline"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-bold text-2xl tracking-tight">
          Storefront Settings
        </h1>
        <p className="text-muted-foreground text-sm">
          Customize how your store appears to customers at your subdomain.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Configuration form */}
        <Card>
          <CardHeader>
            <CardTitle>Branding</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Brand name */}
            <div className="space-y-2">
              <Label htmlFor="brand-name">Brand Name</Label>
              <Input
                id="brand-name"
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="My Bakery"
                value={brandName}
              />
            </div>

            {/* Brand color */}
            <div className="space-y-2">
              <Label htmlFor="brand-color">Brand Color</Label>
              <div className="flex items-center gap-3">
                <input
                  className="h-9 w-12 cursor-pointer rounded border"
                  id="brand-color"
                  onChange={(e) => setBrandColor(e.target.value)}
                  type="color"
                  value={brandColor}
                />
                <code className="text-muted-foreground text-sm">
                  {brandColor}
                </code>
              </div>
            </div>

            {/* Logo URL */}
            <div className="space-y-2">
              <Label htmlFor="logo-url">Logo URL (optional)</Label>
              <Input
                id="logo-url"
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://example.com/logo.png"
                type="url"
                value={logoUrl}
              />
              {logoUrl && (
                <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-md border bg-muted">
                  <Image
                    alt="Logo preview"
                    className="rounded-md object-cover"
                    fill
                    sizes="48px"
                    src={logoUrl}
                  />
                </div>
              )}
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="is-active">Storefront Active</Label>
                <p className="text-muted-foreground text-xs">
                  When inactive, visitors see a &quot;Coming Soon&quot; page.
                </p>
              </div>
              <Switch
                checked={isActive}
                id="is-active"
                onCheckedChange={setIsActive}
              />
            </div>

            {/* Save button */}
            <div className="flex gap-2 pt-2">
              <Button disabled={updateMutation.isPending} onClick={handleSave}>
                {updateMutation.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>

            {updateMutation.isError && (
              <p className="text-red-500 text-sm">
                {updateMutation.error?.message ??
                  "Failed to save. Please try again."}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Live preview */}
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              {/* Mock browser chrome */}
              <div className="flex items-center gap-1.5 border-b bg-muted/50 px-3 py-2">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 text-muted-foreground text-xs">
                  {brandName
                    ? `${brandName.toLowerCase().replace(/\s+/g, "-")}.pelerin.com`
                    : "your-store.pelerin.com"}
                </span>
              </div>

              {/* Mock storefront header */}
              <div
                className="flex items-center gap-3 border-b px-4 py-3"
                style={{ borderColor: `${brandColor}30` }}
              >
                {logoUrl && (
                  <Image
                    alt={brandName || "Store"}
                    className="rounded object-cover"
                    height={28}
                    src={logoUrl}
                    width={28}
                  />
                )}
                <span
                  className="truncate font-semibold text-sm"
                  style={{ color: brandColor || "#000" }}
                >
                  {brandName || "Brand Name"}
                </span>
              </div>

              {/* Mock storefront content */}
              <div className="space-y-3 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <Skeleton className="aspect-square rounded-md" />
                  <Skeleton className="aspect-square rounded-md" />
                  <Skeleton className="aspect-square rounded-md" />
                </div>
              </div>

              {/* Status indicator */}
              <div className="border-t px-4 py-2">
                {isActive ? (
                  <p className="flex items-center gap-1.5 text-emerald-600 text-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Storefront is active
                  </p>
                ) : (
                  <p className="flex items-center gap-1.5 text-amber-600 text-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Coming Soon — storefront is inactive
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
