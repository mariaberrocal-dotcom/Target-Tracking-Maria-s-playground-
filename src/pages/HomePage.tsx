import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useUser } from "@/contexts/UserContext";
import { ArrowRight, BarChart3, Building2, Leaf, Target } from "lucide-react";

type QuickLink = {
  title: string;
  displayTitle?: ReactNode;
  featureLabel: string;
  to: string;
  icon: ReactNode;
  preview: ReactNode;
  disabled?: boolean;
  badge?: ReactNode;
};

function getFirstName(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.split(/\s+/)[0];
}

function PreviewFrame({ children, tone }: { children: ReactNode; tone: "water" | "carbon" | "neutral" }) {
  const toneClass =
    tone === "water"
      ? "from-[#e6f7ff] to-white"
      : tone === "carbon"
        ? "from-[#eef2ff] to-white"
        : "from-slate-50 to-white";

  return (
    <div className={cn("h-[100px] w-full overflow-hidden border-b bg-gradient-to-br", toneClass)}>
      <div className="h-full w-full p-3">{children}</div>
    </div>
  );
}

function MiniSparkline({ stroke }: { stroke: string }) {
  return (
    <svg viewBox="0 0 120 40" className="h-full w-full" aria-hidden="true">
      <path
        d="M2 30 C 18 28, 22 14, 34 16 C 46 18, 54 30, 68 26 C 82 22, 88 10, 104 12 C 112 13, 116 16, 118 18"
        fill="none"
        stroke={stroke}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M2 36 L2 30 C 18 28, 22 14, 34 16 C 46 18, 54 30, 68 26 C 82 22, 88 10, 104 12 C 112 13, 116 16, 118 18 L118 36 Z"
        fill={stroke}
        opacity="0.1"
      />
    </svg>
  );
}

function MiniKPIs({ items }: { items: { label: string; value: string; intent: "good" | "warn" | "neutral" }[] }) {
  const intentClass = (intent: "good" | "warn" | "neutral") => {
    if (intent === "good") return "text-emerald-700 bg-emerald-50";
    if (intent === "warn") return "text-amber-700 bg-amber-50";
    return "text-slate-700 bg-slate-100";
  };

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div key={item.label} className={cn("rounded-md px-2 py-1", intentClass(item.intent))}>
          <div className="text-[10px] leading-3 opacity-80">{item.label}</div>
          <div className="text-xs font-semibold leading-4">{item.value}</div>
        </div>
      ))}
    </div>
  );
}

function MiniRows({ rows }: { rows: { name: string; meta: string; progress: number }[] }) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r) => (
        <div key={r.name} className="rounded-md bg-white/70 px-2 py-1 ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-[11px] font-medium text-slate-900">{r.name}</div>
              <div className="truncate text-[10px] text-slate-500">{r.meta}</div>
            </div>
            <div className="w-10 shrink-0 text-right text-[10px] font-medium text-slate-700">{r.progress}%</div>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-slate-700" style={{ width: `${Math.max(0, Math.min(100, r.progress))}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function QuickLinkCard({ link }: { link: QuickLink }) {
  const labelNode = link.displayTitle ? (
    <p className="w-full text-sm font-semibold leading-tight text-slate-900">{link.displayTitle}</p>
  ) : (
    <p className="w-full truncate text-sm font-semibold text-slate-900">{link.title}</p>
  );

  const metaNode = link.badge ? (
    <div className="mt-1 w-full">
      <Badge variant="secondary" className="px-2 py-0.5 text-[10px] font-semibold text-slate-600">
        {link.badge}
      </Badge>
    </div>
  ) : (
    <p className="mt-0.5 w-full truncate text-xs text-slate-500">{link.featureLabel}</p>
  );

  const body = (
    <Card
      className={cn(
        "h-full w-full overflow-hidden border border-slate-200 bg-white shadow-sm",
        link.disabled
          ? "cursor-not-allowed opacity-60"
          : "transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-slate-900/20"
      )}
    >
      <div className={cn(link.disabled ? "opacity-80" : undefined)}>{link.preview}</div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex w-full min-w-0 items-start gap-2">
            <div className="mt-0.5 text-slate-700">{link.icon}</div>
            <div className="min-w-0 flex-1">
              {labelNode}
              {metaNode}
            </div>
          </div>
          {!link.disabled && (
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
          )}
        </div>
      </div>
    </Card>
  );

  if (link.disabled) {
    return <div className="block h-[200px] w-[240px]">{body}</div>;
  }

  return (
    <Link
      to={link.to}
      className="group block h-[200px] w-[240px] focus:outline-none"
      aria-label={link.title}
    >
      {body}
    </Link>
  );
}

