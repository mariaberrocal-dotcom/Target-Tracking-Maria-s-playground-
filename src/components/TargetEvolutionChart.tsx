import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const targetEvolutionData = [
  {
    year: 2020,
    consumption: 18000000,
    baseline: 18000000,
    target: 18000000,
    forecastBase: null,
    baseCaseWithProjects: null,
    projectImpact: 0,
    isBaseline: true,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2021,
    consumption: 17800000,
    baseline: 18000000,
    target: 17500000,
    forecastBase: null,
    baseCaseWithProjects: null,
    projectImpact: 0,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2022,
    consumption: 17600000,
    baseline: 18000000,
    target: 17000000,
    forecastBase: null,
    baseCaseWithProjects: null,
    projectImpact: 0,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2023,
    consumption: 17400000,
    baseline: 18000000,
    target: 16500000,
    forecastBase: null,
    baseCaseWithProjects: null,
    projectImpact: 0,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2024,
    consumption: 17200000,
    baseline: 18000000,
    target: 16000000,
    forecastBase: 17100000,
    baseCaseWithProjects: 16800000,
    projectImpact: 300000,
    isBaseline: false,
    isLastReported: true,
    isTarget: false,
  },
  {
    year: 2025,
    consumption: null,
    baseline: 18000000,
    target: 15500000,
    forecastBase: 17000000,
    baseCaseWithProjects: 16400000,
    projectImpact: 600000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2026,
    consumption: null,
    baseline: 18000000,
    target: 15000000,
    forecastBase: 16900000,
    baseCaseWithProjects: 16000000,
    projectImpact: 900000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2027,
    consumption: null,
    baseline: 18000000,
    target: 14500000,
    forecastBase: 16800000,
    baseCaseWithProjects: 15600000,
    projectImpact: 1200000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2028,
    consumption: null,
    baseline: 18000000,
    target: 14000000,
    forecastBase: 16700000,
    baseCaseWithProjects: 15200000,
    projectImpact: 1500000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2029,
    consumption: null,
    baseline: 18000000,
    target: 13500000,
    forecastBase: 16600000,
    baseCaseWithProjects: 14800000,
    projectImpact: 1800000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2030,
    consumption: null,
    baseline: 18000000,
    target: 15000000,
    forecastBase: 16500000,
    baseCaseWithProjects: 14400000,
    projectImpact: 2100000,
    isBaseline: false,
    isLastReported: false,
    isTarget: true,
  },
];

type ChartView = "evolution" | "evolution-2" | "forecast" | "impact";

type EvolutionDatum = (typeof targetEvolutionData)[number];
type LegendKind = "consumption" | "target" | "forecastBase" | "baseCase";
type HoverDataKey = "consumption" | "target" | "forecastBase" | "baseCaseWithProjects";
type ExpectedSeriesKey = Exclude<HoverDataKey, "target">;

type HoveredPoint = {
  dataKey: HoverDataKey;
  kind: LegendKind;
  label: string;
  value: number;
  year: number;
  payload: EvolutionDatum;
  x: number;
  y: number;
};

const SERIES_STYLES = {
  consumptions: {
    label: "Consumptions",
    stroke: "#1b84c6",
    fill: "#1b84c6",
    strokeWidth: 3.25,
  },
  target: {
    label: "Target",
    stroke: "#1f2937",
    fill: "#ffffff",
    strokeWidth: 2.5,
  },
  baseCase: {
    label: "Base case (with projects)",
    stroke: "#2563eb",
    fill: "#2563eb",
    strokeWidth: 2.25,
    dasharray: "7 5",
  },
  forecastBase: {
    label: "Forecast base (no projects)",
    stroke: "#8ec5ff",
    fill: "#8ec5ff",
    strokeWidth: 1.75,
  },
} as const;

const TARGET_GOOD_DIRECTION = "lower" as const;

function formatValue(value: number | null | undefined) {
  if (value == null) return "N/A";
  return `${(value / 1_000_000).toFixed(1)}M m³`;
}

