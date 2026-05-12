import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { TabNavigation } from "@/components/TabNavigation";
import { Sidebar } from "@/components/Sidebar";
import { ScenarioImpact } from "@/components/TargetScenariosMetrics";
import { TargetEvolutionChart } from "@/components/TargetEvolutionChart";
import { TargetProjectsTable } from "@/components/TargetProjectsTable";
import { ProjectsDatabase } from "@/components/ProjectsDatabase";
import { SiteManagerView } from "@/components/SiteManagerView";
import { SimplifiedTargetTracking } from "@/components/SimplifiedTargetTracking";
import { ScenarioComparison } from "@/components/ScenarioComparison";
import { ProjectCreationWizard } from "@/components/ProjectCreationWizard";
import { useSite } from "@/contexts/SiteContext";
import { ScenarioBuilder } from "@/components/ScenarioBuilder";
import { WURTargetCalculator } from "@/components/WURTargetCalculator";
import { CompanyWURTargetFlow } from "@/components/CompanyWURTargetFlow";
import { EditTargetPanel } from "@/components/EditTargetPanel";
import { SiteBreakdownModal } from "@/components/SiteBreakdownModal";
import { MetricSwitcher } from "@/components/MetricSwitcher";
import { ThresholdConfigModal } from "@/components/ThresholdConfigModal";
import { WurUpdateModal } from "@/components/WurUpdateModal";
import { ActivityLogModal } from "@/components/ActivityLogModal";
import { TargetPicker } from "@/components/TargetPicker";
import { TeamManagementSettings } from "@/components/TeamManagementSettings";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Droplets,
  Leaf,
  Building2,
  Globe2,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info,
  Zap,
  Download,
  FileText,
  Upload,
  History,
} from "lucide-react";

