export type LoanType = "Retail" | "MSME" | "Corporate";
export type RiskBand = "Low" | "Medium" | "High";
export type RegulatoryStage = "Standard" | "SMA-0" | "SMA-1" | "SMA-2" | "NPA";

export interface TimelineEvent {
  date: string;
  label: string;
  impact: "positive" | "negative" | "neutral";
}

export interface Intervention {
  name: string;
  cost: number; // ₹
  riskReductionPct: number;
  recommended: boolean;
  reasoning: string;
}

export interface Customer {
  id: string;
  name: string;
  loanType: LoanType;
  segment: string;
  loanAmount: number; // ₹
  tenureMonths: number;
  riskScore: number; // 0-100
  confidence: number; // 0-100
  trend: "up" | "down" | "flat";
  band: RiskBand;
  stage: RegulatoryStage;
  city: string;
  officer: string;
  history: { month: string; score: number }[];
  events: TimelineEvent[];
  topFactors: { factor: string; weight: number }[];
  rootCause: {
    chain: string[];
    root: string;
    summary: string;
  };
  counterfactual: string;
  interventions: Intervention[];
  potentialLoss: number;
  daysToDefault?: number;
}

const firstNames = ["Rajesh", "Priya", "Amit", "Sunita", "Vikram", "Anjali", "Suresh", "Meera", "Karthik", "Deepa", "Arjun", "Nikita", "Rohan", "Sneha", "Manoj", "Kavya", "Ashok", "Ritu", "Sanjay", "Pooja", "Vivek", "Neha", "Rahul", "Divya", "Kiran", "Anita", "Prakash", "Shruti", "Mohan", "Lakshmi"];
const lastNames = ["Kumar", "Sharma", "Verma", "Patel", "Reddy", "Iyer", "Nair", "Singh", "Gupta", "Menon", "Rao", "Joshi", "Malhotra", "Bose", "Chowdhury"];
const cities = ["Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad", "Pune", "Kolkata", "Ahmedabad"];
const officers = ["A. Krishnan", "R. Bhatt", "S. Menon", "V. Iyer"];

function seed(i: number) {
  let s = i * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateHistory(rand: () => number, endScore: number, trend: "up" | "down" | "flat") {
  const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
  const arr: { month: string; score: number }[] = [];
  const start = trend === "up" ? endScore - 30 - rand() * 10 : trend === "down" ? endScore + 20 : endScore - 5;
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const base = start + (endScore - start) * t;
    arr.push({ month: months[i], score: Math.max(5, Math.min(99, Math.round(base + (rand() - 0.5) * 6))) });
  }
  arr[11].score = endScore;
  return arr;
}

const distressPatterns = [
  {
    events: [
      { date: "Jun 2026", label: "Salary credited 8 days late", impact: "negative" as const },
      { date: "Jul 2026", label: "UPI transaction declines +42%", impact: "negative" as const },
      { date: "Sep 2026", label: "Utility bill delayed 12 days", impact: "negative" as const },
      { date: "Oct 2026", label: "Credit card min-due only", impact: "negative" as const },
      { date: "Nov 2026", label: "EMI paid on grace day", impact: "negative" as const },
    ],
    chain: ["Salary Delay", "Spending Drop", "UPI Decline", "Bill Delay", "EMI Stress"],
    root: "Salary Delay",
    summary: "Root cause: Salary delay is driving 3 of the other 4 risk signals downstream.",
    factors: [
      { factor: "Salary credit irregularity (+8 day drift)", weight: 0.38 },
      { factor: "UPI decline rate rising (42% MoM)", weight: 0.27 },
      { factor: "Utility bill delinquency pattern", weight: 0.19 },
    ],
    counterfactual: "If salary credit stabilizes within 3 days, risk drops from High (78) to Medium (54).",
  },
  {
    events: [
      { date: "May 2026", label: "MSME GST filing delayed", impact: "negative" as const },
      { date: "Jul 2026", label: "Working capital utilization 95%", impact: "negative" as const },
      { date: "Aug 2026", label: "Receivables aging >90d spike", impact: "negative" as const },
      { date: "Oct 2026", label: "Vendor payment bounce", impact: "negative" as const },
    ],
    chain: ["Receivables Delay", "Cash Crunch", "WC Overutilization", "Vendor Bounce"],
    root: "Receivables Delay",
    summary: "Root cause: Buyer-side receivables aging is starving working capital.",
    factors: [
      { factor: "Receivables >90 days at 34% of book", weight: 0.41 },
      { factor: "Working capital utilization at 95%", weight: 0.29 },
      { factor: "GSTR-3B filing lag (28 days)", weight: 0.17 },
    ],
    counterfactual: "If receivables cycle improves by 15 days, risk moves from High (81) to Medium (58).",
  },
  {
    events: [
      { date: "Apr 2026", label: "Sector PMI drops below 48", impact: "negative" as const },
      { date: "Jun 2026", label: "Order book contracts 22%", impact: "negative" as const },
      { date: "Sep 2026", label: "Debt-service coverage falls to 1.1x", impact: "negative" as const },
    ],
    chain: ["Sector Slowdown", "Revenue Drop", "DSCR Deterioration"],
    root: "Sector Slowdown",
    summary: "Root cause: Textile sector demand contraction is compressing revenue and DSCR.",
    factors: [
      { factor: "Sector demand index -22% YoY", weight: 0.44 },
      { factor: "DSCR trending toward covenant breach", weight: 0.31 },
      { factor: "Customer concentration (top 3 = 61%)", weight: 0.15 },
    ],
    counterfactual: "If DSCR recovers to 1.4x, risk moves from High (74) to Medium (52).",
  },
];

