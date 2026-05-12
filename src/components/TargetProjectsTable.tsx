import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Info,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  HelpCircle,
  Database,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectTaggingControl } from "./ProjectTaggingControl";
import { ProjectTagBadge } from "./ProjectTagBadge";
import { parseCapexValue, calculateProjectTag } from "@/utils/projectTagging";
import { useProjectTagging } from "@/contexts/ProjectTaggingContext";

const projectsData = [
  {
    id: 1,
    name: "Improve Water efficiency",
    siteRelated: "SA - Mpumalanga",
    phase: "Proposed",
    projectImpact: { value: 100000, unit: "m3", hasWarning: false },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 2,
    name: "Well 1A & Well project",
    siteRelated: "USA - Texas area",
    phase: "Proposed",
    projectImpact: { value: 1500000, unit: "m3", hasWarning: true },
    capEx: "",
    yearlyOpEx: "16.9M",
    perUnitCost: "75 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 3,
    name: "Well 12 Development",
    siteRelated: "Spain - Castellón",
    phase: "Proposed",
    projectImpact: { value: 20000, unit: "m3", hasWarning: true },
    capEx: "1,500,000 USD",
    yearlyOpEx: "",
    perUnitCost: "75 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 4,
    name: "BPCM Test",
    siteRelated: "Palermo, CABA",
    phase: "Proposed",
    projectImpact: { value: 648566, unit: "m3", hasWarning: true },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 5,
    name: "Water Trucks Backup",
    siteRelated: "France - Calais",
    phase: "Approved",
    projectImpact: { value: 0, unit: "m3", hasWarning: true, noImpact: true },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 6,
    name: "Borehole 6 drilling",
    siteRelated: "MX - Monterrey",
    phase: "Approved",
    projectImpact: { value: 0, unit: "m3", hasWarning: true, noImpact: true },

    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 7,
    name: "Pigging Improvement",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 500000, unit: "m3", hasWarning: false },
    capEx: "100,000 USD",
    yearlyOpEx: "",
    perUnitCost: "0.2 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 8,
    name: "Batch on Batch Implementation",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 700000, unit: "m3", hasWarning: false },
    capEx: "150,000 USD",
    yearlyOpEx: "",
    perUnitCost: "0.214 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 9,
    name: "Analyze pipe leak",
    siteRelated: "USA - San Joaquín",
    phase: "In Progress",
    projectImpact: { value: 700000, unit: "m3", hasWarning: false },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 10,
    name: "Reverse Osmosis Yield improvement",
    siteRelated: "USA - San Joaquín",
    phase: "In Progress",
    projectImpact: { value: 30000, unit: "m3", hasWarning: false },
    capEx: "15,000 USD",
    yearlyOpEx: "10,998 USD",
    perUnitCost: "0.5 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 11,
    name: "Dummy Past Project",
    siteRelated: "ARG - Buenos Aires",
    phase: "Completed",
    projectImpact: { value: 10000, unit: "m3", hasWarning: false },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 12,
    name: "Rain Harvesting Project",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 1000000, unit: "m3", hasWarning: false },
    capEx: "5,000,000 USD",
    yearlyOpEx: "200,000 USD",
    perUnitCost: "5 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 13,
    name: "Water efficiency improvement",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 150000, unit: "m3", hasWarning: false },
    capEx: "600,000 USD",
    yearlyOpEx: "",
    perUnitCost: "4 USD",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
  {
    id: 14,
    name: "Site Water Audit",
    siteRelated: "SA - Mpumalanga",
    phase: "On hold",
    projectImpact: { value: 0, unit: "m3", hasWarning: true, noImpact: true },
    capEx: "",
    yearlyOpEx: "",
    perUnitCost: "",
    waterBenefitRate: "",
    startDate: "",
    endDate: "",
  },
];

type DisplayProject = {
  id: string | number;
  name: string;
  siteRelated: string;
  phase: string;
  projectImpact: {
    value: number;
    unit: string;
    hasWarning: boolean;
    noImpact?: boolean;
  };
  capEx: string;
  capExValue: number;
  yearlyOpEx: string;
  yearlyOpExValue: number;
  projectTotalCost: string;
  projectTotalCostValue: number;
  perUnitCost: string;
  discountedPaybackPeriod: string;
  discountedPaybackPeriodYears: number | null;
  waterBenefitRate: string;
  startDate: string;
  endDate: string;
  isActive?: boolean;
};

