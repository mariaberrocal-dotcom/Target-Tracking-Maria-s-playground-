import { useState } from "react";
import {
  Target,
  TrendingUp,
  Plus,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Droplets,
  BarChart3,
  Calendar,
  User,
  MapPin,
  Zap,
  Leaf,
  Info,
  Upload,
  MoreVertical,
  GitCompare,
  Edit,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSite } from "@/contexts/SiteContext";
import { SiteManagerModals } from "@/components/SiteManagerModals";
import { ScenarioImpact } from "@/components/TargetScenariosMetrics";
import { TargetEvolutionChart } from "@/components/TargetEvolutionChart";
import { TargetProjectsTable } from "@/components/TargetProjectsTable";
import { ProjectsDatabase } from "@/components/ProjectsDatabase";
import { ProjectCreationWizard } from "@/components/ProjectCreationWizard";
import { ActionableInsights } from "@/components/ActionableInsights";

export function SiteManagerView() {
  const { selectedSite, getSiteInfo } = useSite();
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("targets");
  const [selectedTargetFilter, setSelectedTargetFilter] = useState<string | null>(null);
  const [isProjectWizardOpen, setIsProjectWizardOpen] = useState(false);

  const handleViewDetails = (targetType: string) => {
    setSelectedTargetFilter(targetType);
    setActiveTab("target-scenarios");
  };

  const handleTargetAction = (action: string, targetType: string) => {
    switch (action) {
      case "compare":
        setActiveModal("compare-scenarios");
        break;
      case "edit":
        setActiveModal("edit-target");
        break;
      case "delete":
        setActiveModal("delete-target");
        break;
    }
  };

  if (!selectedSite) return null;

  const siteInfo = getSiteInfo(selectedSite);
  if (!siteInfo) return null;

  return (
    <div className="flex flex-col w-full max-w-6xl mx-auto p-6 justify-center items-start">
      {/* Site Header */}
      <div className="rounded-lg mb-6 w-full border border-none border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <MapPin className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {siteInfo.name}
              </h1>
              <p className="text-gray-600">{siteInfo.location}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex self-center bg-opacity-48 bg-[#e8eef7] rounded-lg gap-2 overflow-hidden p-2 w-full">
        <button
          onClick={() => setActiveTab("targets")}
          className={`self-center rounded px-3 py-1 text-xs font-medium text-gray-700 overflow-hidden ${
            activeTab === "targets" ? "bg-white" : "bg-transparent"
          }`}
        >
          Target overview
        </button>
        <button
          onClick={() => setActiveTab("wur-overview")}
          className={`self-center rounded px-3 py-1 text-xs font-medium text-gray-700 overflow-hidden ${
            activeTab === "wur-overview" ? "bg-white" : "bg-transparent"
          }`}
        >
          WUR overview
        </button>
        <button
          onClick={() => setActiveTab("target-scenarios")}
          className={`self-center rounded px-3 py-1 text-xs font-medium text-gray-700 overflow-hidden ${
            activeTab === "target-scenarios" ? "bg-white" : "bg-transparent"
          }`}
        >
          Target scenarios
        </button>
        <button
          onClick={() => setActiveTab("project-database")}
          className={`self-center rounded px-3 py-1 text-xs font-medium text-gray-700 overflow-hidden ${
            activeTab === "project-database" ? "bg-white" : "bg-transparent"
          }`}
        >
          Project database
        </button>
      </nav>

      {/* Conditional Content Based on Active Tab */}
      {activeTab === "targets" && (
        <div className="mt-3 w-full">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-1">
                    Target Dashboard
                  </h2>
                  <p className="text-sm text-gray-600">
                    View of all targets and their status
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2 h-10"
                  >
                    <span className="text-base">+</span>
                    New Target
                  </Button>
                </div>
              </div>
            </div>

            {/* Target Metrics */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Water Use Ratio */}
                <Card className="relative">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Water Use Ratio</span>
                      </div>
                      <Badge className="bg-red-100 text-red-800 border-red-200">
                        Off track
                      </Badge>
                    </div>
                    <div className="mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[28px] font-bold text-gray-900">2,800.00</span>
                        <span className="text-sm text-gray-500">m³ by 2030</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-semibold">Current: </span><span className="font-medium">1,800.00</span> m³
                      </p>
                    </div>
                    <div className="space-y-2 mb-1">
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: "90%" }}></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#96979f]">90% progress towards target</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-[#3F6EE8] hover:text-[#345FD4]"
                        onClick={() => handleViewDetails("Water Use Ratio")}
                      >
                        View details →
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                          >
                            <MoreVertical className="h-4 w-4 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleTargetAction("compare", "Water Use Ratio")}>
                            <GitCompare className="mr-2 h-4 w-4" />
                            Compare scenarios
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTargetAction("edit", "Water Use Ratio")}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleTargetAction("delete", "Water Use Ratio")}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete target
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>

                {/* Water Efficiency */}
                <Card className="relative">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Water Efficiency</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        On track
                      </Badge>
                    </div>
                    <div className="mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[28px] font-bold text-gray-900">34,823.00</span>
                        <span className="text-sm text-gray-500">m³ by 2030</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-semibold">Current: </span><span className="font-medium">33,458.00</span> m³
                      </p>
                    </div>
                    <div className="space-y-2 mb-1">
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: "95%" }}></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#96979f]">95% progress towards target</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-[#3F6EE8] hover:text-[#345FD4]"
                        onClick={() => handleViewDetails("Water Efficiency")}
                      >
                        View details →
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                          >
                            <MoreVertical className="h-4 w-4 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleTargetAction("compare", "Water Efficiency")}>
                            <GitCompare className="mr-2 h-4 w-4" />
                            Compare scenarios
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTargetAction("edit", "Water Efficiency")}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleTargetAction("delete", "Water Efficiency")}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete target
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>

                {/* Water Consumption */}
                <Card className="relative">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Water Consumption</span>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        On track
                      </Badge>
                    </div>
                    <div className="mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[28px] font-bold text-gray-900">453,400</span>
                        <span className="text-sm text-gray-500">m³ by 2030</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-semibold">Current: </span><span className="font-medium">342,458</span> m³
                      </p>
                    </div>
                    <div className="space-y-2 mb-1">
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: "75%" }}></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#96979f]">75% progress towards target</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-[#3F6EE8] hover:text-[#345FD4]"
                        onClick={() => handleViewDetails("Water Consumption")}
                      >
                        View details →
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                          >
                            <MoreVertical className="h-4 w-4 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleTargetAction("compare", "Water Consumption")}>
                            <GitCompare className="mr-2 h-4 w-4" />
                            Compare scenarios
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTargetAction("edit", "Water Consumption")}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleTargetAction("delete", "Water Consumption")}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete target
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Actionable Insights */}
          <ActionableInsights
            context="target-overview"
            onOpenScenarioSimulator={() => setActiveModal("create-scenario")}
            onEditProductionProjections={() => setActiveModal("edit-target")}
            onCreateNewProject={() => setIsProjectWizardOpen(true)}
            onTestDryScenario={() => setActiveModal("create-scenario")}
            onViewSiteLogs={() => setActiveTab("project-database")}
            onAdjustUsagePlan={() => setActiveModal("edit-target")}
          />

        </div>
      )}

      {/* WUR Overview Content */}
      {activeTab === "wur-overview" && (
        <div className="mt-3 w-full">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900 mb-1">
                    WUR Dashboard
                  </h2>
                  <p className="text-sm text-gray-600">
                    Water Use Ratio target and status
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2 h-10"
                  >
                    <span className="text-base">+</span>
                    New Target
                  </Button>
                </div>
              </div>
            </div>

            {/* Target Metrics */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-1 gap-5">
                {/* Water Use Ratio */}
                <Card className="relative">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Water Use Ratio</span>
                      </div>
                      <Badge className="bg-red-100 text-red-800 border-red-200">
                        Off track
                      </Badge>
                    </div>
                    <div className="mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-[28px] font-bold text-gray-900">2,800.00</span>
                        <span className="text-sm text-gray-500">m³ by 2030</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-semibold">Current: </span><span className="font-medium">1,800.00</span> m³
                      </p>
                    </div>
                    <div className="space-y-2 mb-1">
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-red-500 h-2 rounded-full" style={{ width: "90%" }}></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#96979f]">90% progress towards target</span>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-[#3F6EE8] hover:text-[#345FD4]"
                        onClick={() => handleViewDetails("Water Use Ratio")}
                      >
                        View details →
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 bg-white hover:bg-gray-100"
                          >
                            <MoreVertical className="h-4 w-4 text-gray-600" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleTargetAction("compare", "Water Use Ratio")}>
                            <GitCompare className="mr-2 h-4 w-4" />
                            Compare scenarios
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTargetAction("edit", "Water Use Ratio")}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleTargetAction("delete", "Water Use Ratio")}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete target
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Actionable Insights */}
          <ActionableInsights
            context="target-overview"
            onOpenScenarioSimulator={() => setActiveModal("create-scenario")}
            onEditProductionProjections={() => setActiveModal("edit-target")}
            onCreateNewProject={() => setIsProjectWizardOpen(true)}
            onTestDryScenario={() => setActiveModal("create-scenario")}
            onViewSiteLogs={() => setActiveTab("project-database")}
            onAdjustUsagePlan={() => setActiveModal("edit-target")}
          />

        </div>
      )}

      {/* Target Scenarios Content */}
      {activeTab === "target-scenarios" && (
        <div className="mt-3 w-full">
          <div className="bg-white rounded-lg border border-gray-200">
            {/* Header */}
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h2 className="text-lg font-medium text-gray-900 mb-1">
                    Site-Level Target Scenarios
                  </h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Create, manage, and compare different scenarios for achieving targets at {selectedSite ? getSiteInfo(selectedSite)?.name : "this site"}.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 h-10"
                    onClick={() => setActiveModal("compare-scenarios")}
                  >
                    <span className="text-xl leading-3 font-normal">⦷</span>
                    Compare Scenarios
                  </Button>
                  <Button
                    className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2"
                    onClick={() => setActiveModal("create-scenario")}
                  >
                    <span className="text-base">+</span>
                    Create Scenario
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Control Panel */}
              <div>
                <div className="bg-gray-50 border-b border-gray-200 mt-0 p-5">
                  <div className="flex gap-4 flex-row">
                    {/* Target Selection */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">
                        Target:
                      </span>
                      <select className="w-48 border border-[#35a1c9] rounded px-3 py-1 text-sm">
                        <option>Water Efficiency</option>
                        <option>Carbon Reduction</option>
                        <option>Quality Standards</option>
                      </select>
                    </div>

                    {/* Scenario Selection */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">
                        Scenario:
                      </span>
                      <select className="w-48 border border-[#35a1c9] rounded px-3 py-1 text-sm">
                        <option>Baseline</option>
                        <option>Conservative</option>
                        <option>Aggressive</option>
                        <option>Innovation</option>
                      </select>
                    </div>

                    {/* Empty space for layout */}
                    <div className="flex items-center gap-2 w-full justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveModal("edit-scenario")}
                      >
                        Edit Scenario
                      </Button>
                    </div>
                  </div>
                </div>
                <div>
                  {/* Scenario Header */}
                  <div className="flex items-center justify-between pt-5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                      <div className="flex flex-row gap-3 justify-start items-center">
                        <h3 className="text-lg font-medium text-gray-900">
                          Baseline
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Current situation without additional projects
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Info Banner - Only show for baseline scenario */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4 mx-5">
                    <div className="flex items-start gap-3">
                      <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium mb-2">
                          This scenario reflects the current baseline projection without any additional projects.
                        </p>
                        <p>
                          The projections are calculated using the existing infrastructure and operational plans.
                          For alternative scenarios with project interventions, create new scenarios above.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Scenario Components */}
                  <div className="p-5 space-y-6">
                    <ScenarioImpact />
                    <TargetEvolutionChart />
                    <TargetProjectsTable
                      currentScenario={{
                        id: "baseline",
                        name: "Baseline",
                        isBaseline: true
                      }}
                      onEditScenario={() => setActiveModal("edit-scenario")}
                      onAddSimulatedProject={() => setActiveModal("add-simulated-project")}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Database Content */}
      {activeTab === "project-database" && (
        <div className="mt-3 w-full">
          <div className="bg-white rounded-lg border border-gray-200">
            {/* Header */}
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-between w-auto self-center gap-1">
                <div className="flex-1 w-auto">
                  <h2 className="text-lg font-medium text-gray-900">
                    Site-Level Project Database
                  </h2>
                  <p className="text-sm text-gray-600">
                    This is the list of all the projects for&nbsp;{selectedSite ? getSiteInfo(selectedSite)?.name : "this site"}
                  </p>
                </div>
                <div className="flex items-center gap-3 w-[10%]">
                  <Button
                    className="bg-[#3F6EE8] hover:bg-[#345FD4] flex items-center gap-2 h-10"
                    onClick={() => setIsProjectWizardOpen(true)}
                  >
                    <span className="text-base">+</span>
                    Add Project
                  </Button>
                </div>
              </div>
            </div>

            {/* Project Database Component */}
            <div className="py-5">
              <ProjectsDatabase initialSite={siteInfo.name} />
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <SiteManagerModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
      />

      {/* Project Creation Wizard */}
      <ProjectCreationWizard
        isOpen={isProjectWizardOpen}
        onClose={() => setIsProjectWizardOpen(false)}
        siteName={siteInfo.name}
      />
    </div>
  );
}
