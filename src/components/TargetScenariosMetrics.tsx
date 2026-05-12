import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type StatusType = "on-track" | "off-track";

type ScenarioImpactProps = {
  statusToTargetPercent?: number;
  statusType?: StatusType;
  statusLabel?: string;
  targetValueLabel?: string;
  targetYear?: number;

  projectsCount?: number;
  expectedImprovementPercent?: number;
  expectedImpact?: number;
  expectedImpactUnitLabel?: string;

  scenarioTotalCost?: number;
  costPerUnit?: number;
  costPerUnitUnitLabel?: string;

  scenarioPaybackPeriodYears?: number | null;

  trueCostPerWater?: number;
  onTrueCostPerWaterChange?: (next: number | undefined) => void;
};

function formatNumber(value?: number) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toLocaleString();
}

function formatUsd(value?: number) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${Math.round(value).toLocaleString()} USD`;
}

function formatDecimal(value?: number, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals);
}

function formatPercent(value?: number, decimals = 1) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `${value.toFixed(decimals)}%`;
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
          {title}
        </h4>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({
  label,
  value,
  trailing,
}: {
  label: string;
  value: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="text-xs font-medium text-gray-500 leading-5">{label}</div>
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-sm font-semibold text-gray-900 leading-5 text-right">
          {value}
        </div>
        {trailing ? <div className="shrink-0">{trailing}</div> : null}
      </div>
    </div>
  );
}

export function ScenarioImpact({
  statusToTargetPercent = 90,
  statusType = "on-track",
  statusLabel,
  targetValueLabel = "2.4 m³",
  targetYear = 2030,
  projectsCount,
  expectedImprovementPercent,
  expectedImpact = 2_100_000,
  expectedImpactUnitLabel = "m³",
  scenarioTotalCost,
  costPerUnit = 3.51,
  costPerUnitUnitLabel = "USD/m³",
  scenarioPaybackPeriodYears,
  trueCostPerWater,
  onTrueCostPerWaterChange,
}: ScenarioImpactProps = {}) {
  const resolvedStatusLabel =
    statusLabel ?? (statusType === "on-track" ? "On track" : "Off track");

  const progressValue = Math.max(0, Math.min(100, statusToTargetPercent));


  const paybackUnavailable =
    scenarioPaybackPeriodYears === null || scenarioPaybackPeriodYears === undefined;

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel title="Progress towards target">
          <div className="flex items-center justify-between gap-3">
            <div
              className={
                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold " +
                (statusType === "on-track"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700")
              }
            >
              {resolvedStatusLabel}
            </div>
            <div className="text-sm font-semibold text-gray-900">
              {formatNumber(statusToTargetPercent)}%
            </div>
          </div>

          <Progress
            value={progressValue}
            className={
              "h-2 bg-gray-100 [&>[data-state]]:bg-[#3F6EE8] " +
              (statusType === "on-track"
                ? "[&>div]:bg-green-600"
                : "[&>div]:bg-red-600")
            }
          />

          <div className="pt-1 space-y-3">
            <Row label={`Target value by ${targetYear}`} value={targetValueLabel} />
            <Row
              label="Achievement"
              value={`${formatNumber(statusToTargetPercent)}%`}
            />
          </div>
        </Panel>

        <Panel title="Scenario outcomes / impact">
          <Row
            label="Projects included"
            value={projectsCount === undefined ? "—" : formatNumber(projectsCount)}
          />
          <Row
            label="Expected improvement"
            value={
              expectedImprovementPercent === undefined
                ? "—"
                : formatPercent(expectedImprovementPercent)
            }
          />
          <Row
            label={`Estimated impact by ${targetYear}`}
            value={`${formatNumber(expectedImpact)} ${expectedImpactUnitLabel}`}
          />
        </Panel>

        <Panel title="Scenario costs / economics">
          <Row label="Scenario total cost" value={formatUsd(scenarioTotalCost)} />

          <Row
            label="Cost per unit"
            value={
              costPerUnit > 0
                ? `${formatDecimal(costPerUnit, 2)} ${costPerUnitUnitLabel}`
                : "—"
            }
          />

          <Row
            label="True cost per water"
            value={
              <div className="flex items-center gap-2">
                <Input
                  inputMode="decimal"
                  value={trueCostPerWater ?? ""}
                  placeholder="e.g. 30"
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw.trim() === "") {
                      onTrueCostPerWaterChange?.(undefined);
                      return;
                    }
                    const next = Number(raw);
                    if (Number.isFinite(next)) onTrueCostPerWaterChange?.(next);
                  }}
                  className="h-8 w-24 px-2 py-1 text-sm font-semibold"
                />
                <span className="text-xs text-gray-500">USD/m³</span>
              </div>
            }
          />

          <Row
            label="Discounted payback period"
            value={
              paybackUnavailable
                ? <span className="text-gray-400">—</span>
                : `${scenarioPaybackPeriodYears.toFixed(1)} years`
            }
            trailing={
              paybackUnavailable ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-sm focus:outline-none focus:ring-2 focus:ring-[#3F6EE8]/30"
                      aria-label="Payback help"
                    >
                      <Info className="w-4 h-4 text-gray-300" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-sm">
                      Payback is calculated once scenario cash flows are defined
                    </p>
                  </TooltipContent>
                </Tooltip>
              ) : null
            }
          />
        </Panel>
      </div>
    </TooltipProvider>
  );
}