export default function HomePage() {
  const { user } = useUser();
  const firstName = getFirstName(user.name);

  const links: QuickLink[] = [
    {
      title: "Net zero carbon roadmaps",
      featureLabel: "Target tracking",
      to: "/target-tracking?category=carbon",
      icon: <Leaf className="h-4 w-4" />,
      preview: (
        <PreviewFrame tone="carbon">
          <div className="h-full rounded-md bg-white/60 p-2 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-medium text-slate-600">Emissions trend</div>
              <div className="text-[10px] font-semibold text-slate-700">-12%</div>
            </div>
            <div className="mt-1 h-10">
              <MiniSparkline stroke="#4338ca" />
            </div>
          </div>
        </PreviewFrame>
      ),
    },
    {
      title: "AI readers",
      featureLabel: "Utility bills",
      to: "/target-tracking-asis",
      icon: <BarChart3 className="h-4 w-4" />,
      preview: (
        <PreviewFrame tone="neutral">
          <div className="grid h-full grid-cols-2 gap-2">
            <div className="rounded-md bg-white/60 p-2 ring-1 ring-black/5">
              <div className="text-[10px] font-medium text-slate-600">Target evolution</div>
              <div className="mt-1 h-10">
                <MiniSparkline stroke="#0f766e" />
              </div>
            </div>
            <div className="rounded-md bg-white/60 p-2 ring-1 ring-black/5">
              <div className="text-[10px] font-medium text-slate-600">Portfolio</div>
              <MiniKPIs
                items={[
                  { label: "Targets", value: "12", intent: "neutral" },
                  { label: "Off", value: "2", intent: "warn" },
                  { label: "On", value: "10", intent: "good" },
                ]}
              />
            </div>
          </div>
        </PreviewFrame>
      ),
    },
    {
      title: "Water risk assessment",
      featureLabel: "Risk by Site",
      to: "/site-manager",
      icon: <Building2 className="h-4 w-4" />,
      preview: (
        <PreviewFrame tone="water">
          <MiniRows
            rows={[
              { name: "Rio de Janeiro", meta: "Usage vs target", progress: 78 },
              { name: "São Paulo", meta: "Usage vs target", progress: 82 },
            ]}
          />
        </PreviewFrame>
      ),
    },
    {
      title: "Sustainability info management",
      displayTitle: (
        <>
          Sustainability info <br />
          management
        </>
      ),
      featureLabel: "Target tracking · Scenarios",
      badge: "Coming soon",
      disabled: true,
      to: "/target-tracking?view=scenarios",
      icon: <Target className="h-4 w-4" />,
      preview: (
        <PreviewFrame tone="neutral">
          <MiniRows
            rows={[
              { name: "Baseline", meta: "Reference", progress: 78 },
              { name: "Accelerated", meta: "+3 projects", progress: 91 },
            ]}
          />
        </PreviewFrame>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center">
        <div className="relative isolate mx-auto w-full max-w-[1200px] px-6 py-10">
          {/* Subtle center glow */}
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2">
            <div className="absolute inset-0 rounded-[48px] bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.14),rgba(99,102,241,0.08),transparent_68%)] blur-2xl" />
            <div className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-sky-200/35 via-indigo-200/25 to-cyan-200/20 blur-2xl" />
          </div>

          <div className="relative z-10">
            <div className="flex flex-col items-center justify-center text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
                Hi 👋 {firstName || user.name}
              </h1>
              <p className="mt-2 text-sm text-slate-600">What do you want to do today?</p>
            </div>

            <section className="mt-7 mx-auto flex w-auto flex-col self-center">
              <div className="mt-4 flex w-auto flex-row flex-wrap justify-center gap-3 self-center">
                {links.map((link) => (
                  <QuickLinkCard key={link.title} link={link} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
