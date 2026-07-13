import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Users, PlayCircle, LineChart, Settings as SettingsIcon, Shield, LogOut } from "lucide-react";
import { clearSession, getSession } from "@/lib/session";
import { useEffect, useState, type ReactNode } from "react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/customers", label: "Customer List", icon: Users },
  { to: "/simulation", label: "Live Simulation", icon: PlayCircle },
  { to: "/leadership", label: "Leadership View", icon: LineChart },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [session, setSess] = useState<{ role: string; name: string } | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) navigate({ to: "/" });
    else setSess(s);
  }, [navigate]);

  const handleLogout = () => {
    clearSession();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-[color:var(--sidebar)] text-[color:var(--sidebar-foreground)] flex flex-col">
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-md bg-[color:var(--green-brand)] flex items-center justify-center">
            <Shield className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-tight">SentinelCredit</div>
            <div className="text-[10px] text-white/50 uppercase tracking-wider">IDBI Bank</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((n) => {
            const active = pathname === n.to || pathname.startsWith(n.to + "/");
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition ${
                  active
                    ? "bg-[color:var(--green-brand)]/15 text-white border-l-2 border-[color:var(--green-brand)] font-medium"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="px-2 py-2 mb-1">
            <div className="text-xs text-white/50">Signed in as</div>
            <div className="text-sm font-medium">{session?.name ?? "—"}</div>
            <div className="text-[10px] text-white/40 uppercase">{session?.role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-white/70 hover:bg-white/5 hover:text-white transition"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="border-b border-border bg-card/50">
      <div className="px-8 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
