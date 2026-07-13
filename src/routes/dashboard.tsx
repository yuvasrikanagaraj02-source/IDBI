import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { customers, formatINR, preventedLossThisMonth } from "@/lib/mockData";
import { ArrowUpRight, ArrowDownRight, Minus, Users, AlertTriangle, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import { useMemo } from "react";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const high = customers.filter((c) => c.band === "High");
  const medium = customers.filter((c) => c.band === "Medium");
  const sorted = useMemo(() => [...customers].sort((a, b) => b.riskScore - a.riskScore), []);
  const actionQueue = useMemo(
    () =>
      [...customers]
        .sort((a, b) => (b.potentialLoss * (b.riskScore / 100)) - (a.potentialLoss * (a.riskScore / 100)))
        .slice(0, 8),
    []
  );

  return (
    <AppShell>
      <PageHeader
        title="Loan Officer Console"
        subtitle="Monday · 13 July 2026 · Portfolio health at a glance"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-[color:var(--green-brand)]/10 text-[color:var(--green-brand)] border-[color:var(--green-brand)]/30">
              Model: Sentinel-Causal v3 · Live
            </Badge>
          </div>
        }
      />

      <div className="p-8 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users />} label="Customers monitored" value={customers.length.toLocaleString()} sub="Retail · MSME · Corporate" tone="navy" />
          <StatCard icon={<AlertTriangle />} label="High risk" value={high.length.toString()} sub={`${((high.length / customers.length) * 100).toFixed(1)}% of book`} tone="red" />
          <StatCard icon={<TrendingUp />} label="Medium risk" value={medium.length.toString()} sub="Under active watch" tone="amber" />
          <StatCard icon={<ShieldCheck />} label="Loss prevented (Nov)" value={formatINR(preventedLossThisMonth)} sub="↑ 12.4% vs Oct" tone="green" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Heatmap */}
          <Card className="xl:col-span-2 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">Portfolio Risk Heatmap</h3>
                <p className="text-xs text-muted-foreground">Sorted by descending risk score · click a tile for details</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <LegendDot color="var(--risk-low)" label="Low" />
                <LegendDot color="var(--risk-medium)" label="Medium" />
                <LegendDot color="var(--risk-high)" label="High" />
              </div>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-7 md:grid-cols-8 lg:grid-cols-10 gap-1.5">
              {sorted.map((c) => (
                <Link
                  key={c.id}
                  to="/customers/$id"
                  params={{ id: c.id }}
                  className="group aspect-square rounded-sm relative overflow-hidden hover:ring-2 hover:ring-offset-2 hover:ring-[color:var(--navy)] transition"
                  style={{
                    backgroundColor:
                      c.band === "High"
                        ? "color-mix(in oklch, var(--risk-high) 85%, transparent)"
                        : c.band === "Medium"
                        ? "color-mix(in oklch, var(--risk-medium) 85%, transparent)"
                        : "color-mix(in oklch, var(--risk-low) 75%, transparent)",
                  }}
                  title={`${c.name} · ${c.riskScore}`}
                >
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-white/95">
                    {c.riskScore}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-semibold mb-3">Top at-risk customers</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-muted-foreground border-b border-border">
                    <tr>
                      <th className="text-left py-2 font-medium">Customer</th>
                      <th className="text-left py-2 font-medium">Type</th>
                      <th className="text-right py-2 font-medium">Loan</th>
                      <th className="text-right py-2 font-medium">Risk</th>
                      <th className="text-center py-2 font-medium">Trend</th>
                      <th className="text-right py-2 font-medium">Days to default</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.slice(0, 8).map((c) => (
                      <tr key={c.id} className="border-b border-border/50 hover:bg-muted/40">
                        <td className="py-2.5">
                          <Link to="/customers/$id" params={{ id: c.id }} className="font-medium text-foreground hover:text-[color:var(--green-brand)]">
                            {c.name}
                          </Link>
                          <div className="text-xs text-muted-foreground">{c.id} · {c.city}</div>
                        </td>
                        <td className="py-2.5"><Badge variant="secondary" className="text-[10px]">{c.loanType}</Badge></td>
                        <td className="py-2.5 text-right font-medium">{formatINR(c.loanAmount)}</td>
                        <td className="py-2.5 text-right">
                          <RiskPill band={c.band} score={c.riskScore} />
                        </td>
                        <td className="py-2.5 text-center">
                          <TrendArrow trend={c.trend} />
                        </td>
                        <td className="py-2.5 text-right text-muted-foreground">{c.daysToDefault ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>

          {/* Action queue */}
          <Card className="p-6 bg-gradient-to-br from-card to-[color:var(--navy)]/[0.03]">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="h-4 w-4 text-[color:var(--green-brand)]" />
              <h3 className="font-semibold text-foreground">Today's Action Queue</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Prescriptive Optimization Engine · Given today's officer capacity (8 slots), these customers are ranked for <span className="font-medium text-foreground">maximum expected loss prevention</span>.
            </p>
            <div className="space-y-2">
              {actionQueue.map((c, i) => (
                <Link
                  key={c.id}
                  to="/customers/$id"
                  params={{ id: c.id }}
                  className="flex items-center gap-3 p-3 rounded-md border border-border bg-card hover:border-[color:var(--green-brand)]/50 hover:shadow-sm transition"
                >
                  <div className="h-7 w-7 rounded-full bg-[color:var(--navy)] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{c.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {c.loanType} · {formatINR(c.loanAmount)} · Save ~{formatINR(c.potentialLoss)}
                    </div>
                  </div>
                  <RiskPill band={c.band} score={c.riskScore} compact />
                </Link>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
              Expected loss prevention if all 8 actioned today:{" "}
              <span className="text-[color:var(--green-brand)] font-semibold">
                {formatINR(actionQueue.reduce((s, c) => s + c.potentialLoss * 0.42, 0))}
              </span>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: string; sub: string; tone: "navy" | "green" | "red" | "amber" }) {
  const toneMap = {
    navy: "bg-[color:var(--navy)]/10 text-[color:var(--navy)]",
    green: "bg-[color:var(--green-brand)]/10 text-[color:var(--green-brand)]",
    red: "bg-[color:var(--risk-high)]/10 text-[color:var(--risk-high)]",
    amber: "bg-[color:var(--risk-medium)]/15 text-[color:var(--risk-medium)]",
  } as const;
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
          <div className="mt-2 text-2xl font-bold text-foreground">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{sub}</div>
        </div>
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${toneMap[tone]}`}>
          <span className="[&>svg]:h-5 [&>svg]:w-5">{icon}</span>
        </div>
      </div>
    </Card>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: `color-mix(in oklch, ${color} 85%, transparent)` }} />
      {label}
    </div>
  );
}

export function RiskPill({ band, score, compact = false }: { band: "Low" | "Medium" | "High"; score: number; compact?: boolean }) {
  const color = band === "High" ? "var(--risk-high)" : band === "Medium" ? "var(--risk-medium)" : "var(--risk-low)";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-xs"} font-semibold`}
      style={{ backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)`, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {score} · {band}
    </span>
  );
}

export function TrendArrow({ trend }: { trend: "up" | "down" | "flat" }) {
  if (trend === "up") return <ArrowUpRight className="inline h-4 w-4 text-[color:var(--risk-high)]" />;
  if (trend === "down") return <ArrowDownRight className="inline h-4 w-4 text-[color:var(--risk-low)]" />;
  return <Minus className="inline h-4 w-4 text-muted-foreground" />;
}
