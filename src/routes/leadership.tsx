import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { customers, formatINR, preventedLossTrend } from "@/lib/mockData";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts";
import { useState, useMemo } from "react";
import { Slider } from "@/components/ui/slider";
import { AlertTriangle, TrendingUp, Building2, PieChart as PieIcon } from "lucide-react";

export const Route = createFileRoute("/leadership")({
  component: LeadershipPage,
});

const STAGE_ORDER = ["Standard", "SMA-0", "SMA-1", "SMA-2", "NPA"] as const;
const STAGE_COLORS: Record<string, string> = {
  Standard: "var(--risk-low)",
  "SMA-0": "#a8c968",
  "SMA-1": "var(--risk-medium)",
  "SMA-2": "#e08028",
  NPA: "var(--risk-high)",
};

function LeadershipPage() {
  const [rateShock, setRateShock] = useState([0]); // basis points / 100 = %
  const [sector, setSector] = useState("None");

  const totalExposure = customers.reduce((s, c) => s + c.loanAmount, 0);

  const exposureByBand = [
    { band: "Low", value: customers.filter((c) => c.band === "Low").reduce((s, c) => s + c.loanAmount, 0), fill: "var(--risk-low)" },
    { band: "Medium", value: customers.filter((c) => c.band === "Medium").reduce((s, c) => s + c.loanAmount, 0), fill: "var(--risk-medium)" },
    { band: "High", value: customers.filter((c) => c.band === "High").reduce((s, c) => s + c.loanAmount, 0), fill: "var(--risk-high)" },
  ];

  const byType = ["Retail", "MSME", "Corporate"].map((t) => ({
    type: t,
    exposure: customers.filter((c) => c.loanType === t).reduce((s, c) => s + c.loanAmount, 0) / 10000000,
    count: customers.filter((c) => c.loanType === t).length,
  }));

  const stageDist = useMemo(() => {
    const shockPct = rateShock[0] / 100 + (sector !== "None" ? 0.15 : 0);
    const counts: Record<string, number> = { Standard: 0, "SMA-0": 0, "SMA-1": 0, "SMA-2": 0, NPA: 0 };
    customers.forEach((c) => {
      const shifted = Math.min(99, Math.round(c.riskScore + c.riskScore * shockPct * 0.35));
      const stage =
        shifted < 30 ? "Standard" : shifted < 50 ? "SMA-0" : shifted < 70 ? "SMA-1" : shifted < 85 ? "SMA-2" : "NPA";
      counts[stage]++;
    });
    return STAGE_ORDER.map((s) => ({ stage: s, count: counts[s], fill: STAGE_COLORS[s] }));
  }, [rateShock, sector]);

  const stressedNPA = stageDist.find((s) => s.stage === "NPA")?.count ?? 0;
  const baseNPA = customers.filter((c) => c.stage === "NPA").length;

  return (
    <AppShell>
      <PageHeader
        title="Leadership View"
        subtitle="Portfolio health · Regulatory posture · Stress scenarios"
        actions={<Badge variant="outline">Executive · Read-only</Badge>}
      />

      <div className="p-8 space-y-6">
        {/* Summary tiles */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Tile label="Total exposure" value={formatINR(totalExposure)} sub={`${customers.length} accounts`} icon={<Building2 />} />
          <Tile label="Prevented loss FY26" value="₹217.4 Cr" sub="Since Apr 2026" tone="green" icon={<TrendingUp />} />
          <Tile label="NPA accounts" value={baseNPA.toString()} sub={`${((baseNPA / customers.length) * 100).toFixed(1)}% of book`} tone="red" icon={<AlertTriangle />} />
          <Tile label="High-risk exposure" value={formatINR(exposureByBand[2].value)} sub={`${((exposureByBand[2].value / totalExposure) * 100).toFixed(1)}% of exposure`} tone="amber" icon={<PieIcon />} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Prevented loss trend */}
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-semibold">Prevented loss trend</h3>
                <p className="text-xs text-muted-foreground">Cumulative ₹ Cr saved per month · Sentinel interventions</p>
              </div>
              <Badge className="bg-[color:var(--green-brand)] text-white">↑ 12.4% MoM</Badge>
            </div>
            <div className="h-64 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={preventedLossTrend}>
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `₹${v}Cr`} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} formatter={(v: number) => `₹${v} Cr`} />
                  <Line type="monotone" dataKey="value" stroke="var(--green-brand)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Exposure by risk band */}
          <Card className="p-6">
            <h3 className="font-semibold">Exposure by risk band</h3>
            <p className="text-xs text-muted-foreground">₹ share of principal outstanding</p>
            <div className="h-64 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={exposureByBand} dataKey="value" nameKey="band" innerRadius={50} outerRadius={85} paddingAngle={2}>
                    {exposureByBand.map((e) => <Cell key={e.band} fill={e.fill} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Loan type breakdown */}
          <Card className="p-6">
            <h3 className="font-semibold">Exposure by loan type</h3>
            <p className="text-xs text-muted-foreground">₹ Cr outstanding</p>
            <div className="h-56 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byType}>
                  <XAxis dataKey="type" tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 11 }} stroke="var(--muted-foreground)" tickFormatter={(v) => `₹${v}Cr`} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} formatter={(v: number) => `₹${v.toFixed(2)} Cr`} />
                  <Bar dataKey="exposure" fill="var(--navy)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Regulatory view */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold">Regulatory view</h3>
              <Badge variant="outline" className="text-[10px]">RBI Stage Map</Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Live distribution across supervisory categories</p>
            <div className="space-y-2">
              {stageDist.map((s) => {
                const pct = (s.count / customers.length) * 100;
                return (
                  <div key={s.stage}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium">{s.stage}</span>
                      <span className="text-muted-foreground">{s.count} accounts · {pct.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: s.fill }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Stress test */}
          <Card className="p-6 bg-gradient-to-br from-card to-[color:var(--navy)]/[0.04]">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-4 w-4 text-[color:var(--risk-medium)]" />
              <h3 className="font-semibold">Portfolio stress test</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Apply a macro shock and see the re-computed distribution.</p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium">Interest rate shock</span>
                  <span className="text-[color:var(--navy)] font-mono font-semibold">+{(rateShock[0] / 100).toFixed(2)}%</span>
                </div>
                <Slider value={rateShock} onValueChange={setRateShock} min={0} max={300} step={25} />
              </div>

              <div>
                <div className="text-xs font-medium mb-1.5">Sector slowdown</div>
                <select value={sector} onChange={(e) => setSector(e.target.value)} className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                  <option value="None">None</option>
                  <option value="Textiles">Textiles (-22%)</option>
                  <option value="Auto">Auto components (-18%)</option>
                  <option value="RealEstate">Real estate (-25%)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-border">
                <div className="text-xs text-muted-foreground mb-1">Projected NPA count after shock</div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[color:var(--risk-high)]">{stressedNPA}</span>
                  <span className="text-sm text-muted-foreground">from baseline {baseNPA}</span>
                  {stressedNPA > baseNPA && (
                    <span className="text-xs font-semibold text-[color:var(--risk-high)]">+{stressedNPA - baseNPA}</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function Tile({ label, value, sub, tone, icon }: { label: string; value: string; sub: string; tone?: "green" | "red" | "amber"; icon: React.ReactNode }) {
  const bg =
    tone === "green" ? "bg-[color:var(--green-brand)]/10 text-[color:var(--green-brand)]" :
    tone === "red" ? "bg-[color:var(--risk-high)]/10 text-[color:var(--risk-high)]" :
    tone === "amber" ? "bg-[color:var(--risk-medium)]/15 text-[color:var(--risk-medium)]" :
    "bg-[color:var(--navy)]/10 text-[color:var(--navy)]";
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
          <div className="mt-2 text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{sub}</div>
        </div>
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${bg}`}>
          <span className="[&>svg]:h-5 [&>svg]:w-5">{icon}</span>
        </div>
      </div>
    </Card>
  );
}
