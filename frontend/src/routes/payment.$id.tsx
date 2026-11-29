import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ChevronLeft, Loader2, ShieldCheck, Smartphone, Wallet } from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProtectedPage } from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBooking, type Payment } from "@/lib/bookings";
import { useSimulatePayment } from "@/lib/payments";
import { apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/payment/$id")({
  component: () => <ProtectedPage roles={["parent"]}><SandboxPayment /></ProtectedPage>,
});

const methods = [
  { id: "ecocash", label: "Dummy EcoCash", desc: "Use any test phone; ending 0000 declines", icon: Smartphone },
  { id: "mobile_money", label: "Dummy mobile money", desc: "Simulated OneMoney / InnBucks", icon: Wallet },
  { id: "card", label: "Dummy card", desc: "4242…4242 succeeds; 4000…0002 declines", icon: Building2 },
] as const;

function SandboxPayment() {
  const { id } = Route.useParams();
  const { data: booking, isLoading } = useBooking(id);
  const simulate = useSimulatePayment();
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("card");
  const [amount, setAmount] = useState("");
  const [details, setDetails] = useState("");

  if (isLoading || !booking) return <SiteLayout hideFooter><div className="p-20 text-center text-muted-foreground">Loading sandbox checkout...</div></SiteLayout>;
  const payment = booking.payment;

  const pay = async () => {
    try {
      const result = await simulate.mutateAsync({ bookingId: booking.id, amount, method, paymentDetails: details });
      if (result.status === "failed") toast.error(result.failure_reason);
      else toast.success("Sandbox payment succeeded.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Sandbox payment could not be processed."));
    }
  };

  return <SiteLayout hideFooter><div className="mx-auto max-w-xl px-4 py-8">
    <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground"><ChevronLeft className="h-4 w-4" /> Dashboard</Link>
    <h1 className="text-2xl font-bold">Sandbox payment</h1>
    <p className="mt-1 text-muted-foreground">A realistic test process for booking #{booking.id}. No money moves and no full payment details are stored.</p>
    <div className="mt-6 space-y-5 rounded-3xl border bg-card p-6 shadow-soft">
      <div className="rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm"><strong>Simulation only.</strong> Enter dummy details. The server total is ${booking.estimated_total} USD.</div>
      {payment && payment.status !== "failed" ? <Receipt payment={payment} /> : <>
        <div><Label className="mb-2 block">Payment method</Label><div className="space-y-2">{methods.map((item) => <button key={item.id} type="button" onClick={() => { setMethod(item.id); setDetails(""); }} className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${method === item.id ? "border-primary bg-primary/5" : ""}`}><item.icon className="h-5 w-5 text-primary" /><div><p className="font-semibold">{item.label}</p><p className="text-sm text-muted-foreground">{item.desc}</p></div></button>)}</div></div>
        <div className="space-y-2"><Label htmlFor="dummy-amount">Confirm dummy amount</Label><Input id="dummy-amount" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={booking.estimated_total} inputMode="decimal" /></div>
        <div className="space-y-2"><Label htmlFor="dummy-details">{method === "card" ? "Dummy card number" : "Dummy mobile number"}</Label><Input id="dummy-details" value={details} onChange={(event) => setDetails(event.target.value)} placeholder={method === "card" ? "4242 4242 4242 4242" : "+263 77 123 4567"} /></div>
        {payment?.status === "failed" && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{payment.failure_reason} Try different dummy details.</p>}
        <Button size="lg" className="w-full" disabled={simulate.isPending} onClick={pay}>{simulate.isPending ? <><Loader2 className="h-5 w-5 animate-spin" /> Processing sandbox...</> : `Simulate payment`}</Button>
      </>}
      <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> Only method label and last four digits are retained.</p>
    </div>
  </div></SiteLayout>;
}

function Receipt({ payment }: { payment: Payment }) {
  return <div className="space-y-3 rounded-2xl bg-success/10 p-5"><h2 className="text-lg font-semibold">Sandbox receipt</h2><div className="grid grid-cols-2 gap-3 text-sm"><span className="text-muted-foreground">Status</span><strong className="capitalize">{payment.status}</strong><span className="text-muted-foreground">Reference</span><strong>{payment.provider_reference}</strong><span className="text-muted-foreground">Method</span><strong>{payment.payment_label} ···· {payment.last_four}</strong><span className="text-muted-foreground">Amount</span><strong>${payment.amount}</strong><span className="text-muted-foreground">Platform commission</span><strong>${payment.commission_amount}</strong><span className="text-muted-foreground">Nanny net</span><strong>${payment.nanny_net_amount}</strong><span className="text-muted-foreground">Payout</span><strong className="capitalize">{payment.payout_status.replace("_", " ")}</strong></div></div>;
}
