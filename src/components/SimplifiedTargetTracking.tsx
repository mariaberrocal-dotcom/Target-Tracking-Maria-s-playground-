import { useMemo, useRef, useState, useEffect, useCallback, type ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Droplets,
  Leaf,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  Target,
  Zap,
  Plus,
  AlertCircle,
  Search,
  Check,
  Filter,
  X,
  Play,
  PlayCircle,
  ArrowLeft,
  Info,
  Pencil,
  BarChart3,
  Calculator,
  Eye,
  Settings2,
  Calendar,
  ZapOff,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  DollarSign,
  History,
  LayoutGrid,
  List,
  EyeOff,
  ShieldAlert,
  Wand2
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { SmartNumber } from "@/components/SmartNumber";
import { Switch } from "@/components/ui/switch";
import { ScenarioImpact } from "@/components/TargetScenariosMetrics";
import { TargetEvolutionChart } from "@/components/TargetEvolutionChart";
import { TargetProjectsTable } from "@/components/TargetProjectsTable";
import { ProjectsDatabase } from "@/components/ProjectsDatabase";
import { TargetPicker } from "@/components/TargetPicker";
import { ScenarioComparison } from "@/components/ScenarioComparison";
import { ScenarioBuilder } from "@/components/ScenarioBuilder";
import { ProjectCreationWizard } from "@/components/ProjectCreationWizard";
import { WURTargetCalculator } from "@/components/WURTargetCalculator";
import {
  TargetCreationWizard,
  type TargetGoodDirection,
  type TargetCreationPayload,
} from "@/components/TargetCreationWizard";
import {
  TargetTrackingSettingsModal,
  type TargetTrackingVisibilitySettings,
} from "@/components/TargetTrackingSettingsModal";
import { useSite } from "@/contexts/SiteContext";

interface SiteBreakdown {
  id: string;
  name: string;
  hasTarget: boolean;
  targetValue: string;
  productionValue: string;
  consumptionValue: string;
  status: "on-track" | "off-track";
  projectedAchievement: number;
}

interface TargetData {
  id: string;
  type: "water" | "carbon";
  name: string;
  metric: string;
  /** Display string for the target value (used elsewhere in the UI). */
  targetValue: string;
  /** Baseline value for calculations (e.g. 2019). */
  baselineValue: number;
  /** Target value for calculations (e.g. 2030). */
  targetValueNumeric: number;
  /** Unit label used in the target metrics (e.g. WUR, tCO2). */
  scoreUnitLabel: string;
  goodDirection: TargetGoodDirection;
  status: "on-track" | "off-track";
  year: number;
  /** Platform mental model: % of goal achieved (can exceed 100). */
  projectedAchievement: number;
  /** Kept for legacy UI; no longer shown in the redesigned metrics. */
  progressSoFar: number;
  sites: SiteBreakdown[];
}

const DEFAULT_TARGET_TRACKING_VISIBILITY_SETTINGS: TargetTrackingVisibilitySettings = {
  landing: {
    showMetricLabel: true,
    showTargetValue: true,
    showChangeVsBaseline: true,
    showTargetAchievement: true,
  },
  detail: {
    showKeyMetrics: true,
    showCharts: true,
    showProjectsTable: true,
    showScenarioCards: true,
    showScenarioProjects: true,
    showQuickActions: true,
  },
};


function computeForecastFromGoalAchievementPct({
  target,
  goalAchievementPct,
  goodDirection,
}: {
  target: number;
  goalAchievementPct: number;
  goodDirection: TargetGoodDirection;
}) {
  const ratio = goalAchievementPct / 100;
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return goodDirection === "lower" ? target * 2 : 0;
  }

  return goodDirection === "lower" ? target / ratio : target * ratio;
}

function computePhysicalChangePct({ baseline, forecast }: { baseline: number; forecast: number }) {
  if (baseline === 0) return 0;
  return ((forecast - baseline) / baseline) * 100;
}

function computeGoalAchievementPctFromForecast({
  target,
  forecast,
  goodDirection,
}: {
  target: number;
  forecast: number;
  goodDirection: TargetGoodDirection;
}) {
  if (target === 0) return 0;
  if (goodDirection === "lower") {
    if (forecast <= 0) return 200;
    return (target / forecast) * 100;
  }

  return (forecast / target) * 100;
}

function isOnTrackForTarget({
  forecast,
  target,
  goodDirection,
}: {
  forecast: number;
  target: number;
  goodDirection: TargetGoodDirection;
}) {
  return goodDirection === "lower" ? forecast <= target : forecast >= target;
}

function computeRemainingGapToTarget({
  forecast,
  target,
  goodDirection,
}: {
  forecast: number;
  target: number;
  goodDirection: TargetGoodDirection;
}) {
  return goodDirection === "lower"
    ? Math.max(0, forecast - target)
    : Math.max(0, target - forecast);
}

interface Project {
  id: string;
  name: string;
  description: string;
  impact: string; // e.g., "5%" or "1,200 m3"
  impactValue: number; // numeric value for calculations (percentage or absolute depending on metric)
  absoluteImpact: number; // absolute value for calculations (e.g. m3)
  capex: number; // in dollars
  timeline: string; // e.g., "2024 - 2026"
  status: "Draft" | "Active" | "Completed";
  type: "water" | "carbon";
  siteId?: string;
  siteName?: string;
  startDate?: string;
  costPerUnit?: number;
  isActiveInScenario?: boolean;
  relevantTargetIds?: string[];
  provenance?: {
    siteId: string;
    siteName: string;
    siteScenarioId: string;
    siteScenarioName: string;
    linkType: "live" | "snapshot";
  };
}

interface Scenario {
  id: string;
  name: string;
  description: string;
  isBaseline: boolean;
  projects: Project[];
  projectedAchievement: number;
  status: string;
  source?: "projects" | "site-scenarios";
  liveLink?: boolean;
  selectedSiteScenarioIds?: string[];
  selectedSiteScenariosBySite?: Record<string, string | null>;
}

type WizardCompositionMode = "projects" | "site-scenarios";

type AvailableSite = {
  id: string;
  name: string;
};

type ChildSiteScenario = {
  id: string;
  siteId: string;
  siteName: string;
  name: string;
  updated: string;
  projects: Project[];
  impact: { value: number; unit: string };
  waterEfficiencyStatus?: "on-track" | "off-track";
  waterEfficiencyAchievementPct?: number;
};

const WATER_EFFICIENCY_SITE_SCENARIO_SITE_IDS = new Set([
  "asgard",
  "nix",
  "contraxia",
  "pluto",
  "morag",
  "rome",
  "xandar",
  "knowhere",
  "vormir",
  "titan",
  "ego",
  "hala",
  "sakaar",
  "zen-whoberi",
  "nidavellir",
  "jotunheim",
  "muspelheim",
  "alfheim",
  "vanaheim",
  "helheim",
]);

const EXTRA_WATER_EFFICIENCY_SCENARIO_LABELS_BY_SITE: Record<string, string[]> = {
  asgard: [
    "Closed-Loop Reuse Expansion",
    "Production-Normalized Savings Push",
    "Zero-Loss Ambition Track",
  ],
  nix: [
    "Leak Elimination Sprint",
    "Cooling Systems Performance Plan",
  ],
  contraxia: [
    "Process Reconfiguration Program",
    "Water Balance Stabilization",
    "Advanced Recovery Blueprint",
  ],
};

function getScenarioUpdatedDate(seed: number, offsetDays: number) {
  const base = new Date(2025, 1, 10 + offsetDays + (seed % 10));
  return base.toISOString().slice(0, 10);
}

function buildSyntheticWaterProjectsForSite(
  site: AvailableSite,
  siteIndex: number,
): Project[] {
  const baseAbsoluteImpact = 420 + siteIndex * 18;

  return [
    {
      id: `dummy-water-eff-${site.id}-leaks`,
      name: "Network leak sweep",
      description:
        "Quarterly leak audits and pressure tuning across utility lines.",
      impact: `${(1.9 + (siteIndex % 4) * 0.4).toFixed(1)}%`,
      impactValue: 1.9 + (siteIndex % 4) * 0.4,
      absoluteImpact: baseAbsoluteImpact,
      capex: 70000 + siteIndex * 2500,
      timeline: "2026 - 2027",
      status: "Draft",
      type: "water",
      siteId: site.id,
      siteName: site.name,
      startDate: "2026-04-01",
      costPerUnit: 120 + siteIndex * 2,
      relevantTargetIds: ["water-efficiency"],
    },
    {
      id: `dummy-water-eff-${site.id}-cooling`,
      name: "Cooling optimization package",
      description:
        "Improve cooling tower cycles and automate blowdown control.",
      impact: `${(2.3 + (siteIndex % 5) * 0.3).toFixed(1)}%`,
      impactValue: 2.3 + (siteIndex % 5) * 0.3,
      absoluteImpact: baseAbsoluteImpact + 180,
      capex: 95000 + siteIndex * 3000,
      timeline: "2026 - 2028",
      status: "Draft",
      type: "water",
      siteId: site.id,
      siteName: site.name,
      startDate: "2026-06-10",
      costPerUnit: 140 + siteIndex * 1.8,
      relevantTargetIds: ["water-efficiency"],
    },
    {
      id: `dummy-water-eff-${site.id}-reuse`,
      name: "Reuse line expansion",
      description:
        "Add reuse loops for non-contact process water in support utilities.",
      impact: `${(2.7 + (siteIndex % 3) * 0.5).toFixed(1)}%`,
      impactValue: 2.7 + (siteIndex % 3) * 0.5,
      absoluteImpact: baseAbsoluteImpact + 340,
      capex: 140000 + siteIndex * 3500,
      timeline: "2027 - 2028",
      status: "Draft",
      type: "water",
      siteId: site.id,
      siteName: site.name,
      startDate: "2027-01-18",
      costPerUnit: 165 + siteIndex * 2.1,
      relevantTargetIds: ["water-efficiency"],
    },
  ];
}

function buildChildSiteScenariosBySiteId({
  availableProjects,
  availableSites,
  targetCategory,
  targetId,
}: {
  availableProjects: Project[];
  availableSites: AvailableSite[];
  targetCategory: "water" | "carbon";
  targetId: string;
}) {
  const relevantProjects = availableProjects.filter(
    (project) => project.type === targetCategory,
  );
  const bySite: Record<string, ChildSiteScenario[]> = {};

  if (targetId === "water-efficiency") {
    const relevantWaterProjects = relevantProjects.filter((project) =>
      project.relevantTargetIds?.includes("water-efficiency"),
    );

    availableSites.forEach((site, siteIndex) => {
      if (!WATER_EFFICIENCY_SITE_SCENARIO_SITE_IDS.has(site.id)) {
        bySite[site.id] = [];
        return;
      }

      const siteWaterProjects = relevantWaterProjects.filter(
        (project) => project.siteId === site.id,
      );
      const projectPool =
        siteWaterProjects.length > 0
          ? siteWaterProjects
          : buildSyntheticWaterProjectsForSite(site, siteIndex);
      const baseScenarioLabels =
        siteIndex % 3 === 0
          ? [
              "Quick Wins Program",
              "Balanced Efficiency Plan",
              "Transformative Retrofit Plan",
            ]
          : ["Quick Wins Program", "Balanced Efficiency Plan"];
      const extraScenarioLabels =
        EXTRA_WATER_EFFICIENCY_SCENARIO_LABELS_BY_SITE[site.id] || [];
      const scenarioLabels = [...baseScenarioLabels, ...extraScenarioLabels];
      const projectWindows: Array<[number, number]> = [
        [0, 2],
        [0, 3],
        [1, 4],
        [0, 4],
        [1, 5],
        [2, 6],
      ];

      const generatedScenarios: ChildSiteScenario[] = Array.from(
        { length: scenarioLabels.length },
        (_, scenarioIndex) => {
          const [windowStart, windowEnd] =
            projectWindows[scenarioIndex % projectWindows.length];
          const scenarioProjects = projectPool.slice(
            Math.min(windowStart, projectPool.length),
            Math.min(windowEnd, projectPool.length),
          );
          const normalizedProjects =
            scenarioProjects.length > 0
              ? scenarioProjects
              : projectPool.slice(0, 1);
          const achievementPct =
            88 + ((siteIndex * 11 + scenarioIndex * 13) % 31);
          const waterEfficiencyStatus =
            achievementPct >= 100 ? "on-track" : "off-track";
          const scenarioLabel =
            scenarioLabels[scenarioIndex] || `Scenario ${scenarioIndex + 1}`;

          return {
            id: `child_scn_${site.id}_${scenarioIndex + 1}`,
            siteId: site.id,
            siteName: site.name,
            name: `${scenarioLabel} — ${site.name}`,
            updated: getScenarioUpdatedDate(siteIndex, scenarioIndex * 8),
            projects: normalizedProjects,
            impact: {
              value: normalizedProjects.reduce(
                (sum, project) => sum + (project.absoluteImpact || 0),
                0,
              ),
              unit: "m³",
            },
            waterEfficiencyStatus,
            waterEfficiencyAchievementPct: achievementPct,
          };
        },
      );

      bySite[site.id] = generatedScenarios.sort((a, b) =>
        a.updated < b.updated ? 1 : -1,
      );
    });

    return bySite;
  }

  availableSites.forEach((site, idx) => {
    const projectsForSite = relevantProjects.filter(
      (project) => project.siteId === site.id,
    );
    const shouldHaveScenarios = projectsForSite.length > 0 && idx % 5 !== 0;

    if (!shouldHaveScenarios) {
      bySite[site.id] = [];
      return;
    }

    const top = projectsForSite.slice(0, 3);
    const alt = projectsForSite.slice(3, 6);

    const scenarioA: ChildSiteScenario = {
      id: `child_scn_${site.id}_a`,
      siteId: site.id,
      siteName: site.name,
      name: "Site plan — Core initiatives",
      updated: getScenarioUpdatedDate(idx, 0),
      projects: top,
      impact: {
        value: top.reduce((sum, project) => sum + (project.absoluteImpact || 0), 0),
        unit: "m³",
      },
    };

    const scenarioB: ChildSiteScenario | null = alt.length
      ? {
          id: `child_scn_${site.id}_b`,
          siteId: site.id,
          siteName: site.name,
          name: "Site plan — Extended rollout",
          updated: getScenarioUpdatedDate(idx, 12),
          projects: alt,
          impact: {
            value: alt.reduce((sum, project) => sum + (project.absoluteImpact || 0), 0),
            unit: "m³",
          },
        }
      : null;

    bySite[site.id] = scenarioB ? [scenarioB, scenarioA] : [scenarioA];
  });

  return bySite;
}

function deriveProjectsFromSelectedSiteScenarios({
  availableSites,
  childSiteScenariosBySiteId,
  selectedSiteScenariosBySite,
  targetId,
}: {
  availableSites: AvailableSite[];
  childSiteScenariosBySiteId: Record<string, ChildSiteScenario[]>;
  selectedSiteScenariosBySite: Record<string, string | null>;
  targetId: string;
}) {
  const selectedScenarios: ChildSiteScenario[] = [];

  for (const site of availableSites) {
    const selectedId = selectedSiteScenariosBySite[site.id];
    if (!selectedId) continue;
    const match = (childSiteScenariosBySiteId[site.id] || []).find(
      (scenario) => scenario.id === selectedId,
    );
    if (match) selectedScenarios.push(match);
  }

  const projectMap = new Map<string, Project>();

  for (const scenario of selectedScenarios) {
    for (const project of scenario.projects) {
      const isRelevant = project.relevantTargetIds?.includes(targetId);
      if (!isRelevant) continue;

      projectMap.set(project.id, {
        ...project,
        isActiveInScenario: true,
        provenance: {
          siteId: scenario.siteId,
          siteName: scenario.siteName,
          siteScenarioId: scenario.id,
          siteScenarioName: scenario.name,
          linkType: "live",
        },
      });
    }
  }

  return Array.from(projectMap.values());
}

function computeProjectedAchievementFromProjects(projects: Project[]) {
  const activeProjectImpact = projects.reduce(
    (sum, project) =>
      project.isActiveInScenario ? sum + (Number(project.impactValue) || 0) : sum,
    0,
  );
  const baselineAchievement = 80; // mock base
  return Math.min(100, baselineAchievement + Math.round(activeProjectImpact * 2));
}

function summarizeLiveLinkedScenarioChange({
  storedScenario,
  resolvedScenario,
}: {
  storedScenario: Scenario;
  resolvedScenario: Scenario;
}) {
  if (
    storedScenario.isBaseline ||
    storedScenario.source !== "site-scenarios" ||
    !storedScenario.liveLink
  ) {
    return null;
  }

  const storedActiveIds = new Set(
    storedScenario.projects
      .filter((project) => project.isActiveInScenario)
      .map((project) => project.id),
  );
  const resolvedActiveIds = new Set(
    resolvedScenario.projects
      .filter((project) => project.isActiveInScenario)
      .map((project) => project.id),
  );
  const storedActiveById = new Map(
    storedScenario.projects
      .filter((project) => project.isActiveInScenario)
      .map((project) => [project.id, project] as const),
  );
  const resolvedActiveById = new Map(
    resolvedScenario.projects
      .filter((project) => project.isActiveInScenario)
      .map((project) => [project.id, project] as const),
  );

  let addedCount = 0;
  for (const id of resolvedActiveIds) {
    if (!storedActiveIds.has(id)) addedCount += 1;
  }

  let removedCount = 0;
  for (const id of storedActiveIds) {
    if (!resolvedActiveIds.has(id)) removedCount += 1;
  }

  let updatedCount = 0;
  for (const id of resolvedActiveIds) {
    if (!storedActiveIds.has(id)) continue;
    const storedProject = storedActiveById.get(id);
    const resolvedProject = resolvedActiveById.get(id);
    if (!storedProject || !resolvedProject) continue;

    const isChanged =
      Number(storedProject.impactValue || 0) !==
        Number(resolvedProject.impactValue || 0) ||
      Number(storedProject.absoluteImpact || 0) !==
        Number(resolvedProject.absoluteImpact || 0) ||
      Number(storedProject.capex || 0) !== Number(resolvedProject.capex || 0);
    if (isChanged) updatedCount += 1;
  }

  const previousAchievement = Number(storedScenario.projectedAchievement || 0);
  const nextAchievement = Number(resolvedScenario.projectedAchievement || 0);
  const achievementDelta = Number((nextAchievement - previousAchievement).toFixed(1));
  const statusChanged =
    (previousAchievement >= 100 ? "on-track" : "off-track") !==
    (nextAchievement >= 100 ? "on-track" : "off-track");

  const hasChanges =
    addedCount > 0 ||
    removedCount > 0 ||
    updatedCount > 0 ||
    achievementDelta !== 0 ||
    statusChanged;
  if (!hasChanges) return null;

  return {
    addedCount,
    removedCount,
    updatedCount,
    previousAchievement,
    nextAchievement,
    achievementDelta,
    statusChanged,
  };
}

function buildLiveLinkedResolvedSignature(resolvedScenario: Scenario) {
  const activeProjectSignature = resolvedScenario.projects
    .filter((project) => project.isActiveInScenario)
    .map((project) => {
      const impact = Number(project.impactValue || 0).toFixed(4);
      const absoluteImpact = Number(project.absoluteImpact || 0).toFixed(2);
      const capex = Number(project.capex || 0).toFixed(2);
      return `${project.id}:${impact}:${absoluteImpact}:${capex}`;
    })
    .sort()
    .join("|");
  const achievement = Number(resolvedScenario.projectedAchievement || 0).toFixed(2);
  const status = resolvedScenario.projectedAchievement >= 100 ? "on-track" : "off-track";

  return `${achievement}::${status}::${activeProjectSignature}`;
}

type LiveLinkedScenarioChangeSummary = NonNullable<
  ReturnType<typeof summarizeLiveLinkedScenarioChange>
>;
type LiveLinkedScenarioChangeNotification = LiveLinkedScenarioChangeSummary & {
  signature: string;
};

