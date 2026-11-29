import { Camera, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api";
import { useUploadProfilePhoto } from "@/lib/nanny-operations";
import { toast } from "sonner";

const MAX_PHOTO_SIZE = 4 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function profilePhotoValidation(file: Pick<File, "size" | "type">): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPEG, PNG, or WebP image.";
  if (file.size > MAX_PHOTO_SIZE) return "Profile photos must be no larger than 4 MB.";
  return null;
}

export function ProfilePhotoUploader({ currentPhoto, label }: { currentPhoto: string | null; label: string }) {
  const upload = useUploadProfilePhoto();
  const [preview, setPreview] = useState("");

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const choose = async (file?: File) => {
    if (!file) return;
    const validation = profilePhotoValidation(file);
    if (validation) {
      toast.error(validation);
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    const nextPreview = URL.createObjectURL(file);
    setPreview(nextPreview);
    try {
      await upload.mutateAsync(file);
      toast.success("Profile photo updated.");
    } catch (error) {
      setPreview("");
      URL.revokeObjectURL(nextPreview);
      toast.error(apiErrorMessage(error, "Profile photo could not be uploaded."));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-muted/40 p-4">
      <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl border bg-background">
        {preview || currentPhoto ? <img src={preview || currentPhoto || ""} alt={label} className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-muted-foreground/50" />}
      </div>
      <div className="space-y-2">
        <div><p className="font-medium">{label}</p><p className="text-xs text-muted-foreground">JPEG, PNG, or WebP · maximum 4 MB</p></div>
        <Button asChild type="button" variant="outline" disabled={upload.isPending}>
          <label className="cursor-pointer"><Camera className="h-4 w-4" /> {upload.isPending ? "Uploading..." : "Choose photo"}<input aria-label={`Choose ${label.toLowerCase()}`} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => choose(event.target.files?.[0])} /></label>
        </Button>
      </div>
    </div>
  );
}
