"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { ArrowLeft, Copy, ImageIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import ImageUploader from "@/components/image-uploader";

export default function MediaPage() {
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);

  const handleCopyUrl = useCallback((url: string) => {
    navigator.clipboard.writeText(url).then(
      () => toast.success("URL copied to clipboard."),
      () => toast.error("Failed to copy URL.")
    );
  }, []);

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div>
        <h1 className="font-bold text-2xl tracking-tight">Storefront Images</h1>
        <p className="text-muted-foreground text-sm">
          Upload images for your storefront. After uploading, copy the URL and
          paste it into the store's configuration.
        </p>
      </div>

      {/* Image uploaders */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ImageIcon className="h-4 w-4" />
              Upload Logo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUploader
              currentUrl={null}
              label="Store Logo"
              onUrlChange={(url) => {
                if (url) {
                  setUploadedUrls((prev) => [url, ...prev]);
                }
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ImageIcon className="h-4 w-4" />
              Upload Banner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUploader
              currentUrl={null}
              label="Banner Image"
              onUrlChange={(url) => {
                if (url) {
                  setUploadedUrls((prev) => [url, ...prev]);
                }
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* Recently uploaded URLs */}
      {uploadedUrls.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">
              Recently Uploaded ({uploadedUrls.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {uploadedUrls.map((url) => (
              <div
                className="flex items-center gap-2 rounded-md bg-muted p-2"
                key={url}
              >
                <code className="flex-1 truncate text-xs">{url}</code>
                <Button
                  onClick={() => handleCopyUrl(url)}
                  size="icon-xs"
                  variant="ghost"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