export default function Index() {
  const [activeWorkspace, setActiveWorkspace] = useState<"targets" | "team-management">("targets");
  const [activeMainTab, setActiveMainTab] = useState("target-tracking-simplified");
  const [activeSubSection, setActiveSubSection] = useState("wur-overview");
  const [overviewView, setOverviewView] = useState("targets"); // targets or sites
  const [targetType, setTargetType] = useState("water"); // water or carbon
  const [perspective, setPerspective] = useState("company"); // company or site
  const [selectedWaterTarget, setSelectedWaterTarget] =
    useState("water-use-ratio");
  const [selectedCarbonTarget, setSelectedCarbonTarget] =
    useState("carbon-reduction");
  const [selectedScenario, setSelectedScenario] = useState("baseline");
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const [isScenarioBuilderOpen, setIsScenarioBuilderOpen] = useState(false);
  const [isEditingScenario, setIsEditingScenario] = useState(false);
  const [isWURCalculatorOpen, setIsWURCalculatorOpen] = useState(false);
  const [isCompanyWURTargetFlowOpen, setIsCompanyWURTargetFlowOpen] = useState(false);
  const [isProjectWizardOpen, setIsProjectWizardOpen] = useState(false);
  const [isEditTargetOpen, setIsEditTargetOpen] = useState(false);
  const [isSiteBreakdownOpen, setIsSiteBreakdownOpen] = useState(false);
  const [isThresholdConfigOpen, setIsThresholdConfigOpen] = useState(false);
  const [isActivityLogModalOpen, setIsActivityLogModalOpen] = useState(false);

  const [customScenariosByTarget, setCustomScenariosByTarget] = useState<
    Record<string, any[]>
  >({});

  // Global Quick Actions event listener (from Header)
  useEffect(() => {
    const handler = (e: Event) => {
      const action = (e as CustomEvent).detail?.action as string | undefined;
      if (!action) return;
      switch (action) {
        case 'edit-target':
          setIsEditTargetOpen(true);
          break;
        case 'activity-log':
          setIsActivityLogModalOpen(true);
          break;
        case 'compare':
          setIsComparisonModalOpen(true);
          break;
        case 'create-scenario':
          setIsEditingScenario(false);
          setIsScenarioBuilderOpen(true);
          break;
        case 'breakdown-sites':
          setIsSiteBreakdownOpen(true);
          break;
        default:
          break;
      }
    };
    window.addEventListener('quick-actions', handler as EventListener);
    return () => window.removeEventListener('quick-actions', handler as EventListener);
  }, []);

  // WUR Banner state
  const [showWurBanner, setShowWurBanner] = useState(true); // Set to true for demo
  const [showWurModal, setShowWurModal] = useState(false);
  const [wurBannerData, setWurBannerData] = useState({
    siteId: "sao-paulo",
    siteName: "São Paulo Facility",
    oldSiteWur: 0.850,
    newSiteWur: 0.920,
    effectiveDate: "January 25, 2025",
    companyWurCurrent: 0.875,
    companyWurProposed: 0.892,
    deltaAbs: 0.017,
    deltaPercent: 1.9,
    aggregationRule: "weighted_avg_by_production",
    aggregationRuleLabel: "Weighted average by production volume"
  });
  const [userCanEditCompanyTargets] = useState(true); // Set to true for demo

  const { selectedSite, setSelectedSite, isSiteManagerMode } = useSite();

  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");
  const viewParam = searchParams.get("view");
  const tabParam = searchParams.get("tab");
  const sectionParam = searchParams.get("section");

  const initialTargetCategory =
    categoryParam === "carbon"
      ? "carbon"
      : categoryParam === "water"
        ? "water"
        : undefined;

  const initialView =
    viewParam === "scenarios" ? "scenarios" : viewParam === "list" ? "list" : undefined;

  const initialOverviewSection =
    tabParam === "target-tracking-simplified" && viewParam === "projects"
      ? "projects"
      : undefined;
  const [selectedTargetFeature, setSelectedTargetFeature] = useState<
    "water-targets" | "energy-targets"
  >(initialTargetCategory === "carbon" ? "energy-targets" : "water-targets");

  // Helper function to get site display name
  const getSiteDisplayName = (siteId: string) => {
    const siteNames: { [key: string]: string } = {
      rio: "Rio de Janeiro",
      "sao-paulo": "São Paulo Facility",
      "buenos-aires": "Buenos Aires Plant",
      lima: "Lima Operations",
      bogota: "Bogot�� Site",
      monterrey: "Monterrey Facility",
    };
    return siteNames[siteId] || "Selected Site";
  };

  // Navigation function to go to target scenarios
  const navigateToTargetScenarios = (targetId: string) => {
    // Set the appropriate target type and specific target based on targetId
    if (targetId.includes("water")) {
      setTargetType("water");
      setSelectedWaterTarget(targetId);
    } else if (targetId.includes("carbon")) {
      setTargetType("carbon");
      setSelectedCarbonTarget(targetId);
    }

    // Switch to target scenarios section
    setActiveSubSection("target-scenarios");

    // Reset to baseline scenario
    setSelectedScenario("baseline");
  };

  // Navigation function to go to a specific scenario
  const navigateToSpecificScenario = (targetId: string, scenarioId: string) => {
    // Set the appropriate target type and specific target based on targetId
    if (targetId.includes("water")) {
      setTargetType("water");
      setSelectedWaterTarget(targetId);
    } else if (targetId.includes("carbon")) {
      setTargetType("carbon");
      setSelectedCarbonTarget(targetId);
    }

    // Switch to target scenarios section
    setActiveSubSection("target-scenarios");

    // Set the specific scenario
    setSelectedScenario(scenarioId);
  };

  // Handle main tab changes with proper defaults
  const handleMainTabChange = (tab: string) => {
    setActiveMainTab(tab);
    if (tab === "target-tracking") {
      setActiveSubSection("wur-overview");
    } else if (tab === "target-tracking-op2") {
      setActiveSubSection("target-scenarios");
    } else if (tab === "target-tracking-simplified") {
      setActiveSubSection("simplified-blank");
    }
  };

  // Support deep-linking via URL query params, e.g.:
  // /target-tracking?tab=target-tracking&section=project-database
  useEffect(() => {
    const normalizedTab =
      tabParam === "target-tracking" ||
      tabParam === "target-tracking-op2" ||
      tabParam === "target-tracking-simplified"
        ? tabParam
        : null;

    if (!normalizedTab) return;

    setActiveMainTab(normalizedTab);

    // Simplified view doesn't use the sub-section navigation.
    if (normalizedTab === "target-tracking-simplified") {
      setActiveSubSection("simplified-blank");
      return;
    }

    const allowedSections =
      normalizedTab === "target-tracking"
        ? new Set(["wur-overview", "target-scenarios", "project-database"])
        : new Set(["target-scenarios", "project-database"]);

    if (sectionParam && allowedSections.has(sectionParam)) {
      setActiveSubSection(sectionParam);
      return;
    }

    // Default when section isn't specified or isn't valid for the chosen tab.
    setActiveSubSection(normalizedTab === "target-tracking" ? "wur-overview" : "target-scenarios");
  }, [tabParam, sectionParam]);

  // Get scenarios for a specific target
  const getScenariosForTarget = (targetId: string) => {
    const base =
      targetScenarios[targetId] || [{ id: "baseline", name: "Baseline" }];
    const custom = customScenariosByTarget[targetId] || [];
    return [...base, ...custom];
  };

  // Site data for the sites overview
  const sitesData = [
    {
      id: "rio",
      name: "Rio de Janeiro Plant",
      location: "Rio de Janeiro, Brazil",
      manager: "Carlos Silva",
      targetCount: 4,
      targetMetrics: ["Water Efficiency", "Carbon Reduction", "Water Quality"],
      targetYears: "2024-2030",
      overallStatus: "On Track",
      statusColor: "green",
      waterTargets: 2,
      carbonTargets: 2,
      onTrackTargets: 4,
      offTrackTargets: 0,
      lastUpdated: "2024-01-15",
      region: "South America",
    },
    {
      id: "sao-paulo",
      name: "São Paulo Facility",
      location: "São Paulo, Brazil",
      manager: "Ana Rodriguez",
      targetCount: 3,
      targetMetrics: ["Water Consumption", "Scope 1 Emissions"],
      targetYears: "2025-2030",
      overallStatus: "On Track",
      statusColor: "green",
      waterTargets: 2,
      carbonTargets: 1,
      onTrackTargets: 3,
      offTrackTargets: 0,
      lastUpdated: "2024-01-12",
      region: "South America",
    },
    {
      id: "buenos-aires",
      name: "Buenos Aires Plant",
      location: "Buenos Aires, Argentina",
      manager: "Miguel Torres",
      targetCount: 5,
      targetMetrics: ["Water Efficiency", "Carbon Reduction", "Net Zero Water"],
      targetYears: "2024-2030",
      overallStatus: "Mixed",
      statusColor: "yellow",
      waterTargets: 3,
      carbonTargets: 2,
      onTrackTargets: 3,
      offTrackTargets: 2,
      lastUpdated: "2024-01-10",
      region: "South America",
    },
    {
      id: "lima",
      name: "Lima Operations",
      location: "Lima, Peru",
      manager: "Sofia Mendez",
      targetCount: 2,
      targetMetrics: ["Water Quality", "Carbon Reduction"],
      targetYears: "2025-2028",
      overallStatus: "Off Track",
      statusColor: "red",
      waterTargets: 1,
      carbonTargets: 1,
      onTrackTargets: 0,
      offTrackTargets: 2,
      lastUpdated: "2024-01-08",
      region: "South America",
    },
    {
      id: "bogota",
      name: "Bogotá Site",
      location: "Bogotá, Colombia",
      manager: "Luis Gutierrez",
      targetCount: 3,
      targetMetrics: ["Water Efficiency", "Scope 1 Emissions"],
      targetYears: "2024-2029",
      overallStatus: "On Track",
      statusColor: "green",
      waterTargets: 2,
      carbonTargets: 1,
      onTrackTargets: 3,
      offTrackTargets: 0,
      lastUpdated: "2024-01-14",
      region: "South America",
    },
    {
      id: "monterrey",
      name: "Monterrey Facility",
      location: "Monterrey, Mexico",
      manager: "Diego Morales",
      targetCount: 1,
      targetMetrics: ["Water Consumption"],
      targetYears: "2026-2030",
      overallStatus: "On Track",
      statusColor: "green",
      waterTargets: 1,
      carbonTargets: 0,
      onTrackTargets: 1,
      offTrackTargets: 0,
      lastUpdated: "2024-01-11",
      region: "North America",
    },
  ];

  // Site-specific target data
  const getSiteTargets = (siteId: string) => {
    const siteTargetData: { [key: string]: any[] } = {
      rio: [
        {
          id: "water-efficiency",
          name: "Water Efficiency",
          progress: 92,
          target: 85,
          unit: "%",
          status: "On Track",
          targetDate: "2025",
        },
        {
          id: "water-consumption",
          name: "Water Consumption Reduction",
          progress: 78,
          target: 80,
          unit: "%",
          status: "On Track",
          targetDate: "2026",
        },
        {
          id: "net-zero-water",
          name: "Net Zero Water",
          progress: 56,
          target: 100,
          unit: "%",
          status: "Off Track",
          targetDate: "2030",
        },
        {
          id: "carbon-reduction",
          name: "Carbon Reduction",
          progress: 88,
          target: 85,
          unit: "%",
          status: "On Track",
          targetDate: "2028",
        },
      ],
      "sao-paulo": [
        {
          id: "water-efficiency",
          name: "Water Efficiency",
          progress: 82,
          target: 85,
          unit: "%",
          status: "Good Progress",
          targetDate: "2025",
        },
        {
          id: "water-consumption",
          name: "Water Consumption Reduction",
          progress: 71,
          target: 80,
          unit: "%",
          status: "Off Track",
          targetDate: "2026",
        },
        {
          id: "carbon-reduction",
          name: "Carbon Reduction",
          progress: 79,
          target: 85,
          unit: "%",
          status: "Good Progress",
          targetDate: "2028",
        },
      ],
      "buenos-aires": [
        {
          id: "water-efficiency",
          name: "Water Efficiency",
          progress: 89,
          target: 85,
          unit: "%",
          status: "On Track",
          targetDate: "2025",
        },
        {
          id: "net-zero-water",
          name: "Net Zero Water",
          progress: 68,
          target: 100,
          unit: "%",
          status: "Good Progress",
          targetDate: "2030",
        },
        {
          id: "carbon-reduction",
          name: "Carbon Reduction",
          progress: 92,
          target: 85,
          unit: "%",
          status: "On Track",
          targetDate: "2028",
        },
      ],
    };
    return siteTargetData[siteId] || [];
  };

  // Mock data for different targets
  const waterTargets = [
    {
      id: "water-use-ratio",
      name: "Water Use Ratio",
      progress: 76,
      target: 85,
      unit: "%",
    },
    {
      id: "water-efficiency",
      name: "Water Efficiency",
      progress: 78,
      target: 85,
      unit: "%",
    },
    {
      id: "water-consumption",
      name: "Water Consumption Reduction",
      progress: 65,
      target: 80,
      unit: "%",
    },
    {
      id: "net-zero-water",
      name: "Net Zero Water",
      progress: 45,
      target: 100,
      unit: "%",
    },
    {
      id: "water-quality",
      name: "Water Quality Improvement",
      progress: 88,
      target: 95,
      unit: "%",
    },
    {
      id: "rainwater-harvesting",
      name: "Rainwater Harvesting",
      progress: 92,
      target: 70,
      unit: "%",
    },
    {
      id: "discharges",
      name: "Discharges",
      progress: 64,
      target: 80,
      unit: "%",
    },
  ];

  const carbonTargets = [
    {
      id: "carbon-reduction",
      name: "Carbon Footprint Reduction",
      progress: 72,
      target: 90,
      unit: "%",
    },
    {
      id: "scope-1-emissions",
      name: "Scope 1 Emissions",
      progress: 83,
      target: 85,
      unit: "%",
    },
    {
      id: "net-zero-carbon",
      name: "Net Zero Carbon",
      progress: 35,
      target: 100,
      unit: "%",
    },
  ];

  // Scenarios for each target (varying numbers of scenarios per target - 1 to 5)
  const targetScenarios = {
    // Water Use Ratio - 4 scenarios
    "water-use-ratio": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current WUR without additional projects",
        targetValue: "0.875 m³/unit",
        projectedValue: "0.892 m³/unit",
        reductionPercent: "0%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "accelerated",
        name: "Accelerated",
        description: "Accelerated improvements in process efficiency",
        targetValue: "0.850 m³/unit",
        projectedValue: "0.820 m³/unit",
        reductionPercent: "7%",
        status: "Under Review",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 20, 2025",
      },
      {
        id: "phased",
        name: "Phased Implementation",
        description: "Phased improvements with staged investments",
        targetValue: "0.860 m³/unit",
        projectedValue: "0.840 m³/unit",
        reductionPercent: "5%",
        status: "Approved",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
      {
        id: "innovation",
        name: "Innovation-Driven",
        description: "Adoption of innovative water-saving technologies",
        targetValue: "0.845 m³/unit",
        projectedValue: "0.810 m³/unit",
        reductionPercent: "8%",
        status: "Draft",
        createdDate: "Jan 19, 2025",
        lastModified: "Jan 21, 2025",
      },
    ],

    // Water Efficiency - 5 scenarios (maximum)
    "water-efficiency": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current situation without additional projects",
        targetValue: "75,000,000 m³",
        projectedValue: "61,500,000 m³",
        reductionPercent: "18%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "aggressive",
        name: "Aggressive",
        description: "Maximum reduction with all available technologies",
        targetValue: "75,000,000 m³",
        projectedValue: "45,000,000 m³",
        reductionPercent: "40%",
        status: "Under Review",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "conservative",
        name: "Conservative",
        description: "Minimal risk approach with proven technologies",
        targetValue: "75,000,000 m³",
        projectedValue: "68,000,000 m³",
        reductionPercent: "9%",
        status: "Approved",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },


    ],
    // Water Consumption - 3 scenarios
    "water-consumption": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current consumption patterns without intervention",
        targetValue: "80,000,000 m³",
        projectedValue: "68,000,000 m³",
        reductionPercent: "15%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "optimized",
        name: "Process Optimization",
        description: "Optimized industrial processes and equipment upgrades",
        targetValue: "80,000,000 m³",
        projectedValue: "56,000,000 m³",
        reductionPercent: "30%",
        status: "Approved",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "emergency",
        name: "Emergency Reduction",
        description: "Rapid implementation scenario for water scarcity",
        targetValue: "80,000,000 m³",
        projectedValue: "48,000,000 m³",
        reductionPercent: "40%",
        status: "Under Review",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },
    ],
    // Net Zero Water - 4 scenarios
    "net-zero-water": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current trajectory toward water neutrality",
        targetValue: "Net Zero by 2030",
        projectedValue: "Net Positive by 2032",
        reductionPercent: "0%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "infrastructure-first",
        name: "Infrastructure First",
        description: "Focus on infrastructure development and efficiency",
        targetValue: "Net Zero by 2030",
        projectedValue: "Net Zero by 2029",
        reductionPercent: "85%",
        status: "Approved",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "tech-integration",
        name: "Technology Integration",
        description: "Advanced technology and smart systems integration",
        targetValue: "Net Zero by 2030",
        projectedValue: "Net Zero by 2028",
        reductionPercent: "90%",
        status: "In Progress",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },
      {
        id: "accelerated",
        name: "Accelerated Timeline",
        description: "Aggressive timeline with maximum resource allocation",
        targetValue: "Net Zero by 2030",
        projectedValue: "Net Zero by 2027",
        reductionPercent: "95%",
        status: "Under Review",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
    ],
    // Discharges - 4 scenarios
    "discharges": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current discharge volumes and quality without intervention",
        targetValue: "Compliance by 2030",
        projectedValue: "Marginal improvement by 2030",
        reductionPercent: "0%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "regulatory",
        name: "Regulatory Compliance",
        description: "Meet and maintain regulatory discharge limits",
        targetValue: "Full compliance by 2028",
        projectedValue: "85% compliance by 2027",
        reductionPercent: "15%",
        status: "Approved",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "advanced-treatment",
        name: "Advanced Treatment",
        description: "Install advanced wastewater treatment systems",
        targetValue: "30% reduction by 2029",
        projectedValue: "28% reduction by 2029",
        reductionPercent: "28%",
        status: "Under Review",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },
      {
        id: "source-reduction",
        name: "Source Reduction",
        description: "Reduce discharges at source via process changes",
        targetValue: "25% reduction by 2028",
        projectedValue: "23% reduction by 2028",
        reductionPercent: "23%",
        status: "In Progress",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
    ],

    // Water Quality - 2 scenarios
    "water-quality": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current water quality improvement measures",
        targetValue: "95% purity standard",
        projectedValue: "88% purity achieved",
        reductionPercent: "12%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "advanced-filtration",
        name: "Advanced Filtration",
        description: "Implementation of advanced filtration systems",
        targetValue: "95% purity standard",
        projectedValue: "93% purity projected",
        reductionPercent: "18%",
        status: "In Progress",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
    ],
    // Rainwater Harvesting - 1 scenario (only baseline)
    "rainwater-harvesting": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current rainwater collection efficiency",
        targetValue: "70% Collection Rate",
        projectedValue: "45% Collection Rate",
        reductionPercent: "N/A",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
    ],
    // Carbon Reduction - 5 scenarios (maximum)
    "carbon-reduction": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current carbon reduction trajectory",
        targetValue: "50% reduction by 2030",
        projectedValue: "35% reduction by 2030",
        reductionPercent: "35%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "aggressive",
        name: "Aggressive Reduction",
        description: "Maximum carbon reduction with all available methods",
        targetValue: "50% reduction by 2030",
        projectedValue: "55% reduction by 2030",
        reductionPercent: "55%",
        status: "Under Review",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "regulatory",
        name: "Regulatory Compliance",
        description: "Meeting minimum regulatory requirements",
        targetValue: "50% reduction by 2030",
        projectedValue: "45% reduction by 2030",
        reductionPercent: "45%",
        status: "Approved",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },
      {
        id: "renewable-transition",
        name: "Renewable Transition",
        description: "Focus on renewable energy transition",
        targetValue: "50% reduction by 2030",
        projectedValue: "60% reduction by 2030",
        reductionPercent: "60%",
        status: "In Progress",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
      {
        id: "efficiency-first",
        name: "Efficiency First",
        description: "Energy efficiency as primary strategy",
        targetValue: "50% reduction by 2030",
        projectedValue: "48% reduction by 2030",
        reductionPercent: "48%",
        status: "Draft",
        createdDate: "Jan 19, 2025",
        lastModified: "Jan 20, 2025",
      },
    ],
    // Scope 1 Emissions - 3 scenarios
    "scope-1-emissions": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current Scope 1 emissions trajectory",
        targetValue: "40% reduction by 2030",
        projectedValue: "25% reduction by 2030",
        reductionPercent: "25%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "technology-upgrade",
        name: "Technology Upgrade",
        description: "Equipment and technology modernization",
        targetValue: "40% reduction by 2030",
        projectedValue: "42% reduction by 2030",
        reductionPercent: "42%",
        status: "Approved",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
      {
        id: "fuel-switching",
        name: "Fuel Switching",
        description: "Transition to cleaner fuel alternatives",
        targetValue: "40% reduction by 2030",
        projectedValue: "45% reduction by 2030",
        reductionPercent: "45%",
        status: "Under Review",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
    ],
    // Net Zero Carbon - 2 scenarios
    "net-zero-carbon": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current net zero carbon trajectory",
        targetValue: "Net Zero by 2050",
        projectedValue: "Net Zero by 2055",
        reductionPercent: "0%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "renewable-focus",
        name: "Renewable Energy Focus",
        description: "Accelerated renewable energy adoption",
        targetValue: "Net Zero by 2050",
        projectedValue: "Net Zero by 2045",
        reductionPercent: "85%",
        status: "Approved",
        createdDate: "Jan 16, 2025",
        lastModified: "Jan 18, 2025",
      },
    ],
    "rainwater-harvesting": [
      {
        id: "baseline",
        name: "Baseline",
        description: "Current rainwater collection systems",
        targetValue: "70% increase in collection",
        projectedValue: "92% increase achieved",
        reductionPercent: "22%",
        status: "Reference",
        createdDate: "Jan 15, 2025",
        lastModified: "Jan 15, 2025",
      },
      {
        id: "expanded-infrastructure",
        name: "Expanded Infrastructure",
        description: "Large-scale rainwater harvesting infrastructure",
        targetValue: "70% increase in collection",
        projectedValue: "115% increase projected",
        reductionPercent: "45%",
        status: "Approved",
        createdDate: "Jan 17, 2025",
        lastModified: "Jan 19, 2025",
      },
      {
        id: "smart-collection",
        name: "Smart Collection System",
        description: "IoT-enabled intelligent rainwater collection",
        targetValue: "70% increase in collection",
        projectedValue: "125% increase projected",
        reductionPercent: "55%",
        status: "Under Review",
        createdDate: "Jan 18, 2025",
        lastModified: "Jan 20, 2025",
      },
    ],
  };

  const getCurrentTargets = () =>
    targetType === "water" ? waterTargets : carbonTargets;
  const getCurrentSelectedTarget = () =>
    targetType === "water" ? selectedWaterTarget : selectedCarbonTarget;
  const setCurrentSelectedTarget = (value: string) => {
    if (targetType === "water") {
      setSelectedWaterTarget(value);
    } else {
      setSelectedCarbonTarget(value);
    }
  };

  const getCurrentTargetData = () => {
    const targets = getCurrentTargets();
    const selectedId = getCurrentSelectedTarget();
    return targets.find((t) => t.id === selectedId) || targets[0];
  };

  const getCurrentScenarios = () => {
    const currentTargetId = getCurrentSelectedTarget();
    return getScenariosForTarget(currentTargetId);
  };

  const getCurrentScenarioData = () => {
    if (selectedScenario === "baseline") return null;
    const scenario = getCurrentScenarios().find(
      (s) => s.id === selectedScenario,
    );
    if (!scenario) return null;

    return {
      id: scenario.id,
      name: scenario.name,
      description: scenario.description || "",
      selectedProjects: scenario.selectedProjects || [],
    };
  };

  const getProgressColor = (progress: number, target: number) => {
    const percentage = (progress / target) * 100;
    if (percentage >= 90) return "text-green-600";
    if (percentage >= 70) return "text-blue-600";
    if (percentage >= 50) return "text-orange-600";
    return "text-red-600";
  };

  const getProgressStatus = (progress: number, target: number) => {
    if (progress >= target) {
      return {
        status: "On Track",
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
      };
    } else if (progress >= target * 0.8) {
      return {
        status: "Good Progress",
        color: "bg-blue-100 text-blue-800",
        icon: TrendingUp,
      };
    } else {
      return {
        status: "Needs Attention",
        color: "bg-orange-100 text-orange-800",
        icon: AlertTriangle,
      };
    }
  };

  const getCurrentTargetName = () => {
    const currentTargetId = getCurrentSelectedTarget();
    const targets = targetType === "water" ? waterTargets : carbonTargets;
    const target = targets.find((t) => t.id === currentTargetId);
    return target ? target.name : "Unknown Target";
  };

  // WUR Banner handlers
  const handleWurReviewUpdate = () => {
    setShowWurModal(true);
  };

  const handleWurBannerDismiss = () => {
    setShowWurBanner(false);
    // In a real app, this would track the dismissal event
    console.log('WUR banner dismissed for site:', wurBannerData.siteId);
  };

  const handleWurAutoUpdateToggle = (enabled: boolean) => {
    // In a real app, this would save the auto-update preference
    console.log('Auto-update preference changed:', enabled);
  };

  const handleWurUpdateApply = async (shouldUpdate: boolean, autoUpdate: boolean): Promise<void> => {
    // In a real app, this would make API calls to update the company target
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('WUR update applied:', { shouldUpdate, autoUpdate });
        if (shouldUpdate) {
          // Show success toast and dismiss banner
          setShowWurBanner(false);
          // In a real app, you might show a toast notification here
        }
        resolve();
      }, 1000);
    });
  };

  return (
    <div className="min-h-screen w-full bg-[linear-gradient(180deg,#dce9fb_0%,#eef5ff_18%,#f6f9fe_40%,#f7fafc_100%)]">
      <Header onOpenSettings={() => setActiveWorkspace("team-management")} />
      {activeMainTab !== "target-tracking-simplified" ? (
        <TabNavigation activeMainTab={activeMainTab} onMainTabChange={handleMainTabChange} />
      ) : null}

      <div className="flex h-[calc(100vh-70px)] w-full self-stretch overflow-hidden">
          <Sidebar
            onSiteSelect={setSelectedSite}
            selectedSite={selectedSite}
            activeTargetFeature={selectedTargetFeature}
            onTargetFeatureChange={(feature) => {
              setSelectedTargetFeature(feature);
              setActiveWorkspace("targets");
            }}
          />

          <main className="min-w-0 flex-1 overflow-y-auto p-0">
            {isSiteManagerMode ? (
              <SiteManagerView />
            ) : activeWorkspace === "team-management" ? (
              <div className="w-full rounded-[30px] border border-white/70 bg-white shadow-[0_18px_60px_rgba(111,138,182,0.15)]">
                <TeamManagementSettings />
              </div>
            ) : activeMainTab === "target-tracking-simplified" ? (
              <div className="w-full rounded-[30px] border border-white/70 bg-white shadow-[0_18px_60px_rgba(111,138,182,0.15)]">
                <SimplifiedTargetTracking
                  initialTargetCategory={
                    selectedTargetFeature === "energy-targets" ? "carbon" : "water"
                  }
                  initialView={initialView}
                  initialOverviewSection={initialOverviewSection}
                />
              </div>
            ) : (
              <div className="w-full rounded-[30px] border border-white/70 bg-white p-6 shadow-[0_18px_60px_rgba(111,138,182,0.15)] flex flex-col justify-center items-start self-stretch">

                {/* Tab navigation for dashboard sections */}
                <div className="overflow-hidden w-full self-center">
                  <div className="w-auto self-center">
                    <nav className="-mb-0 flex overflow-hidden rounded-lg bg-[rgba(232,238,247,0.48)] h-auto flex-grow-0 w-auto self-center gap-2 p-2">
                      {activeMainTab === "target-tracking" && (
                        <>
                          <button
                            onClick={() => setActiveSubSection("wur-overview")}
                            className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                              activeSubSection === "wur-overview"
                                ? "bg-white text-gray-700"
                                : "text-gray-700 hover:bg-white/50"
                            }`}
                          >
                            Target details
                          </button>

                          <button
                            onClick={() => setActiveSubSection("target-scenarios")}
                            className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                              activeSubSection === "target-scenarios"
                                ? "bg-white text-gray-700"
                                : "text-gray-700 hover:bg-white/50"
                            }`}
                          >
                            Target scenarios
                          </button>
                          <button
                            onClick={() => setActiveSubSection("project-database")}
                            className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                              activeSubSection === "project-database"
                                ? "bg-white text-gray-700"
                                : "text-gray-700 hover:bg-white/50"
                            }`}
                          >
                            Project database
                          </button>
                        </>
                      )}

                      {activeMainTab === "target-tracking-op2" && (
                        <>
                          <button
                            onClick={() => setActiveSubSection("target-scenarios")}
                            className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                              activeSubSection === "target-scenarios"
                                ? "bg-white text-gray-700"
                                : "text-gray-700 hover:bg-white/50"
                            }`}
                          >
                            Target scenarios
                          </button>
                          <button
                            onClick={() => setActiveSubSection("project-database")}
                            className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                              activeSubSection === "project-database"
                                ? "bg-white text-gray-700"
                                : "text-gray-700 hover:bg-white/50"
                            }`}
                          >
                            Project database
                          </button>
                        </>
                      )}
                    </nav>
                  </div>
                </div>

                {/* Conditional content based on active sub-section */}

                {/* Target Overview content */}
                {activeSubSection === "target-overview" && (
                  <div className="mt-3 w-full">
                    <div className="bg-white rounded-lg border border-gray-200">
                      {/* Header */}
                      <div className="p-6 pb-5 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h2 className="text-lg font-medium text-gray-900 mb-1">
                              {selectedSite
                                ? "Site-Level Target Overview"
                                : "Target Overview"}
                            </h2>
                            <p className="text-sm text-gray-600 mb-4">
                              {selectedSite
                                ? `Detailed view of targets and performance for ${getSiteDisplayName(selectedSite)}. Progress shown reflects baseline scenarios only.`
                                : overviewView === "targets"
                                  ? "Comprehensive view of all targets and their status across water and carbon initiatives."
                                  : "Overview of all sites and their target breakdown across the organization."}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2"
                              onClick={() => setIsWURCalculatorOpen(true)}
                            >
                              <span className="text-base">+</span>
                              Create Target
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Summary Stats */}
                      <div className="p-6 bg-gray-50 border-b border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          {selectedSite ? (
                            <>
                              {/* Site-specific stats */}
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                      <Droplets className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Water Usage
                                      </p>
                                      <p className="text-2xl font-bold text-blue-600">
                                        12.5k
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        m³/month
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                      <TrendingUp className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Efficiency
                                      </p>
                                      <p className="text-2xl font-bold text-green-600">
                                        87%
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        vs target
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-orange-100 rounded-lg">
                                      <Target className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Active Targets
                                      </p>
                                      <p className="text-2xl font-bold text-orange-600">
                                        4
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        this site
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                      <Building2 className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Site Status
                                      </p>
                                      <p className="text-2xl font-bold text-purple-600">
                                        Active
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        operational
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </>
                          ) : overviewView === "targets" ? (
                            <>
                              {/* Company-wide Targets stats */}
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                      <Target className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Total Targets
                                      </p>
                                      <p className="text-2xl font-bold text-gray-900">
                                        5
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                      <CheckCircle className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        On Track
                                      </p>
                                      <p className="text-2xl font-bold text-green-600">
                                        3
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-red-100 rounded-lg">
                                      <AlertTriangle className="h-5 w-5 text-red-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Off Track
                                      </p>
                                      <p className="text-2xl font-bold text-red-600">
                                        2
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </>
                          ) : (
                            <>
                              {/* Sites View stats */}
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                      <Building2 className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Total Sites
                                      </p>
                                      <p className="text-2xl font-bold text-gray-900">
                                        {sitesData.length}
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                      <CheckCircle className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Sites On Track
                                      </p>
                                      <p className="text-2xl font-bold text-green-600">
                                        {
                                          sitesData.filter(
                                            (site) =>
                                              site.overallStatus === "On Track",
                                          ).length
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-orange-100 rounded-lg">
                                      <Target className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Sites with Targets
                                      </p>
                                      <p className="text-2xl font-bold text-orange-600">
                                        {
                                          sitesData.filter(
                                            (site) => site.targetCount > 0,
                                          ).length
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                              <Card>
                                <CardContent className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                      <Globe2 className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600">
                                        Total Site Targets
                                      </p>
                                      <p className="text-2xl font-bold text-purple-600">
                                        {sitesData.reduce(
                                          (sum, site) => sum + site.targetCount,
                                          0,
                                        )}
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Filters */}
                      <div className="p-6 border-b border-gray-200">
                        <div className="flex flex-wrap items-center gap-4">
                          {overviewView === "targets" ? (
                            <>
                              <Select defaultValue="all">
                                <SelectTrigger className="w-40">
                                  <SelectValue placeholder="Target Type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Types</SelectItem>
                                  <SelectItem value="water">Water</SelectItem>
                                  <SelectItem value="carbon">Carbon</SelectItem>
                                </SelectContent>
                              </Select>
                              <Select defaultValue="all-status">
                                <SelectTrigger className="w-40">
                                  <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all-status">
                                    All Status
                                  </SelectItem>
                                  <SelectItem value="on-track">
                                    On Track
                                  </SelectItem>
                                  <SelectItem value="off-track">
                                    Off Track
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </>
                          ) : (
                            <>
                              <Select defaultValue="all-regions">
                                <SelectTrigger className="w-40">
                                  <SelectValue placeholder="Region" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all-regions">
                                    All Regions
                                  </SelectItem>
                                  <SelectItem value="south-america">
                                    South America
                                  </SelectItem>
                                  <SelectItem value="north-america">
                                    North America
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <Select defaultValue="all-status">
                                <SelectTrigger className="w-40">
                                  <SelectValue placeholder="Site Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all-status">
                                    All Status
                                  </SelectItem>
                                  <SelectItem value="on-track">
                                    On Track
                                  </SelectItem>
                                  <SelectItem value="mixed">Mixed</SelectItem>
                                  <SelectItem value="off-track">
                                    Off Track
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <Select defaultValue="all-targets">
                                <SelectTrigger className="w-40">
                                  <SelectValue placeholder="Target Count" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all-targets">
                                    All Sites
                                  </SelectItem>
                                  <SelectItem value="with-targets">
                                    With Targets
                                  </SelectItem>
                                  <SelectItem value="no-targets">
                                    No Targets
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Table Content */}
                      <div className="overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              {overviewView === "targets" ? (
                                <>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Target Name
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Progress
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status AS OF TODAY
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Target Date
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <div className="flex items-center gap-1">
                                      <span>Scenarios</span>
                                      <div className="group relative">
                                        <Info className="h-3 w-3 text-gray-400 cursor-help" />
                                        <div className="absolute left-0 top-5 hidden group-hover:block bg-gray-900 text-white text-xs rounded p-2 w-48 z-10">
                                          Up to 5 scenarios can be created per
                                          target. Dots show active scenarios.
                                          Progress always reflects baseline
                                          scenario.
                                        </div>
                                      </div>
                                    </div>
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                  </th>
                                </>
                              ) : (
                                <>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Site Name
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Target Count
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Target Metrics
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Target Years
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Overall Status
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Site Manager
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                  </th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {overviewView === "sites" ? (
                              /* Sites View */
                              sitesData.map((site) => (
                                <tr key={site.id} className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Building2 className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          {site.name}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          {site.location} • {site.manager}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">
                                      {site.targetCount} targets
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {site.waterTargets}W •{" "}
                                      {site.carbonTargets}C
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">
                                      {site.targetMetrics.join(", ")}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {site.targetYears}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge
                                      className={
                                        site.statusColor === "green"
                                          ? "bg-green-100 text-green-800"
                                          : site.statusColor === "yellow"
                                            ? "bg-yellow-100 text-yellow-800"
                                            : "bg-red-100 text-red-800"
                                      }
                                    >
                                      {site.statusColor === "green" && (
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                      )}
                                      {site.statusColor === "yellow" && (
                                        <AlertTriangle className="h-3 w-3 mr-1" />
                                      )}
                                      {site.statusColor === "red" && (
                                        <AlertTriangle className="h-3 w-3 mr-1" />
                                      )}
                                      {site.overallStatus}
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {site.manager}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedSite(site.id)}
                                      >
                                        View Details
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            ) : selectedSite ? (
                              /* Site-specific targets */
                              getSiteTargets(selectedSite).map(
                                (target, index) => (
                                  <tr
                                    key={target.id}
                                    className="hover:bg-gray-50"
                                  >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        {target.id.includes("water") ? (
                                          <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                        ) : (
                                          <Leaf className="h-5 w-5 text-green-500 mr-3" />
                                        )}
                                        <div>
                                          <div className="text-sm font-medium text-gray-900">
                                            {target.name}
                                          </div>
                                          <div className="text-sm text-gray-500">
                                            Site-specific target for{" "}
                                            {getSiteDisplayName(selectedSite)}
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                          <div
                                            className={`h-2 rounded-full ${
                                              target.status === "On Track"
                                                ? "bg-green-500"
                                                : target.status ===
                                                    "Good Progress"
                                                  ? "bg-blue-500"
                                                  : "bg-red-500"
                                            }`}
                                            style={{
                                              width: `${target.progress}%`,
                                            }}
                                          ></div>
                                        </div>
                                        <span className="text-sm font-medium">
                                          {target.progress}%
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <Badge
                                        className={
                                          target.status === "On Track"
                                            ? "bg-green-100 text-green-800"
                                            : target.status === "Good Progress"
                                              ? "bg-blue-100 text-blue-800"
                                              : "bg-red-100 text-red-800"
                                        }
                                      >
                                        {target.status === "On Track" ? (
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                        ) : target.status ===
                                          "Good Progress" ? (
                                          <TrendingUp className="h-3 w-3 mr-1" />
                                        ) : (
                                          <AlertTriangle className="h-3 w-3 mr-1" />
                                        )}
                                        {target.status}
                                      </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                      {target.targetDate}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center gap-2">
                                        <div className="flex items-center space-x-1">
                                          <div className="flex space-x-1">
                                            {Array.from(
                                              { length: 5 },
                                              (_, i) => (
                                                <div
                                                  key={i}
                                                  className={`w-2 h-2 rounded-full ${
                                                    i <
                                                    getScenariosForTarget(
                                                      target.id,
                                                    ).length
                                                      ? "bg-blue-600"
                                                      : "bg-gray-300"
                                                  }`}
                                                />
                                              ),
                                            )}
                                          </div>
                                          <span className="text-xs text-gray-600 ml-1">
                                            {
                                              getScenariosForTarget(target.id)
                                                .length
                                            }
                                            /5
                                          </span>
                                        </div>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="h-6 px-2 text-xs"
                                          onClick={() => {
                                            // Set the correct target context before opening modal
                                            if (target.id.includes("water")) {
                                              setTargetType("water");
                                              setSelectedWaterTarget(target.id);
                                            } else if (
                                              target.id.includes("carbon")
                                            ) {
                                              setTargetType("carbon");
                                              setSelectedCarbonTarget(
                                                target.id,
                                              );
                                            }
                                            setIsComparisonModalOpen(true);
                                          }}
                                        >
                                          Compare
                                        </Button>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      <div className="flex items-center gap-2">
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button variant="outline" size="sm">
                                              View Scenarios
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent>
                                            {getScenariosForTarget(
                                              target.id,
                                            ).map((scenario) => (
                                              <DropdownMenuItem
                                                key={scenario.id}
                                                onClick={() =>
                                                  navigateToSpecificScenario(
                                                    target.id,
                                                    scenario.id,
                                                  )
                                                }
                                              >
                                                {scenario.name}
                                              </DropdownMenuItem>
                                            ))}
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                        <Button variant="ghost" size="sm">
                                          Edit
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                ),
                              )
                            ) : (
                              /* Company-wide targets */
                              <>
                                {/* Water Targets - Only shown when Water is selected */}
                                <tr className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          Water Efficiency
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          Reduce consumption by 85%
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                        <div
                                          className="bg-blue-500 h-2 rounded-full"
                                          style={{ width: "78%" }}
                                        ></div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        78%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge className="bg-green-100 text-green-800">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      On Track
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    2025
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center space-x-1">
                                        <div className="flex space-x-1">
                                          {Array.from({ length: 5 }, (_, i) => (
                                            <div
                                              key={i}
                                              className={`w-2 h-2 rounded-full ${
                                                i <
                                                getScenariosForTarget(
                                                  "water-efficiency",
                                                ).length
                                                  ? "bg-blue-600"
                                                  : "bg-gray-300"
                                              }`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-600 ml-1">
                                          {
                                            getScenariosForTarget(
                                              "water-efficiency",
                                            ).length
                                          }
                                          /5
                                        </span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                        onClick={() => {
                                          setTargetType("water");
                                          setSelectedWaterTarget(
                                            "water-efficiency",
                                          );
                                          setIsComparisonModalOpen(true);
                                        }}
                                      >
                                        Compare
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="outline" size="sm">
                                            View Scenarios
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                          {getScenariosForTarget(
                                            "water-efficiency",
                                          ).map((scenario) => (
                                            <DropdownMenuItem
                                              key={scenario.id}
                                              onClick={() =>
                                                navigateToSpecificScenario(
                                                  "water-efficiency",
                                                  scenario.id,
                                                )
                                              }
                                            >
                                              {scenario.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                      <Button variant="ghost" size="sm">
                                        Edit
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          Water Consumption Reduction
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          Reduce overall consumption by 80%
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                        <div
                                          className="bg-red-500 h-2 rounded-full"
                                          style={{ width: "65%" }}
                                        ></div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        65%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge className="bg-red-100 text-red-800">
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                      Off Track
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    2026
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center space-x-1">
                                        <div className="flex space-x-1">
                                          {Array.from({ length: 5 }, (_, i) => (
                                            <div
                                              key={i}
                                              className={`w-2 h-2 rounded-full ${
                                                i <
                                                getScenariosForTarget(
                                                  "water-consumption",
                                                ).length
                                                  ? "bg-blue-600"
                                                  : "bg-gray-300"
                                              }`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-600 ml-1">
                                          {
                                            getScenariosForTarget(
                                              "water-consumption",
                                            ).length
                                          }
                                          /5
                                        </span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                        onClick={() => {
                                          setTargetType("water");
                                          setSelectedWaterTarget(
                                            "water-consumption",
                                          );
                                          setIsComparisonModalOpen(true);
                                        }}
                                      >
                                        Compare
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="outline" size="sm">
                                            View Scenarios
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                          {getScenariosForTarget(
                                            "water-consumption",
                                          ).map((scenario) => (
                                            <DropdownMenuItem
                                              key={scenario.id}
                                              onClick={() =>
                                                navigateToSpecificScenario(
                                                  "water-consumption",
                                                  scenario.id,
                                                )
                                              }
                                            >
                                              {scenario.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                      <Button variant="ghost" size="sm">
                                        Edit
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          Net Zero Water
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          Achieve water neutrality
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                        <div
                                          className="bg-red-500 h-2 rounded-full"
                                          style={{ width: "45%" }}
                                        ></div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        45%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge className="bg-red-100 text-red-800">
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                      Off Track
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    2030
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center space-x-1">
                                        <div className="flex space-x-1">
                                          {Array.from({ length: 5 }, (_, i) => (
                                            <div
                                              key={i}
                                              className={`w-2 h-2 rounded-full ${
                                                i <
                                                getScenariosForTarget(
                                                  "net-zero-water",
                                                ).length
                                                  ? "bg-blue-600"
                                                  : "bg-gray-300"
                                              }`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-600 ml-1">
                                          {
                                            getScenariosForTarget(
                                              "net-zero-water",
                                            ).length
                                          }
                                          /5
                                        </span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                        onClick={() => {
                                          setTargetType("water");
                                          setSelectedWaterTarget(
                                            "net-zero-water",
                                          );
                                          setIsComparisonModalOpen(true);
                                        }}
                                      >
                                        Compare
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="outline" size="sm">
                                            View Scenarios
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                          {getScenariosForTarget(
                                            "net-zero-water",
                                          ).map((scenario) => (
                                            <DropdownMenuItem
                                              key={scenario.id}
                                              onClick={() =>
                                                navigateToSpecificScenario(
                                                  "net-zero-water",
                                                  scenario.id,
                                                )
                                              }
                                            >
                                              {scenario.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                      <Button variant="ghost" size="sm">
                                        Edit
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          Water Quality Improvement
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          Enhance water purity standards
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                        <div
                                          className="bg-blue-500 h-2 rounded-full"
                                          style={{ width: "88%" }}
                                        ></div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        88%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge className="bg-green-100 text-green-800">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      On Track
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    2025
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center space-x-1">
                                        <div className="flex space-x-1">
                                          {Array.from({ length: 5 }, (_, i) => (
                                            <div
                                              key={i}
                                              className={`w-2 h-2 rounded-full ${
                                                i <
                                                getScenariosForTarget(
                                                  "water-quality",
                                                ).length
                                                  ? "bg-blue-600"
                                                  : "bg-gray-300"
                                              }`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-600 ml-1">
                                          {
                                            getScenariosForTarget(
                                              "water-quality",
                                            ).length
                                          }
                                          /5
                                        </span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                        onClick={() => {
                                          setTargetType("water");
                                          setSelectedWaterTarget(
                                            "water-quality",
                                          );
                                          setIsComparisonModalOpen(true);
                                        }}
                                      >
                                        Compare
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="outline" size="sm">
                                            View Scenarios
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                          {getScenariosForTarget(
                                            "water-quality",
                                          ).map((scenario) => (
                                            <DropdownMenuItem
                                              key={scenario.id}
                                              onClick={() =>
                                                navigateToSpecificScenario(
                                                  "water-quality",
                                                  scenario.id,
                                                )
                                              }
                                            >
                                              {scenario.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                      <Button variant="ghost" size="sm">
                                        Edit
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                                <tr className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <Droplets className="h-5 w-5 text-blue-500 mr-3" />
                                      <div>
                                        <div className="text-sm font-medium text-gray-900">
                                          Rainwater Harvesting
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          Increase rainwater collection by 70%
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-3">
                                        <div
                                          className="bg-blue-500 h-2 rounded-full"
                                          style={{ width: "92%" }}
                                        ></div>
                                      </div>
                                      <span className="text-sm font-medium">
                                        92%
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge className="bg-green-100 text-green-800">
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      On Track
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    2024
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center space-x-1">
                                        <div className="flex space-x-1">
                                          {Array.from({ length: 5 }, (_, i) => (
                                            <div
                                              key={i}
                                              className={`w-2 h-2 rounded-full ${
                                                i <
                                                getScenariosForTarget(
                                                  "rainwater-harvesting",
                                                ).length
                                                  ? "bg-blue-600"
                                                  : "bg-gray-300"
                                              }`}
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-600 ml-1">
                                          {
                                            getScenariosForTarget(
                                              "rainwater-harvesting",
                                            ).length
                                          }
                                          /5
                                        </span>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                        onClick={() => {
                                          setTargetType("water");
                                          setSelectedWaterTarget(
                                            "rainwater-harvesting",
                                          );
                                          setIsComparisonModalOpen(true);
                                        }}
                                      >
                                        Compare
                                      </Button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center gap-2">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="outline" size="sm">
                                            View Scenarios
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                          {getScenariosForTarget(
                                            "rainwater-harvesting",
                                          ).map((scenario) => (
                                            <DropdownMenuItem
                                              key={scenario.id}
                                              onClick={() =>
                                                navigateToSpecificScenario(
                                                  "rainwater-harvesting",
                                                  scenario.id,
                                                )
                                              }
                                            >
                                              {scenario.name}
                                            </DropdownMenuItem>
                                          ))}
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                      <Button variant="ghost" size="sm">
                                        Edit
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              </>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* WUR Overview content */}
                {activeMainTab === "target-tracking" && activeSubSection === "wur-overview" && (
                  <div className="mt-3 w-full space-y-6">
                    {/* WUR Target Summary */}
                    <div className="bg-white rounded-lg border border-gray-200">
                      <div className="p-5 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="text-lg font-medium text-gray-900 mb-1">
                              Target details
                            </h2>
                            <p className="text-sm text-gray-600">
                              Water Use Ratio (WUR) target details and
                              consolidated scenario overview.
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2 hidden md:hidden"
                              onClick={() => setIsCompanyWURTargetFlowOpen(true)}
                            >
                              <span className="text-base">+</span>
                              Create Target
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Control panel */}
                      <div className="bg-gray-50 border-b border-gray-200 p-3 px-5">
                        <div className="flex items-center gap-2">
                          <TargetPicker
                            value={getCurrentSelectedTarget()}
                            onChange={(value) => {
                              setTargetType("water");
                              setCurrentSelectedTarget(value);
                              setSelectedScenario("baseline");
                            }}
                            options={[
                              { id: "water-use-ratio", name: "Reduce WUR 10% by 2030", metric: "Water Use Ratio (WUR)" },
                              { id: "water-efficiency", name: "Improve water efficiency", metric: "Water efficiency" },
                              { id: "discharges", name: "Reduce discharges 25%", metric: "Discharges" },
                            ]}
                          />
                          <div className="flex items-center w-full justify-end gap-2">
                            <Button
                              variant="ghost"
                              className="text-[#3F6EE8] font-medium h-10"
                              onClick={() => setIsEditTargetOpen(true)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              className="flex items-center gap-2 h-10 text-[#3F6EE8] font-medium"
                              onClick={() => {
                                console.log("Activity Log clicked");
                                setIsActivityLogModalOpen(true);
                              }}
                            >
                              <History className="h-4 w-4" />
                              Activity Log
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* WUR Target Details */}
                      <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                  <Droplets className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    Company WUR Target
                                  </p>
                                  <div className="flex items-center gap-1">
                                    <p className="text-2xl font-bold text-blue-600">
                                      2.5
                                    </p>
                                    <p className="text-xs text-gray-500">m³</p>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-100 rounded-lg">
                                  <Target className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    Target Year
                                  </p>
                                  <p className="text-2xl font-bold text-green-600">
                                    2030
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                  <Building2 className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    Sites with WUR
                                  </p>
                                  <p className="text-2xl font-bold text-purple-600">
                                    6/12
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Scenarios Overview */}
                        <div className="mt-6">
                          <div className="flex flex-row justify-start items-center gap-3 mb-3">
                            <h3 className="text-md font-medium text-gray-900 w-auto flex-grow-0">Company Scenarios</h3>
                            <span className="text-gray-400 w-auto flex-grow-1">3 out of 5 created</span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center gap-2"
                              onClick={() => setIsComparisonModalOpen(true)}
                            >
                              <span className="text-lg leading-3">⦷</span>
                              Compare Scenarios
                            </Button>
                          </div>
                          <Carousel className="-mx-2" opts={{ align: "start" }}>
                            <CarouselContent>
                              <CarouselItem className="px-2 basis-auto">
                                <Card className="w-[280px]">
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-start justify-end">
                                        <div className="flex flex-col w-full">
                                          <h4 className="font-medium text-gray-900">Baseline</h4>
                                          <span className="text-gray-400 font-medium text-xs">This is your current situation</span>
                                        </div>
                                        <Badge className="bg-red-100 text-red-700 border-red-200 w-auto flex-grow-0">Off track</Badge>
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                          <span className="text-gray-600">Cost per m3:</span>
                                          <span className="font-medium">$125/m³</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => {
                                          setSelectedScenario("baseline");
                                          setActiveSubSection("target-scenarios");
                                        }}
                                      >
                                        View Scenario
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              </CarouselItem>

                              <CarouselItem className="px-2 basis-auto">
                                <Card className="w-[280px]">
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-gray-900">Aggressive</h4>
                                        <Badge className="bg-green-100 text-green-800 border-green-200">On Track</Badge>
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                          <span className="text-gray-600">Cost per m3:</span>
                                          <span className="font-medium">$89/m³</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => {
                                          setSelectedScenario("aggressive");
                                          setActiveSubSection("target-scenarios");
                                        }}
                                      >
                                        View Scenario
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              </CarouselItem>

                              <CarouselItem className="px-2 basis-auto">
                                <Card className="w-[280px]">
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-gray-900">Conservative</h4>
                                        <Badge className="bg-green-100 text-green-800 border-green-200">On Track</Badge>
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                          <span className="text-gray-600">Cost per m3:</span>
                                          <span className="font-medium">$156/m³</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => {
                                          setSelectedScenario("conservative");
                                          setActiveSubSection("target-scenarios");
                                        }}
                                      >
                                        View Scenario
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              </CarouselItem>

                              {/* Placeholder examples to show 5 cards in carousel */}
                              <CarouselItem className="px-2 basis-auto">
                                <Card className="w-[280px]">
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-gray-900">Phased</h4>
                                        <Badge className="bg-gray-100 text-gray-700 border-gray-200">Draft</Badge>
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                          <span className="text-gray-600">Cost per m3:</span>
                                          <span className="font-medium">—</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => {
                                          setSelectedScenario("phased");
                                          setActiveSubSection("target-scenarios");
                                        }}
                                      >
                                        View Scenario
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              </CarouselItem>

                              <CarouselItem className="px-2 basis-auto">
                                <Card className="w-[280px]">
                                  <CardContent className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-medium text-gray-900">Emergency</h4>
                                        <Badge className="bg-gray-100 text-gray-700 border-gray-200">Draft</Badge>
                                      </div>
                                      <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                          <span className="text-gray-600">Cost per m3:</span>
                                          <span className="font-medium">—</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => {
                                          setSelectedScenario("emergency");
                                          setActiveSubSection("target-scenarios");
                                        }}
                                      >
                                        View Scenario
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              </CarouselItem>
                            </CarouselContent>
                            <CarouselPrevious />
                            <CarouselNext />
                          </Carousel>
                        </div>

                      </div>
                    </div>

                    {/* Site-Level Breakdown Table */}
                    <div className="bg-white rounded-lg border border-gray-200">
                      <div className="p-5 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="text-lg font-medium text-gray-900 mb-1">
                              Site-Level WUR Breakdown
                            </h2>
                            <p className="text-sm text-gray-600">
                              Track WUR target implementation and progress
                              across all facilities.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="text-left py-3 px-6 font-medium text-gray-600">
                                Site Name
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Target Created
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Status
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Target Value
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Target Year
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Baseline Value
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Baseline Year
                              </th>
                              <th className="text-left py-3 px-4 font-medium text-gray-600">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    ARG - Buenos Aires
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  On Track
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.5 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">4.2 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4 flex gap-3">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Brasil - Rio
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                                  At Risk
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.8 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">5.1 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Rio de Janeiro
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  On Track
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.3 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">3.8 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    São Paulo
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  On Track
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.2 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">3.9 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Lima
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  Off Track
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.7 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">6.2 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Bogotá
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  Yes
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                  On Track
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="font-medium">2.4 m³</span>
                              </td>
                              <td className="py-4 px-4">2030</td>
                              <td className="py-4 px-4">4.1 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs px-2 py-1"
                                >
                                  Go to site profile
                                </Button>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Monterrey
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  No
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                                  N/A
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">7.1 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                                    onClick={() => setIsWURCalculatorOpen(true)}
                                  >
                                    + Create Target
                                  </Button>
                                </div>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    ARG - Mendoza
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  No
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                                  N/A
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">5.8 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                                    onClick={() => setIsWURCalculatorOpen(true)}
                                  >
                                    + Create Target
                                  </Button>
                                </div>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Mexico City
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  No
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                                  N/A
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">6.5 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                                    onClick={() => setIsWURCalculatorOpen(true)}
                                  >
                                    + Create Target
                                  </Button>
                                </div>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Santiago
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  No
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                                  N/A
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">8.2 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                                    onClick={() => setIsWURCalculatorOpen(true)}
                                  >
                                    + Create Target
                                  </Button>
                                </div>
                              </td>
                            </tr>

                            <tr className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <Building2 className="h-4 w-4 text-gray-400" />
                                  <span className="font-medium text-gray-900">
                                    Caracas
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  No
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <Badge className="bg-gray-100 text-gray-600 border-gray-200">
                                  N/A
                                </Badge>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-gray-400">-</span>
                              </td>
                              <td className="py-4 px-4">9.1 m³</td>
                              <td className="py-4 px-4">2024</td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                                    onClick={() => setIsWURCalculatorOpen(true)}
                                  >
                                  + Create Target
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* Target Scenarios content */}
                {activeSubSection === "target-scenarios" && (
                  <div className="mt-3 w-full space-y-6">
                    {/* Metric Switcher - Only show for Target tracking op2 */}
                    {activeMainTab === "target-tracking-op2" && (
                      <MetricSwitcher
                        onConfigureThresholds={() => setIsThresholdConfigOpen(true)}
                      />
                    )}

                    <div className="bg-white rounded-lg border border-gray-200">
                      {/* Header */}
                      <div className="p-5 border-b border-gray-200">
                        <div className={`flex items-center justify-between ${activeMainTab === "target-tracking-op2" ? "gap-3" : ""}`}>
                          <div className="flex-1">
                            <h2 className="text-lg font-medium text-gray-900 mb-1">
                              {selectedSite
                                ? "Site-Level Target Scenarios"
                                : "Target Scenarios"}
                            </h2>
                            <p className="text-sm text-gray-600">
                              {selectedSite
                                ? `Create, manage, and compare different scenarios for achieving targets at ${getSiteDisplayName(selectedSite)}.`
                                : "Create, manage, and compare different scenarios for achieving your targets."}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {/* Control Panel */}
                        <div>
                          <div className="bg-gray-50 border-b border-gray-200 mt-0 p-3 px-5">
                            <div className="flex gap-3 flex-row">
                              {/* Target Selection */}
  <div className={`flex items-center gap-2 ${activeMainTab === "target-tracking-op2" ? "w-full flex-grow-0" : ""}`}>
    <TargetPicker
      value={getCurrentSelectedTarget()}
      onChange={(value) => {
        setTargetType("water");
        setCurrentSelectedTarget(value);
        setSelectedScenario("baseline");
      }}
      options={[
        { id: "water-use-ratio", name: "Reduce WUR 10% by 2030", metric: "Water Use Ratio (WUR)" },
        { id: "water-efficiency", name: "Improve water efficiency", metric: "Water efficiency" },
        { id: "discharges", name: "Reduce discharges 25%", metric: "Discharges" },
      ]}
    />
  </div>

                              {/* Scenario Selection */}
                              <div className={`flex items-center gap-2 ${activeMainTab === "target-tracking-op2" ? "w-full flex-grow-0" : ""}`}>
                                <span className={`text-xs text-gray-500 ${activeMainTab === "target-tracking-op2" ? "w-auto flex-grow-0" : ""}`}>
                                  {activeMainTab === "target-tracking-op2" ? "Currently on:" : "Scenario:"}
                                </span>
                                <Select
                                  value={selectedScenario}
                                  onValueChange={setSelectedScenario}
                                >
                                  <SelectTrigger className="min-w-[200px] bg-sky-50/70 border-sky-200 rounded-md px-3 py-2 h-auto text-left">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getCurrentScenarios().map((scenario) => (
                                      <SelectItem
                                        key={scenario.id}
                                        value={scenario.id}
                                      >
                                        {scenario.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* Empty space for layout */}
                              <div className="flex items-center gap-2 justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-9 px-3 text-[rgba(42,43,45,1)]"
                                  onClick={() => {
                                    setIsEditingScenario(true);
                                    setIsScenarioBuilderOpen(true);
                                  }}
                                >
                                  Edit
                                </Button>
                              </div>
                              <Button
                                variant="outline"
                                className="flex items-center gap-2 h-10"
                                onClick={() => setIsComparisonModalOpen(true)}
                              >
                                Compare
                              </Button>
                              <Button
                                className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2"
                                onClick={() => {
                                  setIsEditingScenario(false);
                                  setIsScenarioBuilderOpen(true);
                                }}
                              >
                                <span className="text-base">+</span>
                                Create new
                              </Button>
                            </div>
                          </div>
                          <div>
                            {/* Scenario Header */}
                            <div className="flex items-center justify-between pt-5 px-5">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    selectedScenario === "baseline"
                                      ? "bg-blue-600"
                                      : selectedScenario.includes(
                                            "aggressive",
                                          ) ||
                                          selectedScenario.includes("emergency")
                                        ? "bg-red-500"
                                        : selectedScenario.includes(
                                              "conservative",
                                            ) ||
                                            selectedScenario.includes("phased")
                                          ? "bg-green-500"
                                          : selectedScenario.includes(
                                                "custom",
                                              ) ||
                                              selectedScenario.includes(
                                                "innovation",
                                              )
                                            ? "bg-purple-500"
                                            : "bg-orange-500"
                                  }`}
                                ></div>
                                <div className="flex flex-row gap-3 justify-start items-center">
                                  <h3 className="text-lg font-medium text-gray-900">
                                    {getCurrentScenarios().find(
                                      (s) => s.id === selectedScenario,
                                    )?.name || "Baseline"}
                                  </h3>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {activeMainTab === "target-tracking-op2"
                                      ? "This is your actual situation progress against the target without additional projects"
                                      : (getCurrentScenarios().find(
                                          (s) => s.id === selectedScenario,
                                        )?.description || "Current situation without additional projects")
                                    }
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Info Banner - Only show for baseline scenario */}
                            {selectedScenario === "baseline" && (
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4 mx-5">
                                <div className="flex items-start gap-3">
                                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                  <div className="text-sm text-blue-800">
                                    <p className="font-medium mb-2">
                                      This scenario reflects the current
                                      baseline projection without any additional
                                      projects. It excludes the following
                                      criteria to ensure relevant and accurate
                                      data:
                                    </p>
                                    <ul className="list-disc list-inside space-y-1">
                                      <li>
                                        <strong>
                                          <span className="text-blue-700">
                                            Inactive Projects
                                          </span>
                                        </strong>
                                        <span>
                                          <span className="text-blue-700">
                                            &nbsp;or projects in the following
                                            phases: Draft, Cancelled, Not
                                            Approved, Archived
                                          </span>
                                        </span>
                                      </li>
                                      <li>
                                        <strong>
                                          <span className="text-blue-700">
                                            Projects starting on or before
                                            December 31st of the last reported
                                            year:
                                          </span>
                                        </strong>
                                        <span>
                                          <span className="text-blue-700">
                                            Any project scheduled to begin on or
                                            before this date is not included.
                                          </span>{" "}
                                          are excluded.
                                        </span>
                                      </li>
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            )}

                            {(() => {
                              const activeScenario = getCurrentScenarios().find(
                                (s) => s.id === selectedScenario,
                              ) as any;

                              if (
                                !activeScenario ||
                                activeScenario.source !== "site-scenarios"
                              ) {
                                return null;
                              }

                              const provenanceBySite = new Map<
                                string,
                                {
                                  siteName: string;
                                  scenarioName: string;
                                  siteScenarioId: string;
                                }
                              >();

                              for (const p of (activeScenario.projects || []) as any[]) {
                                const prov = p?.provenance;
                                if (!prov?.siteId) continue;
                                if (provenanceBySite.has(prov.siteId)) continue;
                                provenanceBySite.set(prov.siteId, {
                                  siteName: prov.siteName || prov.siteId,
                                  scenarioName: prov.siteScenarioName || prov.siteScenarioId,
                                  siteScenarioId: prov.siteScenarioId,
                                });
                              }

                              const provenanceItems = Array.from(
                                provenanceBySite.values(),
                              );

                              return (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4 mx-5">
                                  <div className="flex items-start gap-3">
                                    <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <div className="text-sm text-blue-900 w-full">
                                      <div className="font-medium">
                                        Live-linked consolidated scenario
                                      </div>
                                      <div className="text-blue-800 mt-1">
                                        Projects are pulled from the selected child site scenarios and stay in sync automatically.
                                      </div>

                                      {provenanceItems.length > 0 && (
                                        <div className="mt-3">
                                          <div className="text-xs font-semibold text-blue-900 uppercase tracking-wide">
                                            Selected child scenarios
                                          </div>
                                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            {provenanceItems.map((item) => (
                                              <div
                                                key={item.siteScenarioId}
                                                className="rounded-md border border-blue-200 bg-white px-3 py-2"
                                              >
                                                <div className="text-xs text-gray-500">
                                                  {item.siteName}
                                                </div>
                                                <div className="text-sm font-medium text-gray-900">
                                                  {item.scenarioName}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                        <ScenarioImpact />
                        <TargetEvolutionChart />
                        <TargetProjectsTable
                          currentScenario={{
                            id: selectedScenario,
                            name:
                              getCurrentScenarios().find(
                                (s) => s.id === selectedScenario,
                              )?.name || "Baseline",
                            isBaseline: selectedScenario === "baseline",
                            projects: getCurrentScenarios().find(
                              (s) => s.id === selectedScenario,
                            )?.projects,
                          }}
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
                    </div>

                  </div>
                )}

                {/* Project Database content */}
                {activeSubSection === "project-database" && (
                  <div className="mt-3 w-full">
                    <div className="bg-white rounded-lg border border-gray-200">
                      {/* Header */}
                      <div className="p-5 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h2 className="text-lg font-medium text-gray-900 mb-1">
                              {selectedSite
                                ? "Site-Level Project Database"
                                : "Project Database"}
                            </h2>
                            <p className="text-sm text-gray-600 mb-4">
                              {selectedSite
                                ? `Explore and manage water and carbon projects for ${getSiteDisplayName(selectedSite)}. Find project opportunities and track implementation progress at this site.`
                                : "Explore and manage water and carbon projects across all facilities. Find project opportunities and track implementation progress."}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            {selectedSite && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2"
                              >
                                <Zap className="h-4 w-4" />
                                Quick Actions
                              </Button>
                            )}
                            <Button className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2">
                              <span className="text-base">+</span>
                              Add Project
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="py-5">
                        <ProjectsDatabase />
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {/* Scenario Comparison Modal */}
        <ScenarioComparison
          isOpen={isComparisonModalOpen}
          onClose={() => setIsComparisonModalOpen(false)}
          targetType={targetType}
          currentTargetId={getCurrentSelectedTarget()}
          availableScenarios={getScenariosForTarget(getCurrentSelectedTarget())}
        />

        {/* Scenario Builder Modal */}
        <ScenarioBuilder
          isOpen={isScenarioBuilderOpen}
          onClose={() => {
            setIsScenarioBuilderOpen(false);
            setIsEditingScenario(false);
          }}
          targetName={getCurrentTargetName()}
          editingScenario={
            isEditingScenario ? getCurrentScenarioData() : undefined
          }
          isCompanyPerspective={perspective === "company"}
          onSave={(scenario) => {
            const currentTargetId = getCurrentSelectedTarget();

            const formatDisplayDate = (date = new Date()) =>
              date.toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
              });

            const now = new Date();
            const scenarioId =
              isEditingScenario && scenario?.id
                ? scenario.id
                : `custom_${now.getTime()}`;

            const nextScenarioRecord = {
              id: scenarioId,
              name: scenario.name,
              description: scenario.description,
              status: "Draft",
              createdDate: formatDisplayDate(now),
              lastModified: formatDisplayDate(now),
              source: scenario.source,
              liveLink: scenario.liveLink,
              selectedProjects: scenario.selectedProjects,
              selectedSiteScenarios: scenario.selectedSiteScenarios,
              selectedSiteScenariosBySite: scenario.selectedSiteScenariosBySite,
              metrics: scenario.metrics,
              projects: scenario.projects,
            };

            setCustomScenariosByTarget((prev) => {
              const existing = prev[currentTargetId] || [];
              const idx = existing.findIndex((s) => s.id === scenarioId);
              const updated =
                idx === -1
                  ? [...existing, nextScenarioRecord]
                  : existing.map((s, i) =>
                      i === idx ? { ...s, ...nextScenarioRecord } : s,
                    );

              return {
                ...prev,
                [currentTargetId]: updated,
              };
            });

            setSelectedScenario(scenarioId);
            setActiveSubSection("target-scenarios");
            setIsScenarioBuilderOpen(false);
            setIsEditingScenario(false);
          }}
        />

        {/* WUR Target Calculator Modal */}
        <WURTargetCalculator
          isOpen={isWURCalculatorOpen}
          onClose={() => setIsWURCalculatorOpen(false)}
          onSave={(wurData) => {
            console.log("Saving WUR Target:", wurData);
            // Here you would save the WUR target data to your data store
            setIsWURCalculatorOpen(false);
          }}
        />

        {/* Company-Wide WUR Target Flow Modal */}
        <CompanyWURTargetFlow
          isOpen={isCompanyWURTargetFlowOpen}
          onClose={() => setIsCompanyWURTargetFlowOpen(false)}
          onSave={(targetData) => {
            console.log("Saving Company WUR Target:", targetData);
            // Here you would save the company-wide target data to your data store
            setIsCompanyWURTargetFlowOpen(false);
          }}
        />

        {/* Project Creation Wizard */}
        <ProjectCreationWizard
          isOpen={isProjectWizardOpen}
          onClose={() => setIsProjectWizardOpen(false)}
          siteName={
            selectedSite
              ? getSiteDisplayName(selectedSite)
              : "Company Level"
          }
        />

        {/* Edit Target Panel */}
        <EditTargetPanel
          isOpen={isEditTargetOpen}
          onClose={() => setIsEditTargetOpen(false)}
          suggestedValue={wurBannerData.companyWurProposed}
          showWurBanner={showWurBanner}
          wurBannerData={wurBannerData}
          userCanEditCompanyTargets={userCanEditCompanyTargets}
          onWurReviewUpdate={handleWurReviewUpdate}
          onWurBannerDismiss={handleWurBannerDismiss}
          onWurAutoUpdateToggle={handleWurAutoUpdateToggle}
        />

        {/* Site Breakdown Modal */}
        <SiteBreakdownModal
          isOpen={isSiteBreakdownOpen}
          onClose={() => setIsSiteBreakdownOpen(false)}
        />

        {/* Threshold Config Modal */}
        <ThresholdConfigModal
          isOpen={isThresholdConfigOpen}
          onClose={() => setIsThresholdConfigOpen(false)}
        />

        {/* WUR Update Modal */}
        <WurUpdateModal
          isOpen={showWurModal}
          onClose={() => setShowWurModal(false)}
          data={wurBannerData}
          onApplyUpdate={handleWurUpdateApply}
        />

        {/* Activity Log Modal (Alternative UX for A/B Testing) */}
        <ActivityLogModal
          isOpen={isActivityLogModalOpen}
          onClose={() => setIsActivityLogModalOpen(false)}
        />
    </div>
  );
}
