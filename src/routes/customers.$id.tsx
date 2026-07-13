import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCustomer, formatINR, type Customer } from "@/lib/mockData";
import { RiskPill, TrendArrow } from "./dashboard";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";
import { ArrowLeft, CheckCircle2, XCircle, ArrowRight, MessageSquare, Sparkles, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/customers/$id")({
  loader: ({ params }) => {
    const c = getCustomer(params.id);
    if (!c) throw notFound();
    return c;
  },
  component: CustomerDetail,
  notFoundComponent: () => (
    <AppShell>
      <div className="p-12 text-center">
        <p className="text-muted-foreground">Customer not found.</p>
        <Link to="/customers" className="text-[color:var(--green-brand)] underline text-sm">Back to list</Link>
      </div>
    </AppShell>
  ),
});

function CustomerDetail() {
  const c = Route.useLoaderData() as Customer;
  const [messageOpen, setMessageOpen] = useState(false);
  const [decided, setDecided] = useState<"approved" | "rejected" | null>(null);

  const chartData = c.history.map((h) => ({
    month: h.month,
    score: h.score,
    upper: Math.min(100, h.score + (100 - c.confidence) / 2 + 4),
    lower: Math.max(0, h.score - (100 - c.confidence) / 2 - 4),
  }));

  return (
    <AppShell>
      <PageHeader
        title={c.name}
        subtitle={`${c.id} · ${c.loanType} · ${c.segment} · ${c.city}`}
        actions={
          <Link to="/customers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to list
          </Link>
        }
      />

      <div className="p-8 space-y-6">
        {/* Top row: profile + risk */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="text-xs uppercase font-semibold text-muted-foreground tracking-wide">Loan profile</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Loan type" value={c.loanType} />
              <Row label="Segment" value={c.segment} />
              <Row label="Principal" value={formatINR(c.loanAmount)} />
              <Row label="Tenure" value={`${c.tenureMonths} months`} />
              <Row label="Assigned officer" value={c.officer} />
              <Row label="Regulatory stage" value={<Badge variant="outline">{c.stage}</Badge>} />
            </dl>
          </Card>

          <Card className="lg:col-span-2 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xs uppercase font-semibold text-muted-foreground tracking-wide">Sentinel risk score</h3>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-5xl font-bold text-foreground">{c.riskScore}</span>
                  <RiskPill band={c.band} score={c.riskScore} />
                  <TrendArrow trend={c.trend} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Model confidence: {c.confidence}% · Est. loss if default: <span className="font-semibold text-foreground">{formatINR(c.potentialLoss)}</span></p>
              </div>
              {c.daysToDefault && (
                <div className="rounded-md border border-[color:var(--risk-high)]/30 bg-[color:var(--risk-high)]/5 px-3 py-2 text-right">
                  <div className="text-[10px] font-semibold uppercase text-[color:var(--risk-high)]">Projected default</div>
                  <div className="text-lg font-bold text-[color:var(--risk-high)]">{c.daysToDefault} days</div>
                </div>
              )}
            </div>
            <div className="mt-5 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--risk-high)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--risk-high)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                  <Area type="monotone" dataKey="upper" stroke="none" fill="var(--muted)" />
                  <Area type="monotone" dataKey="lower" stroke="none" fill="var(--background)" />
                  <Line type="monotone" dataKey="score" stroke="var(--navy)" strokeWidth={2.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Timeline */}
        <Card className="p-6">
          <h3 className="font-semibold text-foreground">Financial Journey Timeline</h3>
          <p className="text-xs text-muted-foreground mb-5">Key life-events overlaid on the rising risk trajectory.</p>
          <div className="relative">
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-border" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 relative">
              {c.events.map((e, i) => (
                <div key={i} className="relative flex flex-col items-center text-center">
                  <div className={`h-3 w-3 rounded-full ring-4 ring-background z-10 ${e.impact === "negative" ? "bg-[color:var(--risk-high)]" : "bg-[color:var(--risk-low)]"}`} />
                  <div className="mt-3 text-[10px] font-semibold uppercase text-muted-foreground tracking-wide">{e.date}</div>
                  <div className="mt-1 text-xs text-foreground leading-tight">{e.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Root cause + explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-gradient-to-br from-card to-[color:var(--navy)]/[0.04]">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-[color:var(--green-brand)]" />
              <h3 className="font-semibold">Root Cause Analysis</h3>
              <Badge variant="outline" className="ml-auto text-[10px]">Causal Inference</Badge>
            </div>
            <p className="text-xs text-muted-foreground">Do-calculus over 47 observed signals · 92% causal confidence</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {c.rootCause.chain.map((node, i) => (
                <div key={node} className="flex items-center gap-2">
                  <div
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border-2 ${
                      node === c.rootCause.root
                        ? "bg-[color:var(--risk-high)]/10 border-[color:var(--risk-high)] text-[color:var(--risk-high)]"
                        : "bg-muted border-border text-foreground"
                    }`}
                  >
                    {node}
                    {node === c.rootCause.root && <span className="ml-1.5 text-[9px]">ROOT</span>}
                  </div>
                  {i < c.rootCause.chain.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-md bg-[color:var(--risk-high)]/5 border border-[color:var(--risk-high)]/20 text-sm text-foreground flex gap-2">
              <AlertTriangle className="h-4 w-4 text-[color:var(--risk-high)] shrink-0 mt-0.5" />
              {c.rootCause.summary}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold">Explanation (plain English)</h3>
            <p className="text-xs text-muted-foreground">Top contributing factors from SHAP attribution</p>
            <div className="mt-4 space-y-3">
              {c.topFactors.map((f) => (
                <div key={f.factor}>
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground">{f.factor}</span>
                    <span className="font-mono text-xs text-muted-foreground">+{(f.weight * 100).toFixed(0)}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-[color:var(--navy)]" style={{ width: `${f.weight * 100 * 2}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 p-3 rounded-md bg-[color:var(--green-brand)]/5 border border-[color:var(--green-brand)]/30 text-sm">
              <div className="text-[10px] font-semibold uppercase text-[color:var(--green-brand)] mb-1">Counterfactual</div>
              {c.counterfactual}
            </div>
          </Card>
        </div>

        {/* Interventions */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold">Recommended Intervention</h3>
            <Badge className="bg-[color:var(--green-brand)] text-white">AI Selected</Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Prescriptive engine weighed 3 options against expected loss reduction, bank cost, and regulatory friction.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {c.interventions.map((iv) => (
              <div
                key={iv.name}
                className={`p-4 rounded-lg border-2 ${
                  iv.recommended
                    ? "border-[color:var(--green-brand)] bg-[color:var(--green-brand)]/5"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-sm text-foreground">{iv.name}</div>
                  {iv.recommended && <CheckCircle2 className="h-5 w-5 text-[color:var(--green-brand)]" />}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                  <div>
                    <div className="text-muted-foreground">Bank cost</div>
                    <div className="font-semibold">{formatINR(iv.cost)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Risk ↓</div>
                    <div className="font-semibold text-[color:var(--green-brand)]">-{iv.riskReductionPct}%</div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground leading-relaxed border-t border-border pt-2 mt-2">
                  <span className="font-semibold text-foreground">Reasoning:</span> {iv.reasoning}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-border">
            <Button onClick={() => setMessageOpen((v) => !v)} variant="outline" className="gap-2">
              <MessageSquare className="h-4 w-4" /> Generate Personalized Outreach Message
            </Button>
            <div className="flex-1" />
            {decided === "approved" ? (
              <Badge className="bg-[color:var(--green-brand)] text-white">✓ Approved · Ops notified</Badge>
            ) : decided === "rejected" ? (
              <Badge variant="destructive">Rejected · Sent to review queue</Badge>
            ) : (
              <>
                <Button variant="outline" onClick={() => { setDecided("rejected"); toast.error("Recommendation rejected"); }} className="gap-1.5">
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
                <Button onClick={() => { setDecided("approved"); toast.success("Recommendation approved and dispatched to Ops"); }} className="bg-[color:var(--navy)] hover:bg-[color:var(--navy)]/90 gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Approve intervention
                </Button>
              </>
            )}
          </div>

          {messageOpen && (
            <div className="mt-4 p-4 rounded-lg border border-border bg-muted/40 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">Draft · WhatsApp / SMS</div>
              <div className="bg-[#DCF8C6] text-slate-900 rounded-lg rounded-tl-none p-3 text-sm max-w-md shadow-sm">
                Dear {c.name.split(" ")[0]}, this is IDBI Bank. We noticed your recent account activity and would like to offer a <b>{c.interventions.find(i => i.recommended)?.name}</b> at no additional processing fee. Reply <b>YES</b> to accept, or call 1800-XXX-XXXX to discuss options with your relationship manager. We're here to help. — IDBI SentinelCare
              </div>
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
