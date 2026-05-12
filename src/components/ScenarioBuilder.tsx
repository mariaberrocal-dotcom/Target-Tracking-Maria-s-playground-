import { useState, useMemo } from "react";
import { X, Save, CheckSquare, Square, Plus, Calendar, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectTagBadge } from "./ProjectTagBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScenarioFilters } from "./ScenarioFilters";
import { ScenarioMetrics } from "./ScenarioMetrics";
import { parseCapexValue, calculateProjectTag } from "@/utils/projectTagging";
import { useProjectTagging } from "@/contexts/ProjectTaggingContext";

export interface MetricImpact {
  id: string;
  metricType: string;
  value: number;
  unit: string;
}

export interface SimulatedProject {
  id: string;
  name: string;
  siteRelated: string;
  capEx: string;
  startDate: string;
  metricImpacts: MetricImpact[];
  // Computed fields for compatibility with existing project structure
  phase: "Simulated";
  projectImpact: { value: number; unit: string; hasWarning: false };
  waterBenefitRate: string;
  yearlyOpEx: string;
  perUnitCost: string;
  endDate: string;
  createdBy: string;
}

const SITE_OPTIONS = [
  "ARG - Buenos Aires",
  "ARG - Mendoza",
  "Brasil - Rio",
  "Buenos Aires",
  "Rio de Janeiro",
  "São Paulo",
  "Lima",
  "Bogotá",
  "Monterrey",
];