interface TargetProjectsTableProps {
  currentScenario?: {
    id: string;
    name: string;
    isBaseline?: boolean;
    source?: "projects" | "site-scenarios";
    liveLink?: boolean;
    selectedSiteScenariosBySite?: Record<string, string | null>;
    projects?: any[];
  };
  initialFilters?: {
    searchTerm?: string;
    selectedSite?: string;
    selectedProject?: string;
    selectedPhase?: string;
    selectedThresholdTag?: string;
  };
  onEditScenario?: () => void;
  onDeleteScenario?: () => void;
  onAddSimulatedProject?: () => void;
}

export function TargetProjectsTable({
  currentScenario,
  initialFilters,
  onEditScenario,
  onDeleteScenario,
  onAddSimulatedProject,
}: TargetProjectsTableProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSite, setSelectedSite] = useState("All");
  const [selectedProject, setSelectedProject] = useState("All");
  const [selectedPhase, setSelectedPhase] = useState("All");
  const [selectedThresholdTag, setSelectedThresholdTag] = useState("All");
  const { thresholds: tagThresholds, setThresholds: setTagThresholds } =
    useProjectTagging();

  useEffect(() => {
    setSearchTerm(initialFilters?.searchTerm ?? "");
    setSelectedSite(initialFilters?.selectedSite ?? "All");
    setSelectedProject(initialFilters?.selectedProject ?? "All");
    setSelectedPhase(initialFilters?.selectedPhase ?? "All");
    setSelectedThresholdTag(initialFilters?.selectedThresholdTag ?? "All");
  }, [currentScenario?.id, initialFilters]);

  const shouldShowLiveLinkBanner =
    Boolean(currentScenario?.liveLink) || currentScenario?.source === "site-scenarios";

  const consolidatedSources = useMemo(() => {
    if (!currentScenario?.projects) return [] as { siteName: string; scenarioName: string }[];

    const map = new Map<string, { siteName: string; scenarioName: string }>();

    for (const project of currentScenario.projects) {
      const provenance = project?.provenance;
      if (!provenance) continue;

      const key = String(
        provenance.siteScenarioId || `${provenance.siteName}__${provenance.siteScenarioName}`,
      );
      if (map.has(key)) continue;

      map.set(key, {
        siteName: provenance.siteName || "Site",
        scenarioName: provenance.siteScenarioName || "Scenario",
      });
    }

    return Array.from(map.values());
  }, [currentScenario?.projects]);

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case "Proposed":
      case "Draft":
        return "bg-blue-100 text-blue-800";
      case "Approved":
      case "Active":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-orange-100 text-orange-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      case "On hold":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatUsd = (value: number) => `${Math.round(value).toLocaleString()} USD`;
  const formatYears = (value: number) => `${value.toFixed(1)} years`;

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

  const parseCostValue = (input: unknown): number => {
    if (typeof input === "number" && Number.isFinite(input)) return input;
    if (typeof input !== "string") return 0;

    const cleaned = input
      .replace(/USD/gi, "")
      .replace(/,/g, "")
      .trim()
      .replace(/\s+/g, "");

    if (!cleaned) return 0;

    const match = cleaned.match(/^(\d+(?:\.\d+)?)([KMB])?$/i);
    if (!match) {
      const fallbackMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
      return fallbackMatch ? Number(fallbackMatch[1]) : 0;
    }

    const base = Number(match[1]);
    const suffix = match[2]?.toUpperCase();
    const multiplier =
      suffix === "K" ? 1_000 : suffix === "M" ? 1_000_000 : suffix === "B" ? 1_000_000_000 : 1;

    return base * multiplier;
  };

  const staticProjects: DisplayProject[] = projectsData.map((p) => {
    const capExValue = parseCostValue(p.capEx);
    const yearlyOpExValue = parseCostValue(p.yearlyOpEx);
    const projectTotalCostValue = capExValue + yearlyOpExValue;

    const netAnnualCashFlow =
      p.projectImpact?.value
        ? Math.max(
            0,
            p.projectImpact.value * ASSUMED_VALUE_USD_PER_M3 - yearlyOpExValue,
          )
        : 0;

    const discountedPaybackPeriodYears = calculateDiscountedPaybackYears(
      capExValue,
      netAnnualCashFlow,
      DISCOUNT_RATE,
    );

    return {
      ...p,
      capExValue,
      yearlyOpExValue,
      projectTotalCostValue,
      projectTotalCost:
        projectTotalCostValue > 0 ? formatUsd(projectTotalCostValue) : "",
      discountedPaybackPeriodYears,
      discountedPaybackPeriod:
        discountedPaybackPeriodYears === null
          ? "-"
          : formatYears(discountedPaybackPeriodYears),
    };
  });

  // Use projects from currentScenario if available, otherwise use static projectsData
  const displayProjects: DisplayProject[] = currentScenario?.projects
    ? currentScenario.projects
        .filter((p) => p.isActiveInScenario)
        .map((p) => {
          const capExValue = Number(p.capex) || 0;
          const yearlyOpExValue = capExValue * 0.05; // Mock OpEx
          const projectTotalCostValue = capExValue + yearlyOpExValue;

          const netAnnualCashFlow = Math.max(
            0,
            (Number(p.absoluteImpact) || 0) * ASSUMED_VALUE_USD_PER_M3 - yearlyOpExValue,
          );

          const discountedPaybackPeriodYears = calculateDiscountedPaybackYears(
            capExValue,
            netAnnualCashFlow,
            DISCOUNT_RATE,
          );

          return {
            id: p.id,
            name: p.name,
            siteRelated: p.siteId || "N/A",
            phase: p.status,
            projectImpact: {
              value: p.absoluteImpact,
              unit: "m3",
              hasWarning: false,
            },
            capEx: formatUsd(capExValue),
            capExValue,
            yearlyOpEx: formatUsd(yearlyOpExValue),
            yearlyOpExValue,
            projectTotalCost: formatUsd(projectTotalCostValue),
            projectTotalCostValue,
            perUnitCost: (capExValue / (p.absoluteImpact || 1)).toFixed(2) + " USD",
            discountedPaybackPeriodYears,
            discountedPaybackPeriod:
              discountedPaybackPeriodYears === null
                ? "-"
                : formatYears(discountedPaybackPeriodYears),
            waterBenefitRate: "",
            startDate: "",
            endDate: "",
            isActive: p.isActiveInScenario,
          };
        })
    : staticProjects;

  const filteredProjects = displayProjects.filter((project) => {
    // If in scenario mode, only show active projects?
    // Actually the user said "project list at the bottom change between scenarios"
    // Usually we show all projects but highlight the ones in the scenario.

    const matchesSearch = project.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSite =
      selectedSite === "All" || project.siteRelated.includes(selectedSite);
    const matchesPhase =
      selectedPhase === "All" || project.phase === selectedPhase;

    const matchesThresholdTag = (() => {
      if (selectedThresholdTag === "All") return true;
      if (!project.perUnitCost) return false;

      const capexValue = parseCapexValue(project.perUnitCost);
      const tag = calculateProjectTag(capexValue, tagThresholds);
      return tag.toLowerCase() === selectedThresholdTag.toLowerCase();
    })();

    return matchesSearch && matchesSite && matchesPhase && matchesThresholdTag;
  });

  const totalImpact = filteredProjects.reduce(
    (sum, project) => sum + project.projectImpact.value,
    0,
  );

  const totals = filteredProjects.reduce(
    (acc, project) => {
      acc.totalCapEx += project.capExValue;
      acc.totalYearlyOpEx += project.yearlyOpExValue;
      acc.totalProjectTotalCost += project.projectTotalCostValue;
      return acc;
    },
    { totalCapEx: 0, totalYearlyOpEx: 0, totalProjectTotalCost: 0 },
  );

  const totalCostPerUnit =
    totalImpact > 0 ? totals.totalCapEx / totalImpact : 0;

  const totalNetAnnualCashFlow = filteredProjects.reduce((sum, project) => {
    const annualSavings = (Number(project.projectImpact.value) || 0) * ASSUMED_VALUE_USD_PER_M3;
    const netAnnualCashFlow = Math.max(0, annualSavings - project.yearlyOpExValue);
    return sum + netAnnualCashFlow;
  }, 0);

  const totalDiscountedPaybackYears = calculateDiscountedPaybackYears(
    totals.totalCapEx,
    totalNetAnnualCashFlow,
    DISCOUNT_RATE,
  );

  const hasScenarioData = displayProjects.length > 0;
  const hasFilteredResults = filteredProjects.length > 0;
  const emptyStateTitle = currentScenario?.isBaseline
    ? "No data available yet"
    : `No data in ${currentScenario?.name || "this scenario"}`;
  const emptyStateDescription = currentScenario?.isBaseline
    ? "There is no data to show in this table yet."
    : "There is no data to show in this table for this scenario yet.";

  return (
    <div className="bg-white rounded-lg">
      <div className="mt-5">
        <div className="px-5">
          <div className="rounded-2xl border border-[#dbe7f6] bg-[#f7fbfe] px-4 py-4">
            <h3 className="text-[16px] font-semibold text-gray-900">Contributing projects</h3>
            <p className="mt-1 text-[14px] leading-6 text-gray-600">
              These projects come from the company-wide Projects list and are linked here because
              they contribute to this {currentScenario?.isBaseline ? "target view" : "scenario"}.
            </p>
          </div>
        </div>

        {shouldShowLiveLinkBanner && !currentScenario?.isBaseline && (
          <div className="px-5">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-700 mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-blue-900">
                    <span className="font-semibold">Live-linked consolidated scenario</span>
                    <Badge
                      variant="outline"
                      className="bg-white/60 border-blue-200 text-blue-800"
                    >
                      Live link
                    </Badge>
                    {consolidatedSources.length > 0 && (
                      <span className="text-xs text-blue-800">
                        ({consolidatedSources.length} child scenario{consolidatedSources.length === 1 ? "" : "s"} selected)
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-blue-800">
                    Updates to a child site scenario automatically roll up here.
                  </div>

                  {consolidatedSources.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {consolidatedSources.slice(0, 6).map((source) => (
                        <Badge
                          key={`${source.siteName}-${source.scenarioName}`}
                          variant="secondary"
                          className="bg-white/70 text-blue-900 border border-blue-100"
                        >
                          <span className="font-semibold">{source.siteName}</span>
                          <span className="mx-1 opacity-60">—</span>
                          <span className="truncate">{source.scenarioName}</span>
                        </Badge>
                      ))}
                      {consolidatedSources.length > 6 && (
                        <Badge
                          variant="secondary"
                          className="bg-white/70 text-blue-900 border border-blue-100"
                        >
                          +{consolidatedSources.length - 6} more
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col items-start justify-center gap-3 px-5">
            <div className="flex items-center gap-10 ml-auto w-full">
              <Input
                placeholder="Search contributing projects"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
              <div className="flex gap-3 w-full justify-end">
                {onDeleteScenario && !currentScenario?.isBaseline && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDeleteScenario}
                    className="rounded-lg h-9 font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                {onEditScenario && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onEditScenario}
                    className="rounded-lg h-9 font-bold border-gray-200 gap-2"
                  >
                    <Edit className="h-4 w-4 text-gray-400" />
                    <p>Edit </p>
                  </Button>
                )}
                {onAddSimulatedProject && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onAddSimulatedProject}
                    className="rounded-lg h-9 font-bold border-gray-200 gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    <p>Simulate a project</p>
                  </Button>
                )}
              </div>
            </div>
            <div className="flex flex-row w-full gap-3">
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Sites: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Sites: All</SelectItem>
                  <SelectItem value="SA">SA - Mpumalanga</SelectItem>
                  <SelectItem value="USA">USA - Texas/San Joaquín</SelectItem>
                  <SelectItem value="Spain">Spain - Castellón</SelectItem>
                  <SelectItem value="Brasil">Brasil - Rio</SelectItem>
                  <SelectItem value="France">France - Calais</SelectItem>
                  <SelectItem value="MX">MX - Monterrey</SelectItem>
                  <SelectItem value="ARG">ARG - Buenos Aires</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Projects: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Projects: All</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedPhase} onValueChange={setSelectedPhase}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Project phase: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Project phase: All</SelectItem>
                  <SelectItem value="Proposed">Proposed</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="On hold">On hold</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={selectedThresholdTag}
                onValueChange={setSelectedThresholdTag}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Tag Thresholds: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Tag Thresholds: All</SelectItem>
                  <SelectItem value="Green">Green</SelectItem>
                  <SelectItem value="Orange">Orange</SelectItem>
                  <SelectItem value="Red">Red</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedSite("All");
                  setSelectedProject("All");
                  setSelectedPhase("All");
                  setSelectedThresholdTag("All");
                  setSearchTerm("");
                }}
              >
                Clear all
              </Button>
            </div>
          </div>

          {/* Table */}
          {!hasScenarioData ? (
            <div className="px-5">
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-slate-50/70 px-6 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200">
                  <Database className="h-5 w-5 text-slate-400" />
                </div>
                <h4 className="text-[16px] font-semibold text-gray-900">
                  {emptyStateTitle}
                </h4>
                <p className="mt-2 max-w-[480px] text-[14px] leading-6 text-slate-500">
                  {emptyStateDescription}
                </p>
              </div>
            </div>
          ) : !hasFilteredResults ? (
            <div className="px-5">
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-slate-50/70 px-6 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-gray-200">
                  <SlidersHorizontal className="h-5 w-5 text-slate-400" />
                </div>
                <h4 className="text-[16px] font-semibold text-gray-900">
                  No projects match these filters
                </h4>
                <p className="mt-2 max-w-[460px] text-[14px] leading-6 text-slate-500">
                  Try clearing or adjusting the filters to see the data available in
                  this table.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[1500px] w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Project / Initiative
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Site related
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Phase
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Project Impact
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Threshold Tag
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      CapEx
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Yearly OpEx
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Project total cost
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Cost per unit
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                    <th className="text-left py-3 px-2 font-medium text-gray-600 whitespace-nowrap">
                      Discounted Payback Period
                      <Info className="w-4 h-4 inline-block ml-1 text-gray-400" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <TooltipProvider>
                    {filteredProjects.map((project) => (
                      <tr
                        key={project.id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              {project.name}
                            </span>
                            {project.projectImpact.hasWarning && (
                              <AlertTriangle className="w-4 h-4 text-orange-500" />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.siteRelated}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <Badge
                            variant="secondary"
                            className={getPhaseColor(project.phase)}
                          >
                            {project.phase}
                          </Badge>
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          {project.projectImpact.noImpact ? (
                            <Tooltip>
                              <TooltipTrigger>
                                <div className="flex items-center gap-1">
                                  <span className="text-red-600"></span>
                                  <AlertTriangle className="w-4 h-4 text-red-500" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs bg-gray-800 text-white p-3 rounded">
                                <div className="text-sm">
                                  <p className="font-medium mb-1">
                                    No project impact
                                  </p>
                                  <p>
                                    This project's impact volume is not included
                                    in scenario metrics because its impact value
                                    has been set to zero, not because reporting
                                    issues.
                                  </p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <div className="flex items-center gap-1">
                              <span className="font-medium">
                                {project.projectImpact.value.toLocaleString()}
                              </span>
                              <span className="text-gray-500 text-xs">
                                {project.projectImpact.unit}
                              </span>
                              {project.projectImpact.hasWarning && (
                                <AlertTriangle className="w-4 h-4 text-orange-500" />
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          {project.perUnitCost ? (
                            <ProjectTagBadge
                              tag={calculateProjectTag(
                                parseCapexValue(project.perUnitCost),
                                tagThresholds,
                              )}
                              thresholds={tagThresholds}
                            />
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.capEx || "-"}
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.yearlyOpEx || "-"}
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.projectTotalCost || "-"}
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.perUnitCost
                            ? `${project.perUnitCost}${project.perUnitCost.includes("USD") ? "/m³" : " USD/m³"}`
                            : "-"}
                        </td>
                        <td className="py-3 px-2 text-gray-600 whitespace-nowrap">
                          {project.discountedPaybackPeriod}
                        </td>
                      </tr>
                    ))}
                  </TooltipProvider>
                  <tr className="border-t-2 border-gray-300 bg-gray-50">
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      TOTAL
                    </td>
                    <td className="py-3 px-2"></td>
                    <td className="py-3 px-2"></td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {totalImpact.toLocaleString()} m3
                    </td>
                    <td className="py-3 px-2"></td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {formatUsd(totals.totalCapEx)}
                    </td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {formatUsd(totals.totalYearlyOpEx)}
                    </td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {formatUsd(totals.totalProjectTotalCost)}
                    </td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {totalCostPerUnit > 0
                        ? `${totalCostPerUnit.toFixed(3)} USD/m³`
                        : "-"}
                    </td>
                    <td className="py-3 px-2 font-bold text-gray-900 whitespace-nowrap">
                      {totalDiscountedPaybackYears === null
                        ? "-"
                        : formatYears(totalDiscountedPaybackYears)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
