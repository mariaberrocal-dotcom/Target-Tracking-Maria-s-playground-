import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  ChevronDown,
  Target,
  Wand2,
  X,
} from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type TargetType = "water" | "carbon";
export type TargetGoodDirection = "lower" | "higher";

type MetricOption = {
  id: string;
  type: TargetType;
  label: string;
  defaultName: string;
  scoreUnitLabel: string;
  displayUnitLabel: string;
  defaultGoodDirection: TargetGoodDirection;
  baselineYear: number;
  targetYear: number;
  baselineValue: number;
  targetValue: number;
};

const METRIC_OPTIONS: MetricOption[] = [
  {
    id: "water-intensity",
    type: "water",
    label: "Water Intensity",
    defaultName: "Water Intensity decrease by 50%",
    scoreUnitLabel: "m³",
    displayUnitLabel: "m³",
    defaultGoodDirection: "lower",
    baselineYear: 2020,
    targetYear: 2030,
    baselineValue: 10000000,
    targetValue: 5000000,
  },
  {
    id: "water-withdrawals",
    type: "water",
    label: "Total Withdrawals",
    defaultName: "Reduce Total Withdrawals by 20%",
    scoreUnitLabel: "m³",
    displayUnitLabel: "m³",
    defaultGoodDirection: "lower",
    baselineYear: 2020,
    targetYear: 2030,
    baselineValue: 16000000,
    targetValue: 12500000,
  },
  {
    id: "water-discharges",
    type: "water",
    label: "Total Discharges",
    defaultName: "Reduce Total Discharges by 15%",
    scoreUnitLabel: "m³",
    displayUnitLabel: "m³",
    defaultGoodDirection: "lower",
    baselineYear: 2020,
    targetYear: 2030,
    baselineValue: 18000000,
    targetValue: 15300000,
  },
  {
    id: "energy-intensity",
    type: "carbon",
    label: "Energy Intensity",
    defaultName: "Reduce Energy Intensity by 20%",
    scoreUnitLabel: "kWh/ton",
    displayUnitLabel: "kWh/ton",
    defaultGoodDirection: "lower",
    baselineYear: 2020,
    targetYear: 2030,
    baselineValue: 1400,
    targetValue: 1120,
  },
  {
    id: "scope-1-2",
    type: "carbon",
    label: "Scope 1 & 2 Emissions",
    defaultName: "Reduce Scope 1 & 2 Emissions by 20%",
    scoreUnitLabel: "tCO2",
    displayUnitLabel: "tCO2",
    defaultGoodDirection: "lower",
    baselineYear: 2020,
    targetYear: 2030,
    baselineValue: 56000,
    targetValue: 44800,
  },
];

const YEAR_OPTIONS = Array.from({ length: 21 }, (_, index) => 2020 + index);
const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatNumberInput(value: number) {
  return Math.round(value).toLocaleString();
}

function formatCompactNumber(value: number) {
  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 1e12) {
    return `${stripTrailingZeroes((value / 1e12).toFixed(1))}T`;
  }

  if (absoluteValue >= 1e9) {
    return `${stripTrailingZeroes((value / 1e9).toFixed(1))}B`;
  }

  if (absoluteValue >= 1e6) {
    return `${stripTrailingZeroes((value / 1e6).toFixed(1))}M`;
  }

  if (absoluteValue >= 1e3) {
    return `${stripTrailingZeroes((value / 1e3).toFixed(1))}K`;
  }

  return formatNumberInput(value);
}

function stripTrailingZeroes(value: string) {
  return value.replace(/\.0$/, "");
}

