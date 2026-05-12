import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Info, Edit, Trash2 } from "lucide-react";
import { ProjectTagBadge } from "./ProjectTagBadge";
import { parseCapexValue, calculateProjectTag } from "@/utils/projectTagging";
import { useProjectTagging } from "@/contexts/ProjectTaggingContext";

interface Scenario {
  id: string;
  name: string;
  color: string;
  lineStyle: "solid" | "dashed";
}

interface TargetTableProps {
  selectedScenarios?: Scenario[];
  targetType?: "water" | "carbon";
}

// Generate project data based on selected scenarios
const generateProjectData = (
  scenarios: Scenario[],
  targetType: "water" | "carbon",
) => {
  const unit = targetType === "water" ? "m³" : "tCO₂e";

  return scenarios.map((scenario, index) => {
    // Generate different data based on scenario type
    let projectData;

    switch (scenario.id) {
      case "baseline":
        projectData = {
          projectName: "Water efficiency improvement",
          siteRelated: "ABS - Newcastle",
          projectPhase: "Proposed",
          projectImpact: "10,000",
          capex: "10,000",
          yearlyOpex: "10,000",
          perUnitCost: "100",
          waterBenefitRatio: "10",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "blue",
        };
        break;
      case "aggressive":
        projectData = {
          projectName: "Wastewater treatment plant development",
          siteRelated: "BRA - Rio",
          projectPhase: "Active project",
          projectImpact: "15,000",
          capex: "15,000",
          yearlyOpex: "15,000",
          perUnitCost: "150",
          waterBenefitRatio: "15",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "green",
        };
        break;
      case "conservative":
        projectData = {
          projectName: "Improved water efficiency",
          siteRelated: "ABS - Newcastle",
          projectPhase: "Active project",
          projectImpact: "12,000",
          capex: "12,000",
          yearlyOpex: "12,000",
          perUnitCost: "120",
          waterBenefitRatio: "12",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "green",
        };
        break;
      case "optimized":
        projectData = {
          projectName: "Well 12 Development",
          siteRelated: "UK - Mornington",
          projectPhase: "In progress",
          projectImpact: "18,000",
          capex: "18,000",
          yearlyOpex: "18,000",
          perUnitCost: "180",
          waterBenefitRatio: "18",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "blue",
        };
        break;
      case "custom1":
        projectData = {
          projectName: "Water Trucks Backup",
          siteRelated: "MX - Guadalajara",
          projectPhase: "In progress",
          projectImpact: "16,000",
          capex: "16,000",
          yearlyOpex: "16,000",
          perUnitCost: "160",
          waterBenefitRatio: "16",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "blue",
        };
        break;
      case "custom2":
        projectData = {
          projectName: "Analyze plant break",
          siteRelated: "USA - San Francisco",
          projectPhase: "Completed",
          projectImpact: "14,000",
          capex: "14,000",
          yearlyOpex: "14,000",
          perUnitCost: "140",
          waterBenefitRatio: "14",
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: "green",
        };
        break;
      default:
        // For other scenarios, generate varied data
        const baseImpact = 10000 + index * 2000;

        projectData = {
          projectName: `${scenario.name} initiative`,
          siteRelated:
            index % 2 === 0 ? "USA - San Francisco" : "UK - Guadalajara",
          projectPhase: index % 2 === 0 ? "Completed" : "Active project",
          projectImpact: baseImpact.toLocaleString(),
          capex: baseImpact.toLocaleString(),
          yearlyOpex: baseImpact.toLocaleString(),
          perUnitCost: (100 + index * 20).toString(),
          waterBenefitRatio: (10 + index * 2).toString(),
          startDate: "Jan 20, 2025",
          endDate: "Jan 20, 2025",
          phaseColor: index % 2 === 0 ? "green" : "blue",
        };
        break;
    }

    return {
      id: scenario.id,
      scenario: scenario.name,
      ...projectData,
      unit,
      dotColor: scenario.color,
    };
  });
};

export function TargetTable({
  selectedScenarios = [],
  targetType = "water",
}: TargetTableProps) {
  const { thresholds: tagThresholds } = useProjectTagging();
  const projects =
    selectedScenarios.length > 0
      ? generateProjectData(selectedScenarios, targetType)
      : [];

  const getPhaseStyle = (phase: string, phaseColor: string) => {
    switch (phaseColor) {
      case "green":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      case "blue":
        return "bg-blue-100 text-blue-800 hover:bg-blue-100";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100";
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="min-w-max">
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="text-left font-medium text-gray-900 sticky left-0 bg-gray-50 z-10 min-w-[200px]">
                  <div className="flex items-center space-x-1">
                    <span>Project / Initiative</span>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Site related</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Project phase</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[130px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Project impact</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[100px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">CapEx</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Yearly OpEx</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Cost per unit</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[140px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Water benefit ratio</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Project Tag</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">Start date</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
                <TableHead className="text-center font-medium text-gray-900 min-w-[120px]">
                  <div className="flex items-center justify-center space-x-1">
                    <span className="text-left">End date</span>
                    <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                      <Info className="h-3 w-3" />
                    </Button>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={11}
                    className="text-center py-8 text-gray-500"
                  >
                    No scenarios selected for comparison. Please select
                    scenarios above to view detailed metrics.
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((project) => (
                  <TableRow key={project.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium sticky left-0 bg-white z-10">
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: project.dotColor }}
                        ></div>
                        <span>{project.projectName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium text-gray-700">
                        {project.siteRelated}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="secondary"
                        className={getPhaseStyle(
                          project.projectPhase,
                          project.phaseColor,
                        )}
                      >
                        {project.projectPhase}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">
                        {project.projectImpact}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">
                        {project.unit}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">{project.capex}</span>
                      <span className="text-sm text-gray-500 ml-1">USD</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">{project.yearlyOpex}</span>
                      <span className="text-sm text-gray-500 ml-1">USD</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">{project.perUnitCost}</span>
                      <span className="text-sm text-gray-500 ml-1">USD</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium">
                        {project.waterBenefitRatio}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <ProjectTagBadge
                        tag={calculateProjectTag(
                          parseCapexValue(project.perUnitCost),
                          tagThresholds,
                        )}
                        thresholds={tagThresholds}
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm text-gray-600">
                        {project.startDate}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm text-gray-600">
                        {project.endDate}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
