import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, FileCheck, Save, Sparkles, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProtectedPage } from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  useCreateAvailability,
  useDeleteAvailability,
  useDeleteVerificationDocument,
  useMyProfile,
  useSubmitVerification,
  useUpdateMyProfile,
  useUpdateAvailability,
  useUploadVerificationDocument,
  useVerification,
} from "@/lib/nanny-operations";
import { useLanguages, useSkills } from "@/lib/marketplace";
import { toast } from "sonner";
import { apiErrorMessage, requestBioDraft } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ProfilePhotoUploader } from "@/components/ProfilePhotoUploader";
import { useCreateQualification, useDeleteQualification } from "@/lib/qualifications-favourites";

export const Route = createFileRoute("/nanny-profile")({
  component: () => <ProtectedPage roles={["nanny"]}><NannyProfileSettings /></ProtectedPage>,
});

const documentLabels = {
  national_id_front: "National ID front",
  national_id_back: "National ID back",
  selfie: "Selfie",
} as const;

function NannyProfileSettings() {
  const { data: profile, isLoading } = useMyProfile();
  const { data: skillCatalog = [] } = useSkills();
  const { data: languageCatalog = [] } = useLanguages();
  const { data: verification } = useVerification();
  const updateProfile = useUpdateMyProfile();
  const createAvailability = useCreateAvailability();
  const updateAvailability = useUpdateAvailability();
  const deleteAvailability = useDeleteAvailability();
  const upload = useUploadVerificationDocument();
  const deleteDocument = useDeleteVerificationDocument();
  const submitVerification = useSubmitVerification();
  const createQualification = useCreateQualification();
  const deleteQualification = useDeleteQualification();
  const bioRef = useRef<HTMLTextAreaElement>(null);
  const [draftingBio, setDraftingBio] = useState(false);
  const [bioIsAiDraft, setBioIsAiDraft] = useState(false);
  const [day, setDay] = useState("monday");
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("18:00");
  const [skillIds, setSkillIds] = useState<number[] | null>(null);
  const [languageIds, setLanguageIds] = useState<number[] | null>(null);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [qualificationTitle, setQualificationTitle] = useState("");
  const [qualificationIssuer, setQualificationIssuer] = useState("");
  const [qualificationIssuedOn, setQualificationIssuedOn] = useState("");
  const [qualificationExpiresOn, setQualificationExpiresOn] = useState("");

  if (isLoading || !profile) return <SiteLayout><div className="p-20 text-center text-muted-foreground">Loading nanny profile...</div></SiteLayout>;

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await updateProfile.mutateAsync({
        bio: String(form.get("bio") || ""),
        date_of_birth: String(form.get("date_of_birth") || "") || null,
        service_area: String(form.get("service_area") || ""),
        experience_years: Number(form.get("experience_years")),
        hourly_rate: String(form.get("hourly_rate")),
        availability_status: String(form.get("availability_status")) as typeof profile.availability_status,
        skill_ids: skillIds ?? profile.skills.map((item) => item.id),
        language_ids: languageIds ?? profile.languages.map((item) => item.id),
      });
      toast.success("Profile saved.");
    } catch (error) { toast.error(apiErrorMessage(error, "Could not save profile.")); }
  };

  const draftBio = async () => {
    setDraftingBio(true);
    try {
      const result = await requestBioDraft();
      if (bioRef.current) bioRef.current.value = result.draft;
      setBioIsAiDraft(true);
      toast.success("AI draft added. Review and edit it, then save your profile.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not draft a bio right now."));
    } finally {
      setDraftingBio(false);
    }
  };

  const addAvailability = async () => {
    try { await createAvailability.mutateAsync({ day_of_week: day, start_time: start, end_time: end, is_available: true }); toast.success("Availability added."); }
    catch (error) { toast.error(apiErrorMessage(error, "That day may already exist or the time range is invalid.")); }
  };

  const uploadFile = async (document_type: string, file?: File) => {
    if (!file) return;
    try { await upload.mutateAsync({ document_type, file }); toast.success("Document uploaded securely."); }
    catch (error) { toast.error(apiErrorMessage(error, "Upload a valid JPEG or PNG under 4 MB.")); }
  };

  const saveAvailability = async (slot: typeof profile.availability[number]) => {
    try { await updateAvailability.mutateAsync({ id: slot.id, start_time: editStart, end_time: editEnd, is_available: slot.is_available }); setEditingSlot(null); toast.success("Availability updated."); }
    catch (error) { toast.error(apiErrorMessage(error, "Please use a valid time range.")); }
  };

  const removeAvailability = async (id: number) => {
    try { await deleteAvailability.mutateAsync(id); toast.success("Availability removed."); }
    catch (error) { toast.error(apiErrorMessage(error, "Availability could not be removed.")); }
  };

  const removeDocument = async (id: number) => {
    try { await deleteDocument.mutateAsync(id); toast.success("Document removed securely."); }
    catch (error) { toast.error(apiErrorMessage(error, "Submitted documents cannot be changed until review is complete.")); }
  };

  const toggleAvailability = async (slot: typeof profile.availability[number]) => {
    try {
      await updateAvailability.mutateAsync({
        id: slot.id,
        start_time: slot.is_available ? null : "08:00",
        end_time: slot.is_available ? null : "18:00",
        is_available: !slot.is_available,
      });
      toast.success(slot.is_available ? "Availability disabled." : "Availability enabled.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Availability status could not be changed."));
    }
  };

  const addQualification = async () => {
    try {
      await createQualification.mutateAsync({
        title: qualificationTitle,
        issuer: qualificationIssuer,
        issued_on: qualificationIssuedOn,
        expires_on: qualificationExpiresOn || null,
      });
      setQualificationTitle("");
      setQualificationIssuer("");
      setQualificationIssuedOn("");
      setQualificationExpiresOn("");
      toast.success("Qualification submitted for staff review.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Check the qualification details and try again."));
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <div><h1 className="text-3xl font-bold">Nanny profile & verification</h1><p className="mt-1 text-muted-foreground">Manage the real information parents and reviewers rely on.</p></div>

        <form onSubmit={saveProfile} className="space-y-4 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="text-xl font-semibold">Public profile</h2>
          <ProfilePhotoUploader currentPhoto={profile.profile_photo} label="Public nanny photo" />
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="bio">About you</Label>
              <Button type="button" variant="outline" size="sm" onClick={draftBio} disabled={draftingBio}>
                <Sparkles className="mr-1 h-4 w-4" />{draftingBio ? "Drafting..." : "Draft with AI"}
              </Button>
            </div>
            <Textarea id="bio" name="bio" ref={bioRef} defaultValue={profile.bio} rows={6} onChange={() => setBioIsAiDraft(false)} />
            <p className="text-xs text-muted-foreground">
              {bioIsAiDraft
                ? "AI-generated draft: check every detail is true and edit it before saving. Not saved yet."
                : "The AI uses only your experience, skills, languages and service area. It never sees your name, date of birth or documents."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="date_of_birth">Date of birth</Label><Input id="date_of_birth" name="date_of_birth" type="date" defaultValue={profile.date_of_birth || ""} /><p className="text-xs text-muted-foreground">Private. Parents see only an age range.</p></div>
            <div className="space-y-2"><Label htmlFor="service_area">Service area</Label><Input id="service_area" name="service_area" defaultValue={profile.service_area} placeholder="For example: Avondale, Harare" /><p className="text-xs text-muted-foreground">Use a suburb or district, never your street address.</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2"><Label htmlFor="experience_years">Years of experience</Label><Input id="experience_years" name="experience_years" type="number" min="0" defaultValue={profile.experience_years} /></div>
            <div className="space-y-2"><Label htmlFor="hourly_rate">Hourly rate (USD)</Label><Input id="hourly_rate" name="hourly_rate" type="number" min="0" step="0.01" defaultValue={profile.hourly_rate} /></div>
            <div className="space-y-2"><Label htmlFor="availability_status">Availability status</Label><select id="availability_status" name="availability_status" defaultValue={profile.availability_status} className="h-10 w-full rounded-md border bg-background px-3"><option value="available">Available</option><option value="limited">Limited</option><option value="unavailable">Unavailable</option></select></div>
          </div>
          <CatalogChoices title="Skills" items={skillCatalog} selected={skillIds ?? profile.skills.map((item) => item.id)} onChange={setSkillIds} />
          <CatalogChoices title="Languages" items={languageCatalog} selected={languageIds ?? profile.languages.map((item) => item.id)} onChange={setLanguageIds} />
          <Button type="submit"><Save className="h-4 w-4" /> Save profile</Button>
        </form>

        <section className="space-y-4 rounded-3xl border bg-card p-6 shadow-soft">
          <div><h2 className="text-xl font-semibold">Qualifications</h2><p className="text-sm text-muted-foreground">Add professional claims for separate staff review. Identity documents are never reused here.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input aria-label="Qualification title" placeholder="Qualification title" value={qualificationTitle} onChange={(event) => setQualificationTitle(event.target.value)} />
            <Input aria-label="Qualification issuer" placeholder="Issuer" value={qualificationIssuer} onChange={(event) => setQualificationIssuer(event.target.value)} />
            <Input aria-label="Qualification issue date" type="date" value={qualificationIssuedOn} onChange={(event) => setQualificationIssuedOn(event.target.value)} />
            <Input aria-label="Qualification expiry date" type="date" value={qualificationExpiresOn} onChange={(event) => setQualificationExpiresOn(event.target.value)} />
          </div>
          <Button type="button" disabled={!qualificationTitle.trim() || !qualificationIssuer.trim() || !qualificationIssuedOn || createQualification.isPending} onClick={addQualification}>Add qualification</Button>
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.qualifications.map((qualification) => <div key={qualification.id} className="rounded-2xl border p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{qualification.title}</p><p className="text-sm text-muted-foreground">{qualification.issuer} · issued {qualification.issued_on}</p></div><Badge>{qualification.status}</Badge></div>{qualification.rejection_notes && <p className="mt-2 text-sm text-destructive">{qualification.rejection_notes}</p>}{qualification.status !== "verified" && <Button className="mt-3" size="sm" variant="ghost" onClick={() => deleteQualification.mutateAsync(qualification.id)}><Trash2 className="h-4 w-4" /> Remove</Button>}</div>)}
            {!profile.qualifications.length && <p className="text-sm text-muted-foreground">No qualification claims yet.</p>}
          </div>
        </section>

        <section className="space-y-4 rounded-3xl border bg-card p-6 shadow-soft">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><CalendarDays className="h-5 w-5 text-primary" /> Weekly availability</h2>
          <p className="text-sm text-muted-foreground">For overnight care, set an end time earlier than the start time. It then runs into the next morning.</p>
          <div className="grid gap-3 sm:grid-cols-4"><select value={day} onChange={(e) => setDay(e.target.value)} className="h-10 rounded-md border bg-background px-3">{["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].map((item) => <option key={item} value={item}>{item}</option>)}</select><Input type="time" value={start} onChange={(e) => setStart(e.target.value)} /><Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /><Button type="button" onClick={addAvailability}>Add day</Button></div>
          <div className="grid gap-2">{profile.availability.map((slot) => <div key={slot.id} className={`flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm ${slot.is_available ? "bg-muted/50" : "bg-muted/20 text-muted-foreground"}`}><span className="w-24 capitalize font-medium">{slot.day_of_week}</span>{editingSlot === slot.id ? <><Input aria-label={`${slot.day_of_week} start time`} className="w-32" type="time" value={editStart} onChange={(event) => setEditStart(event.target.value)} /><Input aria-label={`${slot.day_of_week} end time`} className="w-32" type="time" value={editEnd} onChange={(event) => setEditEnd(event.target.value)} /><Button size="sm" onClick={() => saveAvailability(slot)}>Save</Button><Button size="sm" variant="ghost" onClick={() => setEditingSlot(null)}>Cancel</Button></> : <><span className="flex-1">{slot.is_available ? `${slot.start_time?.slice(0,5)}–${slot.end_time?.slice(0,5)} · Enabled` : "Disabled — enable to set an 08:00–18:00 window"}</span><Button size="sm" variant="ghost" onClick={() => toggleAvailability(slot)}>{slot.is_available ? "Disable" : "Enable"}</Button><Button size="sm" variant="outline" disabled={!slot.is_available} onClick={() => { setEditingSlot(slot.id); setEditStart(slot.start_time?.slice(0,5) || "08:00"); setEditEnd(slot.end_time?.slice(0,5) || "18:00"); }}>Edit</Button><ConfirmDelete label={`Remove ${slot.day_of_week} availability`} description="This permanently removes this weekly availability slot." onConfirm={() => removeAvailability(slot.id)} /></>}</div>)}</div>
        </section>

        <section className="space-y-4 rounded-3xl border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-xl font-semibold"><FileCheck className="h-5 w-5 text-primary" /> Identity verification</h2><Badge>{verification?.status || "loading"}</Badge></div>
          {verification?.rejection_notes && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{verification.rejection_notes}</p>}
          <p className="text-sm text-muted-foreground">Files are private and accessible only to you and staff reviewers. JPEG/PNG, maximum 4 MB.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {Object.entries(documentLabels).map(([type, label]) => {
              const document = verification?.documents.find((item) => item.document_type === type);
              const editable = ["draft","rejected"].includes(verification?.status || "");
              return <div key={type} className="relative rounded-2xl border p-4 text-center hover:bg-muted/50"><label className={editable ? "cursor-pointer" : "cursor-not-allowed"}><Upload className="mx-auto mb-2 h-5 w-5 text-primary" /><span className="text-sm font-medium">{label}</span><p className="text-xs text-muted-foreground">{document ? "Uploaded — choose to replace" : "Choose image"}</p><input className="sr-only" type="file" accept="image/jpeg,image/png" disabled={!editable} onChange={(e) => uploadFile(type, e.target.files?.[0])} /></label>{document && editable && <div className="absolute right-1 top-1"><ConfirmDelete label={`Remove ${label}`} description={`This permanently removes the uploaded ${label.toLowerCase()}.`} onConfirm={() => removeDocument(document.id)} /></div>}</div>;
            })}
          </div>
          <Button type="button" onClick={() => submitVerification.mutateAsync().then(() => toast.success("Verification submitted.")).catch(() => toast.error("Upload all three required images first."))} disabled={verification?.documents.length !== 3 || !["draft","rejected"].includes(verification?.status || "")}>Submit for review</Button>
        </section>
      </div>
    </SiteLayout>
  );
}

function CatalogChoices({ title, items, selected, onChange }: { title: string; items: { id: number; name: string }[]; selected: number[]; onChange: (ids: number[]) => void }) {
  const toggle = (id: number) => onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  return <fieldset className="space-y-2"><legend className="text-sm font-medium">{title}</legend><div className="flex flex-wrap gap-2">{items.map((item) => <label key={item.id} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors ${selected.includes(item.id) ? "border-primary bg-primary/10 text-primary" : "hover:bg-muted"}`}><input className="sr-only" type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} />{item.name}</label>)}</div></fieldset>;
}

function ConfirmDelete({ label, description, onConfirm }: { label: string; description: string; onConfirm: () => void }) {
  return <AlertDialog><AlertDialogTrigger asChild><Button aria-label={label} size="icon" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>{description} This action cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={onConfirm}>Remove permanently</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>;
}
