import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AppShell>
      <PageHeader title="Settings" subtitle="Model configuration · Alerts · Access" />
      <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
        <Card className="p-6">
          <h3 className="font-semibold mb-1">Model configuration</h3>
          <p className="text-xs text-muted-foreground mb-4">Live model: <b>Sentinel-Causal v3</b> · Last retrained 04 Jul 2026</p>
          <div className="space-y-4">
            <FieldRow label="High-risk threshold" hint="Score above which customer is flagged High">
              <Input defaultValue="65" className="w-24" />
            </FieldRow>
            <FieldRow label="Medium-risk threshold">
              <Input defaultValue="40" className="w-24" />
            </FieldRow>
            <FieldRow label="Causal confidence floor">
              <Input defaultValue="80%" className="w-24" />
            </FieldRow>
            <FieldRow label="Enable prescriptive engine" hint="Auto-rank action queue by expected loss prevention">
              <Switch defaultChecked />
            </FieldRow>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-1">Alerts & notifications</h3>
          <p className="text-xs text-muted-foreground mb-4">How officers are notified of new high-risk accounts</p>
          <div className="space-y-4">
            <FieldRow label="Email digest (daily 8:00 AM)"><Switch defaultChecked /></FieldRow>
            <FieldRow label="SMS on NPA transition"><Switch defaultChecked /></FieldRow>
            <FieldRow label="Slack channel: #sentinel-alerts"><Switch /></FieldRow>
            <FieldRow label="Regulatory export (SMA weekly)"><Switch defaultChecked /></FieldRow>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-1">Officer capacity</h3>
          <p className="text-xs text-muted-foreground mb-4">Used by the prescriptive optimization engine</p>
          <FieldRow label="Contactable customers per officer / day"><Input defaultValue="8" className="w-24" /></FieldRow>
          <FieldRow label="Active officers today"><Input defaultValue="24" className="w-24" /></FieldRow>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-1">Access & audit</h3>
          <p className="text-xs text-muted-foreground mb-4">Compliance-grade decision logging is <b>always on</b>.</p>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Decisions logged (last 30d)</span>
              <span className="font-semibold">14,822</span>
            </div>
            <div className="flex justify-between border-b border-border pb-2">
              <span className="text-muted-foreground">Model version</span>
              <span className="font-mono text-xs">causal-v3.1.2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last audit export</span>
              <span>10 Jul 2026</span>
            </div>
          </div>
          <Button className="mt-4 bg-[color:var(--navy)] hover:bg-[color:var(--navy)]/90">Export audit log</Button>
        </Card>
      </div>
    </AppShell>
  );
}

function FieldRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <div>
        <Label className="text-sm">{label}</Label>
        {hint && <div className="text-xs text-muted-foreground mt-0.5">{hint}</div>}
      </div>
      {children}
    </div>
  );
}
