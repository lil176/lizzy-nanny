import { Siren } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/api";
import {
  useAdminAlerts,
  useAdminReports,
  useReportAction,
  useResolveAlert,
  type AdminAlert,
  type AdminReport,
} from "@/lib/safety";

export function AdminSafety() {
  const alerts = useAdminAlerts();
  const reports = useAdminReports();

  return (
    <section className="mt-8 space-y-3">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <Siren className="h-5 w-5 text-destructive" /> Safety queue
      </h2>
      {(alerts.isError || reports.isError) && (
        <p className="text-destructive">The safety queue could not be loaded.</p>
      )}
      {alerts.data?.length === 0 && reports.data?.length === 0 && (
        <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
          No SOS alerts or reports.
        </p>
      )}
      {alerts.data?.map((alert) => (
        <AlertRow key={alert.id} alert={alert} />
      ))}
      {reports.data?.map((report) => (
        <ReportRow key={report.id} report={report} />
      ))}
    </section>
  );
}

function AlertRow({ alert }: { alert: AdminAlert }) {
  const resolve = useResolveAlert();
  const open = !alert.resolved_at;
  return (
    <article
      className={`space-y-2 rounded-2xl border bg-card p-4 shadow-soft ${open ? "border-destructive" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 font-semibold">
          SOS · booking #{alert.booking} · {alert.raised_by_name} ({alert.raised_by_role})
        </p>
        <Badge variant={open ? "destructive" : "secondary"}>{open ? "open" : "resolved"}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        {new Date(alert.created_at).toLocaleString()} · parent {alert.parent_phone || "no phone"} ·
        nanny {alert.nanny_phone || "no phone"} · emergency contact {alert.emergency_contact_name}{" "}
        {alert.emergency_contact_phone || "not saved"}
      </p>
      {alert.latitude && (
        <a
          className="text-sm text-primary hover:underline"
          href={`https://www.openstreetmap.org/?mlat=${alert.latitude}&mlon=${alert.longitude}#map=17/${alert.latitude}/${alert.longitude}`}
          target="_blank"
          rel="noreferrer"
        >
          Open location
        </a>
      )}
      {alert.note && <p className="text-sm">{alert.note}</p>}
      {open ? (
        <Resolution
          actions={[
            { label: "Resolve", run: (notes) => resolve.mutateAsync({ id: alert.id, notes }) },
          ]}
        />
      ) : (
        <p className="text-sm">Outcome: {alert.resolution_notes}</p>
      )}
    </article>
  );
}

function ReportRow({ report }: { report: AdminReport }) {
  const act = useReportAction();
  const run = (action: "resolve" | "dismiss") => (notes: string) =>
    act.mutateAsync({ id: report.id, action, notes });
  return (
    <article className="space-y-2 rounded-2xl border bg-card p-4 shadow-soft">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 font-semibold">
          Report · booking #{report.booking} · {report.reporter_name} ({report.reporter_role}) about{" "}
          {report.reported_name}
        </p>
        <Badge variant="secondary">{report.category.replace("_", " ")}</Badge>
        <Badge>{report.status}</Badge>
      </div>
      <p className="text-sm">{report.details}</p>
      {report.status === "open" ? (
        <Resolution
          actions={[
            { label: "Resolve", run: run("resolve") },
            { label: "Dismiss", run: run("dismiss") },
          ]}
        />
      ) : (
        <p className="text-sm text-muted-foreground">Outcome: {report.admin_notes}</p>
      )}
    </article>
  );
}

function Resolution({
  actions,
}: {
  actions: { label: string; run: (notes: string) => Promise<unknown> }[];
}) {
  const [notes, setNotes] = useState("");
  const apply = async (run: (notes: string) => Promise<unknown>) => {
    try {
      await run(notes.trim());
      toast.success("Updated.");
    } catch (error) {
      toast.error(apiErrorMessage(error, "This could not be updated."));
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      <Input
        aria-label="What was done"
        placeholder="What was done?"
        className="min-w-48 flex-1"
        maxLength={1000}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />
      {actions.map((action) => (
        <Button
          key={action.label}
          size="sm"
          disabled={!notes.trim()}
          onClick={() => apply(action.run)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