const METRIC_TYPES = [
  { value: "water-savings", label: "Water Savings", unit: "m³" },
  { value: "energy-reduction", label: "Energy Reduction", unit: "kWh" },
  { value: "carbon-reduction", label: "Carbon Reduction", unit: "tCO₂e" },
  { value: "waste-reduction", label: "Waste Reduction", unit: "kg" },
  {
    value: "efficiency-improvement",
    label: "Efficiency Improvement",
    unit: "%",
  },
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEARS = Array.from({ length: 10 }, (_, i) => 2024 + i);

// Full project database - comprehensive list for scenario building
const projectsDatabaseData = [
  {
    id: 1,
    name: "Advanced Water Recycling System",
    siteRelated: "Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 300000, unit: "m3", hasWarning: false },
    waterBenefitRate: "15%",
    capEx: "2,500,000 USD",
    yearlyOpEx: "185,000 USD",
    perUnitCost: "8.33 USD",
    startDate: "Mar 15, 2025",
    endDate: "Dec 20, 2027",
    createdBy: "Sarah Chen",
  },
  {
    id: 2,
    name: "Industrial Cooling Tower Optimization",
    siteRelated: "ARG - Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 30000, unit: "m3", hasWarning: true },
    waterBenefitRate: "8%",
    capEx: "150,000 USD",
    yearlyOpEx: "25,000 USD",
    perUnitCost: "5.00 USD",
    startDate: "Feb 10, 2025",
    endDate: "Aug 30, 2025",
    createdBy: "Miguel Rodriguez",
  },
  {
    id: 3,
    name: "Membrane Bioreactor Upgrade",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 900000, unit: "m3", hasWarning: false },
    waterBenefitRate: "22%",
    capEx: "8,200,000 USD",
    yearlyOpEx: "650,000 USD",
    perUnitCost: "9.11 USD",
    startDate: "Apr 01, 2025",
    endDate: "Nov 15, 2028",
    createdBy: "Ana Silva",
  },
  {
    id: 4,
    name: "Smart Irrigation Control System",
    siteRelated: "Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 125000, unit: "m3", hasWarning: false },
    waterBenefitRate: "18%",
    capEx: "750,000 USD",
    yearlyOpEx: "95,000 USD",
    perUnitCost: "6.00 USD",
    startDate: "May 20, 2025",
    endDate: "Sep 10, 2026",
    createdBy: "Carlos Mendoza",
  },
  {
    id: 5,
    name: "Closed-Loop Cleaning Systems",
    siteRelated: "ARG - Mendoza",
    phase: "Draft",
    projectImpact: { value: 85000, unit: "m3", hasWarning: false },
    waterBenefitRate: "12%",
    capEx: "420,000 USD",
    yearlyOpEx: "68,000 USD",
    perUnitCost: "4.94 USD",
    startDate: "Jun 05, 2025",
    endDate: "Jan 15, 2027",
    createdBy: "Elena Vasquez",
  },
  {
    id: 6,
    name: "Groundwater Monitoring Enhancement",
    siteRelated: "São Paulo",
    phase: "Proposed",
    projectImpact: { value: 100000, unit: "m3", hasWarning: false },
    waterBenefitRate: "14%",
    capEx: "320,000 USD",
    yearlyOpEx: "45,000 USD",
    perUnitCost: "3.20 USD",
    startDate: "Jul 12, 2025",
    endDate: "Mar 28, 2026",
    createdBy: "Thabo Mthembu",
  },
  {
    id: 7,
    name: "Atmospheric Water Generation",
    siteRelated: "ARG - Buenos Aires",
    phase: "Proposed",
    projectImpact: { value: 55000, unit: "m3", hasWarning: false },
    waterBenefitRate: "10%",
    capEx: "1,200,000 USD",
    yearlyOpEx: "180,000 USD",
    perUnitCost: "21.82 USD",
    startDate: "Aug 18, 2025",
    endDate: "Dec 05, 2027",
    createdBy: "Isabella Martinez",
  },
  {
    id: 8,
    name: "Deep Well Water Extraction Project",
    siteRelated: "Lima",
    phase: "Proposed",
    projectImpact: { value: 220000, unit: "m3", hasWarning: false },
    waterBenefitRate: "19%",
    capEx: "1,850,000 USD",
    yearlyOpEx: "125,000 USD",
    perUnitCost: "8.41 USD",
    startDate: "Sep 02, 2025",
    endDate: "Apr 20, 2027",
    createdBy: "Pedro Gonzalez",
  },
  {
    id: 9,
    name: "Biological Process Control Modernization",
    siteRelated: "Buenos Aires",
    phase: "Proposed",
    projectImpact: { value: 648566, unit: "m3", hasWarning: false },
    waterBenefitRate: "25%",
    capEx: "3,400,000 USD",
    yearlyOpEx: "285,000 USD",
    perUnitCost: "5.24 USD",
    startDate: "Oct 15, 2025",
    endDate: "Jun 30, 2028",
    createdBy: "Francesco Rossi",
  },
  {
    id: 10,
    name: "Emergency Water Supply Network",
    siteRelated: "Bogotá",
    phase: "Approved",
    projectImpact: { value: 75000, unit: "m3", hasWarning: false },
    waterBenefitRate: "9%",
    capEx: "950,000 USD",
    yearlyOpEx: "145,000 USD",
    perUnitCost: "12.67 USD",
    startDate: "Nov 08, 2025",
    endDate: "May 15, 2027",
    createdBy: "Marie Dubois",
  },
  {
    id: 11,
    name: "Aquifer Recharge Infrastructure",
    siteRelated: "Monterrey",
    phase: "Approved",
    projectImpact: { value: 185000, unit: "m3", hasWarning: false },
    waterBenefitRate: "16%",
    capEx: "2,100,000 USD",
    yearlyOpEx: "165,000 USD",
    perUnitCost: "11.35 USD",
    startDate: "Dec 01, 2025",
    endDate: "Aug 12, 2028",
    createdBy: "Diego Hernandez",
  },
  {
    id: 12,
    name: "Pipeline Integrity Management System",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 500000, unit: "m3", hasWarning: false },
    waterBenefitRate: "20%",
    capEx: "1,650,000 USD",
    yearlyOpEx: "95,000 USD",
    perUnitCost: "3.30 USD",
    startDate: "Jan 20, 2025",
    endDate: "Jul 18, 2026",
    createdBy: "Bruno Santos",
  },
  {
    id: 13,
    name: "Optimized Batch Processing Controls",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 700000, unit: "m3", hasWarning: false },
    waterBenefitRate: "23%",
    capEx: "2,200,000 USD",
    yearlyOpEx: "180,000 USD",
    perUnitCost: "3.14 USD",
    startDate: "Feb 14, 2025",
    endDate: "Oct 30, 2026",
    createdBy: "Carla Oliveira",
  },
  {
    id: 14,
    name: "High-Efficiency Reverse Osmosis Plant",
    siteRelated: "São Paulo",
    phase: "In Progress",
    projectImpact: { value: 450000, unit: "m3", hasWarning: false },
    waterBenefitRate: "27%",
    capEx: "4,800,000 USD",
    yearlyOpEx: "320,000 USD",
    perUnitCost: "10.67 USD",
    startDate: "Mar 08, 2025",
    endDate: "Sep 25, 2027",
    createdBy: "Jennifer Lopez",
  },
  {
    id: 15,
    name: "Sustainable Water Recovery Initiative",
    siteRelated: "ARG - Buenos Aires",
    phase: "Completed",
    projectImpact: { value: 280000, unit: "m3", hasWarning: false },
    waterBenefitRate: "17%",
    capEx: "1,450,000 USD",
    yearlyOpEx: "85,000 USD",
    perUnitCost: "5.18 USD",
    startDate: "Jan 10, 2023",
    endDate: "Dec 15, 2024",
    createdBy: "Roberto Garcia",
  },
  {
    id: 16,
    name: "Integrated Rainwater Harvesting System",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 1000000, unit: "m3", hasWarning: false },
    waterBenefitRate: "30%",
    capEx: "6,500,000 USD",
    yearlyOpEx: "285,000 USD",
    perUnitCost: "6.50 USD",
    startDate: "Mar 05, 2022",
    endDate: "Nov 20, 2024",
    createdBy: "Lucas Ferreira",
  },
  {
    id: 17,
    name: "Advanced Filtration Technology Upgrade",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 350000, unit: "m3", hasWarning: false },
    waterBenefitRate: "21%",
    capEx: "2,800,000 USD",
    yearlyOpEx: "165,000 USD",
    perUnitCost: "8.00 USD",
    startDate: "Jun 12, 2022",
    endDate: "Apr 08, 2024",
    createdBy: "Patricia Lima",
  },
  {
    id: 18,
    name: "Leak Detection and Repair Program",
    siteRelated: "Lima",
    phase: "Completed",
    projectImpact: { value: 125000, unit: "m3", hasWarning: false },
    waterBenefitRate: "13%",
    capEx: "650,000 USD",
    yearlyOpEx: "75,000 USD",
    perUnitCost: "5.20 USD",
    startDate: "Aug 15, 2023",
    endDate: "Feb 28, 2025",
    createdBy: "Michael Thompson",
  },
  {
    id: 19,
    name: "Copacabana Beach Water Quality Monitoring",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 75000, unit: "m3", hasWarning: false },
    waterBenefitRate: "12%",
    capEx: "380,000 USD",
    yearlyOpEx: "45,000 USD",
    perUnitCost: "5.07 USD",
    startDate: "Apr 15, 2025",
    endDate: "Sep 30, 2025",
    createdBy: "Isabella Santos",
  },
  {
    id: 20,
    name: "Tijuca Forest Watershed Protection Initiative",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 650000, unit: "m3", hasWarning: false },
    waterBenefitRate: "28%",
    capEx: "4,200,000 USD",
    yearlyOpEx: "280,000 USD",
    perUnitCost: "6.46 USD",
    startDate: "Jun 01, 2025",
    endDate: "Dec 15, 2027",
    createdBy: "Rafael Costa",
  },
  {
    id: 21,
    name: "Water Treatment Plant Modernization",
    siteRelated: "Bogotá",
    phase: "Proposed",
    projectImpact: { value: 450000, unit: "m3", hasWarning: false },
    waterBenefitRate: "20%",
    capEx: "3,200,000 USD",
    yearlyOpEx: "220,000 USD",
    perUnitCost: "7.11 USD",
    startDate: "Aug 15, 2025",
    endDate: "Jun 30, 2027",
    createdBy: "Maria Gonzalez",
  },
  {
    id: 22,
    name: "Smart Water Grid Implementation",
    siteRelated: "Monterrey",
    phase: "Approved",
    projectImpact: { value: 320000, unit: "m3", hasWarning: false },
    waterBenefitRate: "17%",
    capEx: "2,100,000 USD",
    yearlyOpEx: "145,000 USD",
    perUnitCost: "6.56 USD",
    startDate: "Sep 10, 2025",
    endDate: "Mar 20, 2027",
    createdBy: "Jose Martinez",
  },
  {
    id: 23,
    name: "Desalination Pilot Project",
    siteRelated: "Lima",
    phase: "In Progress",
    projectImpact: { value: 180000, unit: "m3", hasWarning: false },
    waterBenefitRate: "25%",
    capEx: "5,500,000 USD",
    yearlyOpEx: "380,000 USD",
    perUnitCost: "30.56 USD",
    startDate: "Jan 05, 2025",
    endDate: "Dec 15, 2026",
    createdBy: "Carlos Reyes",
  },
  {
    id: 24,
    name: "Industrial Wastewater Recovery",
    siteRelated: "São Paulo",
    phase: "Draft",
    projectImpact: { value: 275000, unit: "m3", hasWarning: false },
    waterBenefitRate: "19%",
    capEx: "1,800,000 USD",
    yearlyOpEx: "125,000 USD",
    perUnitCost: "6.55 USD",
    startDate: "Oct 20, 2025",
    endDate: "Aug 10, 2027",
    createdBy: "Fernanda Silva",
  },
  {
    id: 25,
    name: "Green Infrastructure Initiative",
    siteRelated: "Buenos Aires",
    phase: "Proposed",
    projectImpact: { value: 95000, unit: "m3", hasWarning: false },
    waterBenefitRate: "14%",
    capEx: "680,000 USD",
    yearlyOpEx: "85,000 USD",
    perUnitCost: "7.16 USD",
    startDate: "Nov 15, 2025",
    endDate: "May 25, 2026",
    createdBy: "Diego Torres",
  },
  {
    id: 26,
    name: "Advanced Membrane Technology",
    siteRelated: "ARG - Buenos Aires",
    phase: "Approved",
    projectImpact: { value: 420000, unit: "m3", hasWarning: false },
    waterBenefitRate: "23%",
    capEx: "3,800,000 USD",
    yearlyOpEx: "265,000 USD",
    perUnitCost: "9.05 USD",
    startDate: "Dec 01, 2025",
    endDate: "Oct 15, 2027",
    createdBy: "Sofia Mendez",
  },
  {
    id: 27,
    name: "Water Conservation Education Program",
    siteRelated: "Rio de Janeiro",
    phase: "In Progress",
    projectImpact: { value: 65000, unit: "m3", hasWarning: false },
    waterBenefitRate: "8%",
    capEx: "320,000 USD",
    yearlyOpEx: "45,000 USD",
    perUnitCost: "4.92 USD",
    startDate: "Mar 01, 2025",
    endDate: "Sep 30, 2025",
    createdBy: "Lucas Oliveira",
  },
  {
    id: 28,
    name: "Hydraulic System Optimization",
    siteRelated: "Bogotá",
    phase: "Draft",
    projectImpact: { value: 155000, unit: "m3", hasWarning: false },
    waterBenefitRate: "16%",
    capEx: "1,200,000 USD",
    yearlyOpEx: "98,000 USD",
    perUnitCost: "7.74 USD",
    startDate: "Jan 20, 2026",
    endDate: "Nov 10, 2026",
    createdBy: "Ana Vargas",
  },
];

