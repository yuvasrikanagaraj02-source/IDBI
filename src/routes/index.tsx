import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, TrendingUp, Users } from "lucide-react";
import { setSession, type Role } from "@/lib/session";

export const Route = createFileRoute("/")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("officer");
  const [email, setEmail] = useState("a.krishnan@idbi.co.in");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setSession({ role, name: role === "officer" ? "A. Krishnan" : "R. Deshmukh" });
    navigate({ to: role === "officer" ? "/dashboard" : "/leadership" });
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-[color:var(--navy)] text-[color:var(--navy-foreground)] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.08]" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }} />
        <div className="relative flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[color:var(--green-brand)] flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight">SentinelCredit</div>
            <div className="text-xs text-white/60">IDBI Bank · AI Risk Intelligence</div>
          </div>
        </div>
        <div className="relative space-y-6 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Predict. Explain. <span className="text-[color:var(--green-brand)]">Prevent.</span>
          </h1>
          <p className="text-white/70 leading-relaxed">
            Autonomous early-warning intelligence for loan portfolios. Detects distress up to 12 months in advance, identifies root causes, and prescribes the intervention with the highest expected loss prevention.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <Stat icon={<TrendingUp className="h-4 w-4" />} label="Avg. lead time" value="9.2 mo" />
            <Stat icon={<Users className="h-4 w-4" />} label="Prevented FY26" value="₹217 Cr" />
          </div>
        </div>
        <div className="relative text-xs text-white/50">Internal build · v1.4 · Model: Sentinel-Causal-v3</div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md p-8 shadow-[var(--shadow-elevated)]">
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="h-9 w-9 rounded-md bg-[color:var(--navy)] flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold">SentinelCredit</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground">Sign in</h2>
          <p className="text-sm text-muted-foreground mt-1">Select your role to continue</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              {(["officer", "leadership"] as Role[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`text-left rounded-lg border-2 p-4 transition ${
                    role === r
                      ? "border-[color:var(--green-brand)] bg-[color:var(--green-brand)]/5"
                      : "border-border hover:border-muted-foreground/40"
                  }`}
                >
                  <div className="text-xs font-medium text-muted-foreground uppercase">
                    {r === "officer" ? "Field" : "Executive"}
                  </div>
                  <div className="font-semibold text-foreground mt-1">
                    {r === "officer" ? "Loan Officer" : "Bank Leadership"}
                  </div>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Corporate email</Label>
              <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" defaultValue="demo-password" />
            </div>

            <Button type="submit" className="w-full bg-[color:var(--navy)] hover:bg-[color:var(--navy)]/90 h-11">
              Sign in to {role === "officer" ? "Officer Console" : "Leadership View"}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Demo build · No real credentials verified
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 border border-white/10 p-4">
      <div className="flex items-center gap-2 text-white/60 text-xs">{icon}{label}</div>
      <div className="mt-1 text-xl font-bold">{value}</div>
    </div>
  );
}