function parseNumberInput(value: string) {
  const normalized = value.replace(/,/g, "").trim();
  if (!normalized) return 0;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildInterpolatedPath(
  baselineYear: number,
  targetYear: number,
  baselineValue: number,
  targetValue: number,
) {
  const yearSpan = Math.max(1, targetYear - baselineYear);

  return Array.from({ length: yearSpan + 1 }, (_, offset) => {
    const year = baselineYear + offset;
    const ratio = offset / yearSpan;
    const value = baselineValue + (targetValue - baselineValue) * ratio;
    return {
      year,
      value,
    };
  });
}

function buildDefaultMonthlyValues(yearValue: number) {
  return distributeAnnualValueAcrossMonths(yearValue).map((value) =>
    formatNumberInput(value),
  );
}

function distributeAnnualValueAcrossMonths(yearValue: number) {
  const roundedYearValue = Math.round(yearValue);
  const baseMonthlyValue = Math.floor(roundedYearValue / 12);
  const remainder = roundedYearValue - baseMonthlyValue * 12;

  return MONTH_LABELS.map((_, index) =>
    baseMonthlyValue + (index < remainder ? 1 : 0),
  );
}

function sumMonthlyValues(monthValues: string[]) {
  return monthValues.reduce((total, value) => total + parseNumberInput(value), 0);
}

function scaleMonthlyValuesToAnnualTarget(
  monthValues: string[],
  annualTargetValue: number,
) {
  const roundedAnnualTarget = Math.round(annualTargetValue);
  const numericMonthValues = monthValues.map((value) => parseNumberInput(value));
  const currentTotal = numericMonthValues.reduce((total, value) => total + value, 0);

  if (currentTotal <= 0) {
    return distributeAnnualValueAcrossMonths(roundedAnnualTarget).map((value) =>
      formatNumberInput(value),
    );
  }

  const scaledValues = numericMonthValues.map((value) =>
    Math.round((value / currentTotal) * roundedAnnualTarget),
  );
  const roundedTotal = scaledValues.reduce((total, value) => total + value, 0);
  const adjustment = roundedAnnualTarget - roundedTotal;

  if (scaledValues.length > 0 && adjustment !== 0) {
    scaledValues[scaledValues.length - 1] += adjustment;
  }

  return scaledValues.map((value) => formatNumberInput(Math.max(0, value)));
}

export type TargetCreationPayload = {
  type: TargetType;
  metric: string;
  name: string;
  goodDirection: TargetGoodDirection;
  targetYear: number;
  baselineYear: number;
  baselineValue: number;
  targetValueNumeric: number;
  targetValue: string;
  scoreUnitLabel: string;
  yearlyTargetsMode: "waterplan" | "manual";
  annualTargets: Record<number, number>;
  monthlyTargetsByYear: Record<number, number[]>;
};

type TargetCreationWizardProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreateTarget: (payload: TargetCreationPayload) => void;
  defaultTargetType?: TargetType;
};