function formatMetricNumber(
  value: number | null | undefined,
  maximumFractionDigits = 0,
  minimumFractionDigits = 0,
) {
  if (value == null || Number.isNaN(value)) return "N/A";

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    minimumFractionDigits,
  }).format(value);
}

function isOnTrack(
  value: number | null | undefined,
  target: number | null | undefined,
  goodDirection: typeof TARGET_GOOD_DIRECTION,
) {
  if (value == null || target == null) return null;
  return goodDirection === "lower" ? value <= target : value >= target;
}

function getSeriesMeta(dataKey: HoverDataKey) {
  if (dataKey === "consumption") {
    return {
      kind: "consumption" as const,
      label: SERIES_STYLES.consumptions.label,
      stroke: SERIES_STYLES.consumptions.stroke,
      fill: SERIES_STYLES.consumptions.fill,
    };
  }

  if (dataKey === "target") {
    return {
      kind: "target" as const,
      label: SERIES_STYLES.target.label,
      stroke: SERIES_STYLES.target.stroke,
      fill: SERIES_STYLES.target.fill,
    };
  }

  if (dataKey === "baseCaseWithProjects") {
    return {
      kind: "baseCase" as const,
      label: SERIES_STYLES.baseCase.label,
      stroke: SERIES_STYLES.baseCase.stroke,
      fill: "#dbeafe",
    };
  }

  return {
    kind: "forecastBase" as const,
    label: SERIES_STYLES.forecastBase.label,
    stroke: SERIES_STYLES.forecastBase.stroke,
    fill: "#e0f2fe",
  };
}

