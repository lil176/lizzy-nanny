import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ProtectedPage } from "@/components/ProtectedPage";
import { SiteLayout } from "@/components/SiteLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api";
import { useBlockedPeople, useMyReports, useUnblock } from "@/lib/safety";

export const Route = createFileRoute("/safety")({
  component: () => (
    <ProtectedPage roles={["parent", "nanny"]}>
      <Safety />
    </ProtectedPage>
  ),
});

function Safety() {
  const reports = useMyReports();
  const blocked = useBlockedPeople();
  const unblock = useUnblock();

  const remove = async (id: number) => {
    try {
      await unblock.mutateAsync(id);
      toast.success("Unblocked.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "This person could not be unblocked."));
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Safety</h1>
          <p className="mt-1 text-muted-foreground">
            To report someone or raise an SOS, use the buttons on the booking.
          </p>
        </div>
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Your reports</h2>
          {reports.isError && <p className="text-destructive">Reports could not be loaded.</p>}
          {reports.data?.length === 0 && <p className="text-muted-foreground">No reports.</p>}
          {reports.data?.map((report) => (
            <div key={report.id} className="rounded-2xl border bg-card p-4 shadow-soft">
              <div className="flex items-center gap-2">
                <p className="flex-1 font-semibold">
                  Booking #{report.booking} · {report.reported_name}
                </p>
                <Badge>{report.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{report.details}</p>
            </div>
          ))}
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Blocked people</h2>
          {blocked.isError && <p className="text-destructive">The list could not be loaded.</p>}
          {blocked.data?.length === 0 && (
            <p className="text-muted-foreground">You have not blocked anyone.</p>
          )}
          {blocked.data?.map((person) => (
            <div key={person.id} className="flex items-center gap-3 rounded-2xl border p-4">
              <p className="flex-1 font-semibold">{person.blocked_name}</p>
              <Button
                size="sm"
                variant="outline"
                disabled={unblock.isPending}
                onClick={() => remove(person.id)}
              >
                Unblock
              </Button>
            </div>
          ))}
        </section>
      </div>
    </SiteLayout>
  );
}
