import { createFileRoute } from "@tanstack/react-router";
import { Save, ShieldCheck } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProtectedPage } from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useParentProfile, useUpdateParentProfile } from "@/lib/nanny-operations";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api";
import { ProfilePhotoUploader } from "@/components/ProfilePhotoUploader";

export const Route = createFileRoute("/parent-profile")({
  component: () => <ProtectedPage roles={["parent"]}><ParentProfileSettings /></ProtectedPage>,
});

function ParentProfileSettings() {
  const { data: profile, isLoading } = useParentProfile();
  const update = useUpdateParentProfile();

  if (isLoading || !profile) return <SiteLayout><div className="p-20 text-center text-muted-foreground">Loading parent profile...</div></SiteLayout>;

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await update.mutateAsync({
        address: String(form.get("address") || ""),
        emergency_contact_name: String(form.get("emergency_contact_name") || ""),
        emergency_contact_phone: String(form.get("emergency_contact_phone") || ""),
      });
      toast.success("Parent profile saved.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Please check the profile details and try again."));
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div><h1 className="text-3xl font-bold">Parent profile</h1><p className="mt-1 text-muted-foreground">Keep your household and emergency information ready for bookings.</p></div>
        <form onSubmit={save} className="space-y-5 rounded-3xl border bg-card p-6 shadow-soft">
          <ProfilePhotoUploader currentPhoto={profile.profile_photo} label="Parent profile photo" />
          <div className="space-y-2"><Label htmlFor="address">Home address</Label><Textarea id="address" name="address" defaultValue={profile.address} placeholder="Your household address" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="emergency_contact_name">Emergency contact</Label><Input id="emergency_contact_name" name="emergency_contact_name" defaultValue={profile.emergency_contact_name} /></div>
            <div className="space-y-2"><Label htmlFor="emergency_contact_phone">Emergency phone</Label><Input id="emergency_contact_phone" name="emergency_contact_phone" type="tel" defaultValue={profile.emergency_contact_phone} /></div>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" /><p>This information belongs to your private account. Precise map positioning remains a future product decision and is not exposed here.</p></div>
          <Button type="submit" disabled={update.isPending}><Save className="h-4 w-4" /> Save profile</Button>
        </form>
      </div>
    </SiteLayout>
  );
}