function pickIntervention(loanType: LoanType, risk: number): Intervention[] {
  if (loanType === "Retail") {
    return [
      { name: "EMI Holiday (3 months)", cost: 12000, riskReductionPct: 32, recommended: true, reasoning: "Highest expected risk reduction per rupee of concession; addresses immediate salary-cycle mismatch." },
      { name: "Tenure Extension (+12 months)", cost: 8500, riskReductionPct: 18, recommended: false, reasoning: "Lower EMI helps, but does not resolve near-term salary irregularity." },
      { name: "Interest Rate Adjustment (-75 bps)", cost: 15200, riskReductionPct: 14, recommended: false, reasoning: "Costlier for the bank with weaker short-term risk impact." },
    ];
  }
  if (loanType === "MSME") {
    return [
      { name: "Working Capital Top-up (₹8L)", cost: 24000, riskReductionPct: 36, recommended: true, reasoning: "Directly relieves receivables-driven cash crunch identified as root cause." },
      { name: "Moratorium (2 months)", cost: 14000, riskReductionPct: 21, recommended: false, reasoning: "Temporary relief; does not fix receivables cycle." },
      { name: "Invoice Discounting Facility", cost: 9000, riskReductionPct: 27, recommended: false, reasoning: "Strong fit but requires buyer onboarding — 4-week lead time." },
    ];
  }
  return [
    { name: "Covenant Reset + Bridge Line", cost: 180000, riskReductionPct: 41, recommended: true, reasoning: "Prevents technical default while sector recovers; best NPV of options." },
    { name: "Restructuring Package (RBI RE)", cost: 240000, riskReductionPct: 34, recommended: false, reasoning: "Effective but regulatory reporting drag on portfolio metrics." },
    { name: "Partial Prepayment Waiver", cost: 90000, riskReductionPct: 19, recommended: false, reasoning: "Limited near-term impact on DSCR trajectory." },
  ];
}

function stageFromRisk(r: number): RegulatoryStage {
  if (r < 30) return "Standard";
  if (r < 50) return "SMA-0";
  if (r < 70) return "SMA-1";
  if (r < 85) return "SMA-2";
  return "NPA";
}

function bandFromRisk(r: number): RiskBand {
  if (r >= 65) return "High";
  if (r >= 40) return "Medium";
  return "Low";
}

export const customers: Customer[] = Array.from({ length: 42 }).map((_, i) => {
  const rand = seed(i + 1);
  const loanType: LoanType = i % 7 === 0 ? "Corporate" : i % 3 === 0 ? "MSME" : "Retail";
  const first = firstNames[Math.floor(rand() * firstNames.length)];
  const last = lastNames[Math.floor(rand() * lastNames.length)];
  const name = loanType === "Corporate"
    ? `${last} Industries Ltd.`
    : loanType === "MSME"
    ? `${first} ${last} Enterprises`
    : `${first} ${last}`;
  // create distress trajectories for first 4
  const isDistress = i < 4;
  const riskScore = isDistress
    ? [78, 82, 74, 88][i]
    : Math.round(15 + rand() * 80);
  const trend: "up" | "down" | "flat" = isDistress || riskScore > 60 ? "up" : rand() > 0.6 ? "down" : "flat";
  const patternIdx = loanType === "Retail" ? 0 : loanType === "MSME" ? 1 : 2;
  const pattern = distressPatterns[patternIdx];
  const loanAmount =
    loanType === "Retail"
      ? Math.round((3 + rand() * 25) * 100000)
      : loanType === "MSME"
      ? Math.round((25 + rand() * 175) * 100000)
      : Math.round((2 + rand() * 25) * 10000000);
  const potentialLoss = Math.round(loanAmount * (riskScore / 100) * 0.55);
  return {
    id: `C${(1000 + i).toString()}`,
    name,
    loanType,
    segment: loanType === "Retail" ? "Salaried" : loanType === "MSME" ? "Manufacturing" : "Textiles",
    loanAmount,
    tenureMonths: loanType === "Retail" ? 60 : loanType === "MSME" ? 84 : 120,
    riskScore,
    confidence: Math.round(78 + rand() * 18),
    trend,
    band: bandFromRisk(riskScore),
    stage: stageFromRisk(riskScore),
    city: cities[Math.floor(rand() * cities.length)],
    officer: officers[Math.floor(rand() * officers.length)],
    history: generateHistory(rand, riskScore, trend),
    events: pattern.events,
    topFactors: pattern.factors,
    rootCause: { chain: pattern.chain, root: pattern.root, summary: pattern.summary },
    counterfactual: pattern.counterfactual,
    interventions: pickIntervention(loanType, riskScore),
    potentialLoss,
    daysToDefault: riskScore > 70 ? Math.round(90 - (riskScore - 70) * 2.5) : undefined,
  };
});

export function formatINR(v: number): string {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${v}`;
}

export function getCustomer(id: string) {
  return customers.find((c) => c.id === id);
}

export const preventedLossThisMonth = 42700000; // ₹4.27 Cr

export const preventedLossTrend = [
  { month: "Feb", value: 1.2 },
  { month: "Mar", value: 1.8 },
  { month: "Apr", value: 2.1 },
  { month: "May", value: 2.6 },
  { month: "Jun", value: 3.0 },
  { month: "Jul", value: 3.4 },
  { month: "Aug", value: 3.6 },
  { month: "Sep", value: 3.9 },
  { month: "Oct", value: 4.1 },
  { month: "Nov", value: 4.27 },
];
