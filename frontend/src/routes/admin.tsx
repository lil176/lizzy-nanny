import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Check, Eye, Flag, ShieldCheck, Users, Wallet, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProtectedPage } from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatCard } from "@/components/StatCard";
import { statusColor } from "@/components/statusColor";
import { useAdminVerification, useAdminVerificationAction, useAdminVerifications, useProtectedDocument } from "@/lib/nanny-operations";
import { useBookings } from "@/lib/bookings";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api";
import { useAdminQualifications, useReviewQualification } from "@/lib/qualifications-favourites";
import { useAdminReviews, useModerateReview } from "@/lib/reviews";
import { useAdminPaymentAction, usePayments } from "@/lib/payments";

export const Route = createFileRoute("/admin")({
  component: () => <ProtectedPage roles={["admin"]} staffOnly><AdminDashboard /></ProtectedPage>,
});

function AdminDashboard() {
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "pending" | "approved" | "rejected">("all");
  const { data: submissions = [], isLoading } = useAdminVerifications(statusFilter);
  const { data: allSubmissions = [] } = useAdminVerifications("all");
  const { data: bookings = [] } = useBookings();
  const approve = useAdminVerificationAction("approve");
  const reject = useAdminVerificationAction("reject");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState("");
  const { data: selected } = useAdminVerification(selectedId);
  const pending = allSubmissions.filter((submission) => submission.status === "pending");
  const { data: qualifications = [] } = useAdminQualifications();
  const verifyQualification = useReviewQualification("verify");
  const rejectQualification = useReviewQualification("reject");
  const { data: reviews = [] } = useAdminReviews();
  const hideReview = useModerateReview("hide");
  const publishReview = useModerateReview("publish");
  const { data: payments = [] } = usePayments();
  const refundPayment = useAdminPaymentAction("refund");
  const payOut = useAdminPaymentAction("payout");

  const review = async (id: number, accepted: boolean) => {
    if (!accepted && !rejectionNotes.trim()) {
      toast.error("Add clear rejection notes for the nanny.");
      return;
    }
    try {
      await (accepted ? approve : reject).mutateAsync({ id, notes: rejectionNotes.trim() });
      setRejectionNotes("");
      toast.success(accepted ? "Nanny approved." : "Verification rejected.");
    } catch (error) { toast.error(apiErrorMessage(error, "This submission could not be reviewed.")); }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold tracking-tight">Admin dashboard</h1>
        <p className="mt-1 text-muted-foreground">Real verification operations and booking oversight.</p>
        <div className="my-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ShieldCheck} label="Pending verifications" value={String(pending.length)} tone="warning" />
          <StatCard icon={CalendarClock} label="Bookings" value={String(bookings.length)} tone="success" />
          <StatCard icon={Users} label="User management" value="Future block" tone="primary" />
          <StatCard icon={Flag} label="Reports" value="Future block" tone="pink" />
        </div>
        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-xl font-semibold">Verification submissions</h2><div className="space-y-1"><Label htmlFor="verification-status">Status</Label><select id="verification-status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); setSelectedId(null); }} className="h-10 rounded-md border bg-background px-3"><option value="all">All submissions</option><option value="pending">Pending</option><option value="draft">Draft</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div></div>
          {isLoading && <p className="rounded-2xl border p-8 text-center text-muted-foreground">Loading submissions...</p>}
          {!isLoading && submissions.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No verification submissions yet.</p>}
          {submissions.map((submission) => (
            <div key={submission.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-soft font-bold text-primary">#{submission.id}</div>
              <div className="min-w-0 flex-1"><p className="font-semibold">{submission.nanny.first_name} {submission.nanny.last_name}</p><p className="text-sm text-muted-foreground">{submission.nanny.email} · {submission.document_count}/3 documents</p></div>
              <Badge className={statusColor(submission.status)}>{submission.status}</Badge>
              <Button size="sm" variant="outline" onClick={() => setSelectedId(selectedId === submission.id ? null : submission.id)}><Eye className="h-4 w-4" /> {selectedId === submission.id ? "Close" : "Review files"}</Button>
              {submission.status === "pending" && <Button size="sm" onClick={() => review(submission.id, true)}><Check className="h-4 w-4" /> Approve</Button>}
              {selectedId === submission.id && <div className="w-full space-y-4 border-t pt-4">{selected?.documents.length ? <div className="grid gap-4 sm:grid-cols-3">{selected.documents.map((document) => <ProtectedDocument key={document.id} label={document.document_type.replaceAll("_", " ")} fileUrl={document.file_url} />)}</div> : <p className="text-sm text-muted-foreground">No documents have been uploaded for this draft.</p>}{submission.status === "pending" && <div className="space-y-2 rounded-2xl border bg-muted/30 p-4"><Label htmlFor={`rejection-${submission.id}`}>Rejection notes</Label><Textarea id={`rejection-${submission.id}`} value={rejectionNotes} onChange={(event) => setRejectionNotes(event.target.value)} placeholder="Explain exactly what must be corrected before resubmission." /><Button variant="destructive" onClick={() => review(submission.id, false)}><X className="h-4 w-4" /> Reject with notes</Button></div>}{selected?.rejection_notes && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive"><strong>Previous rejection:</strong> {selected.rejection_notes}</p>}</div>}
            </div>
          ))}
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Pending qualifications</h2>
          {!qualifications.length && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No qualification claims need review.</p>}
          {qualifications.map((qualification) => <div key={qualification.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft"><div className="min-w-0 flex-1"><p className="font-semibold">{qualification.title}</p><p className="text-sm text-muted-foreground">{qualification.issuer} · {qualification.nanny_name || qualification.nanny_email} · issued {qualification.issued_on}</p></div><Button size="sm" onClick={() => verifyQualification.mutateAsync({ id: qualification.id }).then(() => toast.success("Qualification verified.")).catch((error) => toast.error(apiErrorMessage(error, "Could not verify qualification.")))}><Check className="h-4 w-4" /> Verify</Button><Button size="sm" variant="outline" onClick={() => { const notes = window.prompt("Why is this qualification being rejected?"); if (notes?.trim()) rejectQualification.mutateAsync({ id: qualification.id, notes: notes.trim() }).then(() => toast.success("Qualification rejected.")).catch((error) => toast.error(apiErrorMessage(error, "Could not reject qualification."))); }}><X className="h-4 w-4" /> Reject</Button></div>)}
        </section>
        <section className="mt-8 space-y-3">
          <h2 className="text-xl font-semibold">Review moderation</h2>
          {!reviews.length && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No completed-booking reviews yet.</p>}
          {reviews.map((review) => <div key={review.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft"><div className="min-w-0 flex-1"><p className="font-semibold">{review.parent_name} → {review.nanny_name}</p><p className="text-sm text-muted-foreground">{review.rating}/5 · {review.comment}</p></div><Badge>{review.status}</Badge>{review.status === "published" ? <Button size="sm" variant="outline" onClick={() => hideReview.mutateAsync(review.id)}><X className="h-4 w-4" /> Hide</Button> : <Button size="sm" onClick={() => publishReview.mutateAsync(review.id)}><Check className="h-4 w-4" /> Publish</Button>}</div>)}
        </section>
        <section className="mt-8 space-y-3"><h2 className="flex items-center gap-2 text-xl font-semibold"><Wallet className="h-5 w-5 text-primary" /> Sandbox payments and payouts</h2>{!payments.length && <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">No sandbox payments yet.</p>}{payments.map((payment) => <div key={payment.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft"><div className="min-w-0 flex-1"><p className="font-semibold">#{payment.booking} · {payment.parent_name} → {payment.nanny_name}</p><p className="text-sm text-muted-foreground">${payment.amount} · commission ${payment.commission_amount} · nanny ${payment.nanny_net_amount} · {payment.provider_reference}</p></div><Badge>{payment.status}</Badge><Badge variant="secondary">Payout: {payment.payout_status.replace("_", " ")}</Badge>{payment.status === "succeeded" && payment.payout_status === "pending" && <>{payment.booking_status === "completed" && <Button size="sm" onClick={() => payOut.mutateAsync(payment.id)}><Check className="h-4 w-4" /> Mark payout paid</Button>}<Button size="sm" variant="outline" onClick={() => refundPayment.mutateAsync(payment.id)}><X className="h-4 w-4" /> Refund</Button></>}</div>)}</section>
        <section className="mt-8 rounded-3xl border bg-card p-6 shadow-soft"><h2 className="text-xl font-semibold">Reports and analytics</h2><p className="mt-2 text-muted-foreground">Expanded reporting remains planned for a later block.</p></section>
      </div>
    </SiteLayout>
  );
}

function ProtectedDocument({ label, fileUrl }: { label: string; fileUrl: string }) {
  const { data: blob, isLoading, isError } = useProtectedDocument(fileUrl);
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <figure className="overflow-hidden rounded-2xl border bg-muted/30"><div className="aspect-[4/3]">{isLoading && <div className="grid h-full place-items-center text-sm text-muted-foreground">Loading securely...</div>}{isError && <div className="grid h-full place-items-center p-4 text-center text-sm text-destructive">Document could not be opened.</div>}{src && <img src={src} alt={label} className="h-full w-full object-contain" />}</div><figcaption className="border-t p-3 text-sm font-medium capitalize">{label}</figcaption></figure>;
}
