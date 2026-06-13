"use client";

import type { UploadRouter } from "@pèlerin-apps/api/uploads/router";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { generateReactHelpers } from "@uploadthing/react";
import { createError, parseError } from "evlog";
import {
  CheckCircle2,
  Copy,
  ImageIcon,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

const { uploadFiles } = generateReactHelpers<UploadRouter>();

interface ImageUploaderProps {
  /** The current image URL (null if none uploaded yet) */
  currentUrl: string | null;
  /** Label describing what this image is for */
  label: string;
  /** Called with the new URL after successful upload */
  onUrlChange: (url: string | null) => void;
}

export default function ImageUploader({
  currentUrl,
  label,
  onUrlChange,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) {
        return;
      }

      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        setError("Only JPEG, PNG, and WebP images are allowed.");
        return;
      }

      if (file.size > 8 * 1024 * 1024) {
        setError("File size must be less than 8MB.");
        return;
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    },
    []
  );

  const handleRemoveFile = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
  }, [previewUrl]);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) {
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const uploadResult = await uploadFiles("storefrontImage", {
        files: [selectedFile],
      });

      const fileUrl = uploadResult[0]?.url;

      if (!fileUrl) {
        throw createError({
          code: "upload/failed",
          message: "No URL returned from upload service.",
          status: 500,
          why: "The upload service completed successfully but did not provide a file URL.",
          fix: "Try uploading again. If the problem persists, contact support.",
        });
      }

      onUrlChange(fileUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      toast.success(`${label} uploaded successfully.`);
    } catch (err) {
      const parsed = parseError(err);
      setError(
        parsed.message || parsed.why || "Upload failed. Please try again."
      );
      toast.error(parsed.message || `${label} upload failed.`, {
        description: parsed.why || parsed.fix || undefined,
      });
    } finally {
      setIsUploading(false);
    }
  }, [selectedFile, onUrlChange, label]);

  const handleCopyUrl = useCallback(() => {
    if (currentUrl) {
      navigator.clipboard.writeText(currentUrl).then(
        () => toast.success("URL copied to clipboard."),
        () => toast.error("Failed to copy URL.")
      );
    }
  }, [currentUrl]);

  const handleRemove = useCallback(() => {
    onUrlChange(null);
    handleRemoveFile();
    toast.success(`${label} removed.`);
  }, [onUrlChange, handleRemoveFile, label]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ImageIcon className="h-4 w-4" />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current image preview */}
        {currentUrl && !selectedFile && (
          <div className="space-y-3">
            <div className="group relative overflow-hidden rounded-lg border">
              <Image
                alt={label}
                className="h-40 w-full object-cover transition-transform group-hover:scale-105"
                height={320}
                src={currentUrl}
                unoptimized
                width={640}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                <span className="rounded-md bg-background/90 px-3 py-1 text-foreground text-xs opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Click to enlarge
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={handleCopyUrl} size="sm" variant="outline">
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy URL
              </Button>
              <Button onClick={handleRemove} size="sm" variant="destructive">
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
          </div>
        )}

        {/* Upload area */}
        <div className="space-y-3">
          {!selectedFile && (
            <button
              className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-muted-foreground/25 border-dashed p-6 transition-colors hover:border-muted-foreground/50"
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              <Upload className="h-6 w-6 text-muted-foreground/50" />
              <p className="font-medium text-muted-foreground text-sm">
                {currentUrl ? "Click to replace" : "Click to upload"}
              </p>
              <p className="text-muted-foreground text-xs">
                JPEG, PNG, or WebP &middot; max 8MB
              </p>
            </button>
          )}

          <input
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileSelect}
            ref={fileInputRef}
            type="file"
          />

          {/* Selected file preview */}
          {selectedFile && previewUrl && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-lg border">
                <Image
                  alt={`New ${label.toLowerCase()} preview`}
                  className="h-40 w-full object-cover"
                  height={320}
                  src={previewUrl}
                  unoptimized
                  width={640}
                />
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <p className="truncate text-muted-foreground text-xs">
                  {selectedFile.name} (
                  {(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                </p>
                {!isUploading && (
                  <Button
                    aria-label="Remove selected file"
                    onClick={handleRemoveFile}
                    size="icon-xs"
                    variant="ghost"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={isUploading}
                  onClick={handleUpload}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading…
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </>
                  )}
                </Button>
                <Button
                  disabled={isUploading}
                  onClick={handleRemoveFile}
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Success indicator when URL is current */}
          {currentUrl && !selectedFile && (
            <div className="flex items-center gap-2 rounded-md bg-emerald-50 p-3 dark:bg-emerald-950/20">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <p className="font-medium text-emerald-700 text-xs dark:text-emerald-400">
                Image saved
              </p>
            </div>
          )}

          {/* Error message */}
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