const ScenarioWizard = ({
  isOpen,
  onClose,
  targetId,
  targetName,
  targetCategory,
  onSave,
  availableProjects,
  initialScenario,
  canSelectSiteScenarios = false,
  availableSites = [],
  forcedCompositionMode,
}: {
  isOpen: boolean;
  onClose: () => void;
  targetId: string;
  targetName: string;
  targetCategory: "water" | "carbon";
  onSave: (scenario: Scenario) => void;
  availableProjects: Project[];
  initialScenario?: Scenario;
  canSelectSiteScenarios?: boolean;
  availableSites?: AvailableSite[];
  forcedCompositionMode?: WizardCompositionMode;
}) => {
  const [scenarioName, setScenarioName] = useState(initialScenario?.name || "");
  const [showOnlyRelevant, setShowOnlyRelevant] = useState(true);

  const consolidationEnabled = canSelectSiteScenarios && availableSites.length > 0;
  const effectiveForcedCompositionMode =
    forcedCompositionMode === "site-scenarios" && !consolidationEnabled
      ? undefined
      : forcedCompositionMode;

  const [compositionMode, setCompositionMode] = useState<WizardCompositionMode>(
    effectiveForcedCompositionMode
      ? effectiveForcedCompositionMode
      : initialScenario?.source === "site-scenarios" && consolidationEnabled
      ? "site-scenarios"
      : consolidationEnabled
        ? "site-scenarios"
        : "projects",
  );

  const [projectsModeProjects, setProjectsModeProjects] = useState<Project[]>(
    initialScenario?.source === "projects"
      ? initialScenario.projects
      : availableProjects
          .filter((p) => p.type === targetCategory)
          .map((p) => ({ ...p, isActiveInScenario: false })),
  );

  const [siteScenarioSelections, setSiteScenarioSelections] = useState<
    Record<string, string | null>
  >(initialScenario?.selectedSiteScenariosBySite || {});
  const [siteScenarioStep, setSiteScenarioStep] = useState<1 | 2>(1);

  const [visibleFields, setVisibleFields] = useState({
    site: true,
    tag: true,
    phase: true,
    impact: true,
    totalCost: true,
    costPerM3: true,
    startDate: true,
  });

  const toggleField = (field: keyof typeof visibleFields) => {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const getCostTag = (cost?: number) => {
    if (!cost) return null;
    if (cost > 500)
      return { label: "High", color: "text-red-700 bg-red-50 border-red-100" };
    if (cost > 100)
      return {
        label: "Medium",
        color: "text-orange-700 bg-orange-50 border-orange-100",
      };
    return { label: "Low", color: "text-green-700 bg-green-50 border-green-100" };
  };

  const childSiteScenariosBySiteId = useMemo(() => {
    if (!consolidationEnabled) return {} as Record<string, ChildSiteScenario[]>;
    return buildChildSiteScenariosBySiteId({
      availableProjects,
      availableSites,
      targetCategory,
      targetId,
    });
  }, [
    availableProjects,
    availableSites,
    consolidationEnabled,
    targetCategory,
    targetId,
  ]);

  const selectedSiteScenarioIds = useMemo(
    () => Object.values(siteScenarioSelections).filter(Boolean) as string[],
    [siteScenarioSelections],
  );

  const siteScenarioAllRows = useMemo(() => {
    return availableSites
      .map((site) => {
        const options = (childSiteScenariosBySiteId[site.id] || [])
          .slice()
          .sort((a, b) => (a.updated < b.updated ? 1 : -1));
        const selectedId = siteScenarioSelections[site.id] ?? null;
        const needsAction = options.length === 0 || !selectedId;

        return {
          site,
          options,
          selectedId,
          needsAction,
        };
      })
      .sort((a, b) => {
        const aHasScenarios = a.options.length > 0;
        const bHasScenarios = b.options.length > 0;
        if (aHasScenarios !== bHasScenarios) return aHasScenarios ? -1 : 1;
        return a.site.name.localeCompare(b.site.name);
      });
  }, [
    availableSites,
    childSiteScenariosBySiteId,
    siteScenarioSelections,
  ]);

  const siteScenarioRows = siteScenarioAllRows;
  const selectedSiteScenarioSummaries = useMemo(() => {
    return siteScenarioRows
      .map((row) => {
        if (!row.selectedId) return null;
        const selectedScenario = row.options.find(
          (scenario) => scenario.id === row.selectedId,
        );
        if (!selectedScenario) return null;

        return {
          site: row.site,
          scenario: selectedScenario,
        };
      })
      .filter(Boolean) as Array<{
      site: AvailableSite;
      scenario: ChildSiteScenario;
    }>;
  }, [siteScenarioRows]);

  const derivedProjectsFromSiteScenarios = useMemo(() => {
    if (!consolidationEnabled) return [] as Project[];
    return deriveProjectsFromSelectedSiteScenarios({
      availableSites,
      childSiteScenariosBySiteId,
      selectedSiteScenariosBySite: siteScenarioSelections,
      targetId,
    });
  }, [
    availableSites,
    childSiteScenariosBySiteId,
    consolidationEnabled,
    siteScenarioSelections,
    targetId,
  ]);

  const scenarioProjects: Project[] =
    compositionMode === "projects"
      ? projectsModeProjects
      : derivedProjectsFromSiteScenarios;

  useEffect(() => {
    if (!isOpen) return;
    setSiteScenarioStep(1);

    if (initialScenario) {
      setScenarioName(initialScenario.name);

      const nextMode: WizardCompositionMode =
        effectiveForcedCompositionMode
          ? effectiveForcedCompositionMode
          : initialScenario.source === "site-scenarios" && consolidationEnabled
            ? "site-scenarios"
            : consolidationEnabled
              ? "site-scenarios"
              : "projects";

      setCompositionMode(nextMode);

      if (nextMode === "site-scenarios") {
        setSiteScenarioSelections(initialScenario.selectedSiteScenariosBySite || {});
        setProjectsModeProjects(
          availableProjects
            .filter((p) => p.type === targetCategory)
            .map((p) => ({ ...p, isActiveInScenario: false })),
        );
      } else {
        setProjectsModeProjects(initialScenario.projects);
        setSiteScenarioSelections({});
      }

      return;
    }

    setScenarioName("");
    setCompositionMode(
      effectiveForcedCompositionMode ||
        (consolidationEnabled ? "site-scenarios" : "projects"),
    );
    setProjectsModeProjects(
      availableProjects
        .filter((p) => p.type === targetCategory)
        .map((p) => ({ ...p, isActiveInScenario: false })),
    );
    setSiteScenarioSelections({});
  }, [
    availableProjects,
    consolidationEnabled,
    effectiveForcedCompositionMode,
    initialScenario,
    isOpen,
    targetCategory,
  ]);

  useEffect(() => {
    if (compositionMode !== "site-scenarios") {
      setSiteScenarioStep(1);
    }
  }, [compositionMode]);

  const toggleProject = (projectId: string) => {
    if (compositionMode !== "projects") return;

    setProjectsModeProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, isActiveInScenario: !p.isActiveInScenario }
          : p,
      ),
    );
  };

  const projectedAchievement = computeProjectedAchievementFromProjects(
    scenarioProjects,
  );
  const expectedImpact = scenarioProjects
    .filter((p) => p.isActiveInScenario)
    .reduce((sum, p) => sum + p.absoluteImpact, 0);
  const totalCapex = scenarioProjects
    .filter((p) => p.isActiveInScenario)
    .reduce((sum, p) => sum + p.capex, 0);
  const efficiency = expectedImpact > 0 ? totalCapex / expectedImpact : 0;

  const canSave =
    compositionMode === "projects"
      ? scenarioProjects.some((p) => p.isActiveInScenario)
      : selectedSiteScenarioIds.length > 0;
  const isSiteScenarioFlow = compositionMode === "site-scenarios" && consolidationEnabled;
  const canGoToSiteScenarioSummary =
    selectedSiteScenarioSummaries.length > 0;
  const showSaveAction = compositionMode === "projects" || siteScenarioStep === 2;

  const handleSaveScenario = () => {
    onSave({
      id: initialScenario?.id || `scenario-${Date.now()}`,
      name: scenarioName || "New Scenario",
      description:
        compositionMode === "site-scenarios"
          ? "Consolidated scenario built from child site scenarios"
          : "Custom modeled scenario",
      isBaseline: false,
      projects: scenarioProjects,
      projectedAchievement,
      status: projectedAchievement >= 100 ? "on-track" : "off-track",
      source: compositionMode,
      liveLink: compositionMode === "site-scenarios",
      selectedSiteScenarioIds:
        compositionMode === "site-scenarios"
          ? selectedSiteScenarioIds
          : undefined,
      selectedSiteScenariosBySite:
        compositionMode === "site-scenarios"
          ? siteScenarioSelections
          : undefined,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center animate-in fade-in duration-300">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-6xl h-[90vh] bg-gray-50 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
        {/* Header */}
        <div className="p-6 bg-white border-b border-gray-100 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="p-3 bg-blue-50 rounded-2xl text-[#3F6EE8] shrink-0">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-gray-900">Scenario Modeling Wizard</h2>
              <p className="text-sm text-gray-500">
                Target: <span className="font-semibold text-[#3F6EE8]">{targetName}</span>
              </p>
              {isSiteScenarioFlow && (
                <p className="mt-1 text-xs font-semibold text-gray-500">
                  Step {siteScenarioStep} of 2{" "}
                  {siteScenarioStep === 1 ? "· Select site scenarios" : "· Review summary"}
                </p>
              )}

              {consolidationEnabled && !effectiveForcedCompositionMode && (
                <Tabs
                  value={compositionMode}
                  onValueChange={(value) =>
                    setCompositionMode(value as WizardCompositionMode)
                  }
                  className="mt-3"
                >
                  <TabsList className="inline-flex w-full justify-start gap-8 rounded-none border-b border-gray-200 bg-transparent p-0 h-auto shadow-none">
                    <TabsTrigger
                      value="site-scenarios"
                      className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-xs font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
                    >
                      Use site scenarios
                    </TabsTrigger>
                    <TabsTrigger
                      value="projects"
                      className="rounded-none border-b-2 border-transparent px-0 pb-2 pt-1 text-xs font-semibold text-gray-500 transition-colors hover:text-gray-700 data-[state=active]:border-[#3F6EE8] data-[state=active]:text-gray-900"
                    >
                      Pick projects
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <input
              type="text"
              placeholder="Scenario Name (e.g. Aggressive Reduction)"
              className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
            />
            <Button variant="outline" onClick={onClose} className="rounded-xl px-6">
              Cancel
            </Button>
            {isSiteScenarioFlow && siteScenarioStep === 2 ? (
              <Button
                variant="outline"
                onClick={() => setSiteScenarioStep(1)}
                className="rounded-xl px-6"
              >
                Back
              </Button>
            ) : null}
            {!showSaveAction && isSiteScenarioFlow ? (
              <Button
                className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white rounded-xl px-8 font-bold"
                disabled={!canGoToSiteScenarioSummary}
                onClick={() => setSiteScenarioStep(2)}
              >
                Next
              </Button>
            ) : null}
            {showSaveAction ? (
              <Button
                className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white rounded-xl px-8 font-bold"
                disabled={!canSave}
                onClick={handleSaveScenario}
              >
                Save Scenario
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
            <MetricCard
              title="Completion"
              value={<SmartNumber value={projectedAchievement} variant="percent" />}
              status={{
                label: projectedAchievement >= 100 ? "On track" : "Off track",
                type: projectedAchievement >= 100 ? "on-track" : "off-track",
              }}
            />
            <MetricCard title="Target Value by 2030" value={<SmartNumber value={30000} />} unit="m³" />
            <MetricCard title="Expected Impact by 2030" value={<SmartNumber value={expectedImpact} />} unit="m³" />
            <MetricCard title="CAPEx / Expected impact" value={<SmartNumber value={efficiency} />} unit="$/m³" />
            <MetricCard
              title="Total CAPEx"
              value={(
                <span>
                  $<SmartNumber value={totalCapex / 1000} />k
                </span>
              )}
            />
          </div>

          <div className="grid grid-cols-1 gap-8">
            {compositionMode === "site-scenarios" &&
              consolidationEnabled &&
              siteScenarioStep === 1 && (
              <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-gray-700">
                    <div className="font-bold text-gray-900">
                      Select one Scenario per Site
                    </div>
                    <div className="mt-1">
                      This consolidated scenario is <span className="font-semibold">live-linked</span>. Updates to a child site scenario automatically roll up here.
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white">
                    <div className="grid grid-cols-12 gap-3 bg-gray-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                      <div className="col-span-4">Site</div>
                      <div className="col-span-8">Scenario</div>
                    </div>

                    <div className="divide-y divide-gray-100">
                      {siteScenarioRows.length === 0 ? (
                        <div className="px-4 py-6 text-sm text-gray-600">
                          No sites available.
                        </div>
                      ) : (
                        siteScenarioRows.map((row) => (
                          <div
                            key={row.site.id}
                            className="grid grid-cols-12 items-center gap-3 px-4 py-3"
                          >
                            <div className="col-span-4 min-w-0">
                              <div className="text-sm font-bold text-gray-900 truncate">
                                {row.site.name}
                              </div>
                            </div>

                            <div className="col-span-8">
                              {row.options.length === 0 ? (
                                <div className="text-sm text-gray-500">No scenarios available</div>
                              ) : (
                                <Select
                                  value={
                                    row.selectedId &&
                                    row.options.some((option) => option.id === row.selectedId)
                                      ? row.selectedId
                                      : undefined
                                  }
                                  onValueChange={(value) =>
                                    setSiteScenarioSelections((prev) => ({
                                      ...prev,
                                      [row.site.id]: value,
                                    }))
                                  }
                                >
                                  <SelectTrigger className="h-10 rounded-xl border-gray-200">
                                    <SelectValue placeholder="Select a scenario" />
                                  </SelectTrigger>
                                  <SelectContent className="z-[220]">
                                    {row.options.map((scn) => (
                                      <SelectItem key={scn.id} value={scn.id}>
                                        {scn.name}
                                        {scn.waterEfficiencyStatus && (
                                          <>
                                            {" "}
                                            —{" "}
                                            {scn.waterEfficiencyStatus === "on-track"
                                              ? "On track"
                                              : "Off track"}
                                            {typeof scn.waterEfficiencyAchievementPct ===
                                              "number" && (
                                              <> ({scn.waterEfficiencyAchievementPct}%)</>
                                            )}
                                          </>
                                        )}
                                        {" "}
                                        — {scn.updated} —{" "}
                                        {Math.round(scn.impact.value).toLocaleString()} {scn.impact.unit}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {compositionMode === "site-scenarios" &&
              consolidationEnabled &&
              siteScenarioStep === 2 && (
              <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
                  <AlertCircle className="h-5 w-5 text-amber-700 mt-0.5 shrink-0" />
                  <div className="text-sm text-amber-900">
                    <div className="font-bold">Live-link behavior</div>
                    <div className="mt-1">
                      If a selected child site scenario changes, this parent
                      scenario will update automatically.
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Sites Selected
                    </div>
                    <div className="mt-1 text-xl font-bold text-gray-900">
                      {selectedSiteScenarioSummaries.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Active Projects
                    </div>
                    <div className="mt-1 text-xl font-bold text-gray-900">
                      {scenarioProjects.filter((project) => project.isActiveInScenario).length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Expected Impact
                    </div>
                    <div className="mt-1 text-xl font-bold text-gray-900">
                      <SmartNumber value={expectedImpact} />{" "}
                      <span className="text-sm text-gray-500">m³</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-gray-200 overflow-hidden">
                  <div className="grid grid-cols-12 gap-3 bg-gray-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                    <div className="col-span-4">Site</div>
                    <div className="col-span-8">Selected Scenario</div>
                  </div>
                  <div className="divide-y divide-gray-100 bg-white">
                    {selectedSiteScenarioSummaries.map((entry) => (
                      <div
                        key={entry.site.id}
                        className="grid grid-cols-12 gap-3 px-4 py-3"
                      >
                        <div className="col-span-4 text-sm font-semibold text-gray-900">
                          {entry.site.name}
                        </div>
                        <div className="col-span-8 text-sm text-gray-700">
                          {entry.scenario.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {compositionMode === "projects" && (
              <div className="w-full">
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-4">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest">
                      Project Building Blocks
                    </h4>

                    <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm ml-4">
                      <Switch
                        id="show-relevant"
                        checked={showOnlyRelevant}
                        onCheckedChange={setShowOnlyRelevant}
                        className="data-[state=checked]:bg-[#3F6EE8]"
                      />
                      <Label
                        htmlFor="show-relevant"
                        className="text-xs font-bold text-gray-600 cursor-pointer whitespace-nowrap"
                      >
                        Show only relevant projects
                      </Label>
                    </div>

                    <Badge variant="outline" className="bg-blue-50 text-[#3F6EE8] border-none px-3 py-1 font-bold">
                      {scenarioProjects.filter((p) => p.isActiveInScenario).length} Active
                    </Badge>
                  </div>

                  <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl h-9 gap-2 text-xs font-bold border-gray-200"
                    >
                      <Settings2 className="h-4 w-4 text-gray-400" />
                      View Options
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-64 p-4 rounded-2xl shadow-xl border-gray-100 z-[200]"
                    align="end"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                          Visible Fields
                        </h5>
                        <Eye className="h-4 w-4 text-gray-400" />
                      </div>
                      <div className="space-y-2.5">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-site"
                            checked={visibleFields.site}
                            onCheckedChange={() => toggleField("site")}
                          />
                          <Label
                            htmlFor="field-site"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Site associated
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-tag"
                            checked={visibleFields.tag}
                            onCheckedChange={() => toggleField("tag")}
                          />
                          <Label
                            htmlFor="field-tag"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Project Tag (Threshold)
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-phase"
                            checked={visibleFields.phase}
                            onCheckedChange={() => toggleField("phase")}
                          />
                          <Label
                            htmlFor="field-phase"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Project Phase
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-impact"
                            checked={visibleFields.impact}
                            onCheckedChange={() => toggleField("impact")}
                          />
                          <Label
                            htmlFor="field-impact"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Yearly Impact
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-totalCost"
                            checked={visibleFields.totalCost}
                            onCheckedChange={() => toggleField("totalCost")}
                          />
                          <Label
                            htmlFor="field-totalCost"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Total Cost
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-costPerM3"
                            checked={visibleFields.costPerM3}
                            onCheckedChange={() => toggleField("costPerM3")}
                          />
                          <Label
                            htmlFor="field-costPerM3"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Cost per m³
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="field-startDate"
                            checked={visibleFields.startDate}
                            onCheckedChange={() => toggleField("startDate")}
                          />
                          <Label
                            htmlFor="field-startDate"
                            className="text-xs font-medium cursor-pointer"
                          >
                            Start Date
                          </Label>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                  {compositionMode === "projects" && !showOnlyRelevant && (
                    <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl mb-4 animate-in slide-in-from-top-2 duration-300">
                      <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
                      <p className="text-xs font-medium text-amber-800 leading-relaxed">
                        Viewing all projects. Projects not impacting <span className="font-bold">{targetName}</span> are disabled and cannot be added to this scenario.
                      </p>
                    </div>
                  )}

                {scenarioProjects
                  .filter((p) =>
                    compositionMode === "projects" && showOnlyRelevant
                      ? p.relevantTargetIds?.includes(targetId)
                      : true,
                  )
                  .map((project) => {
                    const tag = getCostTag(project.costPerUnit);
                    const isRelevant =
                      compositionMode === "site-scenarios"
                        ? true
                        : project.relevantTargetIds?.includes(targetId);

                    return (
                      <div
                        key={project.id}
                        className={cn(
                          "p-5 rounded-2xl border-2 transition-all group relative",
                          compositionMode === "site-scenarios"
                            ? "bg-white border-gray-200"
                            : project.isActiveInScenario
                              ? "bg-white border-[#3F6EE8] shadow-md cursor-pointer"
                              : isRelevant
                                ? "bg-gray-50/50 border-transparent opacity-80 hover:opacity-100 hover:border-gray-200 cursor-pointer"
                                : "bg-gray-100/50 border-transparent opacity-40 grayscale cursor-not-allowed",
                        )}
                        onClick={() => {
                          if (compositionMode !== "projects") return;
                          if (isRelevant) toggleProject(project.id);
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-3 mb-2">
                              <div className="min-w-0">
                                <h5 className="text-base font-bold text-gray-900 truncate">
                                  {project.name}
                                </h5>
                                {compositionMode === "site-scenarios" &&
                                  project.provenance && (
                                    <div className="mt-0.5 text-xs text-gray-500">
                                      From <span className="font-semibold">{project.provenance.siteName}</span> — {project.provenance.siteScenarioName}
                                    </div>
                                  )}
                              </div>

                              {compositionMode === "projects" && !isRelevant && (
                                <Badge
                                  variant="outline"
                                  className="text-[9px] font-bold border-gray-200 text-gray-500 bg-gray-50 px-2 py-0.5 rounded-md gap-1 shrink-0"
                                >
                                  <ZapOff className="h-3 w-3" />
                                  Not relevant
                                </Badge>
                              )}

                              {visibleFields.tag && tag && (
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-[9px] font-bold border px-2 py-0.5 rounded-md shrink-0",
                                    tag.color,
                                  )}
                                >
                                  {tag.label} Cost
                                </Badge>
                              )}

                              {visibleFields.phase && (
                                <Badge
                                  variant="secondary"
                                  className="bg-gray-100 text-gray-600 text-[9px] font-bold border-none px-2 py-0.5 rounded-md shrink-0"
                                >
                                  {project.status}
                                </Badge>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-4">
                              {visibleFields.site && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                                      Site
                                    </span>
                                    <span className="text-xs font-bold text-gray-700">
                                      {project.siteName || "Not specified"}
                                    </span>
                                  </div>
                                </div>
                              )}

                              {visibleFields.impact && (
                                <div className="flex items-center gap-2">
                                  <TrendingDown className="h-3.5 w-3.5 text-blue-500" />
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                                      Yearly Impact
                                    </span>
                                    <span className="text-xs font-bold text-gray-700">
                                      <SmartNumber value={project.absoluteImpact} />{" "}
                                      <span className="opacity-70">m³</span>
                                    </span>
                                  </div>
                                </div>
                              )}

                              {visibleFields.totalCost && (
                                <div className="flex items-center gap-2">
                                  <DollarSign className="h-3.5 w-3.5 text-green-600" />
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                                      Total Cost
                                    </span>
                                    <span className="text-xs font-bold text-gray-700">
                                      $<SmartNumber value={project.capex} />
                                    </span>
                                  </div>
                                </div>
                              )}

                              {visibleFields.costPerM3 && (
                                <div className="flex items-center gap-2">
                                  <Zap className="h-3.5 w-3.5 text-orange-500" />
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                                      Cost per m³
                                    </span>
                                    <span className="text-xs font-bold text-gray-700">
                                      $<SmartNumber value={Number(project.costPerUnit || 0)} />
                                    </span>
                                  </div>
                                </div>
                              )}

                              {visibleFields.startDate && (
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-3.5 w-3.5 text-purple-500" />
                                  <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                                      Start Date
                                    </span>
                                    <span className="text-xs font-bold text-gray-700">
                                      {project.startDate || "TBD"}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div
                            className={cn(
                              "w-12 h-7 rounded-full p-1 transition-colors mt-1",
                              project.isActiveInScenario
                                ? "bg-[#3F6EE8]"
                                : "bg-gray-200",
                              compositionMode === "site-scenarios" && "opacity-70",
                              !isRelevant && compositionMode === "projects" && "opacity-50",
                            )}
                          >
                            <div
                              className={cn(
                                "w-5 h-5 bg-white rounded-full transition-transform shadow-sm",
                                project.isActiveInScenario
                                  ? "translate-x-5"
                                  : "translate-x-0",
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

type InvestmentOptimizationStrategy = "maximize_efficiency" | "minimize_risk" | "balanced";

type WaterStressLevel = "Low" | "Medium" | "High";

type SiteRiskContext = {
  basinName: string;
  waterStress: WaterStressLevel;
  regulation: "Stable" | "Tightening";
  feasibility: "High" | "Medium" | "Low";
};

const SITE_RISK_CONTEXT: Record<string, SiteRiskContext> = {
  asgard: { basinName: "North Sea Basin", waterStress: "Medium", regulation: "Stable", feasibility: "High" },
  nix: { basinName: "Mediterranean Basin", waterStress: "High", regulation: "Tightening", feasibility: "High" },
  contraxia: { basinName: "Danube Basin", waterStress: "Medium", regulation: "Stable", feasibility: "Medium" },
  pluto: { basinName: "Indus Basin", waterStress: "High", regulation: "Tightening", feasibility: "Medium" },
  xandar: { basinName: "Mekong Basin", waterStress: "High", regulation: "Tightening", feasibility: "Low" },
  titan: { basinName: "Colorado Basin", waterStress: "High", regulation: "Tightening", feasibility: "Medium" },
  ego: { basinName: "Great Lakes Basin", waterStress: "Low", regulation: "Stable", feasibility: "High" },
  hala: { basinName: "Yellow River Basin", waterStress: "High", regulation: "Tightening", feasibility: "Medium" },
  sakaar: { basinName: "Murray–Darling Basin", waterStress: "High", regulation: "Tightening", feasibility: "Low" },
  "zen-whoberi": { basinName: "Rhine Basin", waterStress: "Low", regulation: "Stable", feasibility: "High" },
  naboo: { basinName: "Ganges Basin", waterStress: "High", regulation: "Tightening", feasibility: "Medium" },
  vormir: { basinName: "Nile Basin", waterStress: "High", regulation: "Tightening", feasibility: "Low" }
};

function getSiteRiskContext(siteId?: string): SiteRiskContext {
  if (siteId && SITE_RISK_CONTEXT[siteId]) return SITE_RISK_CONTEXT[siteId];
  return { basinName: "Unknown basin", waterStress: "Medium", regulation: "Stable", feasibility: "Medium" };
}

function getWaterStressScore(level: WaterStressLevel) {
  switch (level) {
    case "High":
      return 3;
    case "Medium":
      return 2;
    case "Low":
      return 1;
  }
}

function getFeasibilityScore(level: SiteRiskContext["feasibility"]) {
  switch (level) {
    case "High":
      return 1;
    case "Medium":
      return 0.8;
    case "Low":
      return 0.6;
  }
}

function getProjectExecutionScore(status: Project["status"]) {
  switch (status) {
    case "Active":
      return 1;
    case "Completed":
      return 0.9;
    case "Draft":
      return 0.7;
  }
}

function getWaterStressPill(level: WaterStressLevel) {
  switch (level) {
    case "High":
      return "bg-red-50 text-red-700 border-red-100";
    case "Medium":
      return "bg-amber-50 text-amber-700 border-amber-100";
    case "Low":
      return "bg-green-50 text-green-700 border-green-100";
  }
}

type WaterRiskLevel = "High" | "Med-high" | "Med" | "Med-low" | "Low";

function getSiteWaterRiskLevel(ctx: SiteRiskContext): WaterRiskLevel {
  const stressScore = getWaterStressScore(ctx.waterStress); // 1..3
  const regulationBump = ctx.regulation === "Tightening" ? 0.5 : 0;
  const score = stressScore + regulationBump;

  // 5-step banding, tuned for the prototype.
  if (score >= 3.5) return "High";
  if (score >= 3) return "Med-high";
  if (score >= 2.5) return "Med";
  if (score >= 2) return "Med-low";
  return "Low";
}

function getWaterRiskPill(level: WaterRiskLevel) {
  switch (level) {
    case "High":
      return "bg-red-50 text-red-700 border-red-100";
    case "Med-high":
      return "bg-orange-50 text-orange-700 border-orange-100";
    case "Med":
      return "bg-amber-50 text-amber-700 border-amber-100";
    case "Med-low":
      return "bg-lime-50 text-lime-700 border-lime-100";
    case "Low":
      return "bg-green-50 text-green-700 border-green-100";
  }
}

function InvestmentScenarioWizard({
  isOpen,
  onClose,
  targetName,
  targetCategory,
  baselineValue,
  targetValue,
  targetYear,
  unitLabel,
  targetId,
  targetMetricLabel,
  availableProjects,
  onSaveScenario
}: {
  isOpen: boolean;
  onClose: () => void;
  targetName: string;
  targetCategory: "water" | "carbon";
  baselineValue: number;
  targetValue: number;
  targetYear: number;
  unitLabel: string;
  targetId: string;
  targetMetricLabel: string;
  availableProjects: Project[];
  onSaveScenario: (scenario: Scenario) => void;
}) {
  type SitePriority = "all" | "high" | "medium" | "low";

  const [stage, setStage] = useState<"inputs" | "processing" | "output">("inputs");
  const [budget, setBudget] = useState(5_000_000);
  const [budgetInput, setBudgetInput] = useState("");
  const [goalYear, setGoalYear] = useState(targetYear);
  const [goalMetricValue, setGoalMetricValue] = useState(targetValue);
  const [goalMetricValueInput, setGoalMetricValueInput] = useState("");
  const [strategy, setStrategy] = useState<InvestmentOptimizationStrategy>("minimize_risk");
  const [sitePriority, setSitePriority] = useState<SitePriority>("all");
  const [progress, setProgress] = useState(0);

  const processingTimer = useRef<number | null>(null);

  function formatWholeNumber(value: number) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(value);
  }

  function formatMetricNumber(value: number) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 3,
    }).format(value);
  }

  useEffect(() => {
    if (!isOpen) return;
    setStage("inputs");
    setProgress(0);
    setBudget(5_000_000);
    setBudgetInput(formatWholeNumber(5_000_000));
    setGoalYear(targetYear);
    setGoalMetricValue(targetValue);
    setGoalMetricValueInput(formatMetricNumber(targetValue));
    setStrategy("minimize_risk");
    setSitePriority("all");

    return () => {
      if (processingTimer.current) {
        window.clearInterval(processingTimer.current);
        processingTimer.current = null;
      }
    };
  }, [isOpen, targetYear, targetValue]);

  const sitePriorityLabel = useMemo(() => {
    switch (sitePriority) {
      case "high":
        return "High priority";
      case "medium":
        return "Medium priority";
      case "low":
        return "Low priority";
      default:
        return "All sites";
    }
  }, [sitePriority]);

  const strategyLabel = useMemo(() => {
    switch (strategy) {
      case "maximize_efficiency":
        return "Maximize efficiency / ROI";
      case "minimize_risk":
        return targetCategory === "water" ? "Minimize water risk" : "Minimize risk";
      case "balanced":
        return "Balanced";
    }
  }, [strategy, targetCategory]);

  const strategyDescription = useMemo(() => {
    switch (strategy) {
      case "maximize_efficiency":
        return "Highest impact per $ spent";
      case "minimize_risk":
        return targetCategory === "water" ? "Prioritize high-stress sites" : "Prioritize highest-risk sites";
      case "balanced":
        return "Blend risk and ROI";
    }
  }, [strategy, targetCategory]);

  const candidateProjects = useMemo(() => {
    const draftProjects = availableProjects.filter(
      (project) =>
        project.type === targetCategory &&
        project.status === "Draft" &&
        (project.relevantTargetIds ? project.relevantTargetIds.includes(targetId) : false),
    );

    if (sitePriority === "all") return draftProjects;

    const stressToMatch: WaterStressLevel =
      sitePriority === "high" ? "High" : sitePriority === "medium" ? "Medium" : "Low";

    return draftProjects.filter(
      (project) => getSiteRiskContext(project.siteId).waterStress === stressToMatch,
    );
  }, [availableProjects, sitePriority, targetCategory, targetId]);

  const recommendation = useMemo(() => {
    const stressScores = candidateProjects.map(p => getWaterStressScore(getSiteRiskContext(p.siteId).waterStress));
    const maxStress = Math.max(1, ...stressScores);

    const efficiencyScores = candidateProjects.map(p => (p.capex > 0 ? p.absoluteImpact / p.capex : 0));
    const maxEfficiency = Math.max(0.000001, ...efficiencyScores);

    const weights =
      strategy === "maximize_efficiency"
        ? { eff: 0.65, risk: 0.25, exec: 0.1 }
        : strategy === "minimize_risk"
          ? { eff: 0.3, risk: 0.6, exec: 0.1 }
          : { eff: 0.45, risk: 0.45, exec: 0.1 };

    const scored = candidateProjects
      .map((p) => {
        const ctx = getSiteRiskContext(p.siteId);
        const stress = getWaterStressScore(ctx.waterStress);
        const efficiency = p.capex > 0 ? p.absoluteImpact / p.capex : 0;

        const effNorm = efficiency / maxEfficiency;
        const riskNorm = stress / maxStress;

        // Execution confidence is a blend of site feasibility + project status
        const execNorm = (getFeasibilityScore(ctx.feasibility) + getProjectExecutionScore(p.status)) / 2;

        const score = effNorm * weights.eff + riskNorm * weights.risk + execNorm * weights.exec;

        return {
          project: p,
          ctx,
          score,
          effNorm,
          riskNorm,
          execNorm
        };
      })
      .sort((a, b) => b.score - a.score);

    let remaining = budget;
    const selected: typeof scored = [];

    for (const item of scored) {
      if (item.project.capex <= remaining) {
        selected.push(item);
        remaining -= item.project.capex;
      }
    }

    if (selected.length === 0 && scored.length > 0) {
      const cheapest = [...scored].sort((a, b) => a.project.capex - b.project.capex)[0];
      if (cheapest) selected.push(cheapest);
    }

    const totalCapex = selected.reduce((sum, s) => sum + s.project.capex, 0);
    const totalImpact = selected.reduce((sum, s) => sum + s.project.absoluteImpact, 0);
    const capexPerM3 = totalImpact > 0 ? totalCapex / totalImpact : 0;

    const totalImpactPct = Math.min(
      35,
      selected.reduce((sum, s) => sum + (s.project.impactValue || 0), 0)
    );

    const projectedMetric = Math.max(0, baselineValue * (1 - totalImpactPct / 100));

    const capexHighStress = selected
      .filter(s => s.ctx.waterStress === "High")
      .reduce((sum, s) => sum + s.project.capex, 0);

    const riskFirstSharePct = totalCapex > 0 ? (capexHighStress / totalCapex) * 100 : 0;

    const reasonsByProject: Record<string, { label: string; detail: string }[]> = {};

    for (const item of selected) {
      const reasons: { label: string; detail: string }[] = [];

      if (item.ctx.waterStress === "High") {
        reasons.push({
          label: "High-risk site",
          detail: "Prioritized because the site has high water stress, reducing physical and regulatory risk exposure."
        });
      }

      if (item.effNorm > 0.7) {
        reasons.push({
          label: "Top efficiency",
          detail: "Strong impact per dollar compared to the rest of the portfolio candidates."
        });
      }

      if (item.execNorm > 0.85) {
        reasons.push({
          label: "High feasibility",
          detail: "Likely to be executable quickly based on feasibility signals and project maturity."
        });
      }

      if (reasons.length === 0) {
        reasons.push({
          label: "Portfolio fit",
          detail: "Selected to complement the portfolio balance across impact, risk, and feasibility."
        });
      }

      reasonsByProject[item.project.id] = reasons;
    }

    return {
      selected: selected.map(s => ({
        ...s.project,
        isActiveInScenario: true
      })),
      totalCapex,
      totalImpact,
      capexPerM3,
      totalImpactPct,
      projectedMetric,
      riskFirstSharePct,
      reasonsByProject
    };
  }, [budget, candidateProjects, baselineValue, strategy]);

  const siteAllocation = useMemo(() => {
    const bySite = recommendation.selected.reduce((acc, p) => {
      const key = p.siteId || p.siteName || "Unknown";
      const name = p.siteName || "Unknown";
      acc[key] = acc[key] || { name, value: 0 };
      acc[key].value += p.capex;
      return acc;
    }, {} as Record<string, { name: string; value: number }>);

    const items = Object.values(bySite).sort((a, b) => b.value - a.value);
    const budgetLeft = Math.max(0, budget - recommendation.totalCapex);

    const data = budgetLeft > 0 ? [...items, { name: "Budget left", value: budgetLeft }] : items;

    return { data, budgetLeft };
  }, [budget, recommendation.selected, recommendation.totalCapex]);

  const siteAllocationColors = [
    "#3F6EE8",
    "#60A5FA",
    "#34D399",
    "#FBBF24",
    "#FB7185",
    "#A78BFA",
    "#94A3B8",
  ];

  useEffect(() => {
    if (!isOpen) return;
    if (stage !== "processing") return;

    setProgress(0);

    if (processingTimer.current) {
      window.clearInterval(processingTimer.current);
      processingTimer.current = null;
    }

    processingTimer.current = window.setInterval(() => {
      setProgress(prev => {
        const next = Math.min(100, prev + 6);
        if (next >= 100) {
          if (processingTimer.current) {
            window.clearInterval(processingTimer.current);
            processingTimer.current = null;
          }
          setStage("output");
        }
        return next;
      });
    }, 120);

    return () => {
      if (processingTimer.current) {
        window.clearInterval(processingTimer.current);
        processingTimer.current = null;
      }
    };
  }, [isOpen, stage]);

  if (!isOpen) return null;


  return (
    <TooltipProvider>
      <div className="fixed inset-0 z-[160] flex items-center justify-center animate-in fade-in duration-300">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={onClose} />

        <div className="relative w-full max-w-5xl h-[90vh] bg-gray-50 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="py-3 px-6 bg-white border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-[#3F6EE8]">
                <Wand2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Investment Scenario Wizard</h2>
              </div>
            </div>
            <div className="flex items-center gap-2" />
          </div>

          <div className="flex-1 overflow-y-auto pt-3 pb-5 px-8 custom-scrollbar">
            <div className="flex items-center gap-2 mb-3">
              <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                stage === "inputs" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200"
              )}>
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">1</span>
                Constraints
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                stage === "processing" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200"
              )}>
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">2</span>
                Intelligence
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                stage === "output" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200"
              )}>
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">3</span>
                Recommendation
              </div>
            </div>

            {stage === "inputs" && (
              <div className="grid grid-cols-1 gap-3">
                <div className="rounded-2xl bg-white border border-gray-200 px-5 py-4 flex flex-col gap-0.5">
                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-[#2a2b2d]">Target: </span>
                    <span className="font-semibold text-[#3F6EE8]">{targetName || "Selected target"}</span>
                  </div>

                  <div className="text-sm font-semibold text-gray-900 flex flex-wrap items-center gap-x-1">
                    <span className="font-medium text-[#2a2b2d]">Target value:&nbsp;</span>
                    <span className="font-semibold text-[#3F6EE8]">{formatMetricNumber(targetValue)}</span>
                    {unitLabel ? <span className="font-semibold text-[#3F6EE8]">{unitLabel}</span> : null}
                    <span className="font-medium text-gray-900">by</span>
                    <span className="font-semibold text-[#3F6EE8]">{targetYear}</span>
                  </div>

                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-[#2a2b2d]">Baseline: </span>
                    <span className="font-semibold text-[#3F6EE8]">{formatMetricNumber(baselineValue)}</span>
                    {unitLabel ? <span className="font-semibold text-[#3F6EE8]"> {unitLabel}</span> : null}
                  </div>
                </div>

                <Card className="border-gray-200 shadow-none overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Define constraints</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-col lg:flex-row gap-6">
                      <div className="space-y-2 w-full flex-1">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Investment budget (CAPEx)</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">$</span>
                          <Input
                            value={budgetInput}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9,]/g, "");
                              setBudgetInput(raw);
                              const next = Number(raw.replace(/[^0-9]/g, ""));
                              setBudget(Number.isFinite(next) ? next : 0);
                            }}
                            onBlur={() => setBudgetInput(formatWholeNumber(budget))}
                            className="pl-8 rounded-xl bg-white border-gray-200 font-semibold"
                            inputMode="numeric"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[1_000_000, 5_000_000, 10_000_000].map((preset) => (
                            <button
                              key={preset}
                              onClick={() => {
                                setBudget(preset);
                                setBudgetInput(formatWholeNumber(preset));
                              }}
                              className={cn(
                                "px-3 py-1 rounded-lg text-xs font-bold border transition-colors",
                                budget === preset ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                              )}
                            >
                              ${Math.round(preset / 1_000_000)}M
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 w-full flex-1">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">CONSIDER PROJECTS FOR</Label>
                        <Select value={sitePriority} onValueChange={(value) => setSitePriority(value as SitePriority)}>
                          <SelectTrigger className="rounded-xl bg-white border-gray-200">
                            <SelectValue placeholder="All sites" />
                          </SelectTrigger>
                          <SelectContent className="z-[220]">
                            <SelectItem value="high">High priority</SelectItem>
                            <SelectItem value="medium">Medium priority</SelectItem>
                            <SelectItem value="low">Low priority</SelectItem>
                            <SelectItem value="all">All sites</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="text-xs text-gray-500 mt-1 leading-4">
                          Projects in Draft: <span className="font-bold text-gray-700">{candidateProjects.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5">
                      <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Optimization strategy</Label>
                      <Select value={strategy} onValueChange={(v) => v && setStrategy(v as InvestmentOptimizationStrategy)}>
                        <SelectTrigger className="rounded-xl bg-white border-gray-200 mt-2">
                          <SelectValue placeholder="Select strategy" />
                        </SelectTrigger>
                        <SelectContent className="z-[220]">
                          <SelectItem value="maximize_efficiency">Maximize efficiency / ROI</SelectItem>
                          <SelectItem value="minimize_risk">{targetCategory === "water" ? "Minimize water risk" : "Minimize risk"}</SelectItem>
                          <SelectItem value="balanced">Balanced</SelectItem>
                        </SelectContent>
                      </Select>

                      <div className="mt-3 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3">
                        <div className="text-xs font-bold text-gray-900">Summary</div>
                        <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                          Generate a recommended portfolio from <span className="font-bold text-gray-800">{candidateProjects.length}</span> draft projects, considering <span className="font-bold text-gray-800">{sitePriorityLabel}</span>, optimized for <span className="font-bold text-gray-800">{strategyLabel}</span> ({strategyDescription}), within a <span className="font-bold text-gray-800">${formatWholeNumber(budget)}</span> CAPEx budget.
                        </p>
                      </div>
                    </div>

                  </CardContent>
                </Card>

              </div>
            )}

            {stage === "processing" && (
              <div className="max-w-3xl mx-auto">
                <Card className="border-gray-200 shadow-none overflow-hidden bg-white">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Analyzing your options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-600">Building portfolio</span>
                        <span className="text-xs font-bold text-gray-400">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2 rounded-full" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center gap-2">
                          <LayoutGrid className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-bold text-gray-900">Internal project database</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Screening impact, CAPEx, timeline, and maturity across all candidate projects.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-bold text-gray-900">Basin water stress</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Prioritizing sites in high-stress basins and tightening regulatory environments.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-bold text-gray-900">Regulation & feasibility</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Accounting for feasibility signals so recommendations feel executable.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-gray-400" />
                          <span className="text-xs font-bold text-gray-900">Optimizing portfolio</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Selecting projects as a portfolio to maximize impact and reduce risk under your budget.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {stage === "output" && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <MetricCard
                    title="Recommended CAPEx"
                    value={<span>$<SmartNumber value={recommendation.totalCapex} /></span>}
                    unit={recommendation.totalCapex <= budget ? undefined : "Over"}
                    status={recommendation.totalCapex <= budget ? { label: "Within budget", type: "on-track" } : { label: "Over budget", type: "off-track" }}
                  />
                  <MetricCard
                    title="Expected impact"
                    value={<SmartNumber value={recommendation.totalImpact} />}
                    unit={unitLabel || undefined}
                  />
                </div>


                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  <Card className="lg:col-span-3 border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Recommended portfolio</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {recommendation.selected.map((p) => {
                        const costPerUnit = typeof p.costPerUnit === "number" ? p.costPerUnit : null;

                        return (
                          <div key={p.id} className="p-4 rounded-2xl bg-white border border-gray-100">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-gray-900 truncate">{p.name}</h4>

                                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Metric impacted</div>
                                    <div className="text-xs font-semibold text-gray-900 mt-0.5">{targetMetricLabel || "—"}</div>
                                  </div>

                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Value impacted</div>
                                    <div className="text-xs font-semibold text-gray-900 mt-0.5">
                                      <SmartNumber value={p.absoluteImpact} />{unitLabel ? ` ${unitLabel}` : ""}
                                    </div>
                                  </div>

                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cost per unit</div>
                                    <div className="text-xs font-semibold text-gray-900 mt-0.5">
                                      {costPerUnit === null ? (
                                        "—"
                                      ) : (
                                        <>
                                          $<SmartNumber value={costPerUnit} />{unitLabel ? ` / ${unitLabel}` : ""}
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Timeframe</div>
                                    <div className="text-xs font-semibold text-gray-900 mt-0.5">{p.timeline || "—"}</div>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">CAPEx</div>
                                <div className="text-sm font-bold text-gray-900">$<SmartNumber value={p.capex} /></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-2 border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Site allocation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={siteAllocation.data}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={2}
                            >
                              {siteAllocation.data.map((entry, index) => (
                                <Cell
                                  key={`${entry.name}-${index}`}
                                  fill={siteAllocationColors[index % siteAllocationColors.length]}
                                  stroke="#fff"
                                />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", fontSize: 12 }}
                              formatter={(value: any) => [`$${formatWholeNumber(Number(value))}`, "CAPEx"]}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2">
                        {siteAllocation.data.map((item, index) => (
                          <div key={`${item.name}-${index}`} className="flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: siteAllocationColors[index % siteAllocationColors.length] }}
                              />
                              <span className="font-semibold text-gray-700 truncate">{item.name}</span>
                            </div>
                            <span className="font-bold text-gray-900">${formatWholeNumber(item.value)}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>

          <div className="p-5 bg-white border-t border-gray-100 flex items-center justify-end gap-3">
            <Button variant="outline" onClick={onClose} className="rounded-xl px-6">
              Cancel
            </Button>

            {stage === "inputs" ? (
              <Button
                className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white rounded-xl px-8 font-bold"
                onClick={() => setStage("processing")}
              >
                Generate recommendation
              </Button>
            ) : stage === "processing" ? (
              <Button variant="outline" className="rounded-xl" onClick={() => setStage("inputs")}>
                Adjust constraints
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => setStage("inputs")}>
                  Try different strategy
                </Button>
                <Button
                  className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white rounded-xl px-8 font-bold"
                  onClick={() => {
                    const scenarioName = `Wizard portfolio — $${Math.round(budget / 1_000_000)}M`;
                    const description = `Auto-generated portfolio optimized for ${strategy === "minimize_risk" ? "risk" : strategy === "maximize_efficiency" ? "efficiency" : "balanced"} strategy (target ${goalMetricValue} by ${goalYear}).`;

                    onSaveScenario({
                      id: `scenario-wizard-${Date.now()}`,
                      name: scenarioName,
                      description,
                      isBaseline: false,
                      projects: recommendation.selected,
                      projectedAchievement: Math.min(120, Math.round((baselineValue / Math.max(0.000001, recommendation.projectedMetric)) * 100)),
                      status: recommendation.projectedMetric <= goalMetricValue ? "on-track" : "off-track"
                    });

                    onClose();
                  }}
                >
                  Save as scenario
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

const MOCK_TARGETS: TargetData[] = [
  {
    id: "water-efficiency",
    type: "water",
    name: "Water Efficiency",
    metric: "WUR",
    targetValue: "0.80 m³",
    baselineValue: 1.863,
    targetValueNumeric: 1.73,
    scoreUnitLabel: "WUR",
    goodDirection: "lower",
    status: "on-track",
    year: 2030,
    projectedAchievement: 105,
    progressSoFar: 55,
    sites: [
      { id: "asgard", name: "Asgard", hasTarget: true, targetValue: "0.85 m³", productionValue: "12,400 units", consumptionValue: "10,540 m³", status: "on-track", projectedAchievement: 50 },
      { id: "nix", name: "Nix", hasTarget: true, targetValue: "0.92 m³", productionValue: "8,200 units", consumptionValue: "7,544 m³", status: "off-track", projectedAchievement: 55 },
      { id: "contraxia", name: "Contraxia", hasTarget: true, targetValue: "0.88 m³", productionValue: "15,100 units", consumptionValue: "13,288 m³", status: "on-track", projectedAchievement: 60 },
      { id: "xandar", name: "Xandar Facility", hasTarget: true, targetValue: "0.82 m³", productionValue: "22,000 units", consumptionValue: "18,040 m³", status: "on-track", projectedAchievement: 80 },
      { id: "titan", name: "Titan Plant", hasTarget: false, targetValue: "0.95 m³", productionValue: "5,400 units", consumptionValue: "5,130 m³", status: "off-track", projectedAchievement: 75 },
    ]
  },
  {
    id: "net-zero-water",
    type: "water",
    name: "Reduce Total Discharges by 15%",
    metric: "Total Discharges",
    targetValue: "15,000 m³",
    baselineValue: 18000,
    targetValueNumeric: 15000,
    scoreUnitLabel: "m³",
    goodDirection: "lower",
    status: "off-track",
    year: 2040,
    projectedAchievement: 85,
    progressSoFar: 52,
    sites: [
      { id: "asgard", name: "Asgard", hasTarget: true, targetValue: "15,400 m³", productionValue: "12,400 units", consumptionValue: "15,400 m³", status: "off-track", projectedAchievement: 82 },
      { id: "nix", name: "Nix", hasTarget: true, targetValue: "12,200 m³", productionValue: "8,200 units", consumptionValue: "12,200 m³", status: "off-track", projectedAchievement: 78 },
      { id: "knowhere", name: "Knowhere Station", hasTarget: true, targetValue: "18,500 m³", productionValue: "30,000 units", consumptionValue: "18,500 m³", status: "on-track", projectedAchievement: 105 },
      { id: "pluto", name: "Pluto", hasTarget: false, targetValue: "10,800 m³", productionValue: "10,000 units", consumptionValue: "10,800 m³", status: "off-track", projectedAchievement: 65 },
    ]
  },
  {
    id: "water-quality",
    type: "water",
    name: "Reduce Total Withdrawals by 20%",
    metric: "Total Withdrawals",
    targetValue: "12,500 m³",
    baselineValue: 16000,
    targetValueNumeric: 12500,
    scoreUnitLabel: "m³",
    goodDirection: "lower",
    status: "on-track",
    year: 2025,
    projectedAchievement: 102,
    progressSoFar: 58,
    sites: [
      { id: "asgard", name: "Asgard", hasTarget: true, targetValue: "11,500 m³", productionValue: "12,400 units", consumptionValue: "11,500 m³", status: "on-track", projectedAchievement: 108 },
      { id: "lima", name: "Lima Operations", hasTarget: true, targetValue: "13,100 m³", productionValue: "14,000 units", consumptionValue: "13,100 m³", status: "on-track", projectedAchievement: 103 },
      { id: "vormir", name: "Vormir Outpost", hasTarget: true, targetValue: "12,800 m³", productionValue: "11,000 units", consumptionValue: "12,800 m³", status: "on-track", projectedAchievement: 101 },
      { id: "morag", name: "Morag", hasTarget: false, targetValue: "12,200 m³", productionValue: "9,000 units", consumptionValue: "12,200 m³", status: "on-track", projectedAchievement: 105 },
    ]
  },
  {
    id: "scope-1-2",
    type: "carbon",
    name: "Reduce by 20% Energy Intensity",
    metric: "Energy Intensity",
    targetValue: "1,000 kWh/ton",
    baselineValue: 1400,
    targetValueNumeric: 1000,
    scoreUnitLabel: "kWh/ton",
    goodDirection: "lower",
    status: "off-track",
    year: 2040,
    projectedAchievement: 78,
    progressSoFar: 50,
    sites: [
      { id: "asgard", name: "Asgard", hasTarget: true, targetValue: "1,200 kWh/ton", productionValue: "12,400 units", consumptionValue: "14,880,000 kWh", status: "on-track", projectedAchievement: 105 },
      { id: "titan", name: "Titan Plant", hasTarget: true, targetValue: "1,100 kWh/ton", productionValue: "5,400 units", consumptionValue: "5,940,000 kWh", status: "on-track", projectedAchievement: 102 },
      { id: "ego", name: "Ego Operations", hasTarget: true, targetValue: "1,500 kWh/ton", productionValue: "3,000 units", consumptionValue: "4,500,000 kWh", status: "off-track", projectedAchievement: 72 },
      { id: "hala", name: "Hala Manufacturing", hasTarget: false, targetValue: "900 kWh/ton", productionValue: "20,000 units", consumptionValue: "18,000,000 kWh", status: "on-track", projectedAchievement: 110 },
    ]
  },
  {
    id: "scope-3",
    type: "carbon",
    name: "Scope 1 & 2 Emissions - Manufacturing",
    metric: "Scope 1 (tCO2)",
    targetValue: "300 tCO2",
    baselineValue: 420,
    targetValueNumeric: 300,
    scoreUnitLabel: "tCO2",
    goodDirection: "lower",
    status: "on-track",
    year: 2030,
    projectedAchievement: 108,
    progressSoFar: 60,
    sites: [
      { id: "hala", name: "Hala Manufacturing", hasTarget: true, targetValue: "320 tCO2", productionValue: "20,000 units", consumptionValue: "320 tCO2", status: "on-track", projectedAchievement: 104 },
      { id: "sakaar", name: "Sakaar Site", hasTarget: false, targetValue: "410 tCO2", productionValue: "15,000 units", consumptionValue: "410 tCO2", status: "off-track", projectedAchievement: 82 },
    ]
  },
  {
    id: "renewable-energy",
    type: "carbon",
    name: "20% Reduction Carbon Emissions",
    metric: "Scope 1 & 2 Emissions (tCO2)",
    targetValue: "45,000 tCO2",
    baselineValue: 56000,
    targetValueNumeric: 45000,
    scoreUnitLabel: "tCO2",
    goodDirection: "lower",
    status: "on-track",
    year: 2025,
    projectedAchievement: 112,
    progressSoFar: 54,
    sites: [
      { id: "asgard", name: "Asgard", hasTarget: true, targetValue: "42,000 tCO2", productionValue: "12,400 units", consumptionValue: "42,000 tCO2", status: "on-track", projectedAchievement: 115 },
      { id: "nix", name: "Nix", hasTarget: true, targetValue: "48,000 tCO2", productionValue: "8,200 units", consumptionValue: "48,000 tCO2", status: "on-track", projectedAchievement: 108 },
      { id: "sakaar", name: "Sakaar Site", hasTarget: true, targetValue: "35,000 tCO2", productionValue: "15,000 units", consumptionValue: "35,000 tCO2", status: "off-track", projectedAchievement: 85 },
      { id: "zen-whoberi", name: "Zen-Whoberi", hasTarget: false, targetValue: "44,500 tCO2", productionValue: "10,000 units", consumptionValue: "44,500 tCO2", status: "on-track", projectedAchievement: 105 },
    ]
  }
];

const SITES = [
  { id: "asgard", name: "Asgard", groupId: "emea" },
  { id: "nix", name: "Nix", groupId: "emea" },
  { id: "contraxia", name: "Contraxia", groupId: "emea" },
  { id: "pluto", name: "Pluto", groupId: "apac" },
  { id: "morag", name: "Morag", groupId: "apac" },
  { id: "rome", name: "Rome", groupId: "emea" },
  { id: "xandar", name: "Xandar Facility", groupId: "apac" },
  { id: "knowhere", name: "Knowhere Station", groupId: "emea" },
  { id: "vormir", name: "Vormir Outpost", groupId: "emea" },
  { id: "titan", name: "Titan Plant", groupId: "north-america" },
  { id: "ego", name: "Ego Operations", groupId: "north-america" },
  { id: "hala", name: "Hala Manufacturing", groupId: "apac" },
  { id: "sakaar", name: "Sakaar Site", groupId: "apac" },
  { id: "zen-whoberi", name: "Zen-Whoberi", groupId: "apac" },
  { id: "nidavellir", name: "Nidavellir Forge", groupId: "emea" },
  { id: "jotunheim", name: "Jotunheim Cold Storage", groupId: "emea" },
  { id: "muspelheim", name: "Muspelheim Energy", groupId: "emea" },
  { id: "alfheim", name: "Alfheim Labs", groupId: "emea" },
  { id: "vanaheim", name: "Vanaheim Gardens", groupId: "emea" },
  { id: "helheim", name: "Helheim Logistics", groupId: "emea" },
  { id: "tatooine", name: "Tatooine Moisture Farm", groupId: "north-america" },
  { id: "coruscant", name: "Coruscant HQ", groupId: "north-america" },
  { id: "naboo", name: "Naboo Water Works", groupId: "apac" },
  { id: "hoth", name: "Hoth Cooling", groupId: "north-america" },
  { id: "endor", name: "Endor Forestry", groupId: "north-america" },
  { id: "dagobah", name: "Dagobah Systems", groupId: "north-america" },
  { id: "bespin", name: "Bespin Gas", groupId: "north-america" },
  { id: "kamino", name: "Kamino Marine", groupId: "apac" },
  { id: "geonosis", name: "Geonosis Foundry", groupId: "apac" },
  { id: "mustafar", name: "Mustafar Mining", groupId: "apac" },
];

const SITE_GROUPS = [
  { id: "south-america", name: "South America" },
  { id: "north-america", name: "North America" },
  { id: "emea", name: "EMEA" },
  { id: "apac", name: "APAC" },
];

const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-1",
    name: "Advanced RO Recovery",
    description: "Upgrade Reverse Osmosis system to increase recovery rate from 75% to 85%.",
    impact: "4.2%",
    impactValue: 4.2,
    absoluteImpact: 1250,
    capex: 450000,
    timeline: "2024 - 2025",
    status: "Active",
    type: "water",
    siteId: "asgard",
    siteName: "Asgard",
    startDate: "2024-01-15",
    costPerUnit: 360,
    relevantTargetIds: ["water-efficiency", "net-zero-water"]
  },
  {
    id: "proj-2",
    name: "Cooling Tower Optimization",
    description: "Automated blowdown control and cycles of concentration increase.",
    impact: "2.8%",
    impactValue: 2.8,
    absoluteImpact: 840,
    capex: 120000,
    timeline: "2024",
    status: "Active",
    type: "water",
    siteId: "asgard",
    siteName: "Asgard",
    startDate: "2024-03-20",
    costPerUnit: 142,
    relevantTargetIds: ["water-efficiency"]
  },
  {
    id: "proj-3",
    name: "Rainwater Harvesting Phase II",
    description: "Capturing roof runoff for landscape irrigation and cooling makeup.",
    impact: "1.5%",
    impactValue: 1.5,
    absoluteImpact: 450,
    capex: 85000,
    timeline: "2025 - 2026",
    status: "Draft",
    type: "water",
    siteId: "asgard",
    siteName: "Asgard",
    startDate: "2025-06-10",
    costPerUnit: 188,
    relevantTargetIds: ["net-zero-water"]
  },
  {
    id: "proj-4",
    name: "LED Retrofit",
    description: "Replacing all high-bay lighting with intelligent LED fixtures.",
    impact: "3.5%",
    impactValue: 3.5,
    absoluteImpact: 85,
    capex: 35000,
    timeline: "2024",
    status: "Completed",
    type: "carbon",
    siteId: "asgard",
    siteName: "Asgard",
    startDate: "2024-02-05",
    costPerUnit: 411,
    relevantTargetIds: ["scope-1-2", "renewable-energy"]
  },
  {
    id: "proj-5",
    name: "Solar Array Installation",
    description: "250kW rooftop solar installation.",
    impact: "5.2%",
    impactValue: 5.2,
    absoluteImpact: 120,
    capex: 280000,
    timeline: "2024 - 2025",
    status: "Active",
    type: "carbon",
    siteId: "asgard",
    siteName: "Asgard",
    startDate: "2024-05-12",
    costPerUnit: 2333,
    relevantTargetIds: ["renewable-energy"]
  },
  {
    id: "proj-6",
    name: "Leak Detection IoT",
    description: "Smart meters and ultrasonic sensors to identify real-time water losses.",
    impact: "3.0%",
    impactValue: 3.0,
    absoluteImpact: 900,
    capex: 65000,
    timeline: "2024 - 2025",
    status: "Active",
    type: "water",
    siteId: "nix",
    siteName: "Nix",
    startDate: "2024-08-01",
    costPerUnit: 72,
    relevantTargetIds: ["water-efficiency", "water-quality"],
  },
  {
    id: "proj-7",
    name: "Process Water Reuse Pilot",
    description: "Pilot skid to reuse rinse water in CIP loops.",
    impact: "4.1%",
    impactValue: 4.1,
    absoluteImpact: 1100,
    capex: 180000,
    timeline: "2025",
    status: "Draft",
    type: "water",
    siteId: "contraxia",
    siteName: "Contraxia",
    startDate: "2025-02-10",
    costPerUnit: 164,
    relevantTargetIds: ["water-efficiency", "water-quality"],
  },
  {
    id: "proj-8",
    name: "Cooling Loop Blowdown Reduction",
    description: "Reduce blowdown via conductivity control and side-stream filtration.",
    impact: "2.2%",
    impactValue: 2.2,
    absoluteImpact: 720,
    capex: 90000,
    timeline: "2025",
    status: "Draft",
    type: "water",
    siteId: "xandar",
    siteName: "Xandar Facility",
    startDate: "2025-03-04",
    costPerUnit: 125,
    relevantTargetIds: ["water-efficiency"],
  },
  {
    id: "proj-9",
    name: "Wastewater Equalization Upgrade",
    description: "Improve equalization basin control to stabilize discharges.",
    impact: "1.8%",
    impactValue: 1.8,
    absoluteImpact: 650,
    capex: 75000,
    timeline: "2025 - 2026",
    status: "Draft",
    type: "water",
    siteId: "knowhere",
    siteName: "Knowhere Station",
    startDate: "2025-04-18",
    costPerUnit: 115,
    relevantTargetIds: ["net-zero-water", "water-quality"],
  },
  {
    id: "proj-10",
    name: "Smart Irrigation Controls",
    description: "Replace manual irrigation with weather-based controllers.",
    impact: "1.4%",
    impactValue: 1.4,
    absoluteImpact: 420,
    capex: 42000,
    timeline: "2025",
    status: "Draft",
    type: "water",
    siteId: "pluto",
    siteName: "Pluto",
    startDate: "2025-05-06",
    costPerUnit: 100,
    relevantTargetIds: ["net-zero-water"],
  },
  {
    id: "proj-11",
    name: "Boiler Efficiency Upgrade",
    description: "Tune burners and add economizer for lower fuel use.",
    impact: "2.0%",
    impactValue: 2.0,
    absoluteImpact: 55,
    capex: 110000,
    timeline: "2025 - 2026",
    status: "Draft",
    type: "carbon",
    siteId: "titan",
    siteName: "Titan Plant",
    startDate: "2025-01-22",
    costPerUnit: 650,
    relevantTargetIds: ["scope-1-2", "scope-3"],
  },
  {
    id: "proj-12",
    name: "Compressed Air Leak Program",
    description: "Survey and repair leaks with permanent monitoring.",
    impact: "1.2%",
    impactValue: 1.2,
    absoluteImpact: 18,
    capex: 40000,
    timeline: "2025",
    status: "Draft",
    type: "carbon",
    siteId: "hala",
    siteName: "Hala Manufacturing",
    startDate: "2025-02-14",
    costPerUnit: 420,
    relevantTargetIds: ["scope-1-2"],
  },
  {
    id: "proj-13",
    name: "Green Electricity PPA Assessment",
    description: "Assess and contract renewable electricity via PPA.",
    impact: "3.6%",
    impactValue: 3.6,
    absoluteImpact: 140,
    capex: 60000,
    timeline: "2025",
    status: "Draft",
    type: "carbon",
    siteId: "sakaar",
    siteName: "Sakaar Site",
    startDate: "2025-03-12",
    costPerUnit: 215,
    relevantTargetIds: ["renewable-energy"],
  },
  {
    id: "proj-14",
    name: "EV Fleet Pilot",
    description: "Replace 10% of site fleet with electric vehicles.",
    impact: "1.6%",
    impactValue: 1.6,
    absoluteImpact: 22,
    capex: 95000,
    timeline: "2025 - 2026",
    status: "Draft",
    type: "carbon",
    siteId: "ego",
    siteName: "Ego Operations",
    startDate: "2025-04-01",
    costPerUnit: 780,
    relevantTargetIds: ["renewable-energy", "scope-3"],
  },
];

// Mock scenarios data for the Scenario Tool
const TARGET_SCENARIOS: Record<string, any[]> = {
  "water-efficiency": [
    {
      id: "baseline",
      name: "Baseline",
      description: "This is your current situation ",
      targetValue: "0.80 m³",
      projectedValue: "0.85 m³",
      reductionPercent: "0%",
      status: "Reference",
    },
    {
      id: "aggressive",
      name: "Aggressive Reduction",
      description: "Maximum reduction with all available technologies",
      targetValue: "0.80 m³",
      projectedValue: "0.78 m³",
      reductionPercent: "12%",
      status: "Under Review",
    },
    {
      id: "phased",
      name: "Phased Implementation",
      description: "Staged investments over 5 years",
      targetValue: "0.80 m³",
      projectedValue: "0.81 m³",
      reductionPercent: "5%",
      status: "Approved",
    }
  ],
  "net-zero-water": [
    {
      id: "baseline",
      name: "Baseline",
      description: "Business as usual projection",
      targetValue: "15,000 m³",
      projectedValue: "18,200 m³",
      reductionPercent: "0%",
      status: "Reference",
    }
  ],
  "renewable-energy": [
    {
      id: "baseline",
      name: "Baseline",
      description: "Current emissions trajectory",
      targetValue: "45,000 tCO2",
      projectedValue: "48,500 tCO2",
      reductionPercent: "0%",
      status: "Reference",
    },
    {
      id: "net-zero-pathway",
      name: "Net Zero Pathway",
      description: "Complete transition to renewables by 2030",
      targetValue: "45,000 tCO2",
      projectedValue: "42,000 tCO2",
      reductionPercent: "15%",
      status: "Approved",
    }
  ]
};

const EmptyState = ({ onCreateTarget }: { onCreateTarget: () => void }) => (
  <div className="flex flex-col items-center justify-center py-5 px-4 text-center animate-in fade-in zoom-in-95 duration-700">
    <div className="relative mb-10 flex flex-col">
      {/* Decorative background circles */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-50 to-orange-50 rounded-full blur-[64px] opacity-50 w-[342px] mx-auto transition-opacity" />

      {/* Illustration container */}
      <div className="relative w-72 h-52 bg-white rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-gray-100 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />

        {/* Simplified Data Visualization */}
        <div className="relative w-full h-full p-8 flex flex-col justify-end">
          <div className="flex items-end gap-3 h-28 mb-4 px-2">
            <div className="flex-1 bg-blue-100 rounded-t-lg h-[35%] animate-in slide-in-from-bottom duration-1000 delay-100" />
            <div className="flex-1 bg-blue-200 rounded-t-lg h-[55%] animate-in slide-in-from-bottom duration-1000 delay-300" />
            <div className="flex-1 bg-[#3F6EE8]/20 rounded-t-lg h-[85%] animate-in slide-in-from-bottom duration-1000 delay-500 relative">
               <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-lg border border-blue-100 flex items-center justify-center">
                 <div className="w-1.5 h-1.5 bg-[#3F6EE8] rounded-full animate-ping" />
               </div>
            </div>
            <div className="flex-1 bg-blue-300 rounded-t-lg h-[45%] animate-in slide-in-from-bottom duration-1000 delay-700" />
          </div>

          {/* Floating Icons */}
          <div className="absolute top-8 left-10 p-3 bg-white rounded-2xl shadow-xl border border-blue-50 transform -rotate-6 hover:rotate-0 transition-transform duration-300">
            <Droplets className="h-6 w-6 text-blue-500" />
          </div>
          <div className="absolute top-14 right-12 p-3 bg-white rounded-2xl shadow-xl border border-orange-50 transform rotate-12 hover:rotate-0 transition-transform duration-300">
            <Zap className="h-6 w-6 text-orange-400" />
          </div>
        </div>
      </div>
    </div>

    <h3 className="text-2xl font-medium text-gray-900 mb-4 tracking-[-0.6px] leading-8">
      Setup your first Target and unlock amazing data!
    </h3>
    <p className="text-base text-gray-500 max-w-xl leading-[26px] mb-10">
      Define your first <span className="text-blue-600 font-medium">water</span> or <span className="text-[#e8a321] font-medium">carbon</span> target to start tracking progress, boost efficiency, and reach your sustainability goals.
      Simple, precise targets help you stay on your path toward reduced resource use and carbon footprint.
    </p>

    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      <button className="h-10 px-8 rounded-lg border border-gray-200 bg-white font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95 overflow-hidden">
        <div className="font-semibold text-sm">Watch video</div>
      </button>
      <button
        onClick={onCreateTarget}
        className="h-10 px-8 rounded-lg bg-[#3F6EE8] hover:bg-[#345FD4] font-medium text-white transition-all active:scale-95 overflow-hidden text-sm"
      >
        Create a target
      </button>
    </div>
  </div>
);

const MetricCard = ({ title, value, unit, subValue, status, onAction }: {
  title: string;
  value: ReactNode;
  unit?: string;
  subValue?: string;
  status?: { label: string; type: "on-track" | "off-track" };
  onAction?: () => void;
}) => (
  <Card className="border-gray-200 shadow-none overflow-hidden">
    <CardContent className="p-4 flex flex-col h-full">
      <div className="flex items-center gap-1 mb-3">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">{title}</span>
        <HelpCircle className="h-3.5 w-3.5 text-gray-300 cursor-help" />
      </div>

      <div className="flex items-end gap-2 mt-auto">
        {status && (
          <div className={cn(
            "px-2 py-0.5 rounded text-[10px] font-bold mr-1 mb-1.5",
            status.type === "on-track" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          )}>
            {status.label}
          </div>
        )}

        {onAction ? (
          <button
            onClick={onAction}
            className="flex items-center gap-1.5 text-[#3F6EE8] hover:text-[#345FD4] font-bold text-sm mb-1.5"
          >
            <Plus className="h-4 w-4" />
            Add value
          </button>
        ) : (
          <>
            <span className="text-2xl font-bold text-gray-900 leading-none">{value}</span>
            {unit && <span className="text-sm font-medium text-gray-400 mb-0.5">{unit}</span>}
          </>
        )}
      </div>
    </CardContent>
  </Card>
);

const ScenariosEmptyState = ({
  onCreate,
  onCreateFromScenarios
}: {
  onCreate: () => void;
  onCreateFromScenarios: () => void;
}) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center animate-in fade-in zoom-in-95 duration-700">
    <div className="relative mb-8">
      <div className="absolute inset-0 bg-blue-100/50 rounded-full blur-3xl opacity-50 w-64 h-64 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2" />
      <div className="relative bg-white p-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-2 gap-3 w-48 h-32 relative">
          <div className="bg-gray-50 rounded-xl flex items-center justify-center border border-dashed border-gray-200">
            <Plus className="h-5 w-5 text-gray-300" />
          </div>
          <div className="bg-blue-50 rounded-xl flex items-center justify-center border border-blue-100 animate-pulse">
            <PlayCircle className="h-6 w-6 text-blue-500" />
          </div>
          <div className="col-span-2 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
            <div className="flex gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <div className="w-8 h-1.5 rounded-full bg-gray-200" />
              <div className="w-4 h-1.5 rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -top-4 -right-4 bg-white p-3 rounded-2xl shadow-xl border border-gray-100 transform rotate-12 hover:rotate-0 transition-transform duration-300">
        <Zap className="h-5 w-5 text-orange-400" />
      </div>
    </div>

    <h3 className="text-xl font-semibold text-gray-900 mb-2">Model your path to Success</h3>
    <p className="text-sm text-gray-500 max-w-md mb-8 leading-relaxed">
      Scenario analysis allows you to explore different project combinations and see how they impact your target projection. Start by creating your first custom scenario!
    </p>

    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
      <Button
        onClick={onCreate}
        className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white gap-2 h-10 px-6 rounded-xl shadow-lg shadow-blue-900/10 transition-all active:scale-95"
      >
        <Plus className="h-4 w-4" />
        Create custom scenario
      </Button>
      <Button
        variant="outline"
        onClick={onCreateFromScenarios}
        className="gap-2 h-10 px-6 rounded-xl border-gray-200 bg-white font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95"
      >
        <Wand2 className="h-4 w-4 text-gray-500" />
        Scenario based on scenarios
      </Button>
    </div>
  </div>
);

const TargetNotAvailableEmptyState = ({
  siteName,
  onViewAll,
  onCreateTarget
}: {
  siteName: string;
  onViewAll: () => void;
  onCreateTarget: () => void;
}) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 text-center animate-in fade-in zoom-in-95 duration-700">
    <div className="relative mb-10 flex flex-col items-center">
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-50 to-orange-50 rounded-full blur-[64px] opacity-50 w-[342px] mx-auto transition-opacity" />
      <div className="relative w-24 h-24 bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-gray-100 flex items-center justify-center mb-6">
        <div className="p-4 bg-red-50 rounded-2xl">
          <AlertCircle className="h-10 w-10 text-red-500" />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">
        Target not available for {siteName}
      </h3>
      <p className="text-base text-gray-500 max-w-md leading-relaxed mb-10">
        The selected target does not exist for this site. You can see all available targets for {siteName} or define a new one.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button
          variant="outline"
          onClick={onViewAll}
          className="h-11 px-8 rounded-xl border border-gray-200 bg-white font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95"
        >
          View all targets
        </Button>
        <Button
          onClick={onCreateTarget}
          className="h-11 px-8 rounded-xl bg-[#3F6EE8] hover:bg-[#345FD4] font-bold text-white transition-all active:scale-95 shadow-lg shadow-blue-900/10"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create a target
        </Button>
      </div>
    </div>
  </div>
);

type SimplifiedTargetTrackingProps = {
  initialView?: "list" | "scenarios";
  initialTargetCategory?: "water" | "carbon";
  initialOverviewSection?: "targets" | "projects";
};


type ProjectPhaseLabel =
  | "Draft"
  | "Proposed"
  | "Approved"
  | "In progress"
  | "Completed"
  | "On hold"
  | "Not approved"
  | "Cancelled"
  | "Archived";

const PHASE_ORDER: ProjectPhaseLabel[] = [
  "Draft",
  "Proposed",
  "Approved",
  "In progress",
  "Completed",
  "On hold",
  "Not approved",
  "Cancelled",
  "Archived",
];

function mapProjectStatusToPhaseLabel(status: string | undefined): ProjectPhaseLabel {
  switch (status) {
    case "Draft":
      return "Draft";
    case "Proposed":
      return "Proposed";
    case "Approved":
      return "Approved";
    case "In Progress":
      return "In progress";
    case "Active":
      return "In progress";
    case "Completed":
      return "Completed";
    case "On hold":
      return "On hold";
    case "Not approved":
      return "Not approved";
    case "Cancelled":
      return "Cancelled";
    case "Archived":
      return "Archived";
    default:
      return "Draft";
  }
}

function getPhaseTone(phase: ProjectPhaseLabel) {
  switch (phase) {
    case "Draft":
      return {
        chipClassName: "bg-slate-100 text-slate-700",
        dotClassName: "bg-slate-400",
        chartColor: "#94a3b8",
      };
    case "Proposed":
      return {
        chipClassName: "bg-violet-100 text-violet-800",
        dotClassName: "bg-violet-500",
        chartColor: "#a78bfa",
      };
    case "Approved":
      return {
        chipClassName: "bg-emerald-100 text-emerald-800",
        dotClassName: "bg-emerald-500",
        chartColor: "#34d399",
      };
    case "In progress":
      return {
        chipClassName: "bg-orange-100 text-orange-800",
        dotClassName: "bg-orange-500",
        chartColor: "#fb923c",
      };
    case "Completed":
      return {
        chipClassName: "bg-green-100 text-green-800",
        dotClassName: "bg-green-500",
        chartColor: "#4ade80",
      };
    case "On hold":
      return {
        chipClassName: "bg-amber-100 text-amber-800",
        dotClassName: "bg-amber-500",
        chartColor: "#fbbf24",
      };
    case "Not approved":
      return {
        chipClassName: "bg-rose-100 text-rose-800",
        dotClassName: "bg-rose-500",
        chartColor: "#fb7185",
      };
    case "Cancelled":
      return {
        chipClassName: "bg-red-100 text-red-800",
        dotClassName: "bg-red-500",
        chartColor: "#f87171",
      };
    case "Archived":
      return {
        chipClassName: "bg-gray-100 text-gray-800",
        dotClassName: "bg-gray-500",
        chartColor: "#9ca3af",
      };
    default:
      return {
        chipClassName: "bg-slate-100 text-slate-700",
        dotClassName: "bg-slate-400",
        chartColor: "#94a3b8",
      };
  }
}

function formatProjectDate(dateValue?: string) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function parseTimelineEndDate(project: Project) {
  if (project.startDate && project.timeline) {
    const years = project.timeline.match(/(19|20)\d{2}/g);
    if (years && years.length > 0) {
      const endYear = Number(years[years.length - 1]);
      if (Number.isFinite(endYear)) return new Date(endYear, 11, 31);
    }
  }

  if (project.startDate) {
    const start = new Date(project.startDate);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start);
      end.setMonth(end.getMonth() + 12);
      return end;
    }
  }

  return null;
}

function formatDurationMonths(startDate?: string, endDate?: Date | null) {
  if (!startDate || !endDate) return "";
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return "";

  const months =
    (endDate.getFullYear() - start.getFullYear()) * 12 + (endDate.getMonth() - start.getMonth());
  if (!Number.isFinite(months) || months <= 0) return "";

  return months >= 12 ? `${Math.round(months / 12)} yr` : `${months} mo`;
}

type ProjectRiskCategory = "Physical — Scarcity" | "Physical — Flood" | "Physical — Quality" | "Infrastructure";

function getProjectRisks(metricLabel: string): ProjectRiskCategory[] {
  const metric = (metricLabel || "").toLowerCase();

  // Prototype rule: every project must map to at least one of these.
  // (Regulatory + reputational intentionally excluded for now.)
  if (metric.includes("withdrawal") || metric.includes("wur") || metric.includes("efficiency")) {
    return ["Physical — Scarcity"];
  }

  if (metric.includes("discharge") || metric.includes("quality")) {
    return ["Physical — Quality"];
  }

  if (metric.includes("flood") || metric.includes("storm") || metric.includes("rain")) {
    return ["Physical — Flood"];
  }

  // Carbon/Energy and any unclassified metrics fall back to infrastructure for the prototype.
  return ["Infrastructure"];
}

function getRiskBadgeTone(risk: ProjectRiskCategory) {
  // Avoid blue/orange to prevent confusion with Water/Carbon type colors.
  switch (risk) {
    case "Physical — Scarcity":
      return "bg-purple-50 text-purple-800 border-purple-100";
    case "Physical — Quality":
      return "bg-emerald-50 text-emerald-800 border-emerald-100";
    case "Physical — Flood":
      return "bg-cyan-50 text-cyan-800 border-cyan-100";
    case "Infrastructure":
      return "bg-zinc-50 text-zinc-800 border-zinc-200";
  }
}

function getMetricBadgeIcon(metricLabel: string) {
  const metric = (metricLabel || "").toLowerCase();
  if (metric.includes("withdrawal")) return <Droplets className="h-3 w-3" />;
  if (metric.includes("discharge")) return <Filter className="h-3 w-3" />;
  if (metric.includes("wur") || metric.includes("efficiency")) return <BarChart3 className="h-3 w-3" />;
  if (metric.includes("energy")) return <Zap className="h-3 w-3" />;
  if (metric.includes("emission") || metric.includes("scope") || metric.includes("co2")) return <Leaf className="h-3 w-3" />;
  return <Target className="h-3 w-3" />;
}

type WaterAllocatorRiskPriority = "risk_reduction" | "balanced" | "quick_wins";

type WaterAllocatorWeightingPreset = "balanced" | "scarcity_first" | "quality_first" | "efficiency_first" | "custom";

function getWaterTargetComponent(metricLabel: string) {
  const metric = (metricLabel || "").toLowerCase();
  if (metric.includes("discharge") || metric.includes("quality")) return "discharges" as const;
  if (metric.includes("withdrawal") || metric.includes("wur") || metric.includes("efficiency")) return "withdrawals" as const;
  return "other" as const;
}

function formatCurrencyWhole(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumberShort(value: number) {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

function OptimizeWaterInvestmentsWizard({
  isOpen,
  onClose,
  projects,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onSave?: (payload: {
    portfolioProjects: Project[];
    totalCapex: number;
    totalImpactIndex: number;
    perTargetTotals: Record<string, number>;
    targetIdsToCreate: string[];
    estimatedProjectedAchievementByTarget: Record<string, number>;
  }) => void;
}) {
  const waterTargets = useMemo(() => MOCK_TARGETS.filter((t) => t.type === "water"), []);
  const waterTargetById = useMemo(() => new Map(waterTargets.map((t) => [t.id, t] as const)), [waterTargets]);

  const [stage, setStage] = useState<"inputs" | "processing" | "output" | "impact" | "create">("inputs");
  const [budget, setBudget] = useState(10_000_000);
  const [budgetInput, setBudgetInput] = useState("10,000,000");
  const [riskPriority, setRiskPriority] = useState<WaterAllocatorRiskPriority>("risk_reduction");
  const [weightingPreset, setWeightingPreset] = useState<WaterAllocatorWeightingPreset>("balanced");
  const [customWeights, setCustomWeights] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState(0);
  const [scenarioTargetIds, setScenarioTargetIds] = useState<string[]>([]);

  const processingTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setStage("inputs");
    setProgress(0);
    setBudget(10_000_000);
    setBudgetInput("10,000,000");
    setRiskPriority("risk_reduction");
    setWeightingPreset("balanced");

    const initialCustom: Record<string, number> = {};
    for (const target of waterTargets) initialCustom[target.id] = 1;
    setCustomWeights(initialCustom);
    setScenarioTargetIds([]);

    return () => {
      if (processingTimer.current) {
        window.clearInterval(processingTimer.current);
        processingTimer.current = null;
      }
    };
  }, [isOpen, waterTargets]);

  useEffect(() => {
    if (!isOpen) return;
    if (stage !== "processing") return;

    setProgress(0);

    if (processingTimer.current) {
      window.clearInterval(processingTimer.current);
      processingTimer.current = null;
    }

    processingTimer.current = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 7);
        if (next >= 100) {
          if (processingTimer.current) {
            window.clearInterval(processingTimer.current);
            processingTimer.current = null;
          }
          setStage("output");
        }
        return next;
      });
    }, 120);

    return () => {
      if (processingTimer.current) {
        window.clearInterval(processingTimer.current);
        processingTimer.current = null;
      }
    };
  }, [isOpen, stage]);

  const targetWeights = useMemo(() => {
    if (waterTargets.length === 0) return { weights: {} as Record<string, number>, label: "" };

    const preset: Record<string, number> = {};

    if (weightingPreset === "custom") {
      for (const target of waterTargets) preset[target.id] = Math.max(0, Number(customWeights[target.id] ?? 0));
    } else {
      for (const target of waterTargets) preset[target.id] = 1;


      if (weightingPreset === "scarcity_first") {
        for (const target of waterTargets) {
          const component = getWaterTargetComponent(target.metric);
          preset[target.id] = component === "withdrawals" ? 1.6 : 0.85;
        }
      }

      if (weightingPreset === "quality_first") {
        for (const target of waterTargets) {
          const component = getWaterTargetComponent(target.metric);
          preset[target.id] = component === "discharges" ? 1.6 : 0.85;
        }
      }

      if (weightingPreset === "efficiency_first") {
        for (const target of waterTargets) {
          const metric = (target.metric || "").toLowerCase();
          preset[target.id] = metric.includes("wur") || metric.includes("efficiency") ? 1.8 : 0.9;
        }
      }

      // Ensure all keys exist
      for (const target of waterTargets) {
        if (!Number.isFinite(preset[target.id])) preset[target.id] = 1;
      }

    }

    const sum = Object.values(preset).reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
    const normalized: Record<string, number> = {};
    for (const [id, value] of Object.entries(preset)) {
      normalized[id] = sum > 0 ? value / sum : 1 / waterTargets.length;
    }

    const label =
      weightingPreset === "balanced"
        ? "Balanced"
        : weightingPreset === "scarcity_first"
          ? "Scarcity-first"
          : weightingPreset === "quality_first"
            ? "Quality-first"
            : weightingPreset === "efficiency_first"
              ? "Efficiency-first"
              : "Custom";

    return { weights: normalized, label };
  }, [customWeights, waterTargets, weightingPreset]);

  const riskPriorityLabel = useMemo(() => {
    switch (riskPriority) {
      case "risk_reduction":
        return "Risk reduction";
      case "quick_wins":
        return "Quick wins";
      default:
        return "Balanced";
    }
  }, [riskPriority]);

  const candidateProjects = useMemo(() => {
    const waterTargetIds = new Set(waterTargets.map((t) => t.id));
    return projects.filter((p) => {
      if (p.type !== "water") return false;
      if (p.status !== "Draft") return false;
      const relevant = (p.relevantTargetIds || []).filter((id) => waterTargetIds.has(id));
      return relevant.length > 0;
    });
  }, [projects, waterTargets]);

  const allocation = useMemo(() => {
    const waterTargetById = new Map(waterTargets.map((t) => [t.id, t] as const));

    const componentWeightByTarget = new Map<string, { component: string; weight: number }>();
    for (const target of waterTargets) {
      componentWeightByTarget.set(target.id, {
        component: getWaterTargetComponent(target.metric),
        weight: targetWeights.weights[target.id] ?? 0,
      });
    }

    const scored = candidateProjects
      .map((project) => {
        const ctx = getSiteRiskContext(project.siteId);
        const stress = getWaterStressScore(ctx.waterStress);
        const regulation = ctx.regulation === "Tightening" ? 1 : 0;

        const waterTargetIds = (project.relevantTargetIds || []).filter((id) => waterTargetById.has(id));
        const componentWeights = new Map<string, number>();
        for (const targetId of waterTargetIds) {
          const entry = componentWeightByTarget.get(targetId);
          if (!entry) continue;
          componentWeights.set(entry.component, (componentWeights.get(entry.component) ?? 0) + entry.weight);
        }

        // De-duplicate shared components to avoid double-counting across computed targets.
        const uniqueComponentWeight = Array.from(componentWeights.entries()).reduce((acc, [, w]) => acc + w, 0);
        const rawImpactIndex = project.absoluteImpact * uniqueComponentWeight;

        const feasibilityNorm = getFeasibilityScore(ctx.feasibility);

        const riskAttractiveness = (() => {
          const stressNorm = stress / 3;
          const regulationBoost = regulation ? 0.15 : 0;
          if (riskPriority === "risk_reduction") return Math.min(1, stressNorm + regulationBoost);
          if (riskPriority === "quick_wins") return Math.max(0, 1 - stressNorm);
          return Math.min(1, 0.5 * (stressNorm + (1 - stressNorm)) + regulationBoost);
        })();

        const score = rawImpactIndex * (0.55 + 0.25 * feasibilityNorm + 0.2 * riskAttractiveness);
        const scorePerDollar = project.capex > 0 ? score / project.capex : 0;

        const perTargetImpact: Record<string, number> = {};
        const share = waterTargetIds.length > 0 ? project.absoluteImpact / waterTargetIds.length : 0;
        for (const id of waterTargetIds) perTargetImpact[id] = share;

        return {
          project,
          ctx,
          stress,
          regulation,
          rawImpactIndex,
          score,
          scorePerDollar,
          perTargetImpact,
        };
      })
      .sort((a, b) => b.scorePerDollar - a.scorePerDollar);

    const selected: typeof scored = [];
    let totalCapex = 0;
    let totalImpactIndex = 0;

    const perTargetTotals: Record<string, number> = {};
    for (const target of waterTargets) perTargetTotals[target.id] = 0;

    for (const item of scored) {
      if (totalCapex + item.project.capex > budget) continue;
      selected.push(item);
      totalCapex += item.project.capex;
      totalImpactIndex += item.rawImpactIndex;
      for (const [targetId, value] of Object.entries(item.perTargetImpact)) perTargetTotals[targetId] += value;
    }

    const budgetUsed = budget;
    const budgetLeft = Math.max(0, budget - totalCapex);

    const bySite = new Map<
      string,
      { siteId: string; siteName: string; capex: number; impactIndex: number; risk: WaterRiskLevel }
    >();

    for (const item of selected) {
      const siteId = item.project.siteId || item.project.siteName || "unknown";
      const siteName = item.project.siteName || "Unknown";
      const risk = getSiteWaterRiskLevel(item.ctx);
      const existing = bySite.get(siteId) ?? {
        siteId,
        siteName,
        capex: 0,
        impactIndex: 0,
        risk,
      };
      existing.capex += item.project.capex;
      existing.impactIndex += item.rawImpactIndex;
      existing.risk = risk;
      bySite.set(siteId, existing);
    }

    const plantRanking = Array.from(bySite.values()).sort((a, b) => b.impactIndex - a.impactIndex);

    const highRiskCapex = plantRanking
      .filter((p) => p.risk === "High" || p.risk === "Med-high")
      .reduce((acc, p) => acc + p.capex, 0);
    const highRiskShare = budgetUsed > 0 ? (highRiskCapex / budgetUsed) * 100 : 0;

    const allocationData = plantRanking.map((p) => ({ name: p.siteName, value: p.capex }));
    const pieData = budgetLeft > 0 ? [...allocationData, { name: "Budget left", value: budgetLeft }] : allocationData;

    const totalM3Impact = waterTargets
      .filter((target) => target.scoreUnitLabel === "m³")
      .reduce((acc, target) => acc + (perTargetTotals[target.id] ?? 0), 0);

    return {
      scored,
      selected,
      totalCapex,
      totalImpactIndex,
      totalM3Impact,
      perTargetTotals,
      plantRanking,
      budgetLeft,
      highRiskShare,
      pieData,
    };
  }, [budget, candidateProjects, riskPriority, targetWeights.weights, waterTargets]);

  const impactAssessment = useMemo(() => {
    const estimatedProjectedAchievementByTarget: Record<string, number> = {};

    const entries = waterTargets.map((target) => {
      const currentForecast = computeForecastFromGoalAchievementPct({
        target: target.targetValueNumeric,
        goalAchievementPct: target.projectedAchievement,
        goodDirection: target.goodDirection,
      });

      const selectedProjects = allocation.selected
        .map((item) => item.project)
        .filter((p) => (p.relevantTargetIds || []).includes(target.id));

      const rawDelta = allocation.perTargetTotals[target.id] ?? 0;
      const percentLift = selectedProjects.reduce((acc, p) => acc + (p.impactValue || 0), 0);

      const afterForecast = (() => {
        if (selectedProjects.length === 0) return currentForecast;

        if (target.scoreUnitLabel === "m³") {
          return currentForecast - rawDelta;
        }

        // For non-m³ targets, apply a conservative % improvement from project impactValue.
        const pct = Math.min(35, Math.max(0, percentLift));
        return currentForecast * (1 - pct / 100);
      })();

      const currentAchievement = target.projectedAchievement;
      const afterAchievement = computeGoalAchievementPctFromForecast({
        target: target.targetValueNumeric,
        forecast: afterForecast,
        goodDirection: target.goodDirection,
      });

      const clampAchievement = (value: number) => {
        if (!Number.isFinite(value)) return 0;
        return Math.max(-100, Math.min(200, value));
      };

      const currentRemainingGap = computeRemainingGapToTarget({
        forecast: currentForecast,
        target: target.targetValueNumeric,
        goodDirection: target.goodDirection,
      });

      const afterRemainingGap = computeRemainingGapToTarget({
        forecast: afterForecast,
        target: target.targetValueNumeric,
        goodDirection: target.goodDirection,
      });

      estimatedProjectedAchievementByTarget[target.id] = clampAchievement(afterAchievement);

      return {
        target,
        selectedProjects,
        currentForecast,
        afterForecast,
        currentAchievement: clampAchievement(currentAchievement),
        afterAchievement: clampAchievement(afterAchievement),
        currentStatus: currentAchievement >= 100 ? ("on-track" as const) : ("off-track" as const),
        afterStatus: afterAchievement >= 100 ? ("on-track" as const) : ("off-track" as const),
        currentRemainingGap,
        afterRemainingGap,
        gapDelta: currentRemainingGap - afterRemainingGap,
      };
    });

    const impacted = entries.filter((entry) => entry.selectedProjects.length > 0);

    return {
      entries,
      impacted,
      impactedTargetIds: impacted.map((entry) => entry.target.id),
      estimatedProjectedAchievementByTarget,
    };
  }, [allocation.perTargetTotals, allocation.selected, waterTargets]);

  useEffect(() => {
    if (!isOpen) return;
    if (scenarioTargetIds.length > 0) return;

    if (impactAssessment.impactedTargetIds.length > 0) {
      setScenarioTargetIds(impactAssessment.impactedTargetIds);
    }
  }, [impactAssessment.impactedTargetIds, isOpen, scenarioTargetIds.length]);

  const pieColors = ["#3F6EE8", "#60A5FA", "#34D399", "#FBBF24", "#FB7185", "#A78BFA", "#94A3B8", "#0EA5E9"];

  if (!isOpen) return null;

  return (
    <TooltipProvider>
      <div className="fixed inset-0 z-[170] flex items-center justify-center animate-in fade-in duration-300">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={onClose} />

        <div className="relative w-full max-w-5xl h-[90vh] bg-gray-50 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="py-3 px-6 bg-white border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-[#3F6EE8]">
                <Wand2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Optimize Water Investments</h2>
                <div className="text-xs text-gray-500 mt-0.5">
                  Cross-target allocator that recommends one prescriptive portfolio across all Water targets.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pt-3 pb-5 px-8 custom-scrollbar">
            <div className="flex items-center gap-2 mb-3">
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                  stage === "inputs" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200",
                )}
              >
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">
                  1
                </span>
                Constraints
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                  stage === "processing" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200",
                )}
              >
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">
                  2
                </span>
                Intelligence
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                  stage === "output" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200",
                )}
              >
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">
                  3
                </span>
                Recommended investments
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                  stage === "impact" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200",
                )}
              >
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">
                  4
                </span>
                Impact on targets
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300" />
              <div
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border",
                  stage === "create" ? "bg-blue-50 text-[#3F6EE8] border-blue-100" : "bg-white text-gray-500 border-gray-200",
                )}
              >
                <span className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[11px]">
                  5
                </span>
                Create scenarios
              </div>
            </div>

            {stage === "inputs" ? (
              <div className="grid grid-cols-1 gap-3">
                <Card className="border-gray-200 shadow-none overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Define optimization inputs</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-col lg:flex-row gap-6">
                      <div className="space-y-2 w-full flex-1">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Investment budget (CAPEx)</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">$</span>
                          <Input
                            value={budgetInput}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/[^0-9,]/g, "");
                              setBudgetInput(raw);
                              const next = Number(raw.replace(/[^0-9]/g, ""));
                              setBudget(Number.isFinite(next) ? next : 0);
                            }}
                            onBlur={() =>
                              setBudgetInput(
                                new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(budget),
                              )
                            }
                            className="pl-8 rounded-xl bg-white border-gray-200 font-semibold"
                            inputMode="numeric"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[5_000_000, 10_000_000, 25_000_000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                setBudget(preset);
                                setBudgetInput(new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(preset));
                              }}
                              className={cn(
                                "px-3 py-1 rounded-lg text-xs font-bold border transition-colors",
                                budget === preset
                                  ? "bg-blue-50 text-[#3F6EE8] border-blue-100"
                                  : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50",
                              )}
                            >
                              {formatCurrencyWhole(preset)}
                            </button>
                          ))}
                        </div>
                        <div className="text-xs text-gray-500 leading-4">
                          You provide CAPEx. The system recommends the optimal cross-target Water portfolio under that budget.
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Target weighting</Label>
                        <Select value={weightingPreset} onValueChange={(v) => setWeightingPreset(v as WaterAllocatorWeightingPreset)}>
                          <SelectTrigger className="rounded-xl bg-white border-gray-200">
                            <SelectValue placeholder="Select weighting" />
                          </SelectTrigger>
                          <SelectContent className="z-[220]">
                            <SelectItem value="balanced">Balanced</SelectItem>
                            <SelectItem value="scarcity_first">Scarcity-first (withdrawals)</SelectItem>
                            <SelectItem value="quality_first">Quality-first (discharges)</SelectItem>
                            <SelectItem value="efficiency_first">Efficiency-first (WUR)</SelectItem>
                            <SelectItem value="custom">Custom</SelectItem>
                          </SelectContent>
                        </Select>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {waterTargets.map((t) => (
                            <Badge key={t.id} variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                              <span className="text-[#4A90E2]">{t.metric}</span>
                              <span className="mx-1 text-gray-300">•</span>
                              <span className="text-gray-600">{Math.round((targetWeights.weights[t.id] ?? 0) * 100)}%</span>
                            </Badge>
                          ))}
                        </div>
                        <div className="mt-2 text-xs text-gray-500 leading-4">
                          These % values are the weighting the allocator uses when combining impacts across targets.
                        </div>

                        {weightingPreset === "custom" ? (
                          <div className="mt-3 space-y-2">
                            {waterTargets.map((t) => (
                              <div key={t.id} className="flex items-center justify-between gap-3">
                                <div className="text-xs text-gray-600 min-w-0 truncate">{t.metric}</div>
                                <Input
                                  value={String(customWeights[t.id] ?? 0)}
                                  onChange={(e) => {
                                    const next = Number(e.target.value);
                                    setCustomWeights((prev) => ({ ...prev, [t.id]: Number.isFinite(next) ? next : 0 }));
                                  }}
                                  className="h-8 w-[92px] rounded-lg bg-white border-gray-200 text-xs font-semibold"
                                  inputMode="decimal"
                                />
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Risk prioritization</Label>
                        <Select value={riskPriority} onValueChange={(v) => setRiskPriority(v as WaterAllocatorRiskPriority)}>
                          <SelectTrigger className="rounded-xl bg-white border-gray-200">
                            <SelectValue placeholder="Select risk logic" />
                          </SelectTrigger>
                          <SelectContent className="z-[220]">
                            <SelectItem value="risk_reduction">Prioritize risk reduction (high-stress sites)</SelectItem>
                            <SelectItem value="balanced">Balanced</SelectItem>
                            <SelectItem value="quick_wins">Quick wins (lower-risk, high-feasibility)</SelectItem>
                          </SelectContent>
                        </Select>
                        <div className="text-xs text-gray-500 leading-4">
                          Uses site water stress, regulatory tightening, and feasibility to risk-adjust impact.
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Summary operation</Label>
                        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3">
                          <div className="text-xs font-bold text-gray-900">Summary operation</div>
                          <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                            The allocator considers <span className="font-bold text-gray-800">{candidateProjects.length}</span> draft projects across
                            <span className="font-bold text-gray-800"> {waterTargets.length}</span> Water targets, applying
                            <span className="font-bold text-gray-800"> {targetWeights.label}</span> weighting and
                            <span className="font-bold text-gray-800"> {riskPriorityLabel}</span> risk logic.
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}

            {stage === "processing" ? (
              <div className="mt-6">
                <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 text-center">
                  <div className="mx-auto w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
                    <Wand2 className="h-6 w-6 text-[#3F6EE8]" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Optimizing investments</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Scoring projects across water targets, de-duplicating shared raw components, and allocating capital.
                  </p>
                  <div className="mt-6">
                    <Progress value={progress} className="h-2" />
                    <div className="mt-2 text-xs text-gray-500">{progress}% complete</div>
                  </div>
                </div>
              </div>
            ) : null}

            {stage === "output" ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-white border border-gray-200 p-4">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Selected projects</div>
                    <div className="mt-1 text-xl font-bold text-gray-900">{allocation.selected.length}</div>
                  </div>
                  <div className="rounded-2xl bg-white border border-gray-200 p-4">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Allocated CAPEx</div>
                    <div className="mt-1 text-xl font-bold text-gray-900">{formatCurrencyWhole(allocation.totalCapex)}</div>
                    <div className="mt-1 text-xs text-gray-500">Budget left: {formatCurrencyWhole(allocation.budgetLeft)}</div>
                  </div>
                  <div className="rounded-2xl bg-white border border-gray-200 p-4">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 cursor-help">
                          Capital efficiency
                          <Info className="h-3 w-3" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[280px] text-xs leading-5">
                        Total CAPEx divided by the sum of m³ improvements across m³-based Water targets (withdrawals + discharges). Lower is better.
                      </TooltipContent>
                    </Tooltip>
                    <div className="mt-1 text-xl font-bold text-gray-900">
                      {allocation.totalM3Impact > 0
                        ? `$${formatNumberShort(allocation.totalCapex / allocation.totalM3Impact)}`
                        : "—"}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">$ per m³ (proxy)</div>
                  </div>
                  <div className="rounded-2xl bg-white border border-gray-200 p-4">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">High-risk share</div>
                    <div className="mt-1 text-xl font-bold text-gray-900">{allocation.highRiskShare.toFixed(0)}%</div>
                    <div className="mt-1 text-xs text-gray-500">Share of CAPEx in high-risk sites</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
                  <div className="space-y-5">
                    <Card className="border-gray-200 shadow-none overflow-hidden">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Recommended investments</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {allocation.selected.length === 0 ? (
                          <div className="py-10 text-sm text-gray-500 text-center">No projects can be selected under the current constraints.</div>
                        ) : (
                          allocation.selected.map((item) => {
                            const riskLevel = getSiteWaterRiskLevel(item.ctx);
                            const riskPill = getWaterRiskPill(riskLevel);

                            const m3Impact = Object.entries(item.perTargetImpact).reduce((acc, [targetId, value]) => {
                              const target = waterTargetById.get(targetId);
                              if (!target) return acc;
                              if (target.scoreUnitLabel !== "m³") return acc;
                              return acc + value;
                            }, 0);

                            const costPerM3 = m3Impact > 0 ? item.project.capex / m3Impact : null;

                            return (
                              <div
                                key={item.project.id}
                                className="w-full border border-gray-100 bg-white rounded-md px-3 py-2"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-gray-900 truncate">{item.project.name}</div>
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                      <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-none text-[10px] font-semibold">
                                        {item.project.siteName || "Site"}
                                      </Badge>
                                      <Badge variant="outline" className={cn("text-[10px] font-semibold bg-white", riskPill)}>
                                        {riskLevel} risk
                                      </Badge>
                                      <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                        CAPEx: {formatCurrencyWhole(item.project.capex)}
                                      </Badge>

                                      {m3Impact > 0 ? (
                                        <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                          Impact: <SmartNumber value={m3Impact} /> m³
                                        </Badge>
                                      ) : null}

                                      {costPerM3 !== null ? (
                                        <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                          Cost: ${formatNumberShort(costPerM3)} / m³
                                        </Badge>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-2 text-xs text-gray-500">
                                  Targets impacted:{" "}
                                  {(item.project.relevantTargetIds || [])
                                    .filter((id) => waterTargets.some((t) => t.id === id))
                                    .map((id) => waterTargets.find((t) => t.id === id)?.metric)
                                    .filter(Boolean)
                                    .join(", ") || "—"}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </CardContent>
                    </Card>

                  </div>

                  <aside className="bg-gray-50 rounded-lg p-4 border border-gray-100 space-y-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-900">CAPEx allocation</div>
                      <div className="mt-3 h-[220px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={allocation.pieData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={60}
                              outerRadius={90}
                              paddingAngle={2}
                              stroke="transparent"
                            >
                              {allocation.pieData.map((entry, index) => (
                                <Cell
                                  key={`${entry.name}-${index}`}
                                  fill={entry.name === "Budget left" ? "#E5E7EB" : pieColors[index % pieColors.length]}
                                />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              formatter={(value: any) => formatCurrencyWhole(Number(value) || 0)}
                              contentStyle={{ fontSize: 12, borderRadius: 12 }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <div className="text-xs text-gray-500">Total</div>
                          <div className="text-sm font-bold text-gray-900">{formatCurrencyWhole(allocation.totalCapex)}</div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-gray-900">Ranked plant prioritization</div>
                      <div className="mt-2 space-y-2">
                        {allocation.plantRanking.length === 0 ? (
                          <div className="text-xs text-gray-500">No sites in recommended investments.</div>
                        ) : (
                          allocation.plantRanking.slice(0, 8).map((plant, idx) => (
                            <div key={plant.siteId} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2">
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-gray-900 truncate">
                                  {idx + 1}. {plant.siteName}
                                </div>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  <Badge variant="outline" className={cn("text-[10px] font-semibold bg-white", getWaterRiskPill(plant.risk))}>
                                    {plant.risk} risk
                                  </Badge>
                                  <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                    CAPEx: {formatNumberShort(plant.capex)}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-dashed border-gray-200 bg-white px-3 py-2">
                      <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Scenario output</div>
                      <div className="mt-1 text-xs text-gray-600 leading-5">
                        Selected projects will be used to generate per-target scenarios for all Water targets they impact.
                      </div>
                      <Button
                        size="sm"
                        className="mt-3 w-full"
                        onClick={() => setStage("create")}
                        disabled={allocation.selected.length === 0}
                      >
                        Create scenarios
                      </Button>
                    </div>
                  </aside>
                </div>
              </div>
            ) : null}

            {stage === "impact" ? (
              <div className="space-y-6">
                <Card className="border-none shadow-none overflow-hidden">
                  <CardContent className="space-y-4">
                    {impactAssessment.impacted.length === 0 ? (
                      <div className="py-10 text-sm text-gray-500 text-center">No targets are impacted by the current selection.</div>
                    ) : (
                      <div className="space-y-3 mt-4">
                        {impactAssessment.impacted.map((entry) => {
                          const statusTone = (status: "on-track" | "off-track") =>
                            status === "on-track"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : "bg-rose-50 text-rose-700 border-rose-100";

                          const unitLabel = entry.target.scoreUnitLabel || "";

                          return (
                            <div key={entry.target.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex flex-row items-center justify-start gap-3">
                                  <div className="text-sm font-semibold text-gray-900 truncate">{entry.target.name}</div>
                                  <div className="text-xs text-gray-500 mt-1">
                                    Metric: <span className="font-semibold text-gray-700">{entry.target.metric}</span>
                                    <span className="mx-2 text-gray-300">•</span>
                                    Target year: <span className="font-semibold text-gray-700">{entry.target.year}</span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <Badge variant="outline" className={cn("text-[10px] font-bold bg-white", statusTone(entry.currentStatus))}>
                                    Current: {entry.currentStatus === "on-track" ? "On track" : "Off track"}
                                  </Badge>
                                  <Badge variant="outline" className={cn("text-[10px] font-bold bg-white", statusTone(entry.afterStatus))}>
                                    If implemented: {entry.afterStatus === "on-track" ? "On track" : "Off track"}
                                  </Badge>
                                </div>
                              </div>

                              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="rounded-xl bg-gray-50 p-3">
                                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Current</div>
                                  <div className="mt-2 grid grid-cols-2 gap-3">
                                    <div>
                                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gap to target</div>
                                      <div className="mt-1 text-sm font-bold text-gray-900">
                                        <SmartNumber value={entry.currentRemainingGap} />{unitLabel ? ` ${unitLabel}` : ""}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Projected achievement</div>
                                      <div className="mt-1 text-sm font-bold text-gray-900">{Math.round(entry.currentAchievement)}%</div>
                                    </div>
                                  </div>
                                </div>

                                <div className="rounded-xl bg-blue-50/60 p-3">
                                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">If implemented</div>
                                  <div className="mt-2 grid grid-cols-2 gap-3">
                                    <div>
                                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gap to target</div>
                                      <div className="mt-1 text-sm font-bold text-gray-900">
                                        <SmartNumber value={entry.afterRemainingGap} />{unitLabel ? ` ${unitLabel}` : ""}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Projected achievement</div>
                                      <div className="mt-1 text-sm font-bold text-gray-900">{Math.round(entry.afterAchievement)}%</div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : null}

            {stage === "create" ? (
              <div className="space-y-6">
                <Card className="border-gray-200 shadow-none overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Create scenarios</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600">
                      Choose which Water targets should receive a new scenario in Target Tracking based on these recommended investments.
                    </p>

                    {impactAssessment.impacted.length === 0 ? (
                      <div className="py-10 text-sm text-gray-500 text-center">No impacted targets to create scenarios for.</div>
                    ) : (
                      <div className="space-y-2">
                        {impactAssessment.impacted.map((entry) => {
                          const checked = scenarioTargetIds.includes(entry.target.id);

                          return (
                            <div key={entry.target.id} className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2">
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(next) => {
                                  const isChecked = Boolean(next);
                                  setScenarioTargetIds((prev) => {
                                    if (isChecked) return Array.from(new Set([...prev, entry.target.id]));
                                    return prev.filter((id) => id !== entry.target.id);
                                  });
                                }}
                                className="mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-gray-900 truncate">{entry.target.name}</div>
                                <div className="text-[11px] text-gray-500 mt-0.5">Metric: {entry.target.metric}</div>
                              </div>
                              <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white shrink-0">
                                If implemented: {entry.afterStatus === "on-track" ? "On track" : "Off track"}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="rounded-xl border border-dashed border-gray-200 bg-white px-3 py-2">
                      <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">What happens</div>
                      <div className="mt-1 text-xs text-gray-600 leading-5">
                        The system will create scenarios and mark the recommended investments as active for the selected targets.
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>

          <div className="border-t border-gray-100 bg-white px-6 py-4 flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>

            {stage === "inputs" ? (
              <Button
                className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                onClick={() => setStage("processing")}
                disabled={candidateProjects.length === 0}
              >
                Generate recommendation
              </Button>
            ) : null}

            {stage === "output" ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setStage("inputs");
                  }}
                >
                  Adjust constraints
                </Button>
                <Button
                  className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                  onClick={() => setStage("impact")}
                  disabled={allocation.selected.length === 0}
                >
                  Impact on targets
                </Button>
              </>
            ) : null}

            {stage === "impact" ? (
              <>
                <Button variant="outline" onClick={() => setStage("output")}>
                  Back to recommended investments
                </Button>
                <Button
                  className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                  onClick={() => setStage("create")}
                  disabled={impactAssessment.impacted.length === 0}
                >
                  Create scenarios
                </Button>
              </>
            ) : null}

            {stage === "create" ? (
              <>
                <Button variant="outline" onClick={() => setStage("impact")}>
                  Back to impact
                </Button>
                <Button
                  className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                  onClick={() => {
                    onSave?.({
                      portfolioProjects: allocation.selected.map((item) => item.project),
                      totalCapex: allocation.totalCapex,
                      totalImpactIndex: allocation.totalImpactIndex,
                      perTargetTotals: allocation.perTargetTotals,
                      targetIdsToCreate: scenarioTargetIds,
                      estimatedProjectedAchievementByTarget: impactAssessment.estimatedProjectedAchievementByTarget,
                    });
                    onClose();
                  }}
                  disabled={scenarioTargetIds.length === 0 || allocation.selected.length === 0}
                >
                  Create scenarios
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

type WaterPathwayBudgetType = "total_capex" | "annual_capex";

type WaterPathwayStrategy = "lowest_capex" | "fastest" | "risk_first";

type WaterPathwayStep =
  | "target"
  | "budget"
  | "scope"
  | "processing"
  | "compare"
  | "details"
  | "create"
  | "confirmation";

type WaterKpiMetricId = "wur";

type ProductionForecastAdjustment = {
  siteId: string;
  startYear: number;
  endYear: number;
  upliftPct: number;
};

type WaterPathwayProjectCategory =
  | "Reuse & recycling"
  | "Process efficiency"
  | "Leakage & losses"
  | "Supply & sourcing"
  | "Monitoring & control";

type PathwayProjectScoreBreakdown = {
  kpiImpactScore: number;
  costEffectivenessScore: number;
  feasibilityScore: number;
  waterRiskScore: number;
  regulationScore: number;
  bandwidthScore: number;
  totalScore: number;
};

type WaterPathwayPlannedProject = {
  project: Project;
  scheduledYear: number;
  kpiDelta: number;
  score: PathwayProjectScoreBreakdown;
  siteId: string;
  siteName: string;
  zoneId: string;
  zoneName: string;
  riskLevel: WaterRiskLevel;
  feasibility: SiteRiskContext["feasibility"];
};

type WaterPathwayOption = {
  id: WaterPathwayStrategy;
  label: string;
  description: string;
  plannedProjects: WaterPathwayPlannedProject[];
  yearlyKpi: Array<{ year: number; kpi: number }>;
  expected2030Kpi: number;
  targetHitYear: number | null;
  totalCapex: number;
  projectsIncluded: number;
  highRiskLocationsIncluded: number;
  durationStartYear: number | null;
  durationEndYear: number | null;
  factorTotals: Omit<PathwayProjectScoreBreakdown, "totalScore">;
};

function normalizeScore(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return 0;
  if (max === min) return 0;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

function clampNumber(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function formatPct(value: number) {
  if (!Number.isFinite(value)) return "0%";
  return `${Math.round(value * 100)}%`;
}

function parseProjectTimelineStartYear(timeline?: string) {
  if (!timeline) return null;
  const match = timeline.match(/(19|20)\d{2}/g);
  if (!match || match.length === 0) return null;
  const years = match.map((value) => Number(value)).filter((value) => Number.isFinite(value));
  if (years.length === 0) return null;
  return Math.min(...years);
}

function getProjectCategory(project: Project): WaterPathwayProjectCategory {
  const name = `${project.name} ${project.description}`.toLowerCase();
  if (name.includes("reuse") || name.includes("recycling") || name.includes("ro") || name.includes("membrane")) {
    return "Reuse & recycling";
  }
  if (name.includes("leak") || name.includes("loss") || name.includes("pipe") || name.includes("repair")) {
    return "Leakage & losses";
  }
  if (name.includes("sensor") || name.includes("monitor") || name.includes("meter") || name.includes("iot") || name.includes("digital")) {
    return "Monitoring & control";
  }
  if (name.includes("well") || name.includes("source") || name.includes("supply") || name.includes("harvest")) {
    return "Supply & sourcing";
  }
  return "Process efficiency";
}

function buildExpandedWaterProjectPool(projects: Project[], targetCount: number) {
  const water = projects.filter((project) => project.type === "water");
  if (water.length >= targetCount) return water;

  const categories: WaterPathwayProjectCategory[] = [
    "Reuse & recycling",
    "Process efficiency",
    "Leakage & losses",
    "Supply & sourcing",
    "Monitoring & control",
  ];

  const clones: Project[] = [];
  for (let i = 0; i < targetCount - water.length; i += 1) {
    const base = water[i % Math.max(1, water.length)];
    const category = categories[i % categories.length];

    const capexMultiplier = 0.6 + (i % 9) * 0.12;
    const impactMultiplier = 0.5 + (i % 7) * 0.13;

    clones.push({
      ...base,
      id: `${base?.id ?? "proj"}-clone-${i}`,
      name: `${category}: ${base?.name ?? "Water project"} #${i + 1}`,
      description: `${category} initiative generated for scaling tests.`,
      capex: Math.round((base?.capex ?? 500_000) * capexMultiplier + (i % 5) * 25_000),
      impactValue: clampNumber((base?.impactValue ?? 4) * impactMultiplier, 1, 18),
      absoluteImpact: Math.round((base?.absoluteImpact ?? 900) * impactMultiplier),
      timeline: i % 2 === 0 ? "2025 - 2026" : "2026 - 2027",
      status: "Draft",
      relevantTargetIds: Array.from(new Set([...(base?.relevantTargetIds ?? []), "water-efficiency"])),
    });
  }

  return [...water, ...clones];
}

function buildWaterPathways({
  projects,
  baselineKpi,
  baselineYear,
  targetKpi,
  targetYear,
  budgetType,
  budgetValue,
  zoneId,
  siteId,
  category,
  excludedProjectIds,
  lockedProjectIds,
  productionAdjustments,
  customWeights,
}: {
  projects: Project[];
  baselineKpi: number;
  baselineYear: number;
  targetKpi: number;
  targetYear: number;
  budgetType: WaterPathwayBudgetType;
  budgetValue: number;
  zoneId: string;
  siteId: string;
  category: string;
  excludedProjectIds: Set<string>;
  lockedProjectIds: Set<string>;
  productionAdjustments: ProductionForecastAdjustment[];
  customWeights: {
    roi: number;
    feasibility: number;
    bandwidth: number;
    risk: number;
    regulation: number;
  };
}): WaterPathwayOption[] {
  const horizonYears = Math.max(1, targetYear - baselineYear);

  const siteById = new Map(SITES.map((site) => [site.id, site] as const));
  const groupById = new Map(SITE_GROUPS.map((group) => [group.id, group] as const));

  const eligible = projects
    .filter((project) => project.type === "water")
    .filter((project) => {
      if (excludedProjectIds.has(project.id)) return false;
      if (!project.siteId) return false;
      const site = siteById.get(project.siteId);
      if (!site) return false;
      if (zoneId !== "all" && site.groupId !== zoneId) return false;
      if (siteId !== "all" && project.siteId !== siteId) return false;
      if (category !== "all" && getProjectCategory(project) !== category) return false;
      return true;
    });

  const projectMeta = eligible.map((project) => {
    const site = siteById.get(project.siteId!);
    const group = groupById.get(site?.groupId ?? "");
    const riskContext = getSiteRiskContext(project.siteId);
    const riskLevel = getSiteWaterRiskLevel(riskContext);
    const feasibilityScore = getFeasibilityScore(riskContext.feasibility);
    const regulationScore = riskContext.regulation === "Tightening" ? 1 : 0.4;

    const kpiDelta = baselineKpi * (clampNumber(project.impactValue ?? 0, 0, 30) / 100) * (0.65 + 0.35 * feasibilityScore);
    const costEffectiveness = kpiDelta > 0 ? kpiDelta / Math.max(1, project.capex) : 0;
    const timelineStart = parseProjectTimelineStartYear(project.timeline) ?? baselineYear + 1;

    return {
      project,
      siteId: project.siteId!,
      siteName: project.siteName || site?.name || "Site",
      zoneId: site?.groupId || "unknown",
      zoneName: group?.name || "Zone",
      riskLevel,
      feasibility: riskContext.feasibility,
      riskContext,
      feasibilityScore,
      regulationScore,
      kpiDelta,
      costEffectiveness,
      timelineStart,
    };
  });

  const minCostEff = Math.min(...projectMeta.map((item) => item.costEffectiveness));
  const maxCostEff = Math.max(...projectMeta.map((item) => item.costEffectiveness));
  const minDelta = Math.min(...projectMeta.map((item) => item.kpiDelta));
  const maxDelta = Math.max(...projectMeta.map((item) => item.kpiDelta));
  const minCapex = Math.min(...projectMeta.map((item) => item.project.capex));
  const maxCapex = Math.max(...projectMeta.map((item) => item.project.capex));
  const minTimelineStart = Math.min(...projectMeta.map((item) => item.timelineStart));
  const maxTimelineStart = Math.max(...projectMeta.map((item) => item.timelineStart));

  const riskValue = (risk: WaterRiskLevel) => {
    switch (risk) {
      case "High":
        return 1;
      case "Med-high":
        return 0.82;
      case "Med":
        return 0.64;
      case "Med-low":
        return 0.46;
      case "Low":
        return 0.3;
    }
  };

  const siteWeights = (() => {
    const counts = new Map<string, number>();
    for (const meta of projectMeta) {
      counts.set(meta.siteId, (counts.get(meta.siteId) ?? 0) + 1);
    }

    const total = Array.from(counts.values()).reduce((acc, value) => acc + value, 0) || 1;
    const weights = new Map<string, number>();
    for (const [siteId, count] of counts.entries()) {
      weights.set(siteId, count / total);
    }
    return weights;
  })();

  const getProductionUpliftForYear = (year: number) => {
    if (productionAdjustments.length === 0) return 0;

    let uplift = 0;
    for (const adj of productionAdjustments) {
      if (adj.startYear > year || adj.endYear < year) continue;
      const weight = siteWeights.get(adj.siteId) ?? 0;
      uplift += weight * clampNumber(adj.upliftPct, 0, 80);
    }

    return clampNumber(uplift, 0, 80);
  };

  const applyProductionForecast = (kpi: number, year: number) => {
    const uplift = getProductionUpliftForYear(year);
    if (uplift <= 0) return kpi;
    return kpi / (1 + uplift / 100);
  };

  const computeScore = (
    meta: (typeof projectMeta)[number],
    strategy: WaterPathwayStrategy,
    bandwidthPenalty: number,
  ): PathwayProjectScoreBreakdown => {
    const kpiImpactScore = normalizeScore(meta.kpiDelta, minDelta, maxDelta);
    const costEffectivenessScore = normalizeScore(meta.costEffectiveness, minCostEff, maxCostEff);
    const feasibilityScore = meta.feasibilityScore;
    const waterRiskScore = riskValue(meta.riskLevel);
    const regulationScore = meta.regulationScore;
    const bandwidthScore = 1 - bandwidthPenalty;

    // Secondary signals to force differentiation between strategies.
    const capexScore = 1 - normalizeScore(meta.project.capex, minCapex, maxCapex);
    const urgencyScore = 1 - normalizeScore(meta.timelineStart, minTimelineStart, maxTimelineStart);

    let weights = { roi: 0.35, feasibility: 0.2, bandwidth: 0.15, risk: 0.2, regulation: 0.1 };

    if (strategy === "lowest_capex") {
      weights = { roi: 0.65, feasibility: 0.12, bandwidth: 0.08, risk: 0.08, regulation: 0.07 };
    }

    if (strategy === "fastest") {
      weights = { roi: 0.18, feasibility: 0.18, bandwidth: 0.16, risk: 0.22, regulation: 0.26 };
    }

    if (strategy === "risk_first") {
      weights = { ...weights, ...customWeights };
      const total = Object.values(weights).reduce((acc, value) => acc + value, 0) || 1;
      weights = {
        roi: weights.roi / total,
        feasibility: weights.feasibility / total,
        bandwidth: weights.bandwidth / total,
        risk: weights.risk / total,
        regulation: weights.regulation / total,
      };
    }

    const strategyBoost = strategy === "risk_first" ? 0.2 : strategy === "fastest" ? 0.15 : 0.1;

    const totalScore =
      kpiImpactScore * (0.32 + strategyBoost) +
      costEffectivenessScore * weights.roi +
      feasibilityScore * weights.feasibility +
      bandwidthScore * weights.bandwidth +
      waterRiskScore * weights.risk +
      regulationScore * weights.regulation +
      (strategy === "lowest_capex" ? capexScore * 0.12 : 0) +
      (strategy === "fastest" ? urgencyScore * 0.18 : 0) +
      (strategy === "risk_first" ? waterRiskScore * 0.12 : 0);

    return {
      kpiImpactScore,
      costEffectivenessScore,
      feasibilityScore,
      waterRiskScore,
      regulationScore,
      bandwidthScore,
      totalScore,
    };
  };

  const buildOption = (strategy: WaterPathwayStrategy): WaterPathwayOption => {
    const horizonStart = baselineYear + 1;
    const years = Array.from({ length: targetYear - horizonStart + 1 }, (_, idx) => horizonStart + idx);

    const annualBudget = budgetType === "annual_capex" ? budgetValue : budgetValue / horizonYears;

    const selected: WaterPathwayPlannedProject[] = [];
    const selectedProjectIds = new Set<string>();
    const capexUsedByYear = new Map<number, number>();
    const projectsPerSiteYear = new Map<string, number>();

    const lockFirst = projectMeta.filter((meta) => lockedProjectIds.has(meta.project.id));

    const scheduleProject = (meta: (typeof projectMeta)[number], scheduledYear: number, score: PathwayProjectScoreBreakdown) => {
      const key = `${meta.siteId}:${scheduledYear}`;
      const load = projectsPerSiteYear.get(key) ?? 0;
      if (load >= 2) return false;

      const yearCapex = capexUsedByYear.get(scheduledYear) ?? 0;
      const capexLimit = strategy === "fastest" && budgetType === "total_capex" ? annualBudget * 1.6 : annualBudget;
      if (budgetType === "annual_capex" || budgetType === "total_capex") {
        if (yearCapex + meta.project.capex > capexLimit) return false;
      }

      projectsPerSiteYear.set(key, load + 1);
      capexUsedByYear.set(scheduledYear, yearCapex + meta.project.capex);

      selected.push({
        project: meta.project,
        scheduledYear,
        kpiDelta: meta.kpiDelta,
        score,
        siteId: meta.siteId,
        siteName: meta.siteName,
        zoneId: meta.zoneId,
        zoneName: meta.zoneName,
        riskLevel: meta.riskLevel,
        feasibility: meta.feasibility,
      });
      selectedProjectIds.add(meta.project.id);
      return true;
    };

    const sortMeta = (items: typeof projectMeta) => {
      if (strategy === "fastest") {
        return [...items].sort((a, b) => {
          if (b.kpiDelta !== a.kpiDelta) return b.kpiDelta - a.kpiDelta;
          return a.timelineStart - b.timelineStart;
        });
      }
      if (strategy === "lowest_capex") {
        return [...items].sort((a, b) => b.costEffectiveness - a.costEffectiveness);
      }
      return [...items].sort((a, b) => {
        const aRisk = riskValue(a.riskLevel);
        const bRisk = riskValue(b.riskLevel);
        if (bRisk !== aRisk) return bRisk - aRisk;
        return b.costEffectiveness - a.costEffectiveness;
      });
    };

    const orderedMeta = sortMeta(projectMeta);

    for (const meta of lockFirst) {
      if (selectedProjectIds.has(meta.project.id)) continue;
      const scheduledYear = clampNumber(meta.timelineStart, horizonStart, targetYear);
      const key = `${meta.siteId}:${scheduledYear}`;
      const bandwidthPenalty = (projectsPerSiteYear.get(key) ?? 0) / 2;
      const score = computeScore(meta, strategy, bandwidthPenalty);
      scheduleProject(meta, scheduledYear, score);
    }

    let remainingBudget = budgetValue;
    let projectedKpiRaw = baselineKpi;

    const getEffectiveKpi = (rawKpi: number, year: number) => applyProductionForecast(rawKpi, year);

    const pickProject = (meta: (typeof projectMeta)[number], year: number) => {
      if (selectedProjectIds.has(meta.project.id)) return false;
      if (meta.project.capex > remainingBudget) return false;

      const key = `${meta.siteId}:${year}`;
      const bandwidthPenalty = (projectsPerSiteYear.get(key) ?? 0) / 2;
      const score = computeScore(meta, strategy, bandwidthPenalty);

      if (!scheduleProject(meta, year, score)) return false;
      remainingBudget -= meta.project.capex;
      projectedKpiRaw = projectedKpiRaw - meta.kpiDelta;
      return true;
    };

    for (const year of years) {
      const yearBudgetLimit = budgetType === "annual_capex" ? annualBudget : Math.min(annualBudget, remainingBudget);
      const alreadyAllocated = capexUsedByYear.get(year) ?? 0;
      let remainingForYear = Math.max(0, yearBudgetLimit - alreadyAllocated);

      const candidates = orderedMeta.filter((meta) => meta.project.capex <= remainingForYear && meta.project.capex <= remainingBudget);

      const scoredCandidates = candidates
        .map((meta) => {
          const key = `${meta.siteId}:${year}`;
          const bandwidthPenalty = (projectsPerSiteYear.get(key) ?? 0) / 2;
          return { meta, score: computeScore(meta, strategy, bandwidthPenalty) };
        })
        .sort((a, b) => b.score.totalScore - a.score.totalScore);

      for (const item of scoredCandidates) {
        if (getEffectiveKpi(projectedKpiRaw, year) <= targetKpi) break;
        if (remainingForYear <= 0) break;
        if (item.meta.project.capex > remainingForYear) continue;

        const didPick = pickProject(item.meta, year);
        if (didPick) {
          remainingForYear -= item.meta.project.capex;
        }
      }

      if (getEffectiveKpi(projectedKpiRaw, year) <= targetKpi) {
        // Keep scheduling locked items, but stop greedy picking.
        continue;
      }
    }

    const yearlyKpi: Array<{ year: number; kpi: number }> = [{ year: baselineYear, kpi: baselineKpi }];
    for (let year = baselineYear + 1; year <= targetYear; year += 1) {
      const delta = selected
        .filter((item) => item.scheduledYear <= year)
        .reduce((acc, item) => acc + item.kpiDelta, 0);
      const rawKpi = baselineKpi - delta;
      yearlyKpi.push({ year, kpi: applyProductionForecast(rawKpi, year) });
    }

    const targetHitYear = yearlyKpi.find((point) => point.year > baselineYear && point.kpi <= targetKpi)?.year ?? null;

    const totalCapex = selected.reduce((acc, item) => acc + item.project.capex, 0);

    const highRiskLocationsIncluded = new Set(
      selected.filter((item) => item.riskLevel === "High" || item.riskLevel === "Med-high").map((item) => item.siteId),
    );

    const scheduledYears = selected.map((item) => item.scheduledYear);
    const durationStartYear = scheduledYears.length ? Math.min(...scheduledYears) : null;
    const durationEndYear = scheduledYears.length ? Math.max(...scheduledYears) : null;

    const factorTotals = selected.reduce(
      (acc, item) => {
        acc.kpiImpactScore += item.score.kpiImpactScore;
        acc.costEffectivenessScore += item.score.costEffectivenessScore;
        acc.feasibilityScore += item.score.feasibilityScore;
        acc.waterRiskScore += item.score.waterRiskScore;
        acc.regulationScore += item.score.regulationScore;
        acc.bandwidthScore += item.score.bandwidthScore;
        return acc;
      },
      {
        kpiImpactScore: 0,
        costEffectivenessScore: 0,
        feasibilityScore: 0,
        waterRiskScore: 0,
        regulationScore: 0,
        bandwidthScore: 0,
      },
    );

    return {
      id: strategy,
      label:
        strategy === "lowest_capex"
          ? "Lowest CAPEX to target"
          : strategy === "fastest"
            ? "Fastest to target"
            : "Risk-first pathway",
      description:
        strategy === "lowest_capex"
          ? "Prioritizes the most cost-effective projects to close the KPI gap by 2030."
          : strategy === "fastest"
            ? "Front-loads high-impact projects to reach the target earlier, even if the mix costs more."
            : "Prioritizes high-risk sites (stress + regulation) while still closing the KPI gap.",
      plannedProjects: selected
        .slice()
        .sort((a, b) => a.scheduledYear - b.scheduledYear || b.score.totalScore - a.score.totalScore),
      yearlyKpi,
      expected2030Kpi: yearlyKpi[yearlyKpi.length - 1]?.kpi ?? baselineKpi,
      targetHitYear,
      totalCapex,
      projectsIncluded: selected.length,
      highRiskLocationsIncluded: highRiskLocationsIncluded.size,
      durationStartYear,
      durationEndYear,
      factorTotals,
    };
  };

  return [buildOption("lowest_capex"), buildOption("fastest"), buildOption("risk_first")];
}

function WaterInvestmentPathwayWizard({
  isOpen,
  onClose,
  selectedTarget,
  baselineScenario,
  projects,
  onCreateScenario,
}: {
  isOpen: boolean;
  onClose: () => void;
  selectedTarget: TargetData | null;
  baselineScenario: Scenario | null;
  projects: Project[];
  onCreateScenario: (scenario: Scenario) => void;
}) {
  const target = selectedTarget?.type === "water" ? selectedTarget : (MOCK_TARGETS.find((t) => t.id === "water-efficiency") ?? null);

  const waterProjectPool = useMemo(() => buildExpandedWaterProjectPool(projects, 520), [projects]);

  const [step, setStep] = useState<WaterPathwayStep>("target");

  const defaultBaselineYear = 2023;
  const defaultTargetYear = target?.year ?? 2030;

  const [baselineYear, setBaselineYear] = useState(defaultBaselineYear);
  const [baselineValue, setBaselineValue] = useState(target?.baselineValue ?? 2.9);
  const [targetYear, setTargetYear] = useState(defaultTargetYear);
  const [targetValue, setTargetValue] = useState(target?.targetValueNumeric ?? 2.4);

  const formatNumericInput = useCallback((value: number, fractionDigits: number) => {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: 0,
    }).format(value);
  }, []);

  const parseNumericInput = useCallback((raw: string) => {
    const cleaned = raw.replace(/,/g, "").trim();
    if (cleaned.length === 0) return null;
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return null;
    return parsed;
  }, []);

  const [baselineValueInput, setBaselineValueInput] = useState(() => formatNumericInput(target?.baselineValue ?? 2.9, 3));
  const [targetValueInput, setTargetValueInput] = useState(() => formatNumericInput(target?.targetValueNumeric ?? 2.4, 3));

  const [productionAdjustments, setProductionAdjustments] = useState<ProductionForecastAdjustment[]>([]);

  const [budgetType, setBudgetType] = useState<WaterPathwayBudgetType>("total_capex");
  const [budgetValue, setBudgetValue] = useState(2_000_000);
  const [budgetValueInput, setBudgetValueInput] = useState(() => formatNumericInput(2_000_000, 0));

  const [zoneId, setZoneId] = useState<string>(SITE_GROUPS[0]?.id ?? "all");
  const [siteId, setSiteId] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");

  const [excludedProjectIds, setExcludedProjectIds] = useState<Set<string>>(() => new Set());
  const [lockedProjectIds, setLockedProjectIds] = useState<Set<string>>(() => new Set());

  const [simulationProgress, setSimulationProgress] = useState(0);
  const [selectedPathwayId, setSelectedPathwayId] = useState<WaterPathwayStrategy>("lowest_capex");
  const [detailTab, setDetailTab] = useState<"glidepath" | "plants" | "projects">("glidepath");

  const [customWeights, setCustomWeights] = useState({
    roi: 0.35,
    feasibility: 0.2,
    bandwidth: 0.15,
    risk: 0.2,
    regulation: 0.1,
  });

  const gapToTarget = useMemo(() => {
    const gap = baselineValue - targetValue;
    return gap;
  }, [baselineValue, targetValue]);

  const availableSites = useMemo(() => {
    const siteById = new Map(SITES.map((site) => [site.id, site] as const));
    const ids = new Set<string>();

    for (const project of waterProjectPool) {
      if (!project.siteId) continue;
      const site = siteById.get(project.siteId);
      if (!site) continue;
      if (zoneId !== "all" && site.groupId !== zoneId) continue;
      ids.add(project.siteId);
    }

    return Array.from(ids)
      .map((id) => siteById.get(id))
      .filter(Boolean)
      .sort((a, b) => (a?.name ?? "").localeCompare(b?.name ?? ""));
  }, [waterProjectPool, zoneId]);

  const eligibleStats = useMemo(() => {
    const siteById = new Map(SITES.map((site) => [site.id, site] as const));

    const eligible = waterProjectPool
      .filter((project) => project.type === "water")
      .filter((project) => {
        if (!project.siteId) return false;
        const site = siteById.get(project.siteId);
        if (!site) return false;
        if (zoneId !== "all" && site.groupId !== zoneId) return false;
        if (siteId !== "all" && project.siteId !== siteId) return false;
        if (category !== "all" && getProjectCategory(project) !== category) return false;
        return true;
      });

    const eligibleSites = new Set(eligible.map((project) => project.siteId).filter(Boolean));

    return {
      eligibleProjects: eligible.length,
      eligibleSites: eligibleSites.size,
      totalCapexPotential: eligible.reduce((acc, project) => acc + project.capex, 0),
    };
  }, [waterProjectPool, zoneId, siteId, category]);

  const pathways = useMemo(() => {
    return buildWaterPathways({
      projects: waterProjectPool,
      baselineKpi: baselineValue,
      baselineYear,
      targetKpi: targetValue,
      targetYear,
      budgetType,
      budgetValue,
      zoneId,
      siteId,
      category,
      excludedProjectIds,
      lockedProjectIds,
      productionAdjustments,
      customWeights,
    });
  }, [
    waterProjectPool,
    baselineValue,
    baselineYear,
    targetValue,
    targetYear,
    budgetType,
    budgetValue,
    zoneId,
    siteId,
    category,
    excludedProjectIds,
    lockedProjectIds,
    productionAdjustments,
    customWeights,
  ]);

  const selectedPathway = pathways.find((option) => option.id === selectedPathwayId) ?? pathways[0];

  const productionSiteWeights = useMemo(() => {
    const siteById = new Map(SITES.map((site) => [site.id, site] as const));
    const counts = new Map<string, number>();

    for (const project of waterProjectPool) {
      if (!project.siteId) continue;
      const site = siteById.get(project.siteId);
      if (!site) continue;
      if (zoneId !== "all" && site.groupId !== zoneId) continue;
      if (siteId !== "all" && project.siteId !== siteId) continue;
      if (category !== "all" && getProjectCategory(project) !== category) continue;
      counts.set(project.siteId, (counts.get(project.siteId) ?? 0) + 1);
    }

    const total = Array.from(counts.values()).reduce((acc, value) => acc + value, 0) || 1;
    const weights = new Map<string, number>();
    for (const [key, value] of counts.entries()) {
      weights.set(key, value / total);
    }

    return weights;
  }, [waterProjectPool, zoneId, siteId, category]);

  const applyProductionForecastLocal = useCallback(
    (kpi: number, year: number) => {
      if (productionAdjustments.length === 0) return kpi;
      let uplift = 0;

      for (const adj of productionAdjustments) {
        if (adj.startYear > year || adj.endYear < year) continue;
        uplift += (productionSiteWeights.get(adj.siteId) ?? 0) * clampNumber(adj.upliftPct, 0, 80);
      }

      uplift = clampNumber(uplift, 0, 80);
      if (uplift <= 0) return kpi;
      return kpi / (1 + uplift / 100);
    },
    [productionAdjustments, productionSiteWeights],
  );

  const baselineGlidepath = useMemo(() => {
    const points: Array<{ year: number; kpi: number }> = [];
    for (let year = baselineYear; year <= targetYear; year += 1) {
      points.push({ year, kpi: applyProductionForecastLocal(baselineValue, year) });
    }
    return points;
  }, [applyProductionForecastLocal, baselineValue, baselineYear, targetYear]);

  const glidepathChartData = useMemo(() => {
    const pathwayPoints = selectedPathway?.yearlyKpi ?? [];
    const pathwayByYear = new Map(pathwayPoints.map((point) => [point.year, point.kpi] as const));

    return baselineGlidepath.map((point) => ({
      year: point.year,
      baseKpi: point.kpi,
      pathwayKpi: pathwayByYear.get(point.year) ?? point.kpi,
    }));
  }, [baselineGlidepath, selectedPathway?.yearlyKpi]);

  const pathwayPlantRanking = useMemo(() => {
    if (!selectedPathway) return [] as Array<{
      siteId: string;
      siteName: string;
      zoneName: string;
      riskLevel: WaterRiskLevel;
      capex: number;
      totalDelta: number;
      bandwidthPeak: number;
    }>;

    const bySite = new Map<string, {
      siteId: string;
      siteName: string;
      zoneName: string;
      riskLevel: WaterRiskLevel;
      capex: number;
      totalDelta: number;
      perYear: Map<number, number>;
    }>();

    for (const item of selectedPathway.plannedProjects) {
      const existing = bySite.get(item.siteId) ?? {
        siteId: item.siteId,
        siteName: item.siteName,
        zoneName: item.zoneName,
        riskLevel: item.riskLevel,
        capex: 0,
        totalDelta: 0,
        perYear: new Map<number, number>(),
      };

      existing.capex += item.project.capex;
      existing.totalDelta += item.kpiDelta;
      existing.perYear.set(item.scheduledYear, (existing.perYear.get(item.scheduledYear) ?? 0) + 1);
      bySite.set(item.siteId, existing);
    }

    return Array.from(bySite.values())
      .map((entry) => ({
        siteId: entry.siteId,
        siteName: entry.siteName,
        zoneName: entry.zoneName,
        riskLevel: entry.riskLevel,
        capex: entry.capex,
        totalDelta: entry.totalDelta,
        bandwidthPeak: Math.max(0, ...Array.from(entry.perYear.values())),
      }))
      .sort((a, b) => b.totalDelta - a.totalDelta)
      .slice(0, 20);
  }, [selectedPathway]);

  useEffect(() => {
    if (!isOpen) return;

    setStep("target");
    setSimulationProgress(0);
    setExcludedProjectIds(new Set());
    setLockedProjectIds(new Set());
    setProductionAdjustments([]);
    setSelectedPathwayId("lowest_capex");
    setDetailTab("glidepath");

    const defaultZone = SITE_GROUPS[0]?.id ?? "all";
    setZoneId(defaultZone);
    setSiteId("all");
    setCategory("all");

    const nextBaselineValue = target?.baselineValue ?? 2.9;
    const nextTargetValue = target?.targetValueNumeric ?? 2.4;

    setBaselineYear(defaultBaselineYear);
    setBaselineValue(nextBaselineValue);
    setBaselineValueInput(formatNumericInput(nextBaselineValue, 3));

    setTargetYear(defaultTargetYear);
    setTargetValue(nextTargetValue);
    setTargetValueInput(formatNumericInput(nextTargetValue, 3));

    setBudgetType("total_capex");
    setBudgetValue(2_000_000);
    setBudgetValueInput(formatNumericInput(2_000_000, 0));

    setCustomWeights({ roi: 0.35, feasibility: 0.2, bandwidth: 0.15, risk: 0.2, regulation: 0.1 });
  }, [isOpen, defaultTargetYear, target?.baselineValue, target?.targetValueNumeric]);

  useEffect(() => {
    if (step !== "processing") return;

    setSimulationProgress(10);
    const tick = window.setInterval(() => {
      setSimulationProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + 8;
      });
    }, 260);

    const timeout = window.setTimeout(() => {
      window.clearInterval(tick);
      setSimulationProgress(100);
      window.setTimeout(() => setStep("compare"), 380);
    }, 1400);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timeout);
    };
  }, [step]);

  const createScenarioFromPathway = useCallback(() => {
    if (!target) return;
    if (!selectedPathway) return;

    const strategyLabel =
      selectedPathway.id === "lowest_capex"
        ? "Lowest CAPEX"
        : selectedPathway.id === "fastest"
          ? "Fastest"
          : "Risk-first";

    const zoneLabel =
      zoneId === "all" ? "All zones" : SITE_GROUPS.find((group) => group.id === zoneId)?.name ?? "Zone";

    const budgetLabel = budgetType === "annual_capex" ? `${formatCurrencyWhole(budgetValue)} per year` : formatCurrencyWhole(budgetValue);

    const scenarioName = `Pathway – ${strategyLabel} – ${zoneLabel} – ${budgetLabel}`;

    const baselineProjects = baselineScenario?.projects ?? [];

    const recommended = selectedPathway.plannedProjects.map((item) => ({
      ...item.project,
      isActiveInScenario: true,
      description: `${item.project.description || ""}${item.project.description ? " " : ""}(Scheduled ${item.scheduledYear})`,
    }));

    const merged = new Map<string, Project>();
    for (const project of baselineProjects) {
      merged.set(project.id, {
        ...project,
        isActiveInScenario: Boolean(project.isActiveInScenario),
      });
    }
    for (const project of recommended) {
      merged.set(project.id, { ...project, isActiveInScenario: true });
    }

    const scenario: Scenario = {
      id: `pathway-${selectedPathway.id}-${Date.now()}`,
      name: scenarioName,
      description: `Scenario generated from the ${selectedPathway.label} pathway.`,
      isBaseline: false,
      projects: Array.from(merged.values()),
      projectedAchievement: clampNumber(((baselineValue - selectedPathway.expected2030Kpi) / Math.max(0.0001, baselineValue - targetValue)) * 100, 0, 200),
      status: "Pathway",
    };

    onCreateScenario(scenario);
    setStep("confirmation");
  }, [
    baselineScenario?.projects,
    baselineValue,
    budgetType,
    budgetValue,
    onCreateScenario,
    selectedPathway,
    target,
    targetValue,
    zoneId,
  ]);

  const coverageSentence = useMemo(() => {
    if (gapToTarget <= 0) return "You are already at or better than the target KPI.";
    return `You need to improve by ${gapToTarget.toFixed(2)} m³ by ${targetYear}.`;
  }, [gapToTarget, targetYear]);

  const pageTitle = target ? `Investment pathway for ${target.name} target` : "Water Investment Pathway";

  return (
    <Sheet open={isOpen} onOpenChange={(nextOpen) => {
      if (!nextOpen) onClose();
    }}>
      <SheetContent className="w-full sm:max-w-[1060px] p-0 overflow-hidden">
        <SheetHeader className="sr-only">
          <SheetTitle>{pageTitle}</SheetTitle>
          <SheetDescription>Build and compare 2030 investment pathways using a real KPI target and budget constraint.</SheetDescription>
        </SheetHeader>
        <TooltipProvider>
          <div className="flex flex-col h-full">
            <div className="px-6 py-5 border-b border-gray-100 bg-white flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Wizard</div>
                <div className="mt-1 text-xl font-bold text-gray-900">{pageTitle}</div>
                <div className="mt-1 text-sm text-gray-500">
                  Build and compare 2030 investment pathways using a real KPI target and budget constraint.
                </div>
              </div>
              <Button variant="outline" onClick={onClose} className="shrink-0">
                Close
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto bg-gray-50 px-6 py-6">

              {step === "target" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Define your 2030 Water Target</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Target KPI</Label>
                          <div className="mt-2 flex h-10 items-center rounded-md border border-gray-200 bg-gray-50 px-3 text-sm font-medium text-gray-700">
                            {target?.metric ?? "WUR"}
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Target year</Label>
                          <Input
                            className="mt-2"
                            value={String(targetYear)}
                            onChange={(event) => setTargetYear(Number(event.target.value) || defaultTargetYear)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Baseline year</Label>
                          <Input
                            className="mt-2"
                            value={String(baselineYear)}
                            onChange={(event) => setBaselineYear(Number(event.target.value) || defaultBaselineYear)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Baseline KPI value</Label>
                          <div className="relative mt-2">
                            <Input
                              className="pr-12"
                              value={baselineValueInput}
                              onChange={(event) => {
                                const next = event.target.value;
                                setBaselineValueInput(next);
                                const parsed = parseNumericInput(next);
                                if (parsed !== null) setBaselineValue(parsed);
                              }}
                              onBlur={() => setBaselineValueInput(formatNumericInput(baselineValue, 3))}
                              inputMode="decimal"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">m³</span>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Target KPI value</Label>
                          <div className="relative mt-2">
                            <Input
                              className="pr-12"
                              value={targetValueInput}
                              onChange={(event) => {
                                const next = event.target.value;
                                setTargetValueInput(next);
                                const parsed = parseNumericInput(next);
                                if (parsed !== null) setTargetValue(parsed);
                              }}
                              onBlur={() => setTargetValueInput(formatNumericInput(targetValue, 3))}
                              inputMode="decimal"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">m³</span>
                          </div>
                        </div>
                        <div className="flex items-end">
                          <div className="rounded-xl border border-dashed border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 leading-5">
                            Production forecast is used by default. You can add site-level production uplifts in the scope step.
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
                        <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Output preview</div>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm text-gray-600">Current gap to target</div>
                            <div className="mt-1 text-xl font-bold text-gray-900">{gapToTarget.toFixed(2)} m³</div>
                            <div className="mt-1 text-sm text-gray-500">{coverageSentence}</div>
                          </div>
                          <div className="rounded-xl bg-gray-50 border border-gray-100 p-3 text-sm text-gray-600 leading-6">
                            Assumption: projects reduce the KPI proportionally to their estimated impact and site feasibility.
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button className="bg-[#3F6EE8] hover:bg-[#2F56BF]" onClick={() => setStep("budget")}>Next: Budget</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "budget" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Set your investment constraint</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Budget type</Label>
                          <Select value={budgetType} onValueChange={(value) => setBudgetType(value as WaterPathwayBudgetType)}>
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="total_capex">Total CAPEX to {targetYear}</SelectItem>
                              <SelectItem value="annual_capex">Annual CAPEX</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Budget value</Label>
                          <div className="relative mt-2">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">$</span>
                            <Input
                              className="pl-7"
                              value={budgetValueInput}
                              onChange={(event) => {
                                const next = event.target.value;
                                setBudgetValueInput(next);
                                const parsed = parseNumericInput(next);
                                if (parsed !== null) setBudgetValue(Math.round(parsed));
                              }}
                              onBlur={() => setBudgetValueInput(formatNumericInput(budgetValue, 0))}
                              inputMode="numeric"
                            />
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {budgetType === "annual_capex" ? "USD per year" : "USD total"}
                          </div>
                        </div>
                      </div>


                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={() => setStep("target")}>Back</Button>
                        <Button className="bg-[#3F6EE8] hover:bg-[#2F56BF]" onClick={() => setStep("scope")}>Next: Scope</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}


              {step === "scope" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Select scope</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Zone / region</Label>
                          <Select value={zoneId} onValueChange={setZoneId}>
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All zones</SelectItem>
                              {SITE_GROUPS.map((group) => (
                                <SelectItem key={group.id} value={group.id}>
                                  {group.id === SITE_GROUPS[0]?.id ? `${group.name} (SAAZ pilot)` : group.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Site (optional)</Label>
                          <Select value={siteId} onValueChange={setSiteId}>
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All sites</SelectItem>
                              {availableSites.map((site) => (
                                <SelectItem key={site!.id} value={site!.id}>
                                  {site!.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Project category</Label>
                          <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger className="mt-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All categories</SelectItem>
                              {([
                                "Reuse & recycling",
                                "Process efficiency",
                                "Leakage & losses",
                                "Supply & sourcing",
                                "Monitoring & control",
                              ] as const).map((value) => (
                                <SelectItem key={value} value={value}>
                                  {value}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#e8eef7] p-4 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-gray-900">Production forecast simulations</div>
                            <div className="mt-1 text-xs text-gray-500 leading-5">
                              Increase production forecast for specific sites and years to see different pathways
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-2"
                            onClick={() => {
                              const defaultSite = availableSites[0]?.id ?? "";
                              if (!defaultSite) return;
                              setProductionAdjustments((prev) => [
                                ...prev,
                                {
                                  siteId: defaultSite,
                                  startYear: Math.min(baselineYear + 1, targetYear),
                                  endYear: targetYear,
                                  upliftPct: 10,
                                },
                              ]);
                            }}
                            disabled={availableSites.length === 0}
                          >
                            <Plus className="h-4 w-4" />
                            Add adjustment
                          </Button>
                        </div>

                        {productionAdjustments.length === 0 ? (
                          <div className="rounded-xl bg-gray-50 border border-gray-100 px-3 py-2 text-sm text-gray-600">
                            No production uplifts added.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {productionAdjustments.map((adj, idx) => (
                              <div key={`${adj.siteId}-${idx}`} className="rounded-xl border-none bg-transparent p-0">
                                <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.6fr_0.6fr_0.6fr_auto] gap-3 items-end">
                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Site</div>
                                    <Select
                                      value={adj.siteId}
                                      onValueChange={(value) => {
                                        setProductionAdjustments((prev) =>
                                          prev.map((item, itemIdx) => (itemIdx === idx ? { ...item, siteId: value } : item)),
                                        );
                                      }}
                                    >
                                      <SelectTrigger className="mt-2">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {availableSites.map((site) => (
                                          <SelectItem key={site!.id} value={site!.id}>
                                            {site!.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Start year</div>
                                    <Input
                                      className="mt-2 bg-white"
                                      value={String(adj.startYear)}
                                      onChange={(event) => {
                                        const next = Number(event.target.value) || baselineYear + 1;
                                        setProductionAdjustments((prev) =>
                                          prev.map((item, itemIdx) =>
                                            itemIdx === idx ? { ...item, startYear: next } : item,
                                          ),
                                        );
                                      }}
                                      inputMode="numeric"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">End year</div>
                                    <Input
                                      className="mt-2 bg-white"
                                      value={String(adj.endYear)}
                                      onChange={(event) => {
                                        const next = Number(event.target.value) || targetYear;
                                        setProductionAdjustments((prev) =>
                                          prev.map((item, itemIdx) =>
                                            itemIdx === idx ? { ...item, endYear: next } : item,
                                          ),
                                        );
                                      }}
                                      inputMode="numeric"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Uplift</div>
                                    <div className="relative mt-2">
                                      <Input
                                        className="pr-10 bg-white"
                                        value={String(adj.upliftPct)}
                                        onChange={(event) => {
                                          const next = Number(event.target.value);
                                          setProductionAdjustments((prev) =>
                                            prev.map((item, itemIdx) =>
                                              itemIdx === idx ? { ...item, upliftPct: Number.isFinite(next) ? next : item.upliftPct } : item,
                                            ),
                                          );
                                        }}
                                        inputMode="decimal"
                                      />
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">%</span>
                                    </div>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-[#dd2000] hover:text-[#dd2000] hover:bg-red-50"
                                    onClick={() => {
                                      setProductionAdjustments((prev) => prev.filter((_, itemIdx) => itemIdx !== idx));
                                    }}
                                  >
                                    Remove
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="rounded-xl border border-gray-200 bg-white p-4">
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Eligible projects</div>
                          <div className="mt-1 text-2xl font-bold text-gray-900">{eligibleStats.eligibleProjects}</div>
                        </div>
                        <div className="rounded-xl border border-gray-200 bg-white p-4">
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Eligible sites</div>
                          <div className="mt-1 text-2xl font-bold text-gray-900">{eligibleStats.eligibleSites}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={() => setStep("budget")}>Back</Button>
                        <Button
                          className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                          onClick={() => setStep("processing")}
                          disabled={eligibleStats.eligibleProjects === 0}
                        >
                          Run simulation
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "processing" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Simulating pathways</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="rounded-xl border border-gray-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-semibold text-gray-900">Running optimization engine…</div>
                          <div className="text-sm font-bold text-gray-900">{simulationProgress}%</div>
                        </div>
                        <Progress value={simulationProgress} className="mt-3" />
                      </div>

                      <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-3">
                        <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">What the engine considers</div>
                        <ul className="mt-2 text-sm text-gray-600 leading-6 list-disc pl-5 space-y-1">
                          <li>KPI impact toward the target gap</li>
                          <li>CAPEX constraint ({budgetType === "annual_capex" ? "annual" : "total"})</li>
                          <li>Multi-criteria scoring (ROI, feasibility, bandwidth, risk)</li>
                          <li>Non-linear constraints (bandwidth per plant per year; avoid stacking)</li>
                          <li>Dynamic variables (production forecast adjustments: {productionAdjustments.length})</li>
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "compare" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Compare pathways</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {pathways.map((option) => {
                          const hitsTarget = option.expected2030Kpi <= targetValue;
                          const expectedImpact = Math.max(0, baselineValue - option.expected2030Kpi);
                          const gapAfter = option.expected2030Kpi - targetValue;
                          const durationLabel =
                            option.durationStartYear && option.durationEndYear
                              ? `${option.durationStartYear}–${option.durationEndYear}`
                              : "—";

                          return (
                            <div key={option.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="text-sm font-bold text-gray-900">{option.label}</div>
                                  <div className="text-xs text-gray-500 leading-5 mt-1">{option.description}</div>
                                </div>
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-[10px] font-bold bg-white",
                                    hitsTarget ? "border-emerald-200 text-emerald-700" : "border-rose-200 text-rose-700",
                                  )}
                                >
                                  {hitsTarget ? "Hits target" : "Misses target"}
                                </Badge>
                              </div>

                              <div className="mt-4 space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Expected impact by {targetYear}</span>
                                  <span className="font-bold text-gray-900">{expectedImpact.toFixed(2)} m³</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Gap to target</span>
                                  <span className={cn("font-bold", hitsTarget ? "text-emerald-700" : "text-rose-700")}>
                                    {gapAfter <= 0 ? "Ahead" : "Behind"} {Math.abs(gapAfter).toFixed(2)} m³
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Total CAPEX used</span>
                                  <span className="font-bold text-gray-900">{formatCurrencyWhole(option.totalCapex)}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Project duration</span>
                                  <span className="font-bold text-gray-900">{durationLabel}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Projects included</span>
                                  <span className="font-bold text-gray-900">{option.projectsIncluded}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">High risk locations included</span>
                                  <span className="font-bold text-gray-900">{option.highRiskLocationsIncluded}</span>
                                </div>
                              </div>

                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-4 w-full"
                                onClick={() => {
                                  setSelectedPathwayId(option.id);
                                  setDetailTab("glidepath");
                                  setStep("details");
                                }}
                              >
                                View details
                              </Button>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={() => setStep("scope")}>Back</Button>
                        <Button
                          className="bg-[#3F6EE8] hover:bg-[#2F56BF]"
                          onClick={() => {
                            setStep("details");
                            setDetailTab("glidepath");
                          }}
                        >
                          Continue
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "details" && selectedPathway ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Pathway details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="flex flex-col md:flex-row md:items-end md:justify-start gap-3">
                        <div>
                          <div className="text-lg font-bold text-gray-900">{selectedPathway.label}</div>
                          <div className="text-sm text-gray-500">{selectedPathway.description}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                            Projects: {selectedPathway.plannedProjects.length}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                            CAPEX: {formatCurrencyWhole(selectedPathway.totalCapex)}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                            Target year: {selectedPathway.targetHitYear ? selectedPathway.targetHitYear : "Not reached"}
                          </Badge>
                        </div>
                      </div>

                      <Tabs value={detailTab} onValueChange={(value) => setDetailTab(value as any)}>
                        <TabsList className="w-full justify-start">
                          <TabsTrigger value="glidepath">Glidepath</TabsTrigger>
                          <TabsTrigger value="plants">Plant priorities</TabsTrigger>
                          <TabsTrigger value="projects">Project portfolio</TabsTrigger>
                        </TabsList>

                        <TabsContent value="glidepath" className="mt-4">
                          <div className="rounded-2xl border border-gray-200 bg-white p-4">
                            <div className="text-sm font-semibold text-gray-900">Projected KPI glidepath</div>
                            <div className="mt-3 h-[260px]">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={glidepathChartData}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#6B7280" }} />
                                  <YAxis
                                    tick={{ fontSize: 12, fill: "#6B7280" }}
                                    domain={[Math.min(targetValue, baselineValue) * 0.9, baselineValue * 1.05]}
                                  />
                                  <RechartsTooltip
                                    formatter={(value: any) => `${Number(value).toFixed(2)} m³`}
                                    contentStyle={{ fontSize: 12, borderRadius: 12 }}
                                  />
                                  <Line type="monotone" dataKey="baseKpi" name="Base case" stroke="#9CA3AF" strokeWidth={2} dot={false} />
                                  <Line type="monotone" dataKey="pathwayKpi" name="Pathway" stroke="#3F6EE8" strokeWidth={2} dot={false} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                            <div className="mt-3 text-sm text-gray-600 leading-6">
                              Grey line = Base case (no new projects). Blue line = Pathway impact from selected projects. Target KPI ({targetValue.toFixed(2)} m³) by {targetYear}.
                            </div>
                          </div>
                        </TabsContent>

                        <TabsContent value="plants" className="mt-4">
                          <div className="rounded-2xl bg-white border-none p-0">
                            <div className="text-sm font-semibold text-gray-900">Ranked plants (top 20)</div>
                            <div className="mt-3 space-y-2">
                              {pathwayPlantRanking.length === 0 ? (
                                <div className="text-sm text-gray-500">No plants selected.</div>
                              ) : (
                                pathwayPlantRanking.map((plant, idx) => (
                                  <div key={plant.siteId} className="flex items-start justify-between gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2">
                                    <div className="min-w-0">
                                      <div className="text-xs font-semibold text-gray-900 truncate">
                                        {idx + 1}. {plant.siteName} <span className="text-gray-400">({plant.zoneName})</span>
                                      </div>
                                      <div className="mt-1 flex flex-wrap gap-1.5">
                                        <Badge variant="outline" className={cn("text-[10px] font-semibold bg-white", getWaterRiskPill(plant.riskLevel))}>
                                          {plant.riskLevel} risk
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                          CAPEX: {formatCurrencyWhole(plant.capex)}
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                          Gap closure: {plant.totalDelta.toFixed(2)}
                                        </Badge>
                                        <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                          Bandwidth peak: {plant.bandwidthPeak}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </TabsContent>

                        <TabsContent value="projects" className="mt-4">
                          <div className="flex flex-row gap-4">
                            <div className="rounded-2xl bg-white flex-1 border-none p-0">
                              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                              <div>
                                <div className="text-sm font-semibold text-gray-900">Ordered project portfolio</div>
                                <div className="text-xs text-gray-500">Exclude or lock projects and re-run pathways.</div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setExcludedProjectIds(new Set());
                                    setLockedProjectIds(new Set());
                                  }}
                                >
                                  Reset
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-[#3F6EE8] text-[#3F6EE8] hover:bg-[#3F6EE8]/5"
                                  onClick={() => setStep("processing")}
                                >
                                  Re-run
                                </Button>
                              </div>
                            </div>

                            <div className="mt-4 space-y-2">
                              {selectedPathway.plannedProjects.slice(0, 80).map((item, idx) => {
                                const categoryLabel = getProjectCategory(item.project);

                                return (
                                  <div key={item.project.id} className="rounded-xl border border-gray-200 bg-white px-3 py-2">
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <div className="text-xs font-semibold text-gray-900 truncate">
                                          {idx + 1}. {item.project.name}
                                        </div>
                                        <div className="mt-1 flex flex-wrap gap-1.5">
                                          <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-none text-[10px] font-semibold">
                                            {item.siteName}
                                          </Badge>
                                          <Badge variant="outline" className={cn("text-[10px] font-semibold bg-white", getWaterRiskPill(item.riskLevel))}>
                                            {item.riskLevel} risk
                                          </Badge>
                                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                            {categoryLabel}
                                          </Badge>
                                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                            CAPEX: {formatCurrencyWhole(item.project.capex)}
                                          </Badge>
                                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                            KPI Δ: -{item.kpiDelta.toFixed(2)}
                                          </Badge>
                                          <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                            Scheduled: {item.scheduledYear}
                                          </Badge>
                                        </div>
                                      </div>
                                      <div className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-semibold text-gray-700">
                                        Score: {item.score.totalScore.toFixed(2)}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                              {selectedPathway.plannedProjects.length > 80 ? (
                                <div className="text-xs text-gray-500">Showing first 80 projects for performance.</div>
                              ) : null}
                            </div>
                          </div>

                        </div>
                      </TabsContent>

                      </Tabs>

                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={() => setStep("compare")}>Back</Button>
                        <Button className="bg-[#3F6EE8] hover:bg-[#2F56BF]" onClick={() => setStep("create")}>Create scenario</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "create" && selectedPathway ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Create scenario</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="rounded-2xl border border-gray-200 bg-white p-4">
                        <div className="text-sm font-semibold text-gray-900">Scenario preview</div>
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Base case projects</div>
                            <div className="mt-1 text-xl font-bold text-gray-900">{baselineScenario?.projects.filter((p) => p.isActiveInScenario).length ?? 0}</div>
                          </div>
                          <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recommended projects</div>
                            <div className="mt-1 text-xl font-bold text-gray-900">{selectedPathway.plannedProjects.length}</div>
                          </div>
                          <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Expected impact by 2030</div>
                            <div className="mt-1 text-xl font-bold text-gray-900">{selectedPathway.expected2030Kpi.toFixed(2)} m³</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Button variant="outline" onClick={() => setStep("details")}>Back</Button>
                        <Button className="bg-[#3F6EE8] hover:bg-[#2F56BF]" onClick={createScenarioFromPathway}>
                          Create scenario & open
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              {step === "confirmation" ? (
                <div className="space-y-6">
                  <Card className="border-gray-200 shadow-none overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-900 uppercase tracking-widest">Scenario created</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 leading-6">
                        Your pathway scenario has been created and is now available in the Scenarios tab.
                      </div>
                      <div className="flex items-center justify-end">
                        <Button className="bg-[#3F6EE8] hover:bg-[#2F56BF]" onClick={onClose}>Done</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}
            </div>

            <div className="border-t border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {target ? (
                  <>
                    Target context: <span className="font-semibold text-gray-700">{target.name}</span>
                  </>
                ) : (
                  "No Water target selected."
                )}
              </div>
              <div className="text-xs text-gray-400">Optimization score (internal) is used only for ranking and is shown in the Project portfolio side panel.</div>
            </div>
          </div>
        </TooltipProvider>
      </SheetContent>
    </Sheet>
  );
}

function ProjectsDatabaseGroupedView({
  projects,
  onSaveCrossTargetScenario,
}: {
  projects: Project[];
  onSaveCrossTargetScenario?: (payload: {
    portfolioProjects: Project[];
    totalCapex: number;
    totalImpactIndex: number;
    perTargetTotals: Record<string, number>;
    targetIdsToCreate: string[];
    estimatedProjectedAchievementByTarget: Record<string, number>;
  }) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<string>("All");
  const [siteFilter, setSiteFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [groupFilter, setGroupFilter] = useState<string>("All");
  const [groupBy, setGroupBy] = useState<"phase" | "type">("phase");
  const [isOptimizeWaterInvestmentsOpen, setIsOptimizeWaterInvestmentsOpen] = useState(false);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const siteById = useMemo(() => {
    return new Map(SITES.map((site) => [site.id, site] as const));
  }, []);

  const targetById = useMemo(() => {
    return new Map(MOCK_TARGETS.map((target) => [target.id, target] as const));
  }, []);

  const filteredProjects = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return projects.filter((project) => {
      const phaseLabel = mapProjectStatusToPhaseLabel(project.status);
      const groupId = siteById.get(project.siteId)?.groupId;

      const matchesSearch =
        search.length === 0 ||
        project.name.toLowerCase().includes(search) ||
        project.siteName.toLowerCase().includes(search);
      const matchesPhase = phaseFilter === "All" || phaseFilter === phaseLabel;
      const matchesSite = siteFilter === "All" || siteFilter === project.siteId;
      const matchesType = typeFilter === "All" || typeFilter === project.type;
      const matchesGroup = groupFilter === "All" || groupFilter === groupId;

      return (
        matchesSearch && matchesPhase && matchesSite && matchesType && matchesGroup
      );
    });
  }, [projects, groupFilter, phaseFilter, searchTerm, siteById, siteFilter, typeFilter]);

  const groupedProjects = useMemo(() => {
    const grouped = new Map<ProjectPhaseLabel, Project[]>();
    for (const project of filteredProjects) {
      const phaseLabel = mapProjectStatusToPhaseLabel(project.status);
      grouped.set(phaseLabel, [...(grouped.get(phaseLabel) ?? []), project]);
    }

    return PHASE_ORDER.map((phase) => ({
      phase,
      projects: grouped.get(phase) ?? [],
    }));
  }, [filteredProjects]);

  const groupedByType = useMemo(() => {
    const water = filteredProjects.filter((project) => project.type === "water");
    const carbon = filteredProjects.filter((project) => project.type === "carbon");

    return [
      { label: "Water", type: "water" as const, projects: water },
      { label: "Carbon & Energy", type: "carbon" as const, projects: carbon },
    ].filter((group) => group.projects.length > 0);
  }, [filteredProjects]);

  const phaseStats = useMemo(() => {
    const stats = new Map<ProjectPhaseLabel, number>();
    for (const project of filteredProjects) {
      const phaseLabel = mapProjectStatusToPhaseLabel(project.status);
      stats.set(phaseLabel, (stats.get(phaseLabel) ?? 0) + 1);
    }
    return PHASE_ORDER.map((phase) => ({
      phase,
      count: stats.get(phase) ?? 0,
      ...getPhaseTone(phase),
    })).filter((item) => item.count > 0);
  }, [filteredProjects]);

  const totalCount = filteredProjects.length;

  const availableSites = useMemo(() => {
    const ids = Array.from(new Set(projects.map((project) => project.siteId)));
    return ids
      .map((siteId) => siteById.get(siteId))
      .filter(Boolean)
      .sort((a, b) => (a?.name ?? "").localeCompare(b?.name ?? ""));
  }, [projects, siteById]);

  const availableGroups = useMemo(() => {
    const ids = Array.from(new Set(availableSites.map((site) => site?.groupId).filter(Boolean)));
    return SITE_GROUPS.filter((group) => ids.includes(group.id));
  }, [availableSites]);

  return (
    <div className="w-full bg-white rounded-lg border border-gray-100 p-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
          <div className="relative w-full sm:max-w-[320px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search site name"
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => setIsOptimizeWaterInvestmentsOpen(true)}
            >
              <Wand2 className="h-4 w-4" />
              Optimize Water Investments
            </Button>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              Add project
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setGroupBy("phase")}
              className={cn(
                "h-7 px-3 rounded-md text-xs font-semibold transition-colors",
                groupBy === "phase" ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-50",
              )}
            >
              Group by phase
            </button>
            <button
              type="button"
              onClick={() => setGroupBy("type")}
              className={cn(
                "h-7 px-3 rounded-md text-xs font-semibold transition-colors",
                groupBy === "type" ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-50",
              )}
            >
              Group by metric
            </button>
          </div>
          <Select value={phaseFilter} onValueChange={setPhaseFilter}>
            <SelectTrigger className="h-8 w-[170px] text-xs">
              <SelectValue placeholder="Project phase: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Project phase: All</SelectItem>
              {PHASE_ORDER.map((phase) => (
                <SelectItem key={phase} value={phase}>
                  {phase}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={siteFilter} onValueChange={setSiteFilter}>
            <SelectTrigger className="h-8 w-[170px] text-xs">
              <SelectValue placeholder="Site associated: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Site associated: All</SelectItem>
              {availableSites.map((site) => (
                <SelectItem key={site!.id} value={site!.id}>
                  {site!.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 w-[120px] text-xs">
              <SelectValue placeholder="Type: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Type: All</SelectItem>
              <SelectItem value="water">Water</SelectItem>
              <SelectItem value="carbon">Carbon</SelectItem>
            </SelectContent>
          </Select>

          <Select value={groupFilter} onValueChange={setGroupFilter}>
            <SelectTrigger className="h-8 w-[150px] text-xs">
              <SelectValue placeholder="Site groups: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Site groups: All</SelectItem>
              {availableGroups.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="space-y-5">
          {(groupBy === "phase"
            ? groupedProjects.map(({ phase, projects: phaseProjects }) => {
                if (phaseProjects.length === 0) return null;
                const tone = getPhaseTone(phase);

                return {
                  key: phase,
                  header: (
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs font-semibold", tone.chipClassName, "px-2 py-0.5 rounded-full")}>
                        {phase}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">({phaseProjects.length})</span>
                    </div>
                  ),
                  projects: phaseProjects,
                };
              })
            : groupedByType.map((group) => ({
                key: group.type,
                header: (
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs font-semibold px-2 py-0.5 rounded-full",
                        group.type === "water" ? "bg-blue-50 text-[#4A90E2]" : "bg-orange-50 text-[#e8a321]",
                      )}
                    >
                      {group.label}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">({group.projects.length})</span>
                  </div>
                ),
                projects: group.projects,
              }))
          )
            .filter(Boolean)
            .map((section: any) => (
              <section key={section.key} className="space-y-2">
                {section.header}

                <div className="space-y-1.5">
                  {section.projects.map((project: Project) => {
                    const typeIcon =
                      project.type === "water" ? (
                        <Droplets className="h-4 w-4 text-[#4A90E2]" />
                      ) : (
                        <Zap className="h-4 w-4 text-[#e8a321]" />
                      );

                    const impactedTargets = (project.relevantTargetIds || [])
                      .map((id) => targetById.get(id))
                      .filter(Boolean);
                    const primaryTarget = impactedTargets[0];
                    const risks = getProjectRisks(primaryTarget?.metric || "");

                    return (
                      <button
                        type="button"
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        className="w-full text-left border border-gray-100 bg-white rounded-md px-3 py-2 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <div className="shrink-0 mt-0.5">{typeIcon}</div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="text-sm font-medium text-gray-900 truncate">{project.name}</div>
                              <Badge
                                variant="secondary"
                                className="bg-slate-100 text-slate-700 border-none text-[10px] font-semibold shrink-0"
                              >
                                {project.siteName || "Site"}
                              </Badge>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {groupBy === "type" ? (
                                <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                  {mapProjectStatusToPhaseLabel(project.status)}
                                </Badge>
                              ) : null}

                              <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                <span className="flex items-center gap-1">
                                  {getMetricBadgeIcon(primaryTarget?.metric || "")}
                                  {primaryTarget?.metric || "Project metric"}
                                </span>
                              </Badge>

                              {project.startDate ? (
                                <Badge variant="outline" className="text-[10px] font-semibold border-gray-200 bg-white">
                                  Start: {formatProjectDate(project.startDate)}
                                </Badge>
                              ) : null}

                              {risks.slice(0, 1).map((risk) => (
                                <Badge
                                  key={risk}
                                  variant="outline"
                                  className={cn("text-[10px] font-semibold bg-white", getRiskBadgeTone(risk))}
                                >
                                  {risk}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

          {totalCount === 0 ? (
            <div className="py-10 text-sm text-gray-500 text-center">
              No projects match your filters.
            </div>
          ) : null}
        </div>

        <aside className="bg-gray-50 rounded-lg p-4 border border-gray-100">
          <div className="text-sm font-semibold text-gray-900">Projects by phase</div>
          <div className="mt-4 h-[220px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={phaseStats}
                  dataKey="count"
                  nameKey="phase"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  stroke="transparent"
                >
                  {phaseStats.map((entry) => (
                    <Cell key={entry.phase} fill={entry.chartColor} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-xs text-gray-500">{totalCount} total</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {phaseStats.map((entry) => (
              <div key={entry.phase} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={cn("h-2 w-2 rounded-full", entry.dotClassName)} />
                  <span className="text-[11px] text-gray-600 truncate">{entry.phase}</span>
                </div>
                <span className="text-[11px] font-semibold text-gray-900">{entry.count}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <Sheet
        open={Boolean(selectedProject)}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null);
        }}
      >
        <SheetContent side="right" className="w-[420px] sm:max-w-md overflow-y-auto">
          {selectedProject ? (() => {
            const impactedTargets = (selectedProject.relevantTargetIds || [])
              .map((id) => targetById.get(id))
              .filter(Boolean);
            const primaryTarget = impactedTargets[0];
            const endDate = parseTimelineEndDate(selectedProject);
            const duration = formatDurationMonths(selectedProject.startDate, endDate);
            const risks = getProjectRisks(primaryTarget?.metric || "");

            const impactUnit = primaryTarget?.scoreUnitLabel || "";
            const paybackYears = (() => {
              if (!primaryTarget) return null;
              if (primaryTarget.type !== "water") return null;
              if (impactUnit !== "m³") return null;
              if (!selectedProject.absoluteImpact) return null;
              const annualValue = selectedProject.absoluteImpact * 2;
              if (annualValue <= 0) return null;
              return selectedProject.capex / annualValue;
            })();

            return (
              <>
                <SheetHeader className="space-y-1 pr-6">
                  <SheetTitle className="text-base font-bold">{selectedProject.name}</SheetTitle>
                  <SheetDescription className="text-xs">
                    {selectedProject.siteName || "Site"}
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-6 space-y-6">
                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Basics</div>
                    <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs text-gray-500">Site associated</div>
                        <div className="text-xs font-semibold text-gray-900">{selectedProject.siteName || "—"}</div>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs text-gray-500">Phase</div>
                        <div className="text-xs font-semibold text-gray-900">{mapProjectStatusToPhaseLabel(selectedProject.status)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Schedule</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-gray-200 bg-white p-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Start date</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">
                          {selectedProject.startDate ? formatProjectDate(selectedProject.startDate) : "—"}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">End date</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">
                          {endDate ? formatProjectDate(endDate.toISOString()) : "—"}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-3 col-span-2">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Duration</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">{duration || "—"}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Impact</div>
                    <div className="rounded-xl border border-gray-200 bg-white p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Project metric</div>
                          <div className="text-xs font-semibold text-gray-900 mt-1">{primaryTarget?.metric || "—"}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Impact value</div>
                          <div className="text-xs font-semibold text-gray-900 mt-1">
                            <SmartNumber value={selectedProject.absoluteImpact} />{impactUnit ? ` ${impactUnit}` : ""}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {risks.map((risk) => (
                          <Badge
                            key={risk}
                            variant="outline"
                            className={cn("text-[10px] font-semibold bg-white", getRiskBadgeTone(risk))}
                          >
                            {risk}
                          </Badge>
                        ))}
                        {typeof selectedProject.costPerUnit === "number" ? (
                          <Badge variant="secondary" className="bg-green-50 text-green-700 border-none text-[10px] font-bold">
                            Cost per unit: $<SmartNumber value={selectedProject.costPerUnit} />{impactUnit ? ` / ${impactUnit}` : ""}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Financials</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-gray-200 bg-white p-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CAPEx</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">$<SmartNumber value={selectedProject.capex} /></div>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-3">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Payback period</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">
                          {paybackYears === null ? "—" : `${paybackYears.toFixed(1)} yrs`}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-white p-3 col-span-2">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total project cost</div>
                        <div className="text-xs font-semibold text-gray-900 mt-1">$<SmartNumber value={selectedProject.capex} /></div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Targets impacted</div>
                    {impactedTargets.length === 0 ? (
                      <div className="text-xs text-gray-500">No linked targets.</div>
                    ) : (
                      <div className="space-y-2">
                        {impactedTargets.map((target) => (
                          <div key={target.id} className="rounded-xl border border-gray-200 bg-white p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div
                                  className={cn(
                                    "text-xs font-bold truncate",
                                    "text-[#3F6EE8]",
                                  )}
                                >
                                  {target.name}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">Metric: {target.metric}</div>
                              </div>
                              <Badge variant="outline" className="text-[10px] font-bold border-gray-200 bg-white">
                                {target.type === "water" ? "Water" : "Carbon & Energy"}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            );
          })() : null}
        </SheetContent>
      </Sheet>

      <OptimizeWaterInvestmentsWizard
        isOpen={isOptimizeWaterInvestmentsOpen}
        onClose={() => setIsOptimizeWaterInvestmentsOpen(false)}
        projects={projects}
        onSave={onSaveCrossTargetScenario}
      />
    </div>
  );
}

export function SimplifiedTargetTracking({
  initialView,
  initialTargetCategory,
  initialOverviewSection,
}: SimplifiedTargetTrackingProps = {}) {
  const [view, setView] = useState<"list" | "scenarios">(initialView ?? "list");
  const [level, setLevel] = useState<"company" | "site" | "group">("company");
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [targetCategory, setTargetCategory] = useState<"all" | "water" | "carbon">(
    initialTargetCategory ?? "water"
  );
  const [overviewSection, setOverviewSection] = useState<"targets" | "projects">(
    initialOverviewSection ?? "targets",
  );
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<string[]>([]);
  const [breakdownSearch, setBreakdownSearch] = useState("");
  const [breakdownTargetFilter, setBreakdownTargetFilter] = useState<"all" | "yes" | "no">("all");
  const [breakdownStatusFilter, setBreakdownStatusFilter] = useState<"all" | "on-track" | "off-track">("all");
  const [breakdownGroupFilter, setBreakdownGroupFilter] = useState<string>("all");

  const [lastValidView, setLastValidView] = useState({
    level: "company" as "company" | "site" | "group",
    selectedSiteId: null as string | null,
    selectedGroupId: null as string | null,
    selectedTargetId: null as string | null,
  });

  // Scenario Tool Specific State
  const [selectedScenarioId, setSelectedScenarioId] = useState("baseline");
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [isScenarioBuilderOpen, setIsScenarioBuilderOpen] = useState(false);
  const [isScenarioWizardOpen, setIsScenarioWizardOpen] = useState(false);
  const [scenarioWizardForcedMode, setScenarioWizardForcedMode] =
    useState<WizardCompositionMode | undefined>(undefined);
  const [isInvestmentScenarioWizardOpen, setIsInvestmentScenarioWizardOpen] = useState(false);
  const [isWaterInvestmentPathwayOpen, setIsWaterInvestmentPathwayOpen] = useState(false);
  const [isEditingScenario, setIsEditingScenario] = useState(false);
  const [isProjectWizardOpen, setIsProjectWizardOpen] = useState(false);
  const [isWurCalculatorOpen, setIsWurCalculatorOpen] = useState(false);
  const [isTargetCreationWizardOpen, setIsTargetCreationWizardOpen] =
    useState(false);
  const [isTargetTrackingSettingsOpen, setIsTargetTrackingSettingsOpen] =
    useState(false);
  const [targetTrackingSettingsDefaultScope, setTargetTrackingSettingsDefaultScope] =
    useState<"company" | "metric">("company");
  const [detailTab, setDetailTab] = useState<"current" | "scenarios">("current");
  const [scenarioViewMode, setScenarioViewMode] = useState<"sandbox" | "comparison">("sandbox");
  const [companyTargetTrackingVisibility, setCompanyTargetTrackingVisibility] =
    useState<TargetTrackingVisibilitySettings>(
      DEFAULT_TARGET_TRACKING_VISIBILITY_SETTINGS,
    );
  const [targetMetricVisibilityOverrides, setTargetMetricVisibilityOverrides] =
    useState<Record<string, TargetTrackingVisibilitySettings>>({});

  const [displayScenarioId, setDisplayScenarioId] = useState<string>("baseline");
  const [customTargets, setCustomTargets] = useState<TargetData[]>([]);
  const [acknowledgedLiveChangeByScenarioId, setAcknowledgedLiveChangeByScenarioId] =
    useState<Record<string, string>>({});

  const [trueCostPerWater, setTrueCostPerWater] = useState<number | undefined>(30.51);

  // New Sandbox States
  const [userScenarios, setUserScenarios] = useState<Record<string, Scenario[]>>({});
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isProjectPanelOpen, setIsProjectPanelOpen] = useState(false);

  const { selectedSite: contextSite, getSiteInfo } = useSite();
  const allTargets = useMemo(
    () => [...customTargets, ...MOCK_TARGETS],
    [customTargets],
  );
  const metricOptions = useMemo(
    () =>
      allTargets.map((target) => ({
        id: target.id,
        name: target.name,
        metric: target.metric,
      })),
    [allTargets],
  );

  const getTargetTrackingVisibility = useCallback(
    (targetId?: string | null) => {
      const metricOverride = targetId
        ? targetMetricVisibilityOverrides[targetId]
        : undefined;

      if (!metricOverride) {
        return companyTargetTrackingVisibility;
      }

      return {
        ...companyTargetTrackingVisibility,
        landing: { ...companyTargetTrackingVisibility.landing },
        detail: {
          ...companyTargetTrackingVisibility.detail,
          showCharts: metricOverride.detail.showCharts,
        },
      };
    },
    [companyTargetTrackingVisibility, targetMetricVisibilityOverrides],
  );

  useEffect(() => {
    if (initialView) setView(initialView);
  }, [initialView]);

  useEffect(() => {
    if (initialTargetCategory) {
      handleTargetCategoryChange(initialTargetCategory);
    }
  }, [initialTargetCategory]);

  useEffect(() => {
    if (initialOverviewSection) {
      setOverviewSection(initialOverviewSection);
    }
  }, [initialOverviewSection]);

  const handleTargetCategoryChange = (category: "water" | "carbon") => {
    setTargetCategory(category);
    setSelectedTargetId((prevTargetId) => {
      const currentTarget = prevTargetId ? allTargets.find(t => t.id === prevTargetId) : undefined;
      if (currentTarget && currentTarget.type !== category) {
        return null;
      }
      return prevTargetId;
    });
  };


  const [isLevelOpen, setIsLevelOpen] = useState(false);
  const [isTargetFilterOpen, setIsTargetFilterOpen] = useState(false);

  // Initialize scenarios if they don't exist for the current target
  useEffect(() => {
    if (!selectedTargetId) return;

    const baselineId = `baseline-${selectedTargetId}`;
    const selectedTarget = allTargets.find((target) => target.id === selectedTargetId);
    const baselineProjectedAchievement = selectedTarget?.projectedAchievement ?? 0;

    if (!userScenarios[selectedTargetId]) {
      const initialScenarios: Scenario[] = [
        {
          id: baselineId,
          name: "Baseline",
          description: "Current projection based on active projects.",
          isBaseline: true,
          projects: MOCK_PROJECTS.filter(
            (project) => project.type === (selectedTarget?.type || "water"),
          ).map((project) => ({
            ...project,
            isActiveInScenario: project.status !== "Draft",
          })),
          projectedAchievement: baselineProjectedAchievement,
          status: "Reference",
        },
      ];

      setUserScenarios((prev) => ({ ...prev, [selectedTargetId]: initialScenarios }));
      setActiveScenarioId(baselineId);
      setDisplayScenarioId(baselineId);
      return;
    }

    const scenariosForTarget = userScenarios[selectedTargetId] ?? [];
    const existingBaseline = scenariosForTarget.find((scenario) => scenario.id === baselineId);

    if (
      existingBaseline &&
      existingBaseline.isBaseline &&
      existingBaseline.projectedAchievement !== baselineProjectedAchievement
    ) {
      setUserScenarios((prev) => {
        const existing = prev[selectedTargetId] ?? [];
        return {
          ...prev,
          [selectedTargetId]: existing.map((scenario) =>
            scenario.id === baselineId
              ? { ...scenario, projectedAchievement: baselineProjectedAchievement }
              : scenario,
          ),
        };
      });
    }

    // Only reset if not currently viewing a custom scenario
    if (!displayScenarioId || displayScenarioId.startsWith("baseline-")) {
      setDisplayScenarioId(baselineId);
    }
  }, [allTargets, selectedTargetId, userScenarios, displayScenarioId]);

  const handleSaveScenario = (scenario: Scenario) => {
    if (!selectedTargetId) return;
    setUserScenarios(prev => {
      const existing = prev[selectedTargetId] || [];
      const index = existing.findIndex(s => s.id === scenario.id);
      if (index >= 0) {
        const updated = [...existing];
        updated[index] = scenario;
        return { ...prev, [selectedTargetId]: updated };
      }
      return { ...prev, [selectedTargetId]: [...existing, scenario] };
    });
    setDisplayScenarioId(scenario.id);
    setIsScenarioWizardOpen(false);
    setScenarioWizardForcedMode(undefined);
  };

  const handleDeleteScenario = (scenarioId: string) => {
    if (!selectedTargetId) return;
    setUserScenarios(prev => ({
      ...prev,
      [selectedTargetId]: (prev[selectedTargetId] || []).filter(s => s.id !== scenarioId)
    }));
    setAcknowledgedLiveChangeByScenarioId((prev) => {
      const next = { ...prev };
      delete next[scenarioId];
      return next;
    });
    if (displayScenarioId === scenarioId) {
      setDisplayScenarioId(`baseline-${selectedTargetId}`);
    }
  };

  const toggleCard = (id: string) => {
    setExpandedCards(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const isTargetAvailable = (targetId: string | null, level: string, siteId: string | null, groupId: string | null) => {
    if (!targetId) return true;
    const target = allTargets.find(t => t.id === targetId);
    if (!target) return false;

    if (level === "company") return true;
    if (level === "site" && siteId) {
      return target.sites.some(s => s.id === siteId && s.hasTarget);
    }
    if (level === "group" && groupId) {
      const sitesInGroup = SITES.filter(s => s.groupId === groupId).map(s => s.id);
      return target.sites.some(s => sitesInGroup.includes(s.id) && s.hasTarget);
    }
    return true;
  };

  const targetIsAvailable = isTargetAvailable(selectedTargetId, level, selectedSiteId, selectedGroupId);

  // Update last valid view
  useEffect(() => {
    if (isTargetAvailable(selectedTargetId, level, selectedSiteId, selectedGroupId)) {
      setLastValidView({
        level,
        selectedSiteId,
        selectedGroupId,
        selectedTargetId
      });
    }
  }, [selectedTargetId, level, selectedSiteId, selectedGroupId]);

  const handleGoBack = () => {
    setLevel(lastValidView.level);
    setSelectedSiteId(lastValidView.selectedSiteId);
    setSelectedGroupId(lastValidView.selectedGroupId);
    setSelectedTargetId(lastValidView.selectedTargetId);
  };

  const handleViewAllTargets = () => {
    setSelectedTargetId(null);
  };

  const handleOpenTargetCreationWizard = () => {
    setIsTargetCreationWizardOpen(true);
  };

  const openTargetTrackingSettingsForAllMetrics = () => {
    setTargetTrackingSettingsDefaultScope("company");
    setIsTargetTrackingSettingsOpen(true);
  };

  const openTargetTrackingSettingsForCurrentMetric = () => {
    setTargetTrackingSettingsDefaultScope("metric");
    setIsTargetTrackingSettingsOpen(true);
  };

  const handleCreateTarget = (payload: TargetCreationPayload) => {
    const scopedSites =
      level === "site" && selectedSiteId
        ? SITES.filter((site) => site.id === selectedSiteId)
        : level === "group" && selectedGroupId
          ? SITES.filter((site) => site.groupId === selectedGroupId)
          : SITES;

    const targetId = `custom-target-${Date.now()}`;
    const mockSiteForecast = payload.targetValueNumeric * 1.15;
    const mockSiteProjectedAchievement = Math.max(
      0,
      Math.min(
        200,
        computeGoalAchievementPctFromForecast({
          target: payload.targetValueNumeric,
          forecast: mockSiteForecast,
          goodDirection: payload.goodDirection,
        }),
      ),
    );
    const mockSiteStatus = isOnTrackForTarget({
      forecast: mockSiteForecast,
      target: payload.targetValueNumeric,
      goodDirection: payload.goodDirection,
    })
      ? "on-track"
      : "off-track";
    const siteBreakdown: SiteBreakdown[] = scopedSites.map((site) => ({
      id: site.id,
      name: site.name,
      hasTarget: true,
      targetValue: payload.targetValue,
      productionValue:
        payload.type === "water" ? "12,400 units" : "12,400 units",
      consumptionValue:
        payload.type === "water"
          ? `${Math.round(mockSiteForecast).toLocaleString()} ${payload.scoreUnitLabel}`
          : `${Math.round(mockSiteForecast).toLocaleString()} ${payload.scoreUnitLabel}`,
      status: mockSiteStatus,
      projectedAchievement: Number(mockSiteProjectedAchievement.toFixed(1)),
    }));

    const nextTarget: TargetData = {
      id: targetId,
      type: payload.type,
      name: payload.name,
      metric: payload.metric,
      targetValue: payload.targetValue,
      baselineValue: payload.baselineValue,
      targetValueNumeric: payload.targetValueNumeric,
      scoreUnitLabel: payload.scoreUnitLabel,
      goodDirection: payload.goodDirection,
      status: mockSiteStatus,
      year: payload.targetYear,
      projectedAchievement: Number(mockSiteProjectedAchievement.toFixed(1)),
      progressSoFar: 0,
      sites: siteBreakdown,
    };

    setCustomTargets((prev) => [nextTarget, ...prev]);
    setIsTargetCreationWizardOpen(false);
    setTargetCategory(payload.type);
  };

  const getSelectedEntityName = () => {
    if (level === "site") {
      const site = SITES.find(s => s.id === selectedSiteId);
      return site ? `Site: ${site.name}` : "Site: Select site...";
    }
    if (level === "group") {
      const group = SITE_GROUPS.find(g => g.id === selectedGroupId);
      return group ? `Site group: ${group.name}` : "Site group: Select group...";
    }
    return "Company level";
  };

  const getTargetScenarioContext = () => {
    if (level === "site" && selectedSiteId) {
      const site = SITES.find(s => s.id === selectedSiteId);
      return site ? (
        <>
          <span className="text-[#3F6EE8] font-semibold">{site.name}</span> site
        </>
      ) : "selected site";
    }
    if (level === "group" && selectedGroupId) {
      const group = SITE_GROUPS.find(g => g.id === selectedGroupId);
      return group ? (
        <>
          <span className="text-[#3F6EE8] font-semibold">{group.name}</span> group
        </>
      ) : "selected group";
    }
    return (
      <span className="text-[#3F6EE8] font-semibold">Company Level</span>
    );
  };

  const getTargetFilterLabel = () => {
    if (selectedTargetId) {
      const target = allTargets.find(t => t.id === selectedTargetId);
      return target ? target.name : "Select target...";
    }
    if (view === "scenarios") {
      return "Select target...";
    }
    return "All targets";
  };

  const viewBySiteName =
    level === "site" && selectedSiteId
      ? getSiteInfo(selectedSiteId)?.name ?? SITES.find((s) => s.id === selectedSiteId)?.name
      : undefined;

  const projectDatabaseInitialSite =
    viewBySiteName ?? (contextSite ? getSiteInfo(contextSite)?.name : undefined);

  const projectWizardSiteName = contextSite
    ? getSiteInfo(contextSite)?.name || "Site"
    : selectedSiteId
      ? (getSiteInfo(selectedSiteId)?.name ?? SITES.find((s) => s.id === selectedSiteId)?.name) || "Site"
      : "Company Level";

  const filteredTargets = allTargets.filter(t => {
    // Filter by Specific Target ID
    if (selectedTargetId) return t.id === selectedTargetId;

    // Filter by Target Category (Water/Carbon)
    if (targetCategory !== "all" && t.type !== targetCategory) return false;

    // Filter by Level (Site/Group/Company)
    if (level === "site" && selectedSiteId) {
      return t.sites.some(s => s.id === selectedSiteId);
    }
    if (level === "group" && selectedGroupId) {
      // Get all sites in the selected group
      const sitesInGroup = SITES.filter(s => s.groupId === selectedGroupId).map(s => s.id);
      return t.sites.some(s => sitesInGroup.includes(s.id));
    }

    return true;
  });

  const currentTarget = allTargets.find(t => t.id === selectedTargetId) || allTargets[0];
  const currentTargetTrackingVisibility = getTargetTrackingVisibility(currentTarget?.id);
  const scenariosForSelectedTarget = selectedTargetId
    ? userScenarios[selectedTargetId] ?? []
    : [];
  const scenarioWizardAvailableSites = useMemo(
    () =>
      level === "group" && selectedGroupId
        ? SITES.filter((s) => s.groupId === selectedGroupId).map((s) => ({
            id: s.id,
            name: s.name,
          }))
        : SITES.map((s) => ({ id: s.id, name: s.name })),
    [level, selectedGroupId],
  );
  const liveChildSiteScenariosBySiteId = useMemo(() => {
    if (!selectedTargetId) return {} as Record<string, ChildSiteScenario[]>;
    const selectedTarget = allTargets.find((target) => target.id === selectedTargetId);
    if (!selectedTarget) return {} as Record<string, ChildSiteScenario[]>;

    return buildChildSiteScenariosBySiteId({
      availableProjects: MOCK_PROJECTS,
      availableSites: scenarioWizardAvailableSites,
      targetCategory: selectedTarget.type,
      targetId: selectedTargetId,
    });
  }, [selectedTargetId, scenarioWizardAvailableSites]);
  const resolvedScenariosForSelectedTarget = useMemo(() => {
    if (!selectedTargetId) return [] as Scenario[];

    return scenariosForSelectedTarget.map((scenario) => {
      if (
        scenario.isBaseline ||
        scenario.source !== "site-scenarios" ||
        !scenario.liveLink ||
        !scenario.selectedSiteScenariosBySite
      ) {
        return scenario;
      }

      const resolvedProjects = deriveProjectsFromSelectedSiteScenarios({
        availableSites: scenarioWizardAvailableSites,
        childSiteScenariosBySiteId: liveChildSiteScenariosBySiteId,
        selectedSiteScenariosBySite: scenario.selectedSiteScenariosBySite,
        targetId: selectedTargetId,
      });
      const projectedAchievement =
        computeProjectedAchievementFromProjects(resolvedProjects);

      return {
        ...scenario,
        projects: resolvedProjects,
        projectedAchievement,
        status: projectedAchievement >= 100 ? "on-track" : "off-track",
      };
    });
  }, [
    selectedTargetId,
    scenariosForSelectedTarget,
    scenarioWizardAvailableSites,
    liveChildSiteScenariosBySiteId,
  ]);
  const storedScenariosById = useMemo(
    () =>
      new Map<string, Scenario>(
        scenariosForSelectedTarget.map((scenario) => [scenario.id, scenario]),
      ),
    [scenariosForSelectedTarget],
  );
  const liveLinkedChangeNotificationByScenarioId = useMemo(() => {
    const byScenarioId: Record<string, LiveLinkedScenarioChangeNotification> = {};

    resolvedScenariosForSelectedTarget.forEach((resolvedScenario) => {
      const storedScenario = storedScenariosById.get(resolvedScenario.id);
      if (!storedScenario) return;

      const summary = summarizeLiveLinkedScenarioChange({
        storedScenario,
        resolvedScenario,
      });
      if (summary) {
        byScenarioId[resolvedScenario.id] = {
          ...summary,
          signature: buildLiveLinkedResolvedSignature(resolvedScenario),
        };
      }
    });

    return byScenarioId;
  }, [resolvedScenariosForSelectedTarget, storedScenariosById]);
  const activeLiveLinkedChangeNotificationByScenarioId = useMemo(() => {
    const active: Record<string, LiveLinkedScenarioChangeNotification> = {};

    Object.entries(liveLinkedChangeNotificationByScenarioId).forEach(
      ([scenarioId, notification]) => {
        if (acknowledgedLiveChangeByScenarioId[scenarioId] === notification.signature) {
          return;
        }
        active[scenarioId] = notification;
      },
    );

    return active;
  }, [
    acknowledgedLiveChangeByScenarioId,
    liveLinkedChangeNotificationByScenarioId,
  ]);
  const displayScenario = resolvedScenariosForSelectedTarget.find(
    (scenario) => scenario.id === displayScenarioId,
  );
  const displayScenarioLiveChangeNotification = displayScenario
    ? activeLiveLinkedChangeNotificationByScenarioId[displayScenario.id]
    : null;
  const scenarios = TARGET_SCENARIOS[selectedTargetId || ""] || TARGET_SCENARIOS["water-efficiency"];
  const currentScenario = scenarios.find(s => s.id === selectedScenarioId) || scenarios[0];

  const activeScenario = selectedTargetId && activeScenarioId
    ? resolvedScenariosForSelectedTarget.find((scenario) => scenario.id === activeScenarioId)
    : null;

  const DISCOUNT_RATE = 0.08;
  const ASSUMED_VALUE_USD_PER_M3 = 2.0;

  const calculateDiscountedPaybackYears = (
    investment: number,
    netAnnualCashFlow: number,
    discountRate: number,
    maxYears = 30,
  ): number | null => {
    if (!Number.isFinite(investment) || investment <= 0) return null;
    if (!Number.isFinite(netAnnualCashFlow) || netAnnualCashFlow <= 0) return null;

    let cumulative = 0;
    for (let year = 1; year <= maxYears; year += 1) {
      const discountedCashFlow = netAnnualCashFlow / Math.pow(1 + discountRate, year);
      const nextCumulative = cumulative + discountedCashFlow;

      if (nextCumulative >= investment) {
        const remaining = investment - cumulative;
        const fraction = discountedCashFlow > 0 ? remaining / discountedCashFlow : 0;
        return (year - 1) + Math.max(0, Math.min(1, fraction));
      }

      cumulative = nextCumulative;
    }

    return null;
  };

  const baselineScenarioId = selectedTargetId ? `baseline-${selectedTargetId}` : null;
  const baselineScenario = baselineScenarioId && selectedTargetId
    ? resolvedScenariosForSelectedTarget.find((scenario) => scenario.id === baselineScenarioId)
    : null;
  const currentSituationProjects =
    currentTarget?.metric === "Total Withdrawals"
      ? []
      : baselineScenario?.projects;
  const currentSituationTableInitialFilters =
    currentTarget?.metric === "Energy Intensity"
      ? {
          searchTerm: "Electrification retrofit",
        }
      : undefined;

  const baselineActiveProjects = (baselineScenario?.projects ?? []).filter(p => p.isActiveInScenario);
  const scenarioProjectsCount = baselineActiveProjects.length;
  const scenarioExpectedImprovementPercent = baselineActiveProjects.reduce((sum, p) => sum + (Number(p.impactValue) || 0), 0);

  const scenarioExpectedImpact = baselineActiveProjects.reduce((sum, p) => sum + (Number(p.absoluteImpact) || 0), 0);
  const scenarioExpectedImpactUnitLabel = currentTarget.type === "water" ? "m³" : "units";

  const scenarioTotalCapex = baselineActiveProjects.reduce((sum, p) => sum + (Number(p.capex) || 0), 0);
  const scenarioYearlyOpEx = baselineActiveProjects.reduce((sum, p) => {
    const capex = Number(p.capex) || 0;
    return sum + capex * 0.05;
  }, 0);

  const scenarioTotalCost = scenarioTotalCapex + scenarioYearlyOpEx;
  const scenarioCostPerUnit = scenarioExpectedImpact > 0 ? (scenarioTotalCapex / scenarioExpectedImpact) : 0;
  const scenarioCostPerUnitUnitLabel = currentTarget.type === "water" ? "USD/m³" : "USD/unit";

  // Payback is only computed once we have consistent, scenario-level cashflow definitions.
  // For now we compute it for water using assumed savings ($/m³). For other target types, show placeholder.
  const scenarioPaybackPeriodYears = (() => {
    if (currentTarget.type !== "water") return null;

    const scenarioNetAnnualCashFlow = Math.max(
      0,
      scenarioExpectedImpact * ASSUMED_VALUE_USD_PER_M3 - scenarioYearlyOpEx,
    );

    return calculateDiscountedPaybackYears(
      scenarioTotalCapex,
      scenarioNetAnnualCashFlow,
      DISCOUNT_RATE,
    );
  })();

  const scenarioStatusPct = baselineScenario?.projectedAchievement ?? currentTarget.projectedAchievement;
  const scenarioStatusType = scenarioStatusPct >= 100 ? "on-track" : "off-track";

  const handleCreateScenario = () => {
    if (!selectedTargetId) return;

    const newId = `scenario-${Date.now()}`;
    const newScenario: Scenario = {
      id: newId,
      name: `Scenario ${userScenarios[selectedTargetId]?.length || 1}`,
      description: "Custom what-if scenario.",
      isBaseline: false,
      projects: MOCK_PROJECTS.filter(p => p.type === (allTargets.find(t => t.id === selectedTargetId)?.type || "water")).map(p => ({ ...p, isActiveInScenario: false })),
      projectedAchievement: 95,
      status: "Draft"
    };

    setUserScenarios(prev => ({
      ...prev,
      [selectedTargetId]: [...(prev[selectedTargetId] || []), newScenario]
    }));
    setActiveScenarioId(newId);
  };

  const toggleProjectInScenario = (projectId: string) => {
    if (!selectedTargetId || !activeScenarioId) return;

    setUserScenarios(prev => {
      const targetScenarios = prev[selectedTargetId] || [];
      const updatedScenarios = targetScenarios.map(s => {
        if (s.id === activeScenarioId) {
          const updatedProjects = s.projects.map(p =>
            p.id === projectId ? { ...p, isActiveInScenario: !p.isActiveInScenario } : p
          );
          // Calculate new projected achievement (mock logic)
          const activeProjectImpact = updatedProjects.reduce((sum, p) => p.isActiveInScenario ? sum + p.impactValue : sum, 0);
          const baselineAchievement = 80; // mock base
          return {
            ...s,
            projects: updatedProjects,
            projectedAchievement: Math.min(100, baselineAchievement + Math.round(activeProjectImpact * 2))
          };
        }
        return s;
      });
      return { ...prev, [selectedTargetId]: updatedScenarios };
    });
  };

  const handleSaveCrossTargetWaterScenario = useCallback(
    (payload: {
      portfolioProjects: Project[];
      totalCapex: number;
      totalImpactIndex: number;
      perTargetTotals: Record<string, number>;
      targetIdsToCreate: string[];
      estimatedProjectedAchievementByTarget: Record<string, number>;
    }) => {
      const waterTargets = allTargets.filter((t) => t.type === "water");
      const selectedProjectIds = new Set(payload.portfolioProjects.map((p) => p.id));
      const targetsToCreate = new Set(payload.targetIdsToCreate);

      const portfolioStamp = Date.now();
      const dateLabel = new Date(portfolioStamp).toLocaleDateString(undefined, {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });

      setUserScenarios((prev) => {
        const next: Record<string, Scenario[]> = { ...prev };

        for (const target of waterTargets) {
          if (!targetsToCreate.has(target.id)) continue;

          const portfolioProjectsForTarget = payload.portfolioProjects.filter((p) =>
            (p.relevantTargetIds || []).includes(target.id),
          );
          if (portfolioProjectsForTarget.length === 0) continue;

          const baselineId = `baseline-${target.id}`;
          const existing = next[target.id] ?? [];
          const hasBaseline = existing.some((s) => s.id === baselineId);

          const baseList = hasBaseline
            ? existing
            : [
                {
                  id: baselineId,
                  name: "Baseline",
                  description: "Current projection based on active projects.",
                  isBaseline: true,
                  projects: MOCK_PROJECTS.filter((project) => project.type === "water").map((project) => ({
                    ...project,
                    isActiveInScenario: project.status !== "Draft",
                  })),
                  projectedAchievement: target.projectedAchievement,
                  status: "Reference",
                } satisfies Scenario,
                ...existing,
              ];

          const baselineScenario = baseList.find((s) => s.id === baselineId);
          const baselineProjectedAchievement = baselineScenario?.projectedAchievement ?? target.projectedAchievement;

          const projectedAchievement = Math.max(
            0,
            Math.min(
              200,
              payload.estimatedProjectedAchievementByTarget[target.id] ?? baselineProjectedAchievement,
            ),
          );

          const scenarioId = `xwater-${portfolioStamp}-${target.id}`;

          const scenario: Scenario = {
            id: scenarioId,
            name: `Optimized Water Investments (${dateLabel})`,
            description: `Auto-generated recommended investments. Total CAPEx: ${formatCurrencyWhole(payload.totalCapex)}.`,
            isBaseline: false,
            projects: MOCK_PROJECTS.filter((project) => project.type === "water").map((project) => ({
              ...project,
              isActiveInScenario:
                project.status !== "Draft" ||
                (selectedProjectIds.has(project.id) && (project.relevantTargetIds || []).includes(target.id)),
            })),
            projectedAchievement,
            status: "Optimized",
          };

          next[target.id] = [...baseList.filter((s) => s.id !== scenarioId), scenario];
        }

        return next;
      });
    },
    [allTargets, setUserScenarios],
  );

  if (view === "scenarios") {
    const selectedTarget = allTargets.find((target) => target.id === selectedTargetId);
    const targetNameAccentClass = "text-[#3F6EE8]";
    const canOpenWurCalculator =
      selectedTarget?.type === "water" && selectedTarget?.id === "water-efficiency";

    return (
      <div className="w-full animate-in fade-in duration-500 flex flex-col gap-[12px]">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 px-5 pt-5">
          <button
            onClick={() => setView("list")}
            className="text-[14px] font-medium text-gray-500 hover:text-gray-700 transition-colors"
          >
            All targets
          </button>
          <ChevronRight className="h-3 w-3 text-gray-300" />
          <span
            className={cn(
              "text-[14px] font-medium",
              targetNameAccentClass,
            )}
          >
            Target: {selectedTarget?.name}
          </span>
        </div>

        <div className="flex flex-col items-start justify-start px-5">
          <div className="flex w-full items-center justify-between gap-4">
            <h1 className="min-w-0 text-[20px] font-bold leading-[28px] text-gray-900">
              Target is{" "}
              <span className={targetNameAccentClass}>{selectedTarget?.name}</span> at{" "}
              {getSelectedEntityName()}
            </h1>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="ghost"
                className="h-8 gap-2 px-2 text-[14px] font-semibold text-[#3F6EE8] hover:bg-[#3F6EE8]/8 hover:text-[#345FD4]"
                type="button"
              >
                <BarChart3 className="h-4 w-4" />
                Compare scenarios
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 gap-2 px-2 text-[14px] font-semibold text-[#3F6EE8] hover:bg-[#3F6EE8]/8 hover:text-[#345FD4]"
                onClick={() => {
                  setIsEditingScenario(false);
                  setScenarioWizardForcedMode(undefined);
                  setIsScenarioWizardOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Create scenario
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 px-5 w-full">
          <Popover open={isLevelOpen} onOpenChange={setIsLevelOpen}>
            <PopoverTrigger asChild>
              <button className="inline-flex h-8 items-center overflow-hidden rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50">
                <span className="flex items-center gap-1.5 px-3 text-[#3f6ee8]">
                  <Eye className="h-3.5 w-3.5" />
                  <span className="text-gray-700">View</span>
                </span>
                <span className="h-full w-px bg-gray-200" />
                <span className="px-3 font-medium text-gray-500">by</span>
                <span className="h-full w-px bg-gray-200" />
                <span className="flex items-center gap-2 px-3 font-semibold text-gray-700">
                  <span>{getSelectedEntityName().replace("Site: ", "").replace("Site group: ", "")}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[320px] p-2 rounded-2xl overflow-hidden shadow-2xl border-gray-100"
              align="start"
            >
              <div className="flex gap-1.5 p-1 mb-2 bg-gray-50 rounded-xl">
                <button
                  onClick={() => {
                    setLevel("company");
                    setSelectedSiteId(null);
                    setSelectedGroupId(null);
                    setIsLevelOpen(false);
                  }}
                  className={cn(
                    "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                    level === "company"
                      ? "bg-[#2F56BF] text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                  )}
                >
                  Company level
                </button>
                <button
                  onClick={() => setLevel("site")}
                  className={cn(
                    "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                    level === "site"
                      ? "bg-[#2F56BF] text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                  )}
                >
                  Site
                </button>
                <button
                  onClick={() => setLevel("group")}
                  className={cn(
                    "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                    level === "group"
                      ? "bg-[#2F56BF] text-white shadow-sm"
                      : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                  )}
                >
                  Site group
                </button>
              </div>

              {level !== "company" && (
                <Command className="border-none bg-transparent">
                  <CommandInput
                    placeholder={level === "site" ? "Search sites..." : "Search groups..."}
                    className="text-sm h-10 border-none bg-gray-50/50 rounded-lg mb-2"
                  />
                  <CommandList className="max-h-[240px]">
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup>
                      {(level === "site" ? SITES : SITE_GROUPS).map((item) => (
                        <CommandItem
                          key={item.id}
                          onSelect={() => {
                            if (level === "site") setSelectedSiteId(item.id);
                            else setSelectedGroupId(item.id);
                            setIsLevelOpen(false);
                          }}
                          className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                        >
                          {item.name}
                          {(level === "site" ? selectedSiteId === item.id : selectedGroupId === item.id) && (
                            <Check className="h-4 w-4 text-[#3F6EE8]" />
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              )}
            </PopoverContent>
          </Popover>

          <Popover open={isTargetFilterOpen} onOpenChange={setIsTargetFilterOpen}>
            <PopoverTrigger asChild>
              <button className="inline-flex h-8 items-center overflow-hidden rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50">
                <span className="flex items-center gap-1.5 px-3 text-[#3f6ee8]">
                  <Target className="h-3.5 w-3.5" />
                  <span className="text-gray-700">Target</span>
                </span>
                <span className="h-full w-px bg-gray-200" />
                <span className="px-3 font-medium text-gray-500">is</span>
                <span className="h-full w-px bg-gray-200" />
                <span className="flex items-center gap-2 px-3 font-semibold text-gray-700">
                  <span>{getTargetFilterLabel()}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[320px] p-2 rounded-2xl overflow-hidden shadow-2xl border-gray-100" align="start">
              <Command className="border-none bg-transparent">
                <CommandInput
                  placeholder={`Search ${targetCategory} targets...`}
                  className="text-sm h-10 border-none bg-gray-50/50 rounded-lg mb-2"
                />
                <CommandList className="max-h-[240px]">
                  <CommandEmpty>No results found.</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      onSelect={() => {
                        setSelectedTargetId(null);
                        setView("list");
                        setIsTargetFilterOpen(false);
                      }}
                      className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      {targetCategory === "water" ? "All water targets" : "All carbon targets"}
                      {!selectedTargetId && (
                        <Check className="h-4 w-4 text-[#3F6EE8]" />
                      )}
                    </CommandItem>
                    <CommandSeparator className="my-1" />
                    {allTargets.filter(t => t.type === targetCategory).map((target) => (
                      <CommandItem
                        key={target.id}
                        onSelect={() => {
                          setSelectedTargetId(target.id);
                          setSelectedScenarioId("baseline");
                          setIsTargetFilterOpen(false);
                        }}
                        className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        {target.name}
                        {selectedTargetId === target.id && (
                          <Check className="h-4 w-4 text-[#3F6EE8]" />
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {!targetIsAvailable ? (
          <TargetNotAvailableEmptyState
            siteName={level === "site" ? (SITES.find(s => s.id === selectedSiteId)?.name || "this site") : (SITE_GROUPS.find(g => g.id === selectedGroupId)?.name || "this group")}
            onViewAll={handleViewAllTargets}
            onCreateTarget={() => {
              handleOpenTargetCreationWizard();
            }}
          />
        ) : (
          <>
            {/* Tab Switcher */}
            <div className="border-b border-[#E7EDF5] px-5">
              <Tabs
                value={detailTab}
                onValueChange={(value) => setDetailTab(value as "current" | "scenarios")}
                className="mt-0 w-full"
              >
                <TabsList className="inline-flex h-7 w-full justify-start gap-8 rounded-none bg-transparent p-0 shadow-none">
                  <TabsTrigger
                    value="current"
                    className={cn(
                      "h-7 rounded-none border-b-2 border-transparent px-0 pb-2 pt-0 text-[14px] font-semibold text-gray-500 transition-colors",
                      "hover:text-gray-700 data-[state=active]:border-[#3f6ee8] data-[state=active]:text-gray-900",
                    )}
                  >
                    Current situation
                  </TabsTrigger>
                  <TabsTrigger
                    value="scenarios"
                    className={cn(
                      "h-7 rounded-none border-b-2 border-transparent px-0 pb-2 pt-0 text-[14px] font-semibold text-gray-500 transition-colors",
                      "hover:text-gray-700 data-[state=active]:border-[#3f6ee8] data-[state=active]:text-gray-900",
                    )}
                  >
                    Scenarios
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

          <div className="px-5 pt-4">
            {detailTab === "current" ? (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* ... existing Current situation content ... */}
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "w-3 h-3 rounded-full mt-1.5 shrink-0",
                    selectedScenarioId === "baseline" ? "bg-blue-500" :
                    selectedScenarioId === "aggressive" ? "bg-orange-500" :
                    "bg-green-500"
                  )} />
                  <div className="flex flex-row items-center justify-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 leading-7">
                      {currentScenario?.name}
                    </h3>
                    {canOpenWurCalculator ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-8 rounded-lg border-[#D7E1F0] bg-white px-3 text-[13px] font-semibold text-[#3F6EE8] hover:bg-[#EEF3FF] hover:text-[#345FD4]"
                        onClick={() => setIsWurCalculatorOpen(true)}
                      >
                        <Calculator className="mr-2 h-3.5 w-3.5" />
                        Open WUR calculator
                      </Button>
                    ) : null}
                    <p className="text-sm text-gray-500 max-w-2xl leading-[23px]">
                      {currentScenario?.description || "This is your current situation "}
                    </p>
                  </div>
                </div>

                <div className="space-y-10 mt-[12px]">
                  {currentTargetTrackingVisibility.detail.showKeyMetrics ? (
                    <div className="metric-impact-container">
                      <ScenarioImpact
                        statusToTargetPercent={scenarioStatusPct}
                        statusType={scenarioStatusType}
                        targetValueLabel={currentTarget.targetValue}
                        targetYear={currentTarget.year}
                        projectsCount={scenarioProjectsCount}
                        expectedImprovementPercent={scenarioExpectedImprovementPercent}
                        expectedImpact={scenarioExpectedImpact}
                        expectedImpactUnitLabel={scenarioExpectedImpactUnitLabel}
                        scenarioTotalCost={scenarioTotalCost}
                        costPerUnit={scenarioCostPerUnit}
                        costPerUnitUnitLabel={scenarioCostPerUnitUnitLabel}
                        scenarioPaybackPeriodYears={scenarioPaybackPeriodYears}
                        trueCostPerWater={trueCostPerWater}
                        onTrueCostPerWaterChange={setTrueCostPerWater}
                      />
                    </div>
                  ) : null}
                  {currentTargetTrackingVisibility.detail.showCharts ? (
                    <div className="mt-[20px]">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-[1.4px] leading-5">Projection Evolution</h4>
                      </div>
                      <div className="w-full mb-6">
                        <TargetEvolutionChart />
                      </div>
                    </div>
                  ) : null}
                  {currentTargetTrackingVisibility.detail.showProjectsTable ? (
                    <div className="pt-4">
                      <TargetProjectsTable
                        currentScenario={{
                          id: baselineScenarioId || selectedScenarioId,
                          name: baselineScenario?.name || currentScenario?.name || "Baseline",
                          isBaseline: true,
                          projects: currentSituationProjects,
                        }}
                        initialFilters={currentSituationTableInitialFilters}
                        onEditScenario={() => {
                          setIsEditingScenario(true);
                          setIsScenarioBuilderOpen(true);
                        }}
                        onAddSimulatedProject={() => {
                          setIsEditingScenario(false);
                          setIsScenarioBuilderOpen(true);
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              selectedTargetId &&
              resolvedScenariosForSelectedTarget.filter((scenario) => !scenario.isBaseline)
                .length === 0 ? (
                <ScenariosEmptyState
                  onCreate={() => {
                    setIsEditingScenario(false);
                    setScenarioWizardForcedMode("projects");
                    setIsScenarioWizardOpen(true);
                  }}
                  onCreateFromScenarios={() => {
                    setIsEditingScenario(false);
                    setScenarioWizardForcedMode("site-scenarios");
                    setIsScenarioWizardOpen(true);
                  }}
                />
              ) : (
                <div className="animate-in fade-in duration-500">
                  <div className="flex flex-col gap-6">
                    {/* Scenario Cards Header & Actions */}
                    {currentTargetTrackingVisibility.detail.showScenarioCards ? (
                      <>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-gray-900">Scenarios created</h3>
                            <span className="text-xs text-gray-400 font-medium">
                              (
                              {
                                resolvedScenariosForSelectedTarget.filter(
                                  (scenario) => !scenario.isBaseline,
                                ).length
                              }{" "}
                              out of 5)
                            </span>
                          </div>

                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => setIsComparisonModalOpen(true)}
                              className="flex items-center gap-2 text-xs font-bold text-[#3F6EE8] hover:text-[#345FD4] transition-colors"
                            >
                              <BarChart3 className="h-4 w-4" />
                              <p>Compare</p>
                            </button>
                            <Button
                              size="sm"
                              className="bg-[#3F6EE8] hover:bg-[#345FD4] text-white rounded-lg font-bold shadow-sm h-9 px-4 gap-2"
                              onClick={() => {
                                setIsEditingScenario(false);
                                setScenarioWizardForcedMode(undefined);
                                setIsScenarioWizardOpen(true);
                              }}
                            >
                              <Plus className="h-4 w-4" />
                              <p>Create new</p>
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 overflow-x-auto pb-4 flex-1 custom-scrollbar text-left">
                          {resolvedScenariosForSelectedTarget.map((s) => {
                            const liveChangeNotification =
                              activeLiveLinkedChangeNotificationByScenarioId[s.id];
                            const activeProjects = s.projects.filter(p => p.isActiveInScenario);
                            const expectedImpactValue = activeProjects.reduce((sum, p) => sum + p.absoluteImpact, 0);
                            const totalCapexValue = activeProjects.reduce((sum, p) => sum + p.capex, 0);
                            const costPerM3Value = expectedImpactValue > 0 ? (totalCapexValue / expectedImpactValue) : 0;
                            const isOnTrack = s.projectedAchievement >= 100;

                            return (
                              <div
                                key={s.id}
                                onClick={() => {
                                  if (!s.isBaseline) {
                                    setDisplayScenarioId(s.id);
                                  }
                                }}
                                className={cn(
                                  "min-w-[280px] p-5 rounded-2xl border-2 transition-all cursor-pointer relative group",
                                  displayScenarioId === s.id
                                    ? "border-[#3F6EE8] bg-white shadow-md"
                                    : "border-gray-100 bg-gray-50/50 hover:border-gray-200",
                                  s.isBaseline && "opacity-90"
                                )}
                              >
                                <div className="flex justify-between items-start mb-4 gap-2">
                                  <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-gray-900">
                                      {s.isBaseline ? "Current Situation" : s.name}
                                    </h4>
                                    {liveChangeNotification ? (
                                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                        <AlertCircle className="h-3 w-3" />
                                        Updated from site scenarios
                                      </div>
                                    ) : null}
                                  </div>
                                  <div className={cn(
                                    "flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold",
                                    isOnTrack ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                  )}>
                                    <div className={cn("w-1 h-1 rounded-full", isOnTrack ? "bg-green-500" : "bg-red-500")} />
                                    {isOnTrack ? "On track" : "Off track"}
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Expected Impact</span>
                                    <span className="text-xs font-bold text-gray-700">
                                      <SmartNumber value={expectedImpactValue} /> <span className="opacity-70">m³</span>
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Cost per m³</span>
                                    <span className="text-xs font-bold text-gray-700">
                                      <SmartNumber value={costPerM3Value} /> <span className="opacity-70">$/m³</span>
                                    </span>
                                  </div>
                                </div>

                                {s.isBaseline && (
                                  <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-gray-500 shadow-sm border border-gray-100">See Current Situation tab</span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </>
                    ) : null}

                    {/* Selected Scenario Table */}
                    {currentTargetTrackingVisibility.detail.showScenarioProjects ? (
                    <div className="mt-4 pt-6 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-6 text-left">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Contributing projects
                          </h3>
                          <p className="text-sm text-gray-500">
                            These projects come from the company-wide Projects list and are linked
                            here because they contribute to this target scenario.
                          </p>
                        </div>
                      </div>

                      {displayScenarioLiveChangeNotification ? (
                        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          <p>
                            Child scenario change detected. This parent scenario auto-updated
                            {displayScenarioLiveChangeNotification.addedCount > 0
                              ? `: +${displayScenarioLiveChangeNotification.addedCount} project(s)`
                              : ""}
                            {displayScenarioLiveChangeNotification.removedCount > 0
                              ? `${displayScenarioLiveChangeNotification.addedCount > 0 ? ", " : ": "}-${displayScenarioLiveChangeNotification.removedCount} project(s)`
                              : ""}
                            {displayScenarioLiveChangeNotification.updatedCount > 0
                              ? `${displayScenarioLiveChangeNotification.addedCount > 0 || displayScenarioLiveChangeNotification.removedCount > 0 ? ", " : ": "}${displayScenarioLiveChangeNotification.updatedCount} project value update(s)`
                              : ""}
                            {displayScenarioLiveChangeNotification.achievementDelta !== 0
                              ? `${displayScenarioLiveChangeNotification.addedCount > 0 || displayScenarioLiveChangeNotification.removedCount > 0 || displayScenarioLiveChangeNotification.updatedCount > 0 ? ", " : ": "}achievement ${displayScenarioLiveChangeNotification.achievementDelta > 0 ? "up" : "down"} to ${displayScenarioLiveChangeNotification.nextAchievement}%`
                              : "."}
                            {displayScenarioLiveChangeNotification.statusChanged
                              ? " Track status also changed."
                              : ""}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setAcknowledgedLiveChangeByScenarioId((prev) => ({
                                ...prev,
                                [displayScenarioId]:
                                  displayScenarioLiveChangeNotification.signature,
                              }))
                            }
                            className="ml-auto rounded-md p-1 text-amber-700 hover:bg-amber-100 transition-colors"
                            aria-label="Dismiss notification"
                            title="Dismiss notification"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : null}

                      <TargetProjectsTable
                        currentScenario={{
                          id: displayScenarioId,
                          name: displayScenario?.name || "Baseline",
                          isBaseline:
                            displayScenario?.isBaseline ??
                            displayScenarioId.includes("baseline"),
                          source: displayScenario?.source,
                          liveLink: displayScenario?.liveLink,
                          selectedSiteScenariosBySite:
                            displayScenario?.selectedSiteScenariosBySite,
                          projects: displayScenario?.projects,
                        }}
                        onEditScenario={() => {
                          setIsEditingScenario(true);
                          setScenarioWizardForcedMode(undefined);
                          setIsScenarioWizardOpen(true);
                        }}
                        onDeleteScenario={() => {
                          handleDeleteScenario(displayScenarioId);
                        }}
                        onAddSimulatedProject={() => {
                          setIsEditingScenario(false);
                          setScenarioWizardForcedMode(undefined);
                          setIsScenarioWizardOpen(true);
                        }}
                      />
                    </div>
                    ) : null}
                  </div>
                </div>
              )
            )}
          </div>

        <WaterInvestmentPathwayWizard
          isOpen={isWaterInvestmentPathwayOpen}
          onClose={() => setIsWaterInvestmentPathwayOpen(false)}
          selectedTarget={selectedTarget ?? null}
          baselineScenario={
            selectedTargetId
              ? baselineScenario ?? null
              : null
          }
          projects={MOCK_PROJECTS}
          onCreateScenario={(scenario) => {
            handleSaveScenario(scenario);
            setDetailTab("scenarios");
          }}
        />

        {/* Scenario Modeling Wizard */}
        <ScenarioWizard
          isOpen={isScenarioWizardOpen}
          onClose={() => {
            setIsScenarioWizardOpen(false);
            setScenarioWizardForcedMode(undefined);
          }}
          targetId={selectedTargetId || ""}
          targetName={selectedTarget?.name || ""}
          targetCategory={selectedTarget?.type || "water"}
          onSave={handleSaveScenario}
          availableProjects={MOCK_PROJECTS}
          forcedCompositionMode={scenarioWizardForcedMode}
          initialScenario={
            isEditingScenario
              ? resolvedScenariosForSelectedTarget.find(
                  (s) => s.id === displayScenarioId,
                )
              : undefined
          }
          canSelectSiteScenarios={level === "company" || level === "group"}
          availableSites={scenarioWizardAvailableSites}
        />

        {/* Investment Scenario Wizard */}
        <InvestmentScenarioWizard
          isOpen={isInvestmentScenarioWizardOpen}
          onClose={() => setIsInvestmentScenarioWizardOpen(false)}
          targetName={selectedTarget?.name || ""}
          targetCategory={selectedTarget?.type || "water"}
          baselineValue={selectedTarget?.baselineValue ?? 0}
          targetValue={selectedTarget?.targetValueNumeric ?? 0}
          targetYear={selectedTarget?.year ?? 2030}
          unitLabel={selectedTarget?.scoreUnitLabel ?? ""}
          targetId={selectedTarget?.id ?? ""}
          targetMetricLabel={selectedTarget?.metric ?? ""}
          availableProjects={MOCK_PROJECTS}
          onSaveScenario={(scenario) => {
            handleSaveScenario(scenario);
            setIsInvestmentScenarioWizardOpen(false);
          }}
        />

        {/* Comparison Modal */}
        <ScenarioComparison
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          targetType={currentTarget.type}
          currentTargetId={currentTarget.id}
          availableScenarios={scenarios}
        />

        {/* Builder Modal */}
        <ScenarioBuilder
          isOpen={isScenarioBuilderOpen}
          onClose={() => {
            setIsScenarioBuilderOpen(false);
            setIsEditingScenario(false);
          }}
          targetName={currentTarget.name}
          editingScenario={isEditingScenario ? currentScenario : undefined}
          isCompanyPerspective={level === "company" || level === "group"}
          onSave={() => {
            setIsScenarioBuilderOpen(false);
            setIsEditingScenario(false);
          }}
        />

        <TargetTrackingSettingsModal
          isOpen={isTargetTrackingSettingsOpen}
          onClose={() => setIsTargetTrackingSettingsOpen(false)}
          metricOptions={metricOptions}
          currentMetricId={selectedTarget?.id ?? currentTarget?.id ?? null}
          defaultScope={targetTrackingSettingsDefaultScope}
          companySettings={companyTargetTrackingVisibility}
          metricOverrides={targetMetricVisibilityOverrides}
          onSaveCompanySettings={setCompanyTargetTrackingVisibility}
          onSaveMetricOverride={(metricId, settings) =>
            setTargetMetricVisibilityOverrides((prev) => ({
              ...prev,
              [metricId]: settings,
            }))
          }
          onClearMetricOverride={(metricId) =>
            setTargetMetricVisibilityOverrides((prev) => {
              const next = { ...prev };
              delete next[metricId];
              return next;
            })
          }
        />

        <TargetCreationWizard
          isOpen={isTargetCreationWizardOpen}
          onClose={() => setIsTargetCreationWizardOpen(false)}
          onCreateTarget={handleCreateTarget}
          defaultTargetType={targetCategory === "all" ? "water" : targetCategory}
        />

        {/* Project Creation Wizard */}
        <ProjectCreationWizard
          isOpen={isProjectWizardOpen}
          onClose={() => setIsProjectWizardOpen(false)}
          siteName={projectWizardSiteName}
        />

        <WURTargetCalculator
          isOpen={isWurCalculatorOpen}
          onClose={() => setIsWurCalculatorOpen(false)}
          onSave={() => setIsWurCalculatorOpen(false)}
        />
          </>
        )}
      </div>
    );
  }

  const selectedEntityLabel = getSelectedEntityName()
    .replace("Site: ", "")
    .replace("Site group: ", "");

  const overviewTitlePrefix =
    overviewSection === "projects"
      ? "Projects roadmap"
      : targetCategory === "water"
        ? "Water targets"
        : "Carbon & Energy targets";

  const overviewSubtitle =
    overviewSection === "projects"
      ? "See the projects linked to at least one target and understand where they contribute."
      : "Deep dive in your target most detailed information";

  return (
    <div className="w-full mt-5 animate-in fade-in duration-500 flex flex-col gap-3">
      <div className="flex flex-col items-start justify-start px-5">
        <div className="w-full border-b border-gray-200 pb-0">
          <div className="flex w-full items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <h1 className="text-[20px] font-bold leading-tight text-gray-900">
                <span>{overviewTitlePrefix} at </span>
                <span className="text-[#3f6ee8]">{selectedEntityLabel}</span>
              </h1>
              <p className="text-[14px] font-medium leading-6 text-gray-500">
                {overviewSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 pt-1">
              {overviewSection === "targets" ? (
                <button
                  type="button"
                  onClick={openTargetTrackingSettingsForAllMetrics}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#3F6EE8] transition-colors hover:bg-[#eef7fb]"
                  aria-label="Open settings"
                >
                  <Settings2 className="h-5 w-5" />
                </button>
              ) : null}

              {overviewSection === "projects" ? (
                <Button
                  onClick={() => setIsProjectWizardOpen(true)}
                  variant="outline"
                  className="h-11 rounded-xl border-[#3F6EE8] bg-white px-5 text-[14px] font-semibold text-[#3F6EE8] hover:bg-[#eef7fb] hover:text-[#345FD4]"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add project
                </Button>
              ) : (
                <Button
                  onClick={handleOpenTargetCreationWizard}
                  variant="ghost"
                  className="h-11 rounded-xl px-4 text-[14px] font-semibold text-[#3F6EE8] hover:bg-[#eef7fb] hover:text-[#345FD4]"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create target
                </Button>
              )}
            </div>
          </div>

          <div className="mt-5 flex min-h-[32px] w-full items-center gap-3">
            <div className="flex items-center gap-3 w-full">
            {/* Perspective/Level Pill */}
            <Popover open={isLevelOpen} onOpenChange={setIsLevelOpen}>
              <PopoverTrigger asChild>
                <button className="inline-flex h-8 items-center overflow-hidden rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50">
                  <span className="flex items-center gap-1.5 px-3 text-[#3f6ee8]">
                    <Eye className="h-3.5 w-3.5" />
                    <span className="text-gray-700">View</span>
                  </span>
                  <span className="h-full w-px bg-gray-200" />
                  <span className="px-3 font-medium text-gray-500">by</span>
                  <span className="h-full w-px bg-gray-200" />
                  <span className="flex items-center gap-2 px-3 font-semibold text-gray-700">
                    <span>{selectedEntityLabel}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[320px] p-2 rounded-2xl overflow-hidden shadow-2xl border-gray-100"
                align="start"
              >
                <div className="flex gap-1.5 p-1 mb-2 bg-gray-50 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setLevel("company");
                      setSelectedSiteId(null);
                      setSelectedGroupId(null);
                      setIsLevelOpen(false);
                    }}
                    className={cn(
                      "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      level === "company"
                        ? "bg-[#2F56BF] text-white shadow-sm"
                        : "text-gray-500 hover:text-gray-700 hover:bg-white/50",
                    )}
                  >
                    Company level
                  </button>
                  <button
                    type="button"
                    onClick={() => setLevel("site")}
                    className={cn(
                      "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      level === "site"
                        ? "bg-[#2F56BF] text-white shadow-sm"
                        : "text-gray-500 hover:text-gray-700 hover:bg-white/50",
                    )}
                  >
                    Site
                  </button>
                  <button
                    type="button"
                    onClick={() => setLevel("group")}
                    className={cn(
                      "flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      level === "group"
                        ? "bg-[#2F56BF] text-white shadow-sm"
                        : "text-gray-500 hover:text-gray-700 hover:bg-white/50",
                    )}
                  >
                    Site group
                  </button>
                </div>

                {level !== "company" && (
                  <Command className="border-none bg-transparent">
                    <CommandInput
                      placeholder={level === "site" ? "Search sites..." : "Search groups..."}
                      className="text-sm h-10 border-none bg-gray-50/50 rounded-lg mb-2"
                    />
                    <CommandList className="max-h-[240px]">
                      <CommandEmpty>No results found.</CommandEmpty>
                      <CommandGroup>
                        {(level === "site" ? SITES : SITE_GROUPS).map((item) => (
                          <CommandItem
                            key={item.id}
                            onSelect={() => {
                              if (level === "site") setSelectedSiteId(item.id);
                              else setSelectedGroupId(item.id);
                              setIsLevelOpen(false);
                            }}
                            className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                          >
                            {item.name}
                            {(level === "site"
                              ? selectedSiteId === item.id
                              : selectedGroupId === item.id) && <Check className="h-4 w-4 text-[#3F6EE8]" />}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                )}
              </PopoverContent>
            </Popover>

            {overviewSection === "targets" || overviewSection === "projects" ? (
              <Popover open={isTargetFilterOpen} onOpenChange={setIsTargetFilterOpen}>
                <PopoverTrigger asChild>
                  <button className="inline-flex h-8 items-center overflow-hidden rounded-xl border border-gray-200 bg-white text-[14px] font-semibold text-gray-900 transition-colors hover:bg-gray-50">
                    <span className="flex items-center gap-1.5 px-3 text-[#3f6ee8]">
                      <Target className="h-3.5 w-3.5" />
                      <span className="text-gray-700">Target</span>
                    </span>
                    <span className="h-full w-px bg-gray-200" />
                    <span className="px-3 font-medium text-gray-500">is</span>
                    <span className="h-full w-px bg-gray-200" />
                    <span className="flex items-center gap-2 px-3 font-semibold text-gray-700">
                      <span>{getTargetFilterLabel()}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-[320px] p-2 rounded-2xl overflow-hidden shadow-2xl border-gray-100"
                  align="start"
                >
                  <Command className="border-none bg-transparent">
                    <CommandInput
                      placeholder={`Search ${targetCategory} targets...`}
                      className="text-sm h-10 border-none bg-gray-50/50 rounded-lg mb-2"
                    />
                    <CommandList className="max-h-[240px]">
                      <CommandEmpty>No results found.</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          onSelect={() => {
                            setSelectedTargetId(null);
                            setIsTargetFilterOpen(false);
                          }}
                          className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                        >
                          {targetCategory === "water" ? "All water targets" : "All carbon targets"}
                          {!selectedTargetId && <Check className="h-4 w-4 text-[#3F6EE8]" />}
                        </CommandItem>
                        <CommandSeparator className="my-1" />
                        {allTargets.filter((t) => t.type === targetCategory).map((target) => (
                          <CommandItem
                            key={target.id}
                            onSelect={() => {
                              setSelectedTargetId(target.id);
                              setIsTargetFilterOpen(false);
                            }}
                            className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                          >
                            {target.name}
                            {selectedTargetId === target.id && <Check className="h-4 w-4 text-[#3F6EE8]" />}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            ) : null}

            {/* Reset Filters */}
            {(level !== "company" || selectedTargetId !== null) && (
              <button
                type="button"
                onClick={() => {
                  setLevel("company");
                  setSelectedSiteId(null);
                  setSelectedGroupId(null);
                  setSelectedTargetId(null);
                }}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#3F6EE8] hover:bg-[#3F6EE8]/10 rounded-md transition-colors"
              >
                Clear filters
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          </div>

          <Tabs
            value={overviewSection}
            onValueChange={(value) => setOverviewSection(value as "targets" | "projects")}
            className="mt-3 w-full"
          >
            <TabsList className="inline-flex h-7 w-full justify-start gap-8 rounded-none bg-transparent p-0 shadow-none">
              <TabsTrigger
                value="targets"
                className={cn(
                  "h-7 rounded-none border-b-2 border-transparent px-0 pb-2 pt-0 text-[14px] font-semibold text-gray-500 transition-colors",
                  "hover:text-gray-700 data-[state=active]:border-[#3f6ee8] data-[state=active]:text-gray-900",
                )}
              >
                Targets
              </TabsTrigger>
              <TabsTrigger
                value="projects"
                className={cn(
                  "h-7 rounded-none border-b-2 border-transparent px-0 pb-2 pt-0 text-[14px] font-semibold text-gray-500 transition-colors",
                  "hover:text-gray-700 data-[state=active]:border-[#3f6ee8] data-[state=active]:text-gray-900",
                )}
              >
                Projects roadmap
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {overviewSection === "projects" ? (
        <div className="flex flex-col gap-3 px-5">
          <div className="-mx-5">
            <ProjectsDatabase
              initialSite={projectDatabaseInitialSite}
              mode="roadmap"
              selectedTargetId={selectedTargetId}
              linkedTargetOptions={allTargets
                .filter((target) => target.type === targetCategory)
                .map((target) => ({ id: target.id, name: target.name }))}
            />
          </div>
        </div>
      ) : !targetIsAvailable ? (
          <TargetNotAvailableEmptyState
          siteName={level === "site" ? (SITES.find(s => s.id === selectedSiteId)?.name || "this site") : (SITE_GROUPS.find(g => g.id === selectedGroupId)?.name || "this group")}
          onViewAll={handleViewAllTargets}
          onCreateTarget={() => {
            handleOpenTargetCreationWizard();
          }}
        />
      ) : (
        <div className="flex flex-col gap-4 px-5 pt-5 pb-5">
          {filteredTargets.length > 0 ? (
            filteredTargets.map((target) => (
            <Card key={target.id} className="overflow-hidden border-gray-200 hover:shadow-md transition-shadow">
            <div className="p-4 flex flex-col justify-between">
              {(() => {
                const cardVisibility = getTargetTrackingVisibility(target.id);
                const forecast = computeForecastFromGoalAchievementPct({
                  target: target.targetValueNumeric,
                  goalAchievementPct: target.projectedAchievement,
                  goodDirection: target.goodDirection,
                });
                const physicalChangePct = computePhysicalChangePct({ baseline: target.baselineValue, forecast });
                const targetChangePct = computePhysicalChangePct({
                  baseline: target.baselineValue,
                  forecast: target.targetValueNumeric,
                });

                const projectedDir = physicalChangePct < 0 ? "reduction" : physicalChangePct > 0 ? "increase" : "change";
                const targetDir = targetChangePct < 0 ? "reduction" : targetChangePct > 0 ? "increase" : "change";

                const achievementSuffix = target.projectedAchievement >= 100 ? " (exceeding the goal)." : ".";
                const physicalChangeAbs = Math.abs(physicalChangePct);
                const targetChangeAbs = Math.abs(targetChangePct);

                const gapToTarget = forecast - target.targetValueNumeric;
                const gapDir = gapToTarget < 0 ? "below" : gapToTarget > 0 ? "above" : "at";

                const achievementVerb = target.status === "on-track" ? "exceeds target by:" : "fails target by:";
                const achievementToneClass =
                  gapDir === "at" ? "text-gray-600" : target.status === "on-track" ? "text-green-700" : "text-red-700";

                const achievementDetailNode =
                  gapDir === "at" ? (
                    <span className="inline-flex flex-wrap items-baseline gap-x-1">
                      <span>Forecast:</span>
                      <SmartNumber value={forecast} />
                      <span>{target.scoreUnitLabel}</span>
                      <span>- matches target</span>
                    </span>
                  ) : (
                    <span className="inline-flex flex-wrap items-baseline gap-x-1">
                      <span>Forecast:</span>
                      <SmartNumber value={forecast} />
                      <span>{target.scoreUnitLabel}</span>
                      <span>-</span>
                      <span>{achievementVerb}</span>
                      <SmartNumber value={Math.abs(gapToTarget)} />
                      <span>{target.scoreUnitLabel}</span>
                    </span>
                  );

                const explanationNode = (
                  <span>
                    The projected {projectedDir} is <SmartNumber value={physicalChangeAbs} variant="percent" /> vs the baseline. Since the target was a{" "}
                    <SmartNumber value={targetChangeAbs} variant="percent" /> {targetDir}, the target achievement by {target.year} is{" "}
                    <SmartNumber value={target.projectedAchievement} variant="percent" />{achievementSuffix}
                  </span>
                );

                const desktopMetricCards = [
                  cardVisibility.landing.showTargetValue ? (
                    <div key="target-value" className="w-full">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Target Value</p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {target.targetValue} <span className="text-gray-400 font-normal ml-1">(by {target.year})</span>
                      </p>

                      <div className="mt-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <button type="button" className="shrink-0">
                              <Badge
                                className={cn(
                                  "h-5 px-2 text-[10px] font-bold border-none cursor-pointer gap-1",
                                  target.status === "on-track"
                                    ? "bg-green-100 text-green-700 hover:bg-green-100"
                                    : "bg-red-100 text-red-700 hover:bg-red-100"
                                )}
                              >
                                {target.status === "on-track" ? "On track" : "Off track"}
                                <Info className="h-3 w-3 opacity-80" />
                              </Badge>
                            </button>
                          </PopoverTrigger>
                          <PopoverContent align="end" className="w-80 p-4">
                            <div className="space-y-3">
                              <div>
                                <div className="text-sm font-semibold text-gray-900">
                                  Why this target is {target.status === "on-track" ? "on track" : "off track"}
                                </div>
                                <p className="mt-1 text-xs text-gray-600 leading-relaxed">{explanationNode}</p>
                              </div>

                              <div className="rounded-lg border border-gray-100 bg-gray-50 p-3 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-500 font-medium">% Change vs baseline</span>
                                  <span className="font-semibold text-gray-900">
                                    <SmartNumber value={physicalChangePct} variant="percent" signed />
                                  </span>
                                </div>
                                <div className="text-[11px] text-gray-600">
                                  <SmartNumber value={target.baselineValue} /> → <SmartNumber value={forecast} />
                                  <span className="ml-1">{target.scoreUnitLabel}</span>
                                </div>

                                <div className="h-px bg-gray-100" />

                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-500 font-medium">Target achievement by {target.year}</span>
                                  <span className="font-semibold text-gray-900">
                                    <SmartNumber value={target.projectedAchievement} variant="percent" />
                                  </span>
                                </div>
                                <div className={cn("text-[11px]", achievementToneClass)}>{achievementDetailNode}</div>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  ) : null,
                  cardVisibility.landing.showChangeVsBaseline ? (
                    <div key="change-vs-baseline" className="w-full">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">% Change vs baseline</div>
                      <div className="mt-1 text-lg font-bold text-gray-900">
                        <SmartNumber value={physicalChangePct} variant="percent" signed />
                      </div>
                      <div className="mt-1 text-[11px] text-gray-600">
                        <SmartNumber value={target.baselineValue} /> → <SmartNumber value={forecast} />
                        <span className="ml-1">{target.scoreUnitLabel}</span>
                      </div>
                    </div>
                  ) : null,
                  cardVisibility.landing.showTargetAchievement ? (
                    <div key="target-achievement" className="w-full">
                      <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Target achievement by {target.year}</div>
                      <div className="mt-1 text-lg font-bold text-gray-900">
                        <SmartNumber value={target.projectedAchievement} variant="percent" />
                      </div>
                      <div className={cn("mt-1 text-[11px]", achievementToneClass)}>{achievementDetailNode}</div>
                    </div>
                  ) : null,
                ].filter(Boolean);

                return (
                  <>
              <div className="flex items-start justify-start gap-4 flex-1">
                <div className={`p-2.5 rounded-lg shrink-0 ${target.type === "water" ? "bg-blue-50" : "bg-orange-50"}`}>
                  {target.type === "water" ? (
                    <Droplets className="h-5 w-5 text-blue-600" />
                  ) : (
                    <Zap className="h-5 w-5 text-orange-500" />
                  )}
                </div>
                <div className="min-w-0 flex-1 lg:flex lg:items-start lg:gap-8">
                  <div className="lg:w-1/3">
                    <CardTitle className="text-base font-semibold text-gray-900 truncate">
                      {target.name}
                    </CardTitle>
                    {cardVisibility.landing.showMetricLabel ? (
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        {target.metric}
                      </p>
                    ) : null}
                  </div>

                  {desktopMetricCards.length > 0 ? (
                    <div className="hidden lg:flex flex-row gap-8 flex-1">
                      {desktopMetricCards}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 border-t border-[#e8eef7]" />

              <div className="flex items-center justify-end w-full mt-2">
                <div className="flex items-center gap-3 ml-auto">
                  {level !== "site" && (
                    <Button
                      variant="ghost"
                      className="h-9 text-xs gap-2 px-3 group whitespace-nowrap bg-white text-gray-900 font-medium border-none hover:bg-gray-50"
                      onClick={() => toggleCard(target.id)}
                    >
                      <MapPin className="h-3.5 w-3.5 text-gray-400 group-hover:text-[#3F6EE8]" />
                      <span>Breakdown</span>
                      {expandedCards.includes(target.id) ? (
                        <ChevronUp className="h-4 w-4 text-gray-900" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-900" />
                      )}
                    </Button>
                  )}

                  <Button variant="ghost" className="h-9 text-xs gap-2 px-3 text-gray-900 hover:text-gray-900 font-medium border-none hover:bg-gray-50">
                    <Pencil className="h-4 w-4 text-gray-400" />
                    <span>Edit</span>
                  </Button>

                  <Button
                    variant="ghost"
                    className="h-9 text-xs gap-2 px-3 text-gray-900 hover:text-gray-900 font-medium border-none hover:bg-gray-50"
                    type="button"
                  >
                    <History className="h-4 w-4 text-gray-400" />
                    <span>History</span>
                  </Button>

                  <Button
                    variant="ghost"
                    className="h-9 text-xs gap-2 px-3 text-[#3F6EE8] hover:text-[#345FD4] font-medium border-none"
                    onClick={() => {
                      setSelectedTargetId(target.id);
                      setView("scenarios");
                    }}
                  >
                    <span>View details</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Button>
                </div>
              </div>

            <div className="lg:hidden px-4 pb-4">
              {desktopMetricCards.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 py-3 border-t border-gray-100 mt-2">
                  {desktopMetricCards}
                </div>
              ) : null}
            </div>
              </>
                );
              })()}

	            {level !== "site" && expandedCards.includes(target.id) && (
	              <div className="px-4 pb-5 animate-in fade-in slide-in-from-top-2 duration-200">
	                <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
                  {/* Table Quick Filters */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2 px-1">
                    <div className="relative w-full md:w-64">
                      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search site..."
                        className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-[#3F6EE8] focus:border-transparent transition-all"
                        value={breakdownSearch}
                        onChange={(e) => setBreakdownSearch(e.target.value)}
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Target:</span>
                        <div className="flex p-0.5 bg-gray-100 rounded-md">
                          {(["all", "yes", "no"] as const).map((f) => (
                            <button
                              key={f}
                              onClick={() => setBreakdownTargetFilter(f)}
                              className={cn(
                                "px-2 py-0.5 text-[10px] font-medium rounded capitalize transition-all",
                                breakdownTargetFilter === f
                                  ? "bg-white text-gray-900 shadow-sm"
                                  : "text-gray-500 hover:text-gray-700"
                              )}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Status:</span>
                        <div className="flex p-0.5 bg-gray-100 rounded-md">
                          {(["all", "on-track", "off-track"] as const).map((f) => (
                            <button
                              key={f}
                              onClick={() => setBreakdownStatusFilter(f)}
                              className={cn(
                                "px-2 py-0.5 text-[10px] font-medium rounded capitalize transition-all",
                                breakdownStatusFilter === f
                                  ? "bg-white text-gray-900 shadow-sm"
                                  : "text-gray-500 hover:text-gray-700"
                              )}
                            >
                              {f.replace("-", " ")}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">site group:</span>
                        <select
                          className="bg-gray-100 border-none text-[10px] font-medium rounded p-1 focus:ring-0 cursor-pointer outline-none transition-all hover:bg-gray-200/50"
                          value={breakdownGroupFilter}
                          onChange={(e) => setBreakdownGroupFilter(e.target.value)}
                        >
                          <option value="all">All Regions</option>
                          {SITE_GROUPS.map(g => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                          ))}
                        </select>
                      </div>

                      {(breakdownSearch || breakdownTargetFilter !== "all" || breakdownStatusFilter !== "all" || breakdownGroupFilter !== "all") && (
                        <button
                          onClick={() => {
                            setBreakdownSearch("");
                            setBreakdownTargetFilter("all");
                            setBreakdownStatusFilter("all");
                            setBreakdownGroupFilter("all");
                          }}
                          className="text-[10px] font-medium text-[#3F6EE8] hover:underline"
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="hidden md:grid grid-cols-8 gap-4 px-3 mb-1 items-end">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Site Name</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Target</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Target Value by 2030</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Production by 2030</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Consumption by 2030</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Roadmap status</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Change & progress</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right"></span>
                  </div>
                  {SITES.map(site => {
                    const siteData = target.sites.find(s => s.id === site.id);
                    // Provide default data for production/consumption for sites without explicit data
                    const finalData = siteData || {
                      id: site.id,
                      name: site.name,
                      hasTarget: false,
                      targetValue: "",
                      productionValue: "2,400 units",
                      consumptionValue: target.type === "water" ? "1,920 m³" : "2,100 tCO2",
                      status: "off-track" as const,
                      projectedAchievement: 0
                    };
                    return { ...site, data: finalData };
                  })
                  .filter(site => {
                    // Apply Search Filter
                    if (breakdownSearch && !site.name.toLowerCase().includes(breakdownSearch.toLowerCase())) {
                      return false;
                    }

                    // Apply Target Filter
                    if (breakdownTargetFilter === "yes" && !site.data.hasTarget) return false;
                    if (breakdownTargetFilter === "no" && site.data.hasTarget) return false;

                    // Apply Status Filter
                    if (breakdownStatusFilter !== "all") {
                      if (!site.data.hasTarget) return false;
                      if (site.data.status !== breakdownStatusFilter) return false;
                    }

                    // Apply Region Filter
                    if (breakdownGroupFilter !== "all" && site.groupId !== breakdownGroupFilter) {
                      return false;
                    }

                    return true;
                  })
                  .sort((a, b) => {
                    if (a.data.hasTarget && !b.data.hasTarget) return -1;
                    if (!a.data.hasTarget && b.data.hasTarget) return 1;
                    return 0;
                  })
                  .map((site) => (
                    <div key={site.id} className={cn(
                      "grid grid-cols-2 md:grid-cols-8 items-center gap-4 p-3 rounded-lg border transition-colors hover:bg-gray-50/80",
                      site.data.hasTarget ? "bg-gray-50/50 border-gray-100" : "bg-white border-gray-100"
                    )}>
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full shrink-0",
                          site.data?.hasTarget
                            ? (site.data.status === "on-track" ? "bg-green-500" : "bg-red-500")
                            : "bg-gray-300"
                        )} />
                        <span className="text-xs font-semibold text-gray-900 truncate">{site.name}</span>
                      </div>

                      <div className="hidden md:flex justify-center">
                        <Badge className={cn(
                          "text-[10px] px-2 h-5 font-bold border-none shadow-none",
                          site.data?.hasTarget
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-500"
                        )}>
                          {site.data?.hasTarget ? "Yes" : "No"}
                        </Badge>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-900">
                          {site.data?.hasTarget ? site.data.targetValue : ""}
                        </span>
                      </div>

                      <span className="hidden md:block text-xs text-gray-600 font-medium truncate">
                        {site.data?.productionValue || ""}
                      </span>

                      <span className="hidden md:block text-xs text-gray-600 font-medium truncate">
                        {site.data?.consumptionValue || ""}
                      </span>

                      <div className="hidden md:flex items-center gap-2">
                        {site.data?.hasTarget ? (
                          <>
                            <Badge className={cn(
                              "text-[10px] px-1.5 h-5 font-bold border-none shadow-none",
                              site.data.status === "on-track"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            )}>
                              {site.data.status === "on-track" ? "On Track" : "Off Track"}
                            </Badge>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400 font-medium"></span>
                        )}
                      </div>

                      <div className="hidden md:flex items-center">
                        {site.data?.hasTarget ? (
                          (() => {
                            const forecast = computeForecastFromGoalAchievementPct({
                              target: target.targetValueNumeric,
                              goalAchievementPct: site.data.projectedAchievement,
                              goodDirection: target.goodDirection,
                            });
                            const physicalChangePct = computePhysicalChangePct({ baseline: target.baselineValue, forecast });

                            return (
                              <div className="flex flex-col gap-1">
                                <div className="text-[11px] font-semibold text-gray-900">
                                  <SmartNumber value={physicalChangePct} variant="percent" signed />
                                  <span className="ml-1 text-[10px] font-semibold text-gray-500">vs baseline</span>
                                </div>
                                <div className="text-[11px] font-semibold text-gray-900">
                                  <SmartNumber value={site.data.projectedAchievement} variant="percent" />
                                  <span className="ml-1 text-[10px] font-semibold text-gray-500">to target</span>
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <span className="text-xs text-gray-400 font-medium"></span>
                        )}
                      </div>

                      <div className="text-right flex flex-col justify-center items-center">
                        {site.data?.hasTarget ? (
                          <button
                            className="text-[#3F6EE8] hover:text-[#345FD4] text-xs font-bold transition-colors inline-flex items-center gap-1 bg-transparent border-none"
                            onClick={() => {
                              if (site.data) {
                                setSelectedTargetId(target.id);
                                setSelectedSiteId(site.id);
                                setLevel("site");
                                setView("scenarios");
                              }
                            }}
                          >
                            View details
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            className="text-[#3F6EE8] hover:text-[#345FD4] text-xs font-bold transition-colors inline-flex items-center gap-1 bg-transparent border-none"
                            onClick={() => {
                              handleOpenTargetCreationWizard();
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add target
                          </button>
                        )}
                      </div>
                    </div>
	                  ))}
	                </div>
	              </div>
	            )}
	            </div>
	          </Card>
	        ))
	      ) : (
        <EmptyState onCreateTarget={handleOpenTargetCreationWizard} />
      )}
      </div>
      )}

      <TargetCreationWizard
        isOpen={isTargetCreationWizardOpen}
        onClose={() => setIsTargetCreationWizardOpen(false)}
        onCreateTarget={handleCreateTarget}
        defaultTargetType={targetCategory === "all" ? "water" : targetCategory}
      />

      <TargetTrackingSettingsModal
        isOpen={isTargetTrackingSettingsOpen}
        onClose={() => setIsTargetTrackingSettingsOpen(false)}
        metricOptions={metricOptions}
        currentMetricId={selectedTargetId ?? currentTarget?.id ?? null}
        defaultScope={targetTrackingSettingsDefaultScope}
        companySettings={companyTargetTrackingVisibility}
        metricOverrides={targetMetricVisibilityOverrides}
        onSaveCompanySettings={setCompanyTargetTrackingVisibility}
        onSaveMetricOverride={(metricId, settings) =>
          setTargetMetricVisibilityOverrides((prev) => ({
            ...prev,
            [metricId]: settings,
          }))
        }
        onClearMetricOverride={(metricId) =>
          setTargetMetricVisibilityOverrides((prev) => {
            const next = { ...prev };
            delete next[metricId];
            return next;
          })
        }
      />

      <ProjectCreationWizard
        isOpen={isProjectWizardOpen}
        onClose={() => setIsProjectWizardOpen(false)}
        siteName={projectWizardSiteName}
      />
    </div>
  );
}
