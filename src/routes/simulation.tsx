import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { customers, formatINR } from "@/lib/mockData";
import { useState, useEffect, useRef } from "react";
import { Play, Zap, CheckCircle2, MessageSquare, TrendingUp, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/simulation")({
  component: SimulationPage,
});

const distressCandidates = customers.filter((c) => c.riskScore >= 65).slice(0, 6);

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;

function SimulationPage() {
  const [selectedId, setSelectedId] = useState(distressCandidates[0]?.id ?? customers[0].id);
  const customer = customers.find((c) => c.id === selectedId)!;
  const [step, setStep] = useState<Step>(0);
  const [displayedScore, setDisplayedScore] = useState(customer.riskScore);
  const [preventedCounter, setPreventedCounter] = useState(0);
  const [interventionsShown, setInterventionsShown] = useState(0);
  const timers = useRef<number[]>([]);

  const targetScore = Math.min(99, customer.riskScore + 12);
  const targetPrevented = Math.round(customer.potentialLoss * 0.62);

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep(0);
    setDisplayedScore(customer.riskScore);
    setPreventedCounter(0);
    setInterventionsShown(0);
  };

  useEffect(() => reset(), [selectedId]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const runSimulation = () => {
    reset();

    // Step 1: Risk ticks up
    timers.current.push(window.setTimeout(() => setStep(1), 300));
    const startScore = customer.riskScore;
    const scoreSteps = 20;
    for (let i = 1; i <= scoreSteps; i++) {
      timers.current.push(
        window.setTimeout(() => {
          setDisplayedScore(Math.round(startScore + ((targetScore - startScore) * i) / scoreSteps));
        }, 400 + i * 60)
      );
    }
    // Step 2: Root cause
    timers.current.push(window.setTimeout(() => setStep(2), 2200));
    // Step 3: interventions appear one by one
    timers.current.push(window.setTimeout(() => setStep(3), 3200));
    timers.current.push(window.setTimeout(() => setInterventionsShown(1), 3400));
    timers.current.push(window.setTimeout(() => setInterventionsShown(2), 4000));
    timers.current.push(window.setTimeout(() => setInterventionsShown(3), 4600));
    // Step 4: best highlighted
    timers.current.push(window.setTimeout(() => setStep(4), 5400));
    // Step 5: message
    timers.current.push(window.setTimeout(() => setStep(5), 6400));
    // Step 6: counter
    timers.current.push(window.setTimeout(() => setStep(6), 7400));
    const counterSteps = 40;
    for (let i = 1; i <= counterSteps; i++) {
      timers.current.push(
        window.setTimeout(() => {
          setPreventedCounter(Math.round((targetPrevented * i) / counterSteps));
        }, 7500 + i * 40)
      );
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Live Simulation"
        subtitle="Watch the AI detect, diagnose, and prescribe — in real time"
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            >
              {distressCandidates.map((c) => (
                <option key={c.id} value={c.id}>{c.name} · {c.loanType}</option>
              ))}
            </select>
            <Button onClick={runSimulation} className="bg-[color:var(--risk-high)] hover:bg-[color:var(--risk-high)]/90 gap-2">
              <Zap className="h-4 w-4" /> Inject: Missed Utility Bill
            </Button>
            <Button variant="outline" onClick={reset}>Reset</Button>
          </div>
        }
      />

      <div className="p-8 grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          {/* Risk score */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-xs uppercase font-semibold text-muted-foreground tracking-wide">Live Risk Score</div>
                <div className="mt-1 text-sm font-medium">{customer.name} · {customer.id}</div>
              </div>
              {step >= 1 && (
                <div className="flex items-center gap-1.5 text-xs text-[color:var(--risk-high)] font-semibold animate-in fade-in duration-500">
                  <AlertTriangle className="h-3.5 w-3.5" /> LIVE UPDATE
                </div>
              )}
            </div>
            <div className="mt-4 flex items-baseline gap-4">
              <span
                className={`text-6xl font-bold tabular-nums transition-colors duration-300 ${
                  displayedScore >= 65 ? "text-[color:var(--risk-high)]" : displayedScore >= 40 ? "text-[color:var(--risk-medium)]" : "text-[color:var(--risk-low)]"
                }`}
              >
                {displayedScore}
              </span>
              {step >= 1 && displayedScore > customer.riskScore && (
                <span className="text-sm font-semibold text-[color:var(--risk-high)] animate-in fade-in">
                  ▲ +{displayedScore - customer.riskScore}
                </span>
              )}
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full transition-all duration-500 ease-out"
                style={{
                  width: `${displayedScore}%`,
                  backgroundColor: displayedScore >= 65 ? "var(--risk-high)" : displayedScore >= 40 ? "var(--risk-medium)" : "var(--risk-low)",
                }}
              />
            </div>
          </Card>

          {/* Root cause */}
          {step >= 2 && (
            <Card className="p-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-[color:var(--green-brand)]" />
                <div className="font-semibold">Root cause identified</div>
                <span className="text-xs text-muted-foreground ml-auto">92% causal confidence</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {customer.rootCause.chain.map((n, i) => (
                  <div key={n} className="flex items-center gap-2 animate-in fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className={`px-3 py-1.5 rounded-md text-xs font-medium border-2 ${
                      n === customer.rootCause.root
                        ? "bg-[color:var(--risk-high)]/10 border-[color:var(--risk-high)] text-[color:var(--risk-high)]"
                        : "bg-muted border-border"
                    }`}>{n}</div>
                    {i < customer.rootCause.chain.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm text-foreground">{customer.rootCause.summary}</p>
            </Card>
          )}

          {/* Prevented loss counter */}
          {step >= 6 && (
            <Card className="p-6 bg-gradient-to-br from-[color:var(--green-brand)] to-[color:var(--green-brand)]/80 text-white animate-in fade-in zoom-in-95 duration-500">
              <div className="flex items-center gap-2 text-white/80 text-xs uppercase font-semibold tracking-wide">
                <TrendingUp className="h-4 w-4" /> Potential Loss Prevented
              </div>
              <div className="mt-2 text-5xl font-bold tabular-nums">{formatINR(preventedCounter)}</div>
              <div className="mt-2 text-sm text-white/80">
                Recommended intervention would prevent an estimated <b>62%</b> of the projected default loss on this account.
              </div>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Interventions */}
          {step >= 3 && (
            <Card className="p-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-2 mb-3">
                <div className="font-semibold">Evaluating interventions...</div>
                {step < 4 && (
                  <div className="flex gap-1 ml-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--green-brand)] animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--green-brand)] animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--green-brand)] animate-bounce" style={{ animationDelay: "0.3s" }} />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {customer.interventions.slice(0, interventionsShown).map((iv) => (
                  <div
                    key={iv.name}
                    className={`p-3 rounded-md border-2 transition-all duration-500 animate-in fade-in slide-in-from-left-2 ${
                      step >= 4 && iv.recommended
                        ? "border-[color:var(--green-brand)] bg-[color:var(--green-brand)]/5 scale-[1.02]"
                        : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{iv.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Cost {formatINR(iv.cost)} · Risk ↓ <span className="text-[color:var(--green-brand)] font-semibold">{iv.riskReductionPct}%</span>
                        </div>
                      </div>
                      {step >= 4 && iv.recommended && <CheckCircle2 className="h-6 w-6 text-[color:var(--green-brand)]" />}
                    </div>
                    {step >= 4 && iv.recommended && (
                      <div className="mt-2 text-xs text-muted-foreground border-t border-border pt-2 animate-in fade-in">
                        <span className="font-semibold text-foreground">Chosen because:</span> {iv.reasoning}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Outreach message */}
          {step >= 5 && (
            <Card className="p-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="h-4 w-4 text-[color:var(--navy)]" />
                <div className="font-semibold">Personalized outreach drafted</div>
              </div>
              <div className="bg-[#DCF8C6] text-slate-900 rounded-lg rounded-tl-none p-3 text-sm shadow-sm">
                Dear {customer.name.split(" ")[0]}, this is IDBI Bank. We noticed activity on your account and can offer a <b>{customer.interventions.find(i => i.recommended)?.name}</b> at no processing fee. Reply <b>YES</b> to accept, or call 1800-XXX-XXXX. We're here to help. — IDBI SentinelCare
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                Language: English (auto-detected) · Sentiment tuned: reassuring · Channel: WhatsApp
              </div>
            </Card>
          )}

          {step === 0 && (
            <Card className="p-8 border-dashed">
              <div className="flex flex-col items-center text-center text-muted-foreground">
                <Play className="h-8 w-8 mb-3" />
                <div className="font-medium text-foreground">Ready to simulate</div>
                <div className="text-sm mt-1 max-w-sm">
                  Click <b>"Inject: Missed Utility Bill"</b> to trigger a distress event and watch SentinelCredit detect, diagnose, and prescribe an intervention — end-to-end in under 10 seconds.
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