export function TargetCreationWizard({
  isOpen,
  onClose,
  onCreateTarget,
  defaultTargetType = "water",
}: TargetCreationWizardProps) {
  const defaultMetric =
    METRIC_OPTIONS.find((option) => option.type === defaultTargetType) ||
    METRIC_OPTIONS[0];

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedMetricId, setSelectedMetricId] = useState(defaultMetric.id);
  const [targetName, setTargetName] = useState(defaultMetric.defaultName);
  const [isTargetNameDirty, setIsTargetNameDirty] = useState(false);
  const [targetYear, setTargetYear] = useState(String(defaultMetric.targetYear));
  const [baselineYear, setBaselineYear] = useState(String(defaultMetric.baselineYear));
  const [baselineValueInput, setBaselineValueInput] = useState(
    formatNumberInput(defaultMetric.baselineValue),
  );
  const [targetValueInput, setTargetValueInput] = useState(
    formatNumberInput(defaultMetric.targetValue),
  );
  const [goodDirection, setGoodDirection] = useState<TargetGoodDirection>(
    defaultMetric.defaultGoodDirection,
  );
  const [showPublicDisclosures, setShowPublicDisclosures] = useState(false);
  const [waterplanDefinesTargets, setWaterplanDefinesTargets] = useState(true);
  const [manualAnnualTargets, setManualAnnualTargets] = useState<Record<number, string>>(
    {},
  );
  const [manualMonthlyTargets, setManualMonthlyTargets] = useState<
    Record<number, string[]>
  >({});
  const [selectedManualYear, setSelectedManualYear] = useState<number | null>(null);
  const [focusedAnnualYear, setFocusedAnnualYear] = useState<number | null>(null);
  const [focusedMonthlyField, setFocusedMonthlyField] = useState<{
    year: number;
    monthIndex: number;
  } | null>(null);

  const selectedMetric =
    METRIC_OPTIONS.find((option) => option.id === selectedMetricId) || defaultMetric;
  const parsedBaselineYear = Number(baselineYear);
  const parsedTargetYear = Number(targetYear);
  const parsedBaselineValue = parseNumberInput(baselineValueInput);
  const parsedTargetValue = parseNumberInput(targetValueInput);

  const interpolatedPath = useMemo(
    () =>
      buildInterpolatedPath(
        parsedBaselineYear,
        parsedTargetYear,
        parsedBaselineValue,
        parsedTargetValue,
      ),
    [
      parsedBaselineYear,
      parsedTargetYear,
      parsedBaselineValue,
      parsedTargetValue,
    ],
  );

  useEffect(() => {
    if (!isOpen) return;

    const nextDefaultMetric =
      METRIC_OPTIONS.find((option) => option.type === defaultTargetType) ||
      METRIC_OPTIONS[0];
    setStep(1);
    setSelectedMetricId(nextDefaultMetric.id);
    setTargetName(nextDefaultMetric.defaultName);
    setIsTargetNameDirty(false);
    setTargetYear(String(nextDefaultMetric.targetYear));
    setBaselineYear(String(nextDefaultMetric.baselineYear));
    setBaselineValueInput(formatNumberInput(nextDefaultMetric.baselineValue));
    setTargetValueInput(formatNumberInput(nextDefaultMetric.targetValue));
    setGoodDirection(nextDefaultMetric.defaultGoodDirection);
    setShowPublicDisclosures(false);
    setWaterplanDefinesTargets(true);
    setManualAnnualTargets({});
    setManualMonthlyTargets({});
    setSelectedManualYear(nextDefaultMetric.baselineYear + 1);
    setFocusedAnnualYear(null);
    setFocusedMonthlyField(null);
  }, [defaultTargetType, isOpen]);

  useEffect(() => {
    if (isTargetNameDirty) return;
    setTargetName(selectedMetric.defaultName);
  }, [isTargetNameDirty, selectedMetric.defaultName]);

  useEffect(() => {
    setGoodDirection(selectedMetric.defaultGoodDirection);
  }, [selectedMetric.defaultGoodDirection]);

  useEffect(() => {
    if (waterplanDefinesTargets) return;

    setManualAnnualTargets((prev) => {
      const next: Record<number, string> = {};

      interpolatedPath.forEach((entry) => {
        next[entry.year] = prev[entry.year] ?? formatNumberInput(entry.value);
      });

      return next;
    });

    setManualMonthlyTargets((prev) => {
      const next: Record<number, string[]> = {};

      interpolatedPath.forEach((entry) => {
        next[entry.year] = prev[entry.year] ?? buildDefaultMonthlyValues(entry.value);
      });

      return next;
    });

    setSelectedManualYear((prev) => {
      const fallbackYear = interpolatedPath[1]?.year ?? interpolatedPath[0]?.year ?? null;
      if (!prev) return fallbackYear;
      return prev >= parsedBaselineYear && prev <= parsedTargetYear ? prev : fallbackYear;
    });
  }, [
    interpolatedPath,
    parsedBaselineYear,
    parsedTargetYear,
    waterplanDefinesTargets,
  ]);

  useEffect(() => {
    setFocusedMonthlyField((prev) =>
      prev && selectedManualYear && prev.year === selectedManualYear ? prev : null,
    );
  }, [selectedManualYear]);

  const effectiveAnnualTargets = useMemo(() => {
    if (waterplanDefinesTargets) {
      return Object.fromEntries(
        interpolatedPath.map((entry) => [entry.year, entry.value]),
      );
    }

    return Object.fromEntries(
      interpolatedPath.map((entry) => [
        entry.year,
        parseNumberInput(
          manualAnnualTargets[entry.year] ?? formatNumberInput(entry.value),
        ),
      ]),
    );
  }, [interpolatedPath, manualAnnualTargets, waterplanDefinesTargets]);

  const chartData = useMemo(() => {
    const baselineReference = parsedBaselineValue || 1;

    return interpolatedPath.map((entry) => {
      const effectiveValue = effectiveAnnualTargets[entry.year] ?? entry.value;
      return {
        year: String(entry.year),
        value: Math.round((effectiveValue / baselineReference) * 100),
      };
    });
  }, [effectiveAnnualTargets, interpolatedPath, parsedBaselineValue]);
  const chartAreaCeiling = useMemo(() => {
    const maxChartValue = chartData.reduce(
      (maxValue, entry) => Math.max(maxValue, entry.value),
      0,
    );
    return Math.max(120, Math.ceil((maxChartValue + 10) / 10) * 10);
  }, [chartData]);

  const impactPercent = useMemo(() => {
    if (!parsedBaselineValue) return 0;
    return ((parsedTargetValue - parsedBaselineValue) / parsedBaselineValue) * 100;
  }, [parsedBaselineValue, parsedTargetValue]);

  const summaryText = useMemo(() => {
    const direction = impactPercent <= 0 ? "decrease" : "increase";
    return `By the year ${parsedTargetYear}, ${selectedMetric.label} needs to ${direction} by ${Math.abs(
      impactPercent,
    ).toFixed(0)}%`;
  }, [impactPercent, parsedTargetYear, selectedMetric.label]);

  const selectedChartYear = selectedManualYear ? String(selectedManualYear) : null;
  const annualTableRows = useMemo(
    () =>
      interpolatedPath.map((entry, index) => {
        const currentValue = effectiveAnnualTargets[entry.year] ?? entry.value;
        const previousValue =
          index > 0
            ? effectiveAnnualTargets[interpolatedPath[index - 1].year] ??
              interpolatedPath[index - 1].value
            : null;
        const changePercent =
          previousValue && previousValue !== 0
            ? ((currentValue - previousValue) / previousValue) * 100
            : null;

        return {
          ...entry,
          currentValue,
          previousValue,
          changePercent,
        };
      }),
    [effectiveAnnualTargets, interpolatedPath],
  );

  const canContinueStepOne =
    selectedMetricId.length > 0 && targetName.trim().length > 0 && targetYear.length > 0;
  const canCreateTarget =
    parsedTargetYear > parsedBaselineYear &&
    parsedBaselineValue > 0 &&
    parsedTargetValue > 0 &&
    targetName.trim().length > 0;

  const handleToggleManualMode = (checked: boolean) => {
    setWaterplanDefinesTargets(checked);
  };

  const normalizeManualAnnualValue = (year: number, fallbackValue: number) => {
    setManualAnnualTargets((prev) => ({
      ...prev,
      [year]: formatNumberInput(parseNumberInput(prev[year] ?? formatNumberInput(fallbackValue))),
    }));
  };

  const commitManualAnnualValue = (year: number, fallbackValue: number) => {
    const normalizedAnnualValue = parseNumberInput(
      manualAnnualTargets[year] ?? formatNumberInput(fallbackValue),
    );
    const safeAnnualValue = normalizedAnnualValue > 0 ? normalizedAnnualValue : fallbackValue;

    setManualAnnualTargets((prev) => ({
      ...prev,
      [year]: formatNumberInput(safeAnnualValue),
    }));

    if (year === parsedTargetYear) return;

    setManualMonthlyTargets((prev) => ({
      ...prev,
      [year]: scaleMonthlyValuesToAnnualTarget(
        prev[year] ?? buildDefaultMonthlyValues(safeAnnualValue),
        safeAnnualValue,
      ),
    }));
  };

  const normalizeManualMonthlyValue = (
    year: number,
    monthIndex: number,
    fallbackValue: number,
  ) => {
    setManualMonthlyTargets((prev) => {
      const currentValues =
        prev[year] ?? buildDefaultMonthlyValues(fallbackValue);

      return {
        ...prev,
        [year]: currentValues.map((value, currentIndex) =>
          currentIndex === monthIndex
            ? formatNumberInput(parseNumberInput(value))
            : value,
        ),
      };
    });
  };

  const handleManualMonthlyValueChange = (
    year: number,
    monthIndex: number,
    nextValue: string,
    fallbackValue: number,
  ) => {
    if (year === parsedTargetYear) return;

    setManualMonthlyTargets((prev) => {
      const nextMonthValues = (
        prev[year] ?? buildDefaultMonthlyValues(fallbackValue)
      ).map((currentValue, currentIndex) =>
        currentIndex === monthIndex ? nextValue : currentValue,
      );

      setManualAnnualTargets((prevAnnualTargets) => ({
        ...prevAnnualTargets,
        [year]: formatNumberInput(sumMonthlyValues(nextMonthValues)),
      }));

      return {
        ...prev,
        [year]: nextMonthValues,
      };
    });
  };

  const handleCreate = () => {
    const annualTargets = Object.fromEntries(
      Object.entries(effectiveAnnualTargets).map(([year, value]) => [Number(year), value]),
    );
    const monthlyTargetsByYear = waterplanDefinesTargets
      ? {}
      : Object.fromEntries(
          Object.entries(manualMonthlyTargets).map(([year, monthValues]) => [
            Number(year),
            monthValues.map((value) => parseNumberInput(value)),
          ]),
        );

    onCreateTarget({
      type: selectedMetric.type,
      metric: selectedMetric.label,
      name: targetName.trim(),
      goodDirection,
      targetYear: parsedTargetYear,
      baselineYear: parsedBaselineYear,
      baselineValue: parsedBaselineValue,
      targetValueNumeric: parsedTargetValue,
      targetValue: `${formatNumberInput(parsedTargetValue)} ${selectedMetric.displayUnitLabel}`,
      scoreUnitLabel: selectedMetric.scoreUnitLabel,
      yearlyTargetsMode: waterplanDefinesTargets ? "waterplan" : "manual",
      annualTargets,
      monthlyTargetsByYear,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[170] flex items-center justify-center animate-in fade-in duration-300">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative flex h-[84vh] w-[92vw] max-w-[1220px] flex-col overflow-hidden rounded-[24px] border border-gray-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-8 py-5">
          <h2 className="text-[18px] font-semibold text-gray-900">
            Create new target
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-700 transition-colors hover:bg-gray-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {step === 1 ? (
            <div className="px-8 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-gray-900">
                    Step 1: What metric are we tracking?
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-600">
                    Select the metric and name your target
                  </p>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <Label className="mb-2 block text-[14px] font-medium text-gray-600">
                    Target metric *
                  </Label>
                  <Select value={selectedMetricId} onValueChange={setSelectedMetricId}>
                    <SelectTrigger className="h-12 rounded-xl border-gray-300 px-4 text-[14px] font-medium text-gray-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {METRIC_OPTIONS.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="mb-2 block text-[14px] font-medium text-gray-600">
                    Target name *
                  </Label>
                  <Input
                    value={targetName}
                    onChange={(event) => {
                      setTargetName(event.target.value);
                      setIsTargetNameDirty(true);
                    }}
                    className="h-12 rounded-xl border-gray-300 px-4 text-[14px] font-medium text-gray-700"
                  />
                </div>

                <div>
                  <Label className="mb-2 block text-[14px] font-medium text-gray-600">
                    Target year
                  </Label>
                  <Select value={targetYear} onValueChange={setTargetYear}>
                    <SelectTrigger className="h-12 rounded-xl border-gray-300 px-4 text-[14px] font-medium text-gray-700">
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <SelectValue />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      {YEAR_OPTIONS.map((year) => (
                        <SelectItem key={year} value={String(year)}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-8 border-t border-dashed border-gray-300 pt-6">
                <button
                  type="button"
                  onClick={() => setShowPublicDisclosures((prev) => !prev)}
                  className="flex w-full items-start justify-between text-left"
                >
                  <div>
                    <div className="text-[14px] font-medium text-slate-900">
                      Public disclosures (Optional)
                    </div>
                    <p className="mt-3 max-w-5xl text-[14px] leading-6 text-slate-600">
                      For ESRS, CDP, and other reporting standards, we highly recommend
                      completing the following fields to streamline your reporting process.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1 text-[14px] font-medium text-[#2b6e8a]">
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform",
                        showPublicDisclosures && "rotate-180",
                      )}
                    />
                    {showPublicDisclosures ? "Show less" : "Show more"}
                  </div>
                </button>

                {showPublicDisclosures ? (
                  <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-5 md:grid-cols-2">
                    <div>
                      <Label className="mb-2 block text-sm font-medium text-gray-600">
                        Reporting framework
                      </Label>
                      <Select defaultValue="cdp">
                        <SelectTrigger className="h-10 rounded-xl border-gray-200 px-3 text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cdp">CDP</SelectItem>
                          <SelectItem value="esrs">ESRS</SelectItem>
                          <SelectItem value="gri">GRI</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-2 block text-sm font-medium text-gray-600">
                        Boundary
                      </Label>
                      <Select defaultValue="operational-control">
                        <SelectTrigger className="h-10 rounded-xl border-gray-200 px-3 text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="operational-control">
                            Operational control
                          </SelectItem>
                          <SelectItem value="financial-control">
                            Financial control
                          </SelectItem>
                          <SelectItem value="equity-share">Equity share</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="px-7 py-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-gray-900">
                    Step 2: Define your long-term target
                  </h3>
                  <p className="mt-1 text-[13px] text-slate-600">
                    Select the baseline and target year values and define how the target should be evaluated.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_0.95fr]">
                <div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <Label className="mb-1.5 block text-[14px] font-medium text-gray-600">
                        Baseline year
                      </Label>
                      <Select value={baselineYear} onValueChange={setBaselineYear}>
                        <SelectTrigger className="h-11 rounded-xl border-gray-300 px-3.5 text-[14px] font-medium text-gray-700">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <SelectValue />
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          {YEAR_OPTIONS.filter((year) => year < parsedTargetYear).map((year) => (
                            <SelectItem key={year} value={String(year)}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-1.5 block text-[14px] font-medium text-gray-600">
                        Baseline value
                      </Label>
                      <div className="relative">
                        <Input
                          value={baselineValueInput}
                          onChange={(event) => setBaselineValueInput(event.target.value)}
                          className="h-11 rounded-xl border-gray-300 px-3.5 pr-12 text-[14px] font-medium text-gray-700"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-gray-400">
                          {selectedMetric.displayUnitLabel}
                        </span>
                      </div>
                    </div>
                    <div>
                      <Label className="mb-1.5 block text-[14px] font-medium text-gray-600">
                        Target year
                      </Label>
                      <Select value={targetYear} onValueChange={setTargetYear}>
                        <SelectTrigger className="h-11 rounded-xl border-gray-300 px-3.5 text-[14px] font-medium text-gray-700">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <SelectValue />
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          {YEAR_OPTIONS.filter((year) => year > parsedBaselineYear).map((year) => (
                            <SelectItem key={year} value={String(year)}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-1.5 block text-[14px] font-medium text-gray-600">
                        Target value
                      </Label>
                      <div className="relative">
                        <Input
                          value={targetValueInput}
                          onChange={(event) => setTargetValueInput(event.target.value)}
                          className="h-11 rounded-xl border-gray-300 px-3.5 pr-12 text-[14px] font-medium text-gray-700"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] text-gray-400">
                          {selectedMetric.displayUnitLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 rounded-[16px] bg-[#eaf6fb] px-4 py-3">
                    <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_180px]">
                      <div>
                        <div className="text-[13px] font-medium text-gray-600">Summary</div>
                        <p className="mt-1 text-[12px] leading-5 text-slate-700">
                          {summaryText}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 md:justify-end">
                        <div className="text-[13px] font-medium text-gray-600">
                          Impact
                        </div>
                        <div className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-[14px] font-medium text-gray-700">
                          {`${Math.abs(impactPercent).toFixed(0)}%`}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 rounded-[18px] border border-gray-200 p-3.5">
                    <div className="text-[14px] font-medium text-slate-900">
                      Target behavior
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-slate-500">
                      Define how the target should be evaluated.
                    </p>

                    <div className="mt-3">
                      <div className="text-[13px] font-medium text-gray-700">
                        Good direction
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setGoodDirection("lower")}
                          className={cn(
                            "rounded-xl border px-3 py-2.5 text-left transition-colors",
                            goodDirection === "lower"
                              ? "border-[#2f86a7] bg-cyan-50"
                              : "border-gray-200 hover:bg-gray-50",
                          )}
                        >
                          <div className="text-[14px] font-semibold text-gray-900">
                            Lower is better
                          </div>
                          <p className="mt-0.5 text-[12px] leading-4 text-slate-500">
                            WUR, energy intensity, emissions
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setGoodDirection("higher")}
                          className={cn(
                            "rounded-xl border px-3 py-2.5 text-left transition-colors",
                            goodDirection === "higher"
                              ? "border-[#2f86a7] bg-cyan-50"
                              : "border-gray-200 hover:bg-gray-50",
                          )}
                        >
                          <div className="text-[14px] font-semibold text-gray-900">
                            Higher is better
                          </div>
                          <p className="mt-0.5 text-[12px] leading-4 text-slate-500">
                            Replenishment, renewable percentage
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[18px] border border-gray-300 px-5 py-4">
                  <div className="mb-3 inline-flex rounded-xl bg-cyan-50 px-3 py-1.5 text-[13px] font-medium text-[#2a6f88]">
                    Linear path from baseline to target
                  </div>
                  <div className="mb-3 inline-flex rounded-xl bg-slate-100 px-3 py-1.5 text-[13px] font-medium text-slate-700">
                    {goodDirection === "lower"
                      ? "On track when values stay below the target"
                      : "On track when values stay above the target"}
                  </div>

                  <div className="h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData}
                        margin={{ top: 8, right: 8, left: 0, bottom: 18 }}
                      >
                        <defs>
                          <linearGradient id="target-good-zone-step-2" x1="0" y1="0" x2="0" y2="1">
                            {goodDirection === "lower" ? (
                              <>
                                <stop offset="0%" stopColor="#d9f99d" stopOpacity={0.12} />
                                <stop offset="100%" stopColor="#86efac" stopOpacity={0.6} />
                              </>
                            ) : (
                              <>
                                <stop offset="0%" stopColor="#86efac" stopOpacity={0.6} />
                                <stop offset="100%" stopColor="#d9f99d" stopOpacity={0.12} />
                              </>
                            )}
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          stroke="#d9e2ea"
                          strokeDasharray="3 4"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="year"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#5b6472", fontSize: 14 }}
                          angle={-45}
                          textAnchor="end"
                          height={54}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          domain={[0, chartAreaCeiling]}
                          tick={{ fill: "#5b6472", fontSize: 14 }}
                          label={{
                            value: "Target path",
                            angle: -90,
                            position: "insideLeft",
                            fill: "#202530",
                            fontSize: 14,
                          }}
                        />
                        <RechartsTooltip
                          formatter={(value: number) => [`${value}`, "Index vs baseline"]}
                          contentStyle={{
                            borderRadius: 16,
                            borderColor: "#d1dae3",
                            fontSize: 14,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          baseValue={goodDirection === "lower" ? 0 : chartAreaCeiling}
                          fill="url(#target-good-zone-step-2)"
                          fillOpacity={1}
                          stroke="none"
                          isAnimationActive={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#1f1f22"
                          strokeWidth={8}
                          dot={{ r: 5, fill: "#1f1f22", stroke: "#ffffff", strokeWidth: 2 }}
                          activeDot={{ r: 6 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="px-8 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-gray-900">
                    Step 3: Yearly checkpoints
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-600">
                    Decide whether this target should follow a linear path or custom yearly checkpoints.
                  </p>
                </div>
              </div>

              <div className="mt-8 max-w-3xl space-y-4">
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleToggleManualMode(true)}
                    className={cn(
                      "w-full rounded-[20px] border px-5 py-5 text-left transition-colors",
                      waterplanDefinesTargets
                        ? "border-[#2f86a7] bg-cyan-50"
                        : "border-gray-200 hover:bg-gray-50",
                    )}
                  >
                    <div className="text-[15px] font-semibold text-gray-900">
                      No, use a linear path
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-slate-500">
                      A straight-line interpolation between the baseline and target because no yearly checkpoints were defined.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleManualMode(false)}
                    className={cn(
                      "w-full rounded-[20px] border px-5 py-5 text-left transition-colors",
                      !waterplanDefinesTargets
                        ? "border-[#2f86a7] bg-cyan-50"
                        : "border-gray-200 hover:bg-gray-50",
                    )}
                  >
                    <div className="text-[15px] font-semibold text-gray-900">
                      Yes, define custom checkpoints
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-slate-500">
                      Continue to a dedicated step where you can define yearly values and optionally adjust monthly targets.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="px-8 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-gray-900">
                    Step 4: Yearly targets breakdown
                  </h3>
                  <p className="mt-1 text-[14px] text-slate-600">
                    Review or manually adjust targets for each year
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-[20px] border border-gray-300 overflow-hidden">
                  <div className="max-h-[560px] overflow-y-auto">
                    {annualTableRows.map((entry, index) => {
                      const isPinnedYear =
                        entry.year === parsedBaselineYear || entry.year === parsedTargetYear;
                      const isTargetYear = entry.year === parsedTargetYear;
                      const isExpandedYear =
                        selectedManualYear === entry.year && !isTargetYear;
                      const rawValue =
                        manualAnnualTargets[entry.year] ??
                        formatNumberInput(entry.currentValue);
                      const showFullValue = focusedAnnualYear === entry.year;

                      return (
                        <div key={entry.year} className="border-b border-gray-200 last:border-b-0">
                          <div
                            className={cn(
                              "px-6 py-5",
                              isExpandedYear && "bg-slate-50/60",
                            )}
                          >
                            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[90px_minmax(0,1fr)_220px]">
                              <button
                                type="button"
                                onClick={() => setSelectedManualYear(entry.year)}
                                className="text-left text-[14px] font-semibold text-gray-900"
                              >
                                {entry.year}
                              </button>

                              <div className="relative">
                                <Input
                                  value={
                                    showFullValue
                                      ? rawValue
                                      : formatCompactNumber(parseNumberInput(rawValue))
                                  }
                                  disabled={isPinnedYear}
                                  onFocus={() => {
                                    setSelectedManualYear(entry.year);
                                    setFocusedAnnualYear(entry.year);
                                    normalizeManualAnnualValue(entry.year, entry.currentValue);
                                  }}
                                  onBlur={() => {
                                    setFocusedAnnualYear(null);
                                    commitManualAnnualValue(entry.year, entry.currentValue);
                                  }}
                                  onChange={(event) =>
                                    setManualAnnualTargets((prev) => ({
                                      ...prev,
                                      [entry.year]: event.target.value,
                                    }))
                                  }
                                  className="h-12 rounded-xl border-gray-200 px-4 pr-14 text-[14px] font-medium"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-gray-400">
                                  {selectedMetric.displayUnitLabel}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  if (isTargetYear) return;

                                  setSelectedManualYear((currentYear) =>
                                    currentYear === entry.year ? null : entry.year,
                                  );
                                }}
                                disabled={isTargetYear}
                                className={cn(
                                  "inline-flex items-center justify-start gap-2 text-[14px] font-medium",
                                  isTargetYear ? "text-gray-400" : "text-[#2b6e8a]",
                                )}
                              >
                                {!isTargetYear && isExpandedYear ? (
                                  <ChevronDown className="h-4 w-4 rotate-180" />
                                ) : !isTargetYear ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : null}
                                {isTargetYear
                                  ? "Monthly locked"
                                  : isExpandedYear
                                    ? "Hide monthly"
                                    : "Show monthly"}
                              </button>
                            </div>

                            {isExpandedYear ? (
                              <div className="mt-5 rounded-[16px] bg-white p-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                  {MONTH_LABELS.map((monthLabel, monthIndex) => {
                                    const monthValue =
                                      manualMonthlyTargets[entry.year]?.[monthIndex] || "";
                                    const showFullMonthlyValue =
                                      focusedMonthlyField?.year === entry.year &&
                                      focusedMonthlyField.monthIndex === monthIndex;

                                    return (
                                      <div key={`${entry.year}-${monthLabel}`}>
                                        <Label className="mb-2 block text-[12px] font-medium text-gray-600">
                                          {monthLabel}
                                        </Label>
                                        <div className="relative">
                                          <Input
                                            value={
                                              showFullMonthlyValue
                                                ? monthValue
                                                : formatCompactNumber(
                                                    parseNumberInput(monthValue),
                                                  )
                                            }
                                            onFocus={() => {
                                              setFocusedMonthlyField({
                                                year: entry.year,
                                                monthIndex,
                                              });
                                              normalizeManualMonthlyValue(
                                                entry.year,
                                                monthIndex,
                                                effectiveAnnualTargets[entry.year] || 0,
                                              );
                                            }}
                                            onBlur={() => {
                                              normalizeManualMonthlyValue(
                                                entry.year,
                                                monthIndex,
                                                effectiveAnnualTargets[entry.year] || 0,
                                              );
                                              setFocusedMonthlyField(null);
                                            }}
                                            onChange={(event) =>
                                              handleManualMonthlyValueChange(
                                                entry.year,
                                                monthIndex,
                                                event.target.value,
                                                effectiveAnnualTargets[entry.year] || 0,
                                              )
                                            }
                                            className="h-12 rounded-xl border-gray-200 px-4 pr-14 text-[14px] font-medium"
                                          />
                                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-gray-400">
                                            {selectedMetric.displayUnitLabel}
                                          </span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[20px] border border-gray-300 px-6 py-5">
                  <div className="mb-4 inline-flex rounded-xl bg-cyan-50 px-3 py-2 text-[14px] font-medium text-[#2a6f88]">
                    Path based on custom yearly checkpoints
                  </div>

                  <div className="h-[420px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData}
                        margin={{ top: 16, right: 12, left: 0, bottom: 24 }}
                      >
                        <defs>
                          <linearGradient id="target-good-zone-step-4" x1="0" y1="0" x2="0" y2="1">
                            {goodDirection === "lower" ? (
                              <>
                                <stop offset="0%" stopColor="#d9f99d" stopOpacity={0.12} />
                                <stop offset="100%" stopColor="#86efac" stopOpacity={0.6} />
                              </>
                            ) : (
                              <>
                                <stop offset="0%" stopColor="#86efac" stopOpacity={0.6} />
                                <stop offset="100%" stopColor="#d9f99d" stopOpacity={0.12} />
                              </>
                            )}
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          stroke="#d9e2ea"
                          strokeDasharray="3 4"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="year"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: "#5b6472", fontSize: 14 }}
                          angle={-45}
                          textAnchor="end"
                          height={70}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          domain={[0, chartAreaCeiling]}
                          tick={{ fill: "#5b6472", fontSize: 14 }}
                          label={{
                            value: "Target path",
                            angle: -90,
                            position: "insideLeft",
                            fill: "#202530",
                            fontSize: 14,
                          }}
                        />
                        <RechartsTooltip
                          formatter={(value: number) => [`${value}`, "Index vs baseline"]}
                          contentStyle={{
                            borderRadius: 16,
                            borderColor: "#d1dae3",
                            fontSize: 14,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          baseValue={goodDirection === "lower" ? 0 : chartAreaCeiling}
                          fill="url(#target-good-zone-step-4)"
                          fillOpacity={1}
                          stroke="none"
                          isAnimationActive={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#1f1f22"
                          strokeWidth={8}
                          dot={(dotProps) => {
                            const isSelectedManualPoint =
                              selectedChartYear && dotProps.payload?.year === selectedChartYear;

                            return (
                              <circle
                                cx={dotProps.cx}
                                cy={dotProps.cy}
                                r={isSelectedManualPoint ? 7 : 5}
                                fill={isSelectedManualPoint ? "#2f86a7" : "#1f1f22"}
                                stroke="#ffffff"
                                strokeWidth={2}
                              />
                            );
                          }}
                          activeDot={{ r: 6 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-8 py-5">
          {step > 1 ? (
            <Button
              variant="outline"
              onClick={() => setStep(step === 4 ? 3 : step === 3 ? 2 : 1)}
              className="h-11 rounded-xl border-gray-300 px-6 text-[14px] font-semibold text-gray-600"
            >
              Go back
            </Button>
          ) : null}
          <Button
            onClick={() => {
              if (step === 1) {
                setStep(2);
                return;
              }

              if (step === 2) {
                setStep(3);
                return;
              }

              if (step === 3 && !waterplanDefinesTargets) {
                setStep(4);
                return;
              }

              handleCreate();
            }}
            disabled={(step === 1 && !canContinueStepOne) || (step > 1 && !canCreateTarget)}
            className="h-11 rounded-xl bg-[#2f86a7] px-6 text-[14px] font-semibold text-white hover:bg-[#256f8b]"
          >
            {step === 1
              ? "Continue next step"
              : step === 2
                ? "Continue next step"
                : step === 3 && !waterplanDefinesTargets
                ? "Continue to yearly targets"
                : "Create target"}
          </Button>
        </div>
      </div>
    </div>
  );
}