function CustomTargetTooltip({
  active,
  payload,
  label,
  expectedSeriesKey = "forecastBase",
}: any) {
  if (!active || !payload?.length) return null;

  const data = payload[0]?.payload as EvolutionDatum;
  const baselineEntry =
    targetEvolutionData.find((entry) => entry.isBaseline) ?? targetEvolutionData[0];
  const targetEntry =
    targetEvolutionData.find((entry) => entry.isTarget) ??
    targetEvolutionData[targetEvolutionData.length - 1];
  const lastReportedEntry =
    [...targetEvolutionData].reverse().find((entry) => entry.isLastReported) ??
    baselineEntry;

  const selectedSeriesKey =
    data[expectedSeriesKey] != null
      ? expectedSeriesKey
      : data.baseCaseWithProjects != null
        ? "baseCaseWithProjects"
        : data.forecastBase != null
          ? "forecastBase"
          : "consumption";

  const selectedSeriesMeta = getSeriesMeta(selectedSeriesKey as ExpectedSeriesKey);
  const selectedSeriesValue = data[selectedSeriesKey as keyof EvolutionDatum] as number | null;
  const baselineValue = baselineEntry.baseline ?? baselineEntry.consumption;
  const finalTargetValue = targetEntry.target;
  const targetValueAtYear = data.target;
  const isProjectedYear = data.year > lastReportedEntry.year;
  const valueLabel = isProjectedYear ? `Expected value in ${label}` : `Reported value in ${label}`;

  const progressValue =
    baselineValue != null && selectedSeriesValue != null
      ? baselineValue - selectedSeriesValue
      : null;
  const totalPathValue =
    baselineValue != null && finalTargetValue != null ? baselineValue - finalTargetValue : null;
  const progressPercent =
    progressValue != null && totalPathValue != null && totalPathValue !== 0
      ? (progressValue / totalPathValue) * 100
      : null;
  const gapFromTarget =
    selectedSeriesValue != null && targetValueAtYear != null
      ? selectedSeriesValue - targetValueAtYear
      : null;
  const gapFromFinalTarget =
    selectedSeriesValue != null && finalTargetValue != null
      ? selectedSeriesValue - finalTargetValue
      : null;
  const yearlyOnTrack = isOnTrack(
    selectedSeriesValue,
    targetValueAtYear,
    TARGET_GOOD_DIRECTION,
  );
  const finalOnTrack = isOnTrack(
    selectedSeriesValue,
    finalTargetValue,
    TARGET_GOOD_DIRECTION,
  );
  const yearlyGapTone =
    yearlyOnTrack == null
      ? "text-slate-900"
      : yearlyOnTrack
        ? "text-emerald-600"
        : "text-rose-500";
  const finalGapTone =
    finalOnTrack == null
      ? "text-slate-900"
      : finalOnTrack
        ? "text-emerald-600"
        : "text-rose-500";

  return (
    <div className="min-w-[360px] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.12)]">
      <div className="text-[16px] font-semibold text-slate-900">{label}</div>

      <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 py-4">
        <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-sky-700">
          Yearly Target
        </div>

        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <div className="text-[13px] font-medium text-slate-600">
              Target for {label}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[16px] font-semibold leading-none text-slate-900">
                {formatMetricNumber(targetValueAtYear)}
              </span>
              <span className="text-[12px] font-medium text-slate-500">m3</span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[12px] font-medium text-slate-500">{valueLabel}</div>
            <div className="mt-1 flex items-baseline justify-end gap-1.5">
              <span className="text-[16px] font-semibold text-slate-900">
                {formatMetricNumber(selectedSeriesValue)}
              </span>
              <span className="text-[12px] font-medium text-slate-500">m3</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-sky-100 pt-3">
          <div className="text-[12px] font-medium text-slate-500">
            Gap to yearly target
          </div>
          <div className={`text-[16px] font-semibold ${yearlyGapTone}`}>
            {gapFromTarget == null
              ? "N/A"
              : `${gapFromTarget > 0 ? "+" : ""}${formatMetricNumber(gapFromTarget, 0, 0)} m3`}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3">
        <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Progress To Final Target
        </div>

        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[13px] font-medium text-slate-600">
              Baseline ({baselineEntry.year})
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-semibold text-slate-900">
                {formatMetricNumber(baselineValue)}
              </span>
              <span className="text-[12px] font-medium text-slate-500">m3</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[13px] font-medium text-slate-600">
              Final target ({targetEntry.year})
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-semibold text-slate-900">
                {formatMetricNumber(finalTargetValue)}
              </span>
              <span className="text-[12px] font-medium text-slate-500">m3</span>
            </div>
          </div>

          <div className="flex items-start justify-between gap-4 border-t border-slate-200 pt-3">
            <span className="text-[13px] font-medium text-slate-600">
              Expected progress
            </span>
            <div className="text-right text-[16px] font-semibold text-sky-600">
              {progressValue == null
                ? "N/A"
                : `${formatMetricNumber(progressValue)} m3 ${
                    progressPercent == null
                      ? ""
                      : `(${formatMetricNumber(progressPercent, 1, 1)}%)`
                  }`}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[13px] font-medium text-slate-600">
              Gap to final target ({targetEntry.year})
            </span>
            <div className={`text-[14px] font-semibold ${finalGapTone}`}>
              {gapFromFinalTarget == null
                ? "N/A"
                : `${gapFromFinalTarget > 0 ? "+" : ""}${formatMetricNumber(gapFromFinalTarget, 0, 0)} m3`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PointTooltipCard({ point }: { point: HoveredPoint }) {
  const data = point.payload;
  return (
    <div className="min-w-[220px] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.12)]">
      <div className="border-b border-slate-100 pb-3">
        <div className="text-[14px] font-semibold text-slate-900">
          {point.year}
          {data.isBaseline && " · Baseline year"}
          {data.isLastReported && point.dataKey === "consumption" ? " · Last reported" : ""}
          {data.isTarget && point.dataKey === "target" ? " · Target year" : ""}
        </div>
      </div>

      <div className="pt-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LegendMarker kind={point.kind} />
            <span className="text-[13px] text-slate-600">{point.label}</span>
          </div>
          <span className="text-[13px] font-semibold text-slate-900">
            {formatValue(point.value)}
          </span>
        </div>
      </div>
    </div>
  );
}

function CustomProjectImpactTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  const data = payload[0]?.payload as EvolutionDatum;

  return (
    <div className="min-w-[240px] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.12)]">
      <div className="text-[14px] font-semibold text-slate-900">{label}</div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <span className="text-[13px] text-slate-600">Project impact</span>
        <span className="text-[13px] font-semibold text-slate-900">
          {formatValue(data.projectImpact)}
        </span>
      </div>
      <div className="mt-2 text-[12px] text-slate-500">
        Estimated reduction attributed to projects in that year.
      </div>
    </div>
  );
}

function LegendMarker({
  kind,
}: {
  kind: LegendKind;
}) {
  const style =
    kind === "consumption"
      ? SERIES_STYLES.consumptions
      : kind === "target"
        ? SERIES_STYLES.target
        : kind === "baseCase"
          ? SERIES_STYLES.baseCase
          : SERIES_STYLES.forecastBase;

  return (
    <svg
      width="30"
      height="14"
      viewBox="0 0 30 14"
      aria-hidden="true"
      className="shrink-0"
    >
      <line
        x1="2"
        x2="28"
        y1="7"
        y2="7"
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeDasharray={kind === "baseCase" ? style.dasharray : undefined}
        strokeLinecap="round"
        opacity={kind === "forecastBase" ? 0.95 : 1}
      />
      {kind === "consumption" ? (
        <circle
          cx="15"
          cy="7"
          r="3.75"
          fill={style.fill}
          shapeRendering="geometricPrecision"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {kind === "target" ? (
        <circle
          cx="15"
          cy="7"
          r="4"
          fill="#ffffff"
          stroke={style.stroke}
          strokeWidth="2"
          shapeRendering="geometricPrecision"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  );
}

function EvolutionLegend() {
  return (
    <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <LegendItem kind="consumption" label={SERIES_STYLES.consumptions.label} />
        <LegendItem kind="target" label={SERIES_STYLES.target.label} />
        <LegendItem kind="forecastBase" label={SERIES_STYLES.forecastBase.label} />
        <LegendItem kind="baseCase" label={SERIES_STYLES.baseCase.label} />
      </div>
    </div>
  );
}

function LegendItem({
  kind,
  label,
}: {
  kind: LegendKind;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <LegendMarker kind={kind} />
      <span className="text-[13px] font-medium text-slate-700">{label}</span>
    </div>
  );
}

function ConsumptionDot(props: any) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null || payload?.consumption == null) return null;

  const isLastReported = Boolean(payload.isLastReported);

  return (
    <g>
      {isLastReported ? (
        <circle
          cx={cx}
          cy={cy}
          r={7}
          fill="#ffffff"
          opacity={0.95}
          shapeRendering="geometricPrecision"
        />
      ) : null}
      <circle
        cx={cx}
        cy={cy}
        r={isLastReported ? 5.2 : 4.2}
        fill={SERIES_STYLES.consumptions.fill}
        shapeRendering="geometricPrecision"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function TargetDot(props: any) {
  const { cx, cy, payload } = props;
  if (cx == null || cy == null || payload?.target == null) return null;

  const isTargetYear = Boolean(payload.isTarget);

  return (
    <g>
      {isTargetYear ? (
        <circle
          cx={cx}
          cy={cy}
          r={7.5}
          fill="#ffffff"
          opacity={0.98}
          shapeRendering="geometricPrecision"
        />
      ) : null}
      <circle
        cx={cx}
        cy={cy}
        r={isTargetYear ? 5.25 : 4.1}
        fill="#ffffff"
        stroke={SERIES_STYLES.target.stroke}
        strokeWidth={isTargetYear ? 2.5 : 2}
        shapeRendering="geometricPrecision"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function SubtleActiveDot({ stroke, fill }: { stroke: string; fill: string }) {
  return function ActiveDotRenderer(props: any) {
    const { cx, cy } = props;
    if (cx == null || cy == null) return null;

    return (
      <g>
        <circle cx={cx} cy={cy} r={5.5} fill="#ffffff" opacity={0.94} />
        <circle
          cx={cx}
          cy={cy}
          r={3.4}
          fill={fill}
          stroke={stroke}
          strokeWidth={1.5}
          shapeRendering="geometricPrecision"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    );
  };
}

function ScenarioDot({
  stroke,
  fill,
  opacity = 0.5,
}: {
  stroke: string;
  fill: string;
  opacity?: number;
}) {
  return function ScenarioDotRenderer(props: any) {
    const { cx, cy, value } = props;
    if (cx == null || cy == null || value == null) return null;

    return (
      <circle
        cx={cx}
        cy={cy}
        r={2.5}
        fill={fill}
        stroke={stroke}
        strokeWidth={1}
        opacity={opacity}
        shapeRendering="geometricPrecision"
        vectorEffect="non-scaling-stroke"
      />
    );
  };
}

function InteractivePointDot({
  dataKey,
  hoveredPoint,
  onHover,
  onLeave,
}: {
  dataKey: HoverDataKey;
  hoveredPoint: HoveredPoint | null;
  onHover: (point: HoveredPoint) => void;
  onLeave: () => void;
}) {
  const meta = getSeriesMeta(dataKey);

  return function InteractivePointDotRenderer(props: any) {
    const { cx, cy, payload, value } = props;
    if (cx == null || cy == null || value == null || !payload) return null;

    const isActive = hoveredPoint?.dataKey === dataKey && hoveredPoint?.year === payload.year;
    const isConsumption = dataKey === "consumption";
    const isTarget = dataKey === "target";
    const isEmphasizedTerminalPoint =
      (isConsumption && payload.isLastReported) || (isTarget && payload.isTarget);

    return (
      <g pointerEvents="all">
        <circle
          cx={cx}
          cy={cy}
          r={10}
          fill="transparent"
          stroke="transparent"
          className="cursor-pointer"
          onMouseEnter={() =>
            onHover({
              dataKey,
              kind: meta.kind,
              label: meta.label,
              value,
              year: payload.year,
              payload,
              x: cx,
              y: cy,
            })
          }
          onMouseLeave={onLeave}
        />
        {isActive ? (
          <g>
            <circle
              cx={cx}
              cy={cy}
              r={isEmphasizedTerminalPoint ? 7.5 : 6.5}
              fill="#ffffff"
              opacity={0.96}
              shapeRendering="geometricPrecision"
            />
            <circle
              cx={cx}
              cy={cy}
              r={isEmphasizedTerminalPoint ? 5.25 : 4.4}
              fill={isTarget ? "#ffffff" : meta.fill}
              stroke={meta.stroke}
              strokeWidth={isTarget ? 2.25 : 1.75}
              shapeRendering="geometricPrecision"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ) : null}
      </g>
    );
  };
}

function EvolutionLineChart({
  emphasizeForecast = false,
  tooltipMode = "shared",
  expectedSeriesKey = "forecastBase",
}: {
  emphasizeForecast?: boolean;
  tooltipMode?: "shared" | "point";
  expectedSeriesKey?: ExpectedSeriesKey;
}) {
  const yDomain = useMemo(() => {
    const values = targetEvolutionData.flatMap((entry) =>
      [
        entry.consumption,
        entry.target,
        entry.forecastBase,
        entry.baseCaseWithProjects,
      ].filter((value): value is number => value !== null),
    );

    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = 900000;

    return [min - padding, max + padding];
  }, []);

  const pointTooltip = tooltipMode === "point";
  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-slate-400">
        <span>Baseline</span>
        <span>Last reported value</span>
        <span>Target year</span>
      </div>

      <div
        className="relative h-80 overflow-visible rounded-xl bg-[linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)]"
        onMouseLeave={() => {
          if (pointTooltip) {
            setHoveredPoint(null);
          }
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={targetEvolutionData} margin={{ top: 18, right: 24, left: 12, bottom: 14 }}>
            <CartesianGrid stroke="#e8eef5" strokeDasharray="3 5" vertical={false} />

            <ReferenceArea
              x1={2020}
              x2={2024}
              fill="#f8fbff"
              fillOpacity={0.7}
              ifOverflow="extendDomain"
              strokeWidth={0}
            />

            <ReferenceLine x={2020} stroke="#cbd5e1" strokeDasharray="3 5" strokeWidth={1} />
            <ReferenceLine x={2024} stroke="#cbd5e1" strokeDasharray="3 5" strokeWidth={1} />
            <ReferenceLine x={2030} stroke="#cbd5e1" strokeDasharray="3 5" strokeWidth={1} />

            <XAxis
              dataKey="year"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748b" }}
              height={34}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748b" }}
              domain={yDomain}
              tickFormatter={(value) => `${(value / 1_000_000).toFixed(0)}M`}
              width={64}
            />

            {pointTooltip ? null : (
              <Tooltip
                content={<CustomTargetTooltip expectedSeriesKey={expectedSeriesKey} />}
                allowEscapeViewBox={{ x: true, y: true }}
                wrapperStyle={{ zIndex: 30 }}
                cursor={{ stroke: "#dbe5f0", strokeWidth: 1 }}
              />
            )}

            <Line
              type="monotone"
              dataKey="forecastBase"
              stroke={SERIES_STYLES.forecastBase.stroke}
              strokeWidth={emphasizeForecast ? 2 : SERIES_STYLES.forecastBase.strokeWidth}
              opacity={emphasizeForecast ? 0.95 : 0.72}
              dot={
                pointTooltip
                  ? InteractivePointDot({
                      dataKey: "forecastBase",
                      hoveredPoint,
                      onHover: setHoveredPoint,
                      onLeave: () => setHoveredPoint(null),
                    })
                  : false
              }
              activeDot={
                pointTooltip
                  ? false
                  : SubtleActiveDot({
                      stroke: SERIES_STYLES.forecastBase.stroke,
                      fill: "#dbeafe",
                    })
              }
              connectNulls={false}
              isAnimationActive={false}
              strokeLinecap="round"
            />

            <Line
              type="monotone"
              dataKey="baseCaseWithProjects"
              stroke={SERIES_STYLES.baseCase.stroke}
              strokeWidth={emphasizeForecast ? 2.6 : SERIES_STYLES.baseCase.strokeWidth}
              strokeDasharray={SERIES_STYLES.baseCase.dasharray}
              opacity={emphasizeForecast ? 0.94 : 0.82}
              dot={
                pointTooltip
                  ? InteractivePointDot({
                      dataKey: "baseCaseWithProjects",
                      hoveredPoint,
                      onHover: setHoveredPoint,
                      onLeave: () => setHoveredPoint(null),
                    })
                  : false
              }
              activeDot={
                pointTooltip
                  ? false
                  : SubtleActiveDot({
                      stroke: SERIES_STYLES.baseCase.stroke,
                      fill: "#dbeafe",
                    })
              }
              connectNulls={false}
              isAnimationActive={false}
              strokeLinecap="round"
            />

            <Line
              type="monotone"
              dataKey="target"
              stroke={SERIES_STYLES.target.stroke}
              strokeWidth={SERIES_STYLES.target.strokeWidth}
              opacity={0.92}
              dot={
                pointTooltip
                  ? InteractivePointDot({
                      dataKey: "target",
                      hoveredPoint,
                      onHover: setHoveredPoint,
                      onLeave: () => setHoveredPoint(null),
                    })
                  : <TargetDot />
              }
              activeDot={false}
              connectNulls
              isAnimationActive={false}
              strokeLinecap="round"
            />

            <Line
              type="monotone"
              dataKey="consumption"
              stroke={SERIES_STYLES.consumptions.stroke}
              strokeWidth={SERIES_STYLES.consumptions.strokeWidth}
              opacity={1}
              dot={
                pointTooltip
                  ? InteractivePointDot({
                      dataKey: "consumption",
                      hoveredPoint,
                      onHover: setHoveredPoint,
                      onLeave: () => setHoveredPoint(null),
                    })
                  : <ConsumptionDot />
              }
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
              strokeLinecap="round"
            />
          </LineChart>
        </ResponsiveContainer>

        {pointTooltip && hoveredPoint ? (
          <div
            className="pointer-events-none absolute z-20"
            style={{
              left: hoveredPoint.x < 260 ? hoveredPoint.x + 18 : hoveredPoint.x - 238,
              top: Math.max(12, hoveredPoint.y - 112),
            }}
          >
            <PointTooltipCard point={hoveredPoint} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function TargetEvolutionChart() {
  const [selectedPhase, setSelectedPhase] = useState("All");
  const [selectedAxis, setSelectedAxis] = useState("All");
  const [selectedRightAxis, setSelectedRightAxis] = useState("None");
  const [showProduction, setShowProduction] = useState(false);
  const [chartView, setChartView] = useState<ChartView>("evolution");

  return (
    <div className="grow-0 rounded-[8px] bg-white pr-5 pb-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex w-full items-center gap-4">
          <Select value={selectedPhase} onValueChange={setSelectedPhase}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Project phase: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Project phase: All</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Proposed">Proposed</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedAxis} onValueChange={setSelectedAxis}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Left axis: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Left axis: All</SelectItem>
              <SelectItem value="Consumption">Consumption</SelectItem>
              <SelectItem value="Target">Target</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedRightAxis} onValueChange={setSelectedRightAxis}>
            <SelectTrigger className="w-40">
              <SelectValue>
                <span className="w-auto flex-grow-0">
                  Right axis: <span className="w-auto flex-grow-0">None</span>
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="None">Right axis: None</SelectItem>
              <SelectItem value="Cost">Cost</SelectItem>
              <SelectItem value="Impact">Impact</SelectItem>
            </SelectContent>
          </Select>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showProduction}
              onChange={(event) => setShowProduction(event.target.checked)}
              className="rounded border-gray-300"
            />
            Show Production
          </label>
        </div>
      </div>

      <Tabs value={chartView} onValueChange={(value) => setChartView(value as ChartView)} className="w-full">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="text-lg font-medium text-gray-900">Charts</h3>
            <div className="text-xs text-gray-500">
              Select a tab to explore additional visualizations.
            </div>
          </div>

          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        </div>

        <TabsList className="inline-flex h-auto w-full justify-start gap-8 rounded-none border-b border-gray-200 bg-transparent p-0 shadow-none">
          <TabsTrigger
            value="evolution"
            className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
          >
            Target evolution
          </TabsTrigger>
          <TabsTrigger
            value="forecast"
            className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
          >
            Forecast comparison
          </TabsTrigger>
          <TabsTrigger
            value="evolution-2"
            className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
          >
            Target evolution 2
          </TabsTrigger>
          <TabsTrigger
            value="impact"
            className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-sm font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
          >
            Project impact
          </TabsTrigger>
        </TabsList>

        <TabsContent value="evolution" className="mt-4">
          <EvolutionLegend />
          <EvolutionLineChart expectedSeriesKey="forecastBase" />
        </TabsContent>

        <TabsContent value="forecast" className="mt-4">
          <EvolutionLegend />
          <EvolutionLineChart emphasizeForecast expectedSeriesKey="baseCaseWithProjects" />
        </TabsContent>

        <TabsContent value="evolution-2" className="mt-4">
          <EvolutionLegend />
          <EvolutionLineChart tooltipMode="point" />
        </TabsContent>

        <TabsContent value="impact" className="mt-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-[14px] font-semibold text-slate-900">
                  Project impact by year
                </div>
                <div className="text-[12px] text-slate-500">
                  Estimated metric reduction attributed to projects.
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-[12px] font-medium text-emerald-800">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500" />
                Estimated impact from projects
              </div>
            </div>

            <div className="h-80 overflow-hidden rounded-xl bg-[linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={targetEvolutionData} margin={{ top: 18, right: 24, left: 12, bottom: 14 }}>
                  <CartesianGrid stroke="#e8eef5" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="year"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    height={34}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    tickFormatter={(value) => `${(value / 1_000_000).toFixed(1)}M`}
                    width={64}
                  />
                  <Tooltip content={<CustomProjectImpactTooltip />} cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="projectImpact" fill="#22c55e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