interface ScenarioBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  targetName?: string;
  onSave?: (scenario: any) => void;
  editingScenario?: {
    id: string;
    name: string;
    description?: string;
    selectedProjects?: number[];
  };
  isCompanyPerspective?: boolean;
}

// Target impact for Water Efficiency (15M m³)
const TARGET_IMPACT = 15000000;

const toSiteId = (siteName: string) =>
  siteName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

interface ProjectFilters {
  tagFilter: string;
  capexMin: string;
  capexMax: string;
  startDateAfter: string;
  phaseFilter: string;
  siteFilter: string;
}

export function ScenarioBuilder({
  isOpen,
  onClose,
  targetName = "Water Consumption",
  onSave,
  editingScenario,
  isCompanyPerspective = false,
}: ScenarioBuilderProps) {
  const { thresholds } = useProjectTagging();
  const [scenarioName, setScenarioName] = useState(editingScenario?.name || "");
  const [scenarioDescription, setScenarioDescription] = useState(
    editingScenario?.description || "",
  );
  const [selectedProjects, setSelectedProjects] = useState<Set<number>>(
    new Set(editingScenario?.selectedProjects || []),
  );
  const [creationMode, setCreationMode] = useState<
    "company-projects" | "site-scenarios"
  >("company-projects");


  const childSites = useMemo(
    () =>
      SITE_OPTIONS.map((name) => ({
        id: toSiteId(name),
        name,
      })),
    [],
  );

  type SiteScenario = {
    id: string;
    siteId: string;
    siteName: string;
    name: string;
    impact: { value: number; unit: string };
    updated: string;
  };

  // Mock catalog of site scenarios. Some sites intentionally have 0 scenarios (to surface the empty state).
  const siteScenarios: SiteScenario[] = useMemo(
    () => [
      {
        id: "site_scn_sp_1",
        siteId: toSiteId("São Paulo"),
        siteName: "São Paulo",
        name: "Water Recycling Ramp-up",
        impact: { value: 2_500_000, unit: "m³" },
        updated: "2025-02-10",
      },
      {
        id: "site_scn_sp_2",
        siteId: toSiteId("São Paulo"),
        siteName: "São Paulo",
        name: "Cooling Loop Optimization",
        impact: { value: 1_150_000, unit: "m³" },
        updated: "2025-01-12",
      },
      {
        id: "site_scn_ba_1",
        siteId: toSiteId("ARG - Buenos Aires"),
        siteName: "ARG - Buenos Aires",
        name: "Efficiency Upgrade",
        impact: { value: 1_200_000, unit: "m³" },
        updated: "2025-02-02",
      },
      {
        id: "site_scn_ba_2",
        siteId: toSiteId("ARG - Buenos Aires"),
        siteName: "ARG - Buenos Aires",
        name: "Leak Detection Program",
        impact: { value: 680_000, unit: "m³" },
        updated: "2025-01-18",
      },
      {
        id: "site_scn_rio_1",
        siteId: toSiteId("Rio de Janeiro"),
        siteName: "Rio de Janeiro",
        name: "Leak Reduction — Phase 2",
        impact: { value: 850_000, unit: "m³" },
        updated: "2025-01-28",
      },
      {
        id: "site_scn_rio_2",
        siteId: toSiteId("Rio de Janeiro"),
        siteName: "Rio de Janeiro",
        name: "Process Water Reuse",
        impact: { value: 1_050_000, unit: "m³" },
        updated: "2025-02-14",
      },
      {
        id: "site_scn_bog_1",
        siteId: toSiteId("Bogotá"),
        siteName: "Bogotá",
        name: "Hydraulic Optimization",
        impact: { value: 1_050_000, unit: "m³" },
        updated: "2025-02-10",
      },
    ],
    [],
  );

  // One scenario per site (enforced via a per-site selection map).
  const [siteScenarioSelections, setSiteScenarioSelections] = useState<
    Record<string, string | null>
  >({});
  const [siteScenarioSearch, setSiteScenarioSearch] = useState("");

  const selectedSiteScenarioIds = useMemo(
    () =>
      Object.values(siteScenarioSelections).filter(Boolean) as string[],
    [siteScenarioSelections],
  );
  const [filters, setFilters] = useState<ProjectFilters>({
    tagFilter: "all",
    capexMin: "",
    capexMax: "",
    startDateAfter: "",
    phaseFilter: "all",
    siteFilter: "all",
  });
  const [simulatedProjects, setSimulatedProjects] = useState<
    SimulatedProject[]
  >([]);

  // Simulated project form state
  const [simulatedFormData, setSimulatedFormData] = useState({
    name: "",
    siteRelated: "",
    capEx: "",
    startMonth: "",
    startYear: "",
  });
  const [metricImpacts, setMetricImpacts] = useState<MetricImpact[]>([
    { id: "1", metricType: "", value: 0, unit: "m³" },
  ]);
  const [simulatedFormErrors, setSimulatedFormErrors] = useState<
    Record<string, string>
  >({});
  const [showSimulatedForm, setShowSimulatedForm] = useState(false);
  const [editingSimulatedProject, setEditingSimulatedProject] =
    useState<SimulatedProject | null>(null);

  // Helper functions
  const parseCapexString = (capexString: string): number => {
    const match = capexString.match(/[\d,]+/);
    if (!match) return 0;
    return parseInt(match[0].replace(/,/g, ""));
  };

  const parseProjectImpact = (impact: {
    value: number;
    unit: string;
  }): number => {
    return impact.value;
  };

  // Combine database projects with simulated projects
  const allProjects = useMemo(() => {
    return [...projectsDatabaseData, ...simulatedProjects];
  }, [simulatedProjects]);

  // Filter projects based on current filters
  const filteredProjects = useMemo(() => {
    return allProjects.filter((project) => {
      // Tag filter
      if (filters.tagFilter !== "all") {
        const tag = calculateProjectTag(
          parseCapexValue(project.perUnitCost),
          thresholds,
        );
        if (tag !== filters.tagFilter) return false;
      }

      // Capex range filter
      const projectCapex = parseCapexString(project.capEx);
      if (filters.capexMin && projectCapex < parseInt(filters.capexMin)) {
        return false;
      }
      if (filters.capexMax && projectCapex > parseInt(filters.capexMax)) {
        return false;
      }

      // Phase filter
      if (
        filters.phaseFilter !== "all" &&
        project.phase !== filters.phaseFilter
      ) {
        return false;
      }

      // Site filter
      if (
        filters.siteFilter !== "all" &&
        !project.siteRelated.includes(filters.siteFilter)
      ) {
        return false;
      }

      return true;
    });
  }, [allProjects, filters, thresholds]);

  // Calculate metrics for selected projects
  const scenarioMetrics = useMemo(() => {
    if (creationMode === "site-scenarios") {
      const selected = siteScenarios.filter((s) =>
        selectedSiteScenarioIds.includes(s.id),
      );
      const totalImpact = selected.reduce((sum, s) => sum + s.impact.value, 0);

      return {
        totalCapex: 0,
        totalImpact,
        totalOpex: 0,
        averageCapexImpact: 0,
        projectCount: selected.length,
      };
    }

    const selectedProjectsData = allProjects.filter((p) => selectedProjects.has(p.id));

    const totalCapex = selectedProjectsData.reduce(
      (sum, project) => sum + parseCapexString(project.capEx),
      0,
    );
    const totalImpact = selectedProjectsData.reduce(
      (sum, project) => sum + parseProjectImpact(project.projectImpact),
      0,
    );
    const totalOpex = selectedProjectsData.reduce(
      (sum, project) => sum + parseCapexString(project.yearlyOpEx),
      0,
    );
    const averageCapexImpact =
      selectedProjectsData.length > 0
        ? selectedProjectsData.reduce(
            (sum, project) => sum + parseCapexValue(project.perUnitCost),
            0,
          ) / selectedProjectsData.length
        : 0;

    return {
      totalCapex,
      totalImpact,
      totalOpex,
      averageCapexImpact,
      projectCount: selectedProjectsData.length,
    };
  }, [
    selectedProjects,
    creationMode,
    selectedSiteScenarioIds,
    siteScenarios,
    allProjects,
  ]);

  const handleProjectToggle = (projectId: number) => {
    const newSelected = new Set(selectedProjects);
    if (newSelected.has(projectId)) {
      newSelected.delete(projectId);
    } else {
      newSelected.add(projectId);
    }
    setSelectedProjects(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedProjects.size === filteredProjects.length) {
      setSelectedProjects(new Set());
    } else {
      setSelectedProjects(new Set(filteredProjects.map((p) => p.id)));
    }
  };

  const buildScenarioProjectsFromCompanySelection = () => {
    return allProjects
      .filter((p) => selectedProjects.has(p.id))
      .map((p) => {
        const capex = parseCapexString(p.capEx);
        const absoluteImpact = parseProjectImpact(p.projectImpact);

        return {
          id: String(p.id),
          name: p.name,
          siteId: p.siteRelated,
          status: p.phase,
          capex,
          absoluteImpact,
          isActiveInScenario: true,
        };
      });
  };

  const buildScenarioProjectsFromSiteScenarios = () => {
    const selected = siteScenarios.filter((s) =>
      selectedSiteScenarioIds.includes(s.id),
    );

    // In this prototype, we derive projects for each selected site from the project database
    // by matching on the site's name. This gives a concrete, explorable consolidated view.
    const projects = selected.flatMap((s) =>
      projectsDatabaseData
        .filter((p) => p.siteRelated.includes(s.siteName))
        .map((p) => {
          const capex = parseCapexString(p.capEx);
          const absoluteImpact = parseProjectImpact(p.projectImpact);

          return {
            id: String(p.id),
            name: p.name,
            siteId: p.siteRelated,
            status: p.phase,
            capex,
            absoluteImpact,
            isActiveInScenario: true,
            provenance: {
              siteId: s.siteId,
              siteName: s.siteName,
              siteScenarioId: s.id,
              siteScenarioName: s.name,
              linkType: "live" as const,
            },
          };
        }),
    );

    const uniqueById = new Map<string, any>();
    for (const p of projects) uniqueById.set(p.id, p);
    return Array.from(uniqueById.values());
  };

  const handleSave = () => {
    const base: any = {
      name: scenarioName,
      description: scenarioDescription,
      targetName,
      metrics: scenarioMetrics,
      createdAt: new Date().toISOString(),
      source: creationMode,
    };

    const scenario =
      creationMode === "company-projects"
        ? {
            ...base,
            selectedProjects: Array.from(selectedProjects),
            projects: buildScenarioProjectsFromCompanySelection(),
          }
        : {
            ...base,
            selectedSiteScenarios: selectedSiteScenarioIds,
            selectedSiteScenariosBySite: siteScenarioSelections,
            liveLink: true,
            projects: buildScenarioProjectsFromSiteScenarios(),
          };

    onSave?.(scenario);
    onClose();
  };

  const resetFilters = () => {
    setFilters({
      tagFilter: "all",
      capexMin: "",
      capexMax: "",
      startDateAfter: "",
      phaseFilter: "all",
      siteFilter: "all",
    });
  };

  // Simulated project form helper functions
  const formatCurrency = (value: string): string => {
    const numericValue = value.replace(/[^\d.]/g, "");
    if (!numericValue) return "";
    const number = parseFloat(numericValue);
    if (isNaN(number)) return "";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(number);
  };

  const handleCapExChange = (value: string) => {
    const formatted = formatCurrency(value);
    setSimulatedFormData((prev) => ({ ...prev, capEx: formatted }));
  };

  const addMetricImpact = () => {
    const newMetric: MetricImpact = {
      id: Date.now().toString(),
      metricType: "",
      value: 0,
      unit: "m³",
    };
    setMetricImpacts((prev) => [...prev, newMetric]);
  };

  const removeMetricImpact = (id: string) => {
    if (metricImpacts.length > 1) {
      setMetricImpacts((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const updateMetricImpact = (
    id: string,
    field: keyof MetricImpact,
    value: any,
  ) => {
    setMetricImpacts((prev) =>
      prev.map((metric) => {
        if (metric.id === id) {
          const updated = { ...metric, [field]: value };
          // Update unit when metric type changes
          if (field === "metricType") {
            const metricType = METRIC_TYPES.find((m) => m.value === value);
            updated.unit = metricType?.unit || "m³";
          }
          return updated;
        }
        return metric;
      }),
    );
  };

  const validateSimulatedForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!simulatedFormData.name.trim()) {
      newErrors.name = "Project name is required";
    }

    if (!simulatedFormData.siteRelated) {
      newErrors.siteRelated = "Site selection is required";
    }

    if (!simulatedFormData.capEx) {
      newErrors.capEx = "CapEx is required";
    }

    if (!simulatedFormData.startMonth || !simulatedFormData.startYear) {
      newErrors.startDate = "Start date is required";
    }

    metricImpacts.forEach((metric, index) => {
      if (!metric.metricType) {
        newErrors[`metric_${index}_type`] = "Metric type is required";
      }
      if (!metric.value || metric.value <= 0) {
        newErrors[`metric_${index}_value`] =
          "Metric value must be greater than 0";
      }
    });

    setSimulatedFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateSimulatedProject = () => {
    if (!validateSimulatedForm()) return;

    // Calculate primary metric impact (first metric for compatibility)
    const primaryMetric = metricImpacts[0];
    const capExNumeric = parseFloat(
      simulatedFormData.capEx.replace(/[^\d.]/g, ""),
    );
    const perUnitCost =
      primaryMetric.value > 0
        ? (capExNumeric / primaryMetric.value).toFixed(2)
        : "0";

    const simulatedProject: SimulatedProject = {
      id: editingSimulatedProject?.id || `sim_${Date.now()}`,
      name: simulatedFormData.name,
      siteRelated: simulatedFormData.siteRelated,
      capEx: simulatedFormData.capEx,
      startDate: `${simulatedFormData.startMonth} ${simulatedFormData.startYear}`,
      metricImpacts,
      // Computed fields for compatibility
      phase: "Simulated",
      projectImpact: {
        value: primaryMetric.value,
        unit: primaryMetric.unit,
        hasWarning: false,
      },
      waterBenefitRate: "N/A",
      yearlyOpEx: "0 USD",
      perUnitCost: `${perUnitCost} USD`,
      endDate: "TBD",
      createdBy: "User (Simulated)",
    };

    if (editingSimulatedProject) {
      setSimulatedProjects((prev) =>
        prev.map((p) => (p.id === simulatedProject.id ? simulatedProject : p)),
      );
      setEditingSimulatedProject(null);
    } else {
      setSimulatedProjects((prev) => [...prev, simulatedProject]);
    }

    // Reset form
    setSimulatedFormData({
      name: "",
      siteRelated: "",
      capEx: "",
      startMonth: "",
      startYear: "",
    });
    setMetricImpacts([{ id: "1", metricType: "", value: 0, unit: "m³" }]);
    setSimulatedFormErrors({});
    setShowSimulatedForm(false);
  };

  const handleCancelSimulatedProject = () => {
    setSimulatedFormData({
      name: "",
      siteRelated: "",
      capEx: "",
      startMonth: "",
      startYear: "",
    });
    setMetricImpacts([{ id: "1", metricType: "", value: 0, unit: "m³" }]);
    setSimulatedFormErrors({});
    setShowSimulatedForm(false);
    setEditingSimulatedProject(null);
  };

  const handleEditSimulatedProject = (project: SimulatedProject) => {
    setEditingSimulatedProject(project);
    setSimulatedFormData({
      name: project.name,
      siteRelated: project.siteRelated,
      capEx: project.capEx.replace(/[^\d.]/g, ""),
      startMonth: project.startDate.split(" ")[0],
      startYear: project.startDate.split(" ")[1],
    });
    setMetricImpacts(project.metricImpacts);
    setShowSimulatedForm(true);
  };

  const handleDeleteSimulatedProject = (projectId: string) => {
    setSimulatedProjects((prev) => prev.filter((p) => p.id !== projectId));
    setSelectedProjects((prev) => {
      const newSet = new Set(prev);
      newSet.delete(projectId);
      return newSet;
    });
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case "Draft":
        return "bg-gray-100 text-gray-800";
      case "Proposed":
        return "bg-blue-100 text-blue-800";
      case "Approved":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-orange-100 text-orange-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-xl">
              {editingScenario ? "Edit Scenario" : "Create New Scenario"}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>

          <div className="space-y-6 flex flex-col">
            {isCompanyPerspective && (
              <Card className="shadow-none">
                <CardContent className="pt-2 pb-0">
                  <Tabs value={creationMode} onValueChange={(v) => setCreationMode(v as any)}>
                    <TabsList className="grid grid-cols-2 w-full">
                      <TabsTrigger value="company-projects">From company projects</TabsTrigger>
                      <TabsTrigger value="site-scenarios">From site scenarios</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardContent>
              </Card>
            )}
            {/* Scenario Details */}
            <Card className="shadow-none">
              <CardContent className="mt-3 pb-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="target-name">Target metric&nbsp;</Label>
                    <Input
                      id="target-name"
                      value={targetName}
                      disabled
                      className="bg-gray-50 opacity-50"
                    />
                  </div>
                  <div>
                    <Label htmlFor="scenario-name">Scenario Name*</Label>
                    <Input
                      id="scenario-name"
                      value={scenarioName}
                      onChange={(e) => setScenarioName(e.target.value)}
                      placeholder="Enter scenario name"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <div className="flex gap-3 my-5 mx-0">
              <div className="bg-white border border-gray-300 rounded-lg w-full p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-600 text-sm font-medium">
                    Status to target
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-gray-400"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div className="flex flex-row justify-center gap-3">
                  <div
                    className={`text-xs font-medium rounded px-2 py-1 w-full ${scenarioMetrics.totalImpact >= TARGET_IMPACT ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    {scenarioMetrics.totalImpact >= TARGET_IMPACT
                      ? "On track"
                      : "Off track"}
                  </div>
                  <div className="flex items-center gap-2 w-full">
                    <div
                      className={`text-xl font-semibold ${scenarioMetrics.totalImpact >= TARGET_IMPACT ? "text-green-700" : "text-red-700"}`}
                    >
                      {Math.round(
                        (scenarioMetrics.totalImpact / TARGET_IMPACT) * 100,
                      )}
                    </div>
                    <div className="text-gray-500 text-xs">%</div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-300 rounded-lg w-full p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-600 text-sm font-medium">
                    Target value by 2030
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-gray-400"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-gray-900 text-xl font-semibold">
                    {TARGET_IMPACT.toLocaleString()}
                  </div>
                  <div className="text-gray-500 text-xs">m³</div>
                </div>
              </div>

              <div className="bg-white border border-gray-300 rounded-lg w-full p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-600 text-sm font-medium">
                    Expected impact by 2030
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-gray-400"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-gray-900 text-xl font-semibold">
                    {scenarioMetrics.totalImpact.toLocaleString()}
                  </div>
                  <div className="text-gray-500 text-xs">m3</div>
                </div>
              </div>

              <div className="bg-white border border-gray-300 rounded-lg w-full p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-600 text-sm font-medium">
                    Cost per unit
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-gray-400"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-gray-900 text-xl font-semibold">
                    {scenarioMetrics.averageCapexImpact.toFixed(2)}
                  </div>
                  <div className="text-gray-500 text-xs">USD/m³</div>
                </div>
              </div>
            </div>

            {creationMode === 'company-projects' && (
            <>
            {/* Add Simulated Project */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600">
                {simulatedProjects.length > 0 && (
                  <span>
                    {simulatedProjects.length} simulated project
                    {simulatedProjects.length > 1 ? "s" : ""} created
                  </span>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSimulatedForm(!showSimulatedForm)}
                className="bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                {showSimulatedForm ? "Hide Form" : "Add Simulated Project"}
              </Button>
            </div>

            {/* Filters */}
            <ScenarioFilters
              filters={filters}
              onFiltersChange={setFilters}
              onReset={resetFilters}
            />

            {/* Embedded Simulated Project Form */}
            {showSimulatedForm && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">
                    {editingSimulatedProject
                      ? "Edit Simulated Project"
                      : "Create Simulated Project"}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Project Name */}
                  <div>
                    <Label htmlFor="project-name">Project Name *</Label>
                    <Input
                      id="project-name"
                      value={simulatedFormData.name}
                      onChange={(e) =>
                        setSimulatedFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="Scenario with Green Projects"
                      className={
                        simulatedFormErrors.name ? "border-red-500" : ""
                      }
                    />
                    {simulatedFormErrors.name && (
                      <span className="text-red-500 text-xs">
                        {simulatedFormErrors.name}
                      </span>
                    )}
                  </div>

                  {/* Site Related */}
                  <div>
                    <Label htmlFor="site-related">Site Related *</Label>
                    <Select
                      value={simulatedFormData.siteRelated}
                      onValueChange={(value) =>
                        setSimulatedFormData((prev) => ({
                          ...prev,
                          siteRelated: value,
                        }))
                      }
                    >
                      <SelectTrigger
                        className={
                          simulatedFormErrors.siteRelated
                            ? "border-red-500"
                            : ""
                        }
                      >
                        <SelectValue placeholder="Select a site" />
                      </SelectTrigger>
                      <SelectContent>
                        {SITE_OPTIONS.map((site) => (
                          <SelectItem key={site} value={site}>
                            {site}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {simulatedFormErrors.siteRelated && (
                      <span className="text-red-500 text-xs">
                        {simulatedFormErrors.siteRelated}
                      </span>
                    )}
                  </div>

                  {/* CapEx */}
                  <div>
                    <Label htmlFor="capex">CapEx *</Label>
                    <Input
                      id="capex"
                      value={simulatedFormData.capEx}
                      onChange={(e) => handleCapExChange(e.target.value)}
                      placeholder="$0.00"
                      className={
                        simulatedFormErrors.capEx ? "border-red-500" : ""
                      }
                    />
                    {simulatedFormErrors.capEx && (
                      <span className="text-red-500 text-xs">
                        {simulatedFormErrors.capEx}
                      </span>
                    )}
                  </div>

                  {/* Start Date */}
                  <div>
                    <Label>Start Date *</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Select
                        value={simulatedFormData.startMonth}
                        onValueChange={(value) =>
                          setSimulatedFormData((prev) => ({
                            ...prev,
                            startMonth: value,
                          }))
                        }
                      >
                        <SelectTrigger
                          className={
                            simulatedFormErrors.startDate
                              ? "border-red-500"
                              : ""
                          }
                        >
                          <SelectValue placeholder="Month" />
                        </SelectTrigger>
                        <SelectContent>
                          {MONTHS.map((month) => (
                            <SelectItem key={month} value={month}>
                              {month}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={simulatedFormData.startYear}
                        onValueChange={(value) =>
                          setSimulatedFormData((prev) => ({
                            ...prev,
                            startYear: value,
                          }))
                        }
                      >
                        <SelectTrigger
                          className={
                            simulatedFormErrors.startDate
                              ? "border-red-500"
                              : ""
                          }
                        >
                          <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                          {YEARS.map((year) => (
                            <SelectItem key={year} value={year.toString()}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {simulatedFormErrors.startDate && (
                      <span className="text-red-500 text-xs">
                        {simulatedFormErrors.startDate}
                      </span>
                    )}
                  </div>

                  {/* Metric Impact Section */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label>Metric Impact *</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addMetricImpact}
                        className="h-8"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {metricImpacts.map((metric, index) => (
                        <Card key={metric.id} className="p-3">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium">
                              Impact #{index + 1}
                            </span>
                            {metricImpacts.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeMetricImpact(metric.id)}
                                className="h-6 w-6 p-0"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor={`metric-type-${metric.id}`}>
                                Metric Type
                              </Label>
                              <Select
                                value={metric.metricType}
                                onValueChange={(value) =>
                                  updateMetricImpact(
                                    metric.id,
                                    "metricType",
                                    value,
                                  )
                                }
                              >
                                <SelectTrigger
                                  className={
                                    simulatedFormErrors[`metric_${index}_type`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                >
                                  <SelectValue placeholder="Select metric" />
                                </SelectTrigger>
                                <SelectContent>
                                  {METRIC_TYPES.map((type) => (
                                    <SelectItem
                                      key={type.value}
                                      value={type.value}
                                    >
                                      {type.label} ({type.unit})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {simulatedFormErrors[`metric_${index}_type`] && (
                                <span className="text-red-500 text-xs">
                                  {simulatedFormErrors[`metric_${index}_type`]}
                                </span>
                              )}
                            </div>

                            <div>
                              <Label htmlFor={`metric-value-${metric.id}`}>
                                Project Impact
                              </Label>
                              <div className="flex">
                                <Input
                                  id={`metric-value-${metric.id}`}
                                  type="number"
                                  value={metric.value || ""}
                                  onChange={(e) =>
                                    updateMetricImpact(
                                      metric.id,
                                      "value",
                                      parseFloat(e.target.value) || 0,
                                    )
                                  }
                                  placeholder="0"
                                  className={`rounded-r-none ${simulatedFormErrors[`metric_${index}_value`] ? "border-red-500" : ""}`}
                                />
                                <div className="bg-gray-100 border border-l-0 rounded-r px-3 py-2 text-sm text-gray-600 min-w-[60px] flex items-center justify-center">
                                  {metric.unit}
                                </div>
                              </div>
                              {simulatedFormErrors[`metric_${index}_value`] && (
                                <span className="text-red-500 text-xs">
                                  {simulatedFormErrors[`metric_${index}_value`]}
                                </span>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Form Action Buttons */}
                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={handleCancelSimulatedProject}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreateSimulatedProject}
                      className="bg-[#3F6EE8] hover:bg-[#345FD4]"
                    >
                      {editingSimulatedProject
                        ? "Update Project"
                        : "Create Project"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Project Selection Table */}
            <Card>
              <CardContent className="pb-6">
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white">
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-2 font-medium text-gray-600 w-12">
                          Select
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600 min-w-[200px]">
                          Project/Initiative
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          Site
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          Phase
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          Project Impact
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          Threshold tag
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          CapEx
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          CapEx/Impact
                        </th>
                        <th className="text-left py-3 px-2 font-medium text-gray-600">
                          Start Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.map((project) => {
                        const isSimulated = String(project.id).startsWith(
                          "sim_",
                        );
                        return (
                          <tr
                            key={project.id}
                            onClick={() => handleProjectToggle(project.id)}
                            className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                              selectedProjects.has(project.id)
                                ? "bg-blue-50"
                                : ""
                            } ${isSimulated ? "bg-blue-25" : ""}`}
                          >
                            <td className="py-3 px-2">
                              <Checkbox
                                checked={selectedProjects.has(project.id)}
                                onCheckedChange={() =>
                                  handleProjectToggle(project.id)
                                }
                              />
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">
                                  {project.name}
                                </span>
                                {isSimulated && (
                                  <div className="flex items-center gap-1">
                                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                      Simulated
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleEditSimulatedProject(
                                          project as SimulatedProject,
                                        );
                                      }}
                                      className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800"
                                      title="Edit"
                                    >
                                      ✏️
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteSimulatedProject(
                                          project.id,
                                        );
                                      }}
                                      className="h-6 w-6 p-0 text-red-600 hover:text-red-800"
                                      title="Delete"
                                    >
                                      🗑️
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-2 text-gray-600">
                              {project.siteRelated}
                            </td>
                            <td className="py-3 px-2">
                              <Badge
                                variant="secondary"
                                className={getPhaseColor(project.phase)}
                              >
                                {project.phase}
                              </Badge>
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-1">
                                <span className="font-medium">
                                  {project.projectImpact.value.toLocaleString()}
                                </span>
                                <span className="text-gray-500 text-xs">
                                  {project.projectImpact.unit}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-2">
                              <ProjectTagBadge
                                tag={calculateProjectTag(
                                  parseCapexValue(project.perUnitCost),
                                  thresholds,
                                )}
                                thresholds={thresholds}
                              />
                            </td>
                            <td className="py-3 px-2 text-gray-600">
                              {project.capEx}
                            </td>
                            <td className="py-3 px-2 text-gray-600">
                              {project.perUnitCost}
                            </td>
                            <td className="py-3 px-2 text-gray-600 text-sm">
                              {project.startDate}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {filteredProjects.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No projects match the current filters.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            </>
            )}

            {creationMode === "site-scenarios" && (
              <Card className="shadow-none">
                <CardContent className="space-y-4">
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-blue-700 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-900">
                        <div className="font-medium">
                          Build this scenario by selecting one child scenario per site
                        </div>
                        <div className="text-blue-800 mt-1">
                          This is a <span className="font-semibold">live link</span>, not a snapshot. If a site team later updates their scenario, this consolidated scenario updates automatically.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1">
                      <Label htmlFor="site-scenario-search">Search sites</Label>
                      <Input
                        id="site-scenario-search"
                        value={siteScenarioSearch}
                        onChange={(e) => setSiteScenarioSearch(e.target.value)}
                        placeholder="Search by site name…"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const next: Record<string, string | null> = {
                            ...siteScenarioSelections,
                          };

                          for (const site of childSites) {
                            const scenariosForSite = siteScenarios
                              .filter((s) => s.siteId === site.id)
                              .sort((a, b) =>
                                a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0,
                              );

                            if (scenariosForSite.length === 0) continue;
                            next[site.id] = scenariosForSite[0].id;
                          }

                          setSiteScenarioSelections(next);
                        }}
                      >
                        Auto-select latest
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSiteScenarioSelections({})}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>

                  <div className="text-sm text-gray-700">
                    Selected <span className="font-semibold">{selectedSiteScenarioIds.length}</span> of <span className="font-semibold">{childSites.length}</span> sites
                  </div>

                  <div className="space-y-3">
                    {childSites
                      .filter((s) =>
                        s.name
                          .toLowerCase()
                          .includes(siteScenarioSearch.trim().toLowerCase()),
                      )
                      .map((site) => {
                        const scenariosForSite = siteScenarios
                          .filter((s) => s.siteId === site.id)
                          .sort((a, b) =>
                            a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : 0,
                          );
                        const selectedScenarioId =
                          siteScenarioSelections[site.id] ?? null;

                        return (
                          <div
                            key={site.id}
                            className="rounded-lg border border-gray-200 bg-white"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 py-3">
                              <div>
                                <div className="text-sm font-semibold text-gray-900">
                                  {site.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {scenariosForSite.length === 0
                                    ? "No scenarios available"
                                    : selectedScenarioId
                                      ? "1 scenario selected"
                                      : "No scenario selected"}
                                </div>
                              </div>
                              {scenariosForSite.length > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSiteScenarioSelections((prev) => ({
                                      ...prev,
                                      [site.id]: null,
                                    }));
                                  }}
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  Skip
                                </Button>
                              )}
                            </div>

                            <div className="px-4 py-3">
                              {scenariosForSite.length === 0 ? (
                                <div className="rounded-md border border-dashed border-gray-200 bg-gray-50 p-3 text-sm text-gray-600">
                                  This site has not created any scenarios yet.
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {scenariosForSite.map((scn) => {
                                    const isSelected =
                                      selectedScenarioId === scn.id;

                                    return (
                                      <button
                                        key={scn.id}
                                        type="button"
                                        onClick={() => {
                                          setSiteScenarioSelections((prev) => ({
                                            ...prev,
                                            [site.id]: scn.id,
                                          }));
                                        }}
                                        className={`text-left rounded-lg border p-3 transition-colors ${
                                          isSelected
                                            ? "border-[#3F6EE8] bg-[#3F6EE8]/5"
                                            : "border-gray-200 bg-white hover:bg-gray-50"
                                        }`}
                                      >
                                        <div className="flex items-start justify-between gap-3">
                                          <div>
                                            <div className="text-sm font-medium text-gray-900">
                                              {scn.name}
                                            </div>
                                            <div className="mt-1 text-xs text-gray-500">
                                              Updated {scn.updated}
                                            </div>
                                          </div>
                                          <div
                                            className={`mt-0.5 h-4 w-4 rounded-full border ${
                                              isSelected
                                                ? "border-[#3F6EE8] bg-[#3F6EE8]"
                                                : "border-gray-300 bg-white"
                                            }`}
                                            aria-hidden
                                          />
                                        </div>
                                        <div className="mt-2 text-sm text-gray-700">
                                          Impact: <span className="font-medium">{scn.impact.value.toLocaleString()}</span> {scn.impact.unit}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          Add individual projects (optional)
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          Useful for budget-level projects that don't belong to a site. Not included in the MVP.
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                        Coming soon
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t mt-6">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!scenarioName.trim() || (creationMode === "company-projects" ? selectedProjects.size === 0 : selectedSiteScenarioIds.length === 0)}
              className="bg-[#3F6EE8] hover:bg-[#345FD4]"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Scenario
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
