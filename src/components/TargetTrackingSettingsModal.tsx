import { useEffect, useMemo, useState } from "react";
import { BarChart3, CheckSquare, Table2, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type TargetTrackingVisibilitySettings = {
  landing: {
    showMetricLabel: boolean;
    showTargetValue: boolean;
    showChangeVsBaseline: boolean;
    showTargetAchievement: boolean;
  };
  detail: {
    showKeyMetrics: boolean;
    showCharts: boolean;
    showProjectsTable: boolean;
    showScenarioCards: boolean;
    showScenarioProjects: boolean;
    showQuickActions: boolean;
  };
};

type SettingsScope = "company" | "metric";
type SettingsSection = "global" | "charts";
type DetailKey = keyof TargetTrackingVisibilitySettings["detail"];

type MetricOption = {
  id: string;
  name: string;
  metric: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  metricOptions: MetricOption[];
  currentMetricId?: string | null;
  defaultScope?: SettingsScope;
  companySettings: TargetTrackingVisibilitySettings;
  metricOverrides: Record<string, TargetTrackingVisibilitySettings>;
  onSaveCompanySettings: (settings: TargetTrackingVisibilitySettings) => void;
  onSaveMetricOverride: (metricId: string, settings: TargetTrackingVisibilitySettings) => void;
  onClearMetricOverride: (metricId: string) => void;
};

const GLOBAL_GROUPS: Array<{
  title: string;
  description: string;
  items: Array<{
    key: DetailKey;
    label: string;
    description: string;
  }>;
}> = [
  {
    title: "Shared components",
    description: "These settings apply to all target metrics.",
    items: [
      {
        key: "showKeyMetrics",
        label: "Key metrics summary",
        description: "Show the KPI summary cards at the top of each target detail page.",
      },
      {
        key: "showProjectsTable",
        label: "Projects table",
        description: "Show the current-situation projects table for every metric.",
      },
      {
        key: "showScenarioCards",
        label: "Scenario cards",
        description: "Show the scenario overview cards at the top of the scenarios tab.",
      },
      {
        key: "showScenarioProjects",
        label: "Scenario table",
        description: "Show the selected scenario table for every metric.",
      },
      {
        key: "showQuickActions",
        label: "Quick actions",
        description: "Show the quick actions block under the target detail page.",
      },
    ],
  },
];

const CHART_ITEMS: Array<{
  key: DetailKey;
  label: string;
  description: string;
}> = [
  {
    key: "showCharts",
    label: "Scenario charts",
    description: "Controls the chart area that can vary by metric.",
  },
];

function cloneSettings(
  settings: TargetTrackingVisibilitySettings,
): TargetTrackingVisibilitySettings {
  return {
    landing: { ...settings.landing },
    detail: { ...settings.detail },
  };
}

function cloneOverrides(
  overrides: Record<string, TargetTrackingVisibilitySettings>,
): Record<string, TargetTrackingVisibilitySettings> {
  return Object.fromEntries(
    Object.entries(overrides).map(([metricId, settings]) => [
      metricId,
      cloneSettings(settings),
    ]),
  );
}

function applyGlobalPreset(
  base: TargetTrackingVisibilitySettings,
  preset: "essential" | "standard" | "full",
) {
  const next = cloneSettings(base);

  if (preset === "essential") {
    next.detail = {
      ...next.detail,
      showKeyMetrics: true,
      showProjectsTable: true,
      showScenarioCards: false,
      showScenarioProjects: true,
      showQuickActions: false,
    };
  } else if (preset === "standard") {
    next.detail = {
      ...next.detail,
      showKeyMetrics: true,
      showProjectsTable: true,
      showScenarioCards: true,
      showScenarioProjects: true,
      showQuickActions: true,
    };
  } else {
    next.detail = {
      ...next.detail,
      showKeyMetrics: true,
      showProjectsTable: true,
      showScenarioCards: true,
      showScenarioProjects: true,
      showQuickActions: true,
    };
  }

  return next;
}

export function TargetTrackingSettingsModal({
  isOpen,
  onClose,
  metricOptions,
  currentMetricId,
  defaultScope = "company",
  companySettings,
  metricOverrides,
  onSaveCompanySettings,
  onSaveMetricOverride,
  onClearMetricOverride,
}: Props) {
  const [activeSection, setActiveSection] = useState<SettingsSection>("global");
  const [selectedMetricId, setSelectedMetricId] = useState<string>("");
  const [draftCompanySettings, setDraftCompanySettings] =
    useState<TargetTrackingVisibilitySettings>(cloneSettings(companySettings));
  const [draftMetricOverrides, setDraftMetricOverrides] = useState<
    Record<string, TargetTrackingVisibilitySettings>
  >(() => cloneOverrides(metricOverrides));
  const [isGlobalDirty, setIsGlobalDirty] = useState(false);
  const [isChartsDirty, setIsChartsDirty] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const defaultMetricId = currentMetricId ?? metricOptions[0]?.id ?? "";
    setSelectedMetricId(defaultMetricId);
    setActiveSection(defaultScope === "metric" && defaultMetricId ? "charts" : "global");
    setDraftCompanySettings(cloneSettings(companySettings));
    setDraftMetricOverrides(cloneOverrides(metricOverrides));
    setIsGlobalDirty(false);
    setIsChartsDirty(false);
  }, [
    companySettings,
    currentMetricId,
    defaultScope,
    isOpen,
    metricOptions,
    metricOverrides,
  ]);

  const selectedMetric = metricOptions.find((metric) => metric.id === selectedMetricId);

  const metricChartSettings = useMemo(() => {
    if (!selectedMetricId) return cloneSettings(draftCompanySettings);
    return cloneSettings(
      draftMetricOverrides[selectedMetricId] ?? draftCompanySettings,
    );
  }, [draftCompanySettings, draftMetricOverrides, selectedMetricId]);

  const hasMetricOverride = selectedMetricId
    ? Boolean(draftMetricOverrides[selectedMetricId])
    : false;

  const updateGlobalDetailSetting = (key: DetailKey) => {
    setIsGlobalDirty(true);
    setDraftCompanySettings((prev) => ({
      ...cloneSettings(prev),
      detail: {
        ...prev.detail,
        [key]: !prev.detail[key],
      },
    }));
  };

  const updateMetricChartSetting = (key: DetailKey) => {
    if (!selectedMetricId) return;

    setIsChartsDirty(true);
    setDraftMetricOverrides((prev) => {
      const base = cloneSettings(prev[selectedMetricId] ?? draftCompanySettings);
      return {
        ...prev,
        [selectedMetricId]: {
          ...base,
          detail: {
            ...base.detail,
            [key]: !base.detail[key],
          },
        },
      };
    });
  };

  const handleResetMetricOverride = () => {
    if (!selectedMetricId) return;

    setIsChartsDirty(true);
    setDraftMetricOverrides((prev) => {
      const next = { ...prev };
      delete next[selectedMetricId];
      return next;
    });
  };

  const handleSave = () => {
    if (isGlobalDirty) {
      onSaveCompanySettings(draftCompanySettings);
    }

    if (isChartsDirty && selectedMetricId) {
      const override = draftMetricOverrides[selectedMetricId];
      const overrideChartValue = override?.detail.showCharts;
      const companyChartValue = draftCompanySettings.detail.showCharts;

      if (overrideChartValue === undefined || overrideChartValue === companyChartValue) {
        onClearMetricOverride(selectedMetricId);
      } else {
        onSaveMetricOverride(selectedMetricId, override);
      }
    }

    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[960px] gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-gray-200 px-7 py-5">
          <DialogTitle className="text-[24px] font-semibold text-gray-900">
            Target tracking settings
          </DialogTitle>
          <DialogDescription className="text-[14px] text-slate-600">
            Shared components are configured once for every metric. Only scenario charts can be overridden by metric.
          </DialogDescription>
        </DialogHeader>

        <div className="border-b border-gray-200 bg-white px-7 py-4">
          <div className="inline-flex rounded-xl border border-gray-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setActiveSection("global")}
              className={cn(
                "rounded-[10px] px-4 py-2 text-[14px] font-semibold transition-colors",
                activeSection === "global"
                  ? "bg-[#dff1f8] text-[#1e617c] shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              Global settings
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("charts")}
              className={cn(
                "rounded-[10px] px-4 py-2 text-[14px] font-semibold transition-colors",
                activeSection === "charts"
                  ? "bg-[#dff1f8] text-[#1e617c] shadow-sm"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              Charts by metric
            </button>
          </div>
        </div>

        <div className="max-h-[78vh] overflow-y-auto bg-slate-50/60 px-7 py-6">
          {activeSection === "global" ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[18px] font-semibold text-gray-900">
                      <Table2 className="h-5 w-5 text-slate-500" />
                      Global settings
                    </div>
                    <p className="mt-1 text-[13px] text-slate-600">
                      These settings apply to all metrics. Tables and KPI blocks cannot vary by metric.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(["essential", "standard", "full"] as const).map((preset) => (
                      <Button
                        key={preset}
                        type="button"
                        variant="outline"
                        className="h-9 rounded-xl border-gray-200 px-3 text-[13px]"
                        onClick={() => {
                          setIsGlobalDirty(true);
                          setDraftCompanySettings((prev) => applyGlobalPreset(prev, preset));
                        }}
                      >
                        <CheckSquare className="mr-2 h-4 w-4" />
                        {preset === "essential"
                          ? "Essential"
                          : preset === "standard"
                            ? "Standard"
                            : "Full"}
                      </Button>
                    ))}
                  </div>
                </div>
              </section>

              {GLOBAL_GROUPS.map((group) => (
                <section
                  key={group.title}
                  className="rounded-2xl border border-gray-200 bg-white p-5"
                >
                  <div className="text-[15px] font-semibold text-gray-900">{group.title}</div>
                  <p className="mt-1 text-[13px] text-slate-600">{group.description}</p>

                  <div className="mt-4 space-y-3">
                    {group.items.map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 px-4 py-3 hover:bg-gray-50"
                      >
                        <Checkbox
                          checked={draftCompanySettings.detail[item.key]}
                          onCheckedChange={() => updateGlobalDetailSetting(item.key)}
                          className="mt-0.5"
                        />
                        <div>
                          <div className="text-[14px] font-medium text-gray-900">{item.label}</div>
                          <div className="mt-1 text-[12px] leading-5 text-slate-500">
                            {item.description}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex items-center gap-2 text-[18px] font-semibold text-gray-900">
                  <BarChart3 className="h-5 w-5 text-slate-500" />
                  Charts by metric
                </div>
                <p className="mt-1 text-[13px] text-slate-600">
                  Use one default for all metrics, then override only the metrics that need different charts.
                </p>
              </section>

              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="text-[15px] font-semibold text-gray-900">Default charts for all metrics</div>
                <p className="mt-1 text-[13px] text-slate-600">
                  This is the starting point. Metrics inherit this unless you create a chart override below.
                </p>

                <div className="mt-4 space-y-3">
                  {CHART_ITEMS.map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 px-4 py-3 hover:bg-gray-50"
                    >
                      <Checkbox
                        checked={draftCompanySettings.detail[item.key]}
                        onCheckedChange={() => updateGlobalDetailSetting(item.key)}
                        className="mt-0.5"
                      />
                      <div>
                        <div className="text-[14px] font-medium text-gray-900">{item.label}</div>
                        <div className="mt-1 text-[12px] leading-5 text-slate-500">
                          {item.description}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
                      <Target className="h-4 w-4 text-slate-500" />
                      Override one metric
                    </div>
                    <p className="mt-1 text-[13px] text-slate-600">
                      Only chart visibility is overridden here. All tables and KPI blocks remain global.
                    </p>
                  </div>

                  <div className="w-full max-w-[360px]">
                    <div className="mb-2 text-[13px] font-medium text-gray-700">Target metric</div>
                    <Select value={selectedMetricId} onValueChange={setSelectedMetricId}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-300 text-[14px]">
                        <SelectValue placeholder="Select a target metric" />
                      </SelectTrigger>
                      <SelectContent>
                        {metricOptions.map((metric) => (
                          <SelectItem key={metric.id} value={metric.id}>
                            {metric.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedMetricId ? (
                  <>
                    <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
                      {hasMetricOverride
                        ? `This metric has a custom chart override${selectedMetric ? ` for ${selectedMetric.name}` : ""}.`
                        : `This metric is currently inheriting the all-metrics chart settings${selectedMetric ? ` for ${selectedMetric.name}` : ""}.`}
                    </div>

                    <div className="mt-4 space-y-3">
                      {CHART_ITEMS.map((item) => (
                        <label
                          key={item.key}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 px-4 py-3 hover:bg-gray-50"
                        >
                          <Checkbox
                            checked={metricChartSettings.detail[item.key]}
                            onCheckedChange={() => updateMetricChartSetting(item.key)}
                            className="mt-0.5"
                          />
                          <div>
                            <div className="text-[14px] font-medium text-gray-900">{item.label}</div>
                            <div className="mt-1 text-[12px] leading-5 text-slate-500">
                              {item.description}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-start">
                      <Button
                        type="button"
                        variant="ghost"
                        className="px-0 text-[#3F6EE8] hover:bg-transparent hover:text-[#345FD4]"
                        onClick={handleResetMetricOverride}
                      >
                        Reset this metric to all-metrics charts
                      </Button>
                    </div>
                  </>
                ) : null}
              </section>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-gray-200 px-7 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            className="bg-[#3F6EE8] text-white hover:bg-[#345FD4]"
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
