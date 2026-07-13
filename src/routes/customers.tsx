import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { customers, formatINR } from "@/lib/mockData";
import { RiskPill, TrendArrow } from "./dashboard";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/customers")({
  component: CustomersPage,
});

function CustomersPage() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("All");
  const [band, setBand] = useState<string>("All");

  const filtered = useMemo(
    () =>
      customers
        .filter((c) => (type === "All" || c.loanType === type))
        .filter((c) => (band === "All" || c.band === band))
        .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.id.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => b.riskScore - a.riskScore),
    [q, type, band]
  );

  return (
    <AppShell>
      <PageHeader title="Customer List" subtitle={`${filtered.length} of ${customers.length} loan accounts`} />
      <div className="p-8 space-y-4">
        <Card className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or customer ID..." className="pl-9" />
          </div>
          <div className="flex gap-2">
            {["All", "Retail", "MSME", "Corporate"].map((t) => (
              <button key={t} onClick={() => setType(t)} className={`px-3 py-2 rounded-md text-sm border transition ${type === t ? "bg-[color:var(--navy)] text-white border-[color:var(--navy)]" : "border-border hover:bg-muted"}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {["All", "High", "Medium", "Low"].map((b) => (
              <button key={b} onClick={() => setBand(b)} className={`px-3 py-2 rounded-md text-sm border transition ${band === b ? "bg-[color:var(--green-brand)] text-white border-[color:var(--green-brand)]" : "border-border hover:bg-muted"}`}>
                {b}
              </button>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border bg-muted/40">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Customer</th>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Officer</th>
                <th className="text-right px-4 py-3 font-medium">Loan</th>
                <th className="text-center px-4 py-3 font-medium">Stage</th>
                <th className="text-right px-4 py-3 font-medium">Risk</th>
                <th className="text-center px-4 py-3 font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link to="/customers/$id" params={{ id: c.id }} className="font-medium text-foreground hover:text-[color:var(--green-brand)]">
                      {c.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">{c.id} · {c.city}</div>
                  </td>
                  <td className="px-4 py-3"><Badge variant="secondary" className="text-[10px]">{c.loanType}</Badge></td>
                  <td className="px-4 py-3 text-muted-foreground">{c.officer}</td>
                  <td className="px-4 py-3 text-right font-medium">{formatINR(c.loanAmount)}</td>
                  <td className="px-4 py-3 text-center"><Badge variant="outline" className="text-[10px]">{c.stage}</Badge></td>
                  <td className="px-4 py-3 text-right"><RiskPill band={c.band} score={c.riskScore} /></td>
                  <td className="px-4 py-3 text-center"><TrendArrow trend={c.trend} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AppShell>
  );
}
