"use client";

import type { UploadRouter } from "@pèlerin-apps/api/uploads/router";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { generateReactHelpers } from "@uploadthing/react";
import { createError, parseError } from "evlog";
import { Camera, CheckCircle2, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

const { uploadFiles } = generateReactHelpers<UploadRouter>();

interface ProofPhotoUploadProps {
  /** Whether the current user is a driver who can upload */
  canUpload: boolean;
  deliveryId: string;
  existingPhotoUrl: string | null;
  orderId: string;
}

export default function ProofPhotoUpload({
  deliveryId,
  orderId,
  existingPhotoUrl,
  canUpload,
}: ProofPhotoUploadProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<
    "idle" | "uploading" | "saving" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const saveMutation = useMutation(
    orpc.uploads.uploadProofPhoto.mutationOptions()
  );

  // Reset state when existing photo changes
  const resetUpload = useCallback(() => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setUploadState("idle");
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) {
        return;
      }

      // Client-side validation
      const validTypes = ["image/jpeg", "image/png"];
      if (!validTypes.includes(file.type)) {
        setErrorMessage("Only JPEG and PNG images are allowed.");
        return;
      }

      if (file.size > 4 * 1024 * 1024) {
        setErrorMessage("File size must be less than 4MB.");
        return;
      }

      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setUploadState("idle");
      setErrorMessage(null);
    },
    []
  );

  const handleRemoveFile = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    resetUpload();
  }, [previewUrl, resetUpload]);

  const handleUpload = useCallback(async () => {
    if (!selectedFile) {
      return;
    }

    setUploadState("uploading");
    setErrorMessage(null);

    try {
      // Upload file to Uploadthing using the client SDK
      const uploadResult = await uploadFiles("proofPhoto", {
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

      setUploadState("saving");

      // Save the URL to the delivery record via oRPC
      await saveMutation.mutateAsync({
        deliveryId,
        photoUrl: fileUrl,
      });

      setUploadState("success");
      toast.success("Proof photo uploaded successfully.");
      // Invalidate queries to refresh the order/delivery detail
      queryClient.invalidateQueries({
        queryKey: orpc.orders.getById.key({ input: { id: orderId } }),
      });
    } catch (error) {
      const parsed = parseError(error);
      setUploadState("error");
      setErrorMessage(
        parsed.message || parsed.why || "Upload failed. Please try again."
      );
      toast.error(parsed.message || "Photo upload failed.", {
        description: parsed.why || parsed.fix || undefined,
      });
    }
  }, [selectedFile, deliveryId, orderId, saveMutation, queryClient]);

  const isBusy = uploadState === "uploading" || uploadState === "saving";

  function getButtonLabel() {
    switch (uploadState) {
      case "uploading":
        return "Uploading…";
      case "saving":
        return "Saving…";
      case "error":
        return "Retry Upload";
      default:
        return "Upload Photo";
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <Camera className="h-4 w-4" />
          Proof of Delivery Photo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing photo (view-only) */}
        {existingPhotoUrl && uploadState === "idle" && !selectedFile && (
          <div className="space-y-2">
            <a
              className="group relative block overflow-hidden rounded-lg border"
              href={existingPhotoUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt="Proof of delivery"
                className="h-48 w-full object-cover transition-transform group-hover:scale-105"
                height={400}
                src={existingPhotoUrl}
                unoptimized
                width={800}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                <span className="rounded-md bg-background/90 px-3 py-1 text-foreground text-xs opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  Click to enlarge
                </span>
              </div>
            </a>
            {canUpload && (
              <p className="text-muted-foreground text-xs">
                A photo has already been uploaded. Select a new file to replace
                it.
              </p>
            )}
          </div>
        )}

        {/* File picker (only when user can upload) */}
        {canUpload && (
          <>
            {/* Drag/drop or file input area */}
            {!selectedFile && (
              <button
                className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-muted-foreground/25 border-dashed p-8 transition-colors hover:border-muted-foreground/50"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <Upload className="h-8 w-8 text-muted-foreground/50" />
                <p className="font-medium text-muted-foreground text-sm">
                  Click to select a photo
                </p>
                <p className="text-muted-foreground text-xs">
                  JPEG or PNG, max 4MB
                </p>
              </button>
            )}

            {/* Hidden file input */}
            <input
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleFileSelect}
              ref={fileInputRef}
              type="file"
            />

            {/* Selected file preview + actions */}
            {selectedFile && previewUrl && (
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-lg border">
                  <Image
                    alt="Selected photo preview"
                    className="h-48 w-full object-cover"
                    height={400}
                    src={previewUrl}
                    unoptimized
                    width={800}
                  />
                  {uploadState === "success" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/20">
                      <div className="rounded-full bg-emerald-500 p-2">
                        <CheckCircle2 className="h-8 w-8 text-white" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <p className="truncate text-muted-foreground text-xs">
                    {selectedFile.name} (
                    {(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                  </p>
                  {!isBusy && uploadState !== "success" && (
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

                {/* Upload button */}
                {uploadState !== "success" && (
                  <Button
                    className="w-full"
                    disabled={isBusy}
                    onClick={handleUpload}
                  >
                    {isBusy && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {getButtonLabel()}
                  </Button>
                )}

                {/* Success message */}
                {uploadState === "success" && (
                  <div className="flex items-center gap-2 rounded-md bg-emerald-50 p-3 dark:bg-emerald-950/20">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <p className="font-medium text-emerald-700 text-sm dark:text-emerald-400">
                      Photo uploaded successfully
                    </p>
                  </div>
                )}

                {/* Error message */}
                {uploadState === "error" && errorMessage && (
                  <p className="text-red-500 text-sm">{errorMessage}</p>
                )}
              </div>
            )}
          </>
        )}

        {/* No photo and no upload permission */}
        {!(existingPhotoUrl || canUpload) && (
          <p className="text-muted-foreground text-sm">
            No proof photo has been uploaded yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
