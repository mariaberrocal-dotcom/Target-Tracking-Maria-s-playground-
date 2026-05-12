import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Target,
  MapPin,
  Calendar,
  Droplets,
  TrendingUp,
  Play,
  Pause,
  Calculator,
  BarChart3,
} from "lucide-react";

interface ProjectCreationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  siteName: string;
}

interface ProjectData {
  name: string;
  impactValue: number;
  impactMetric: string;
  startDate: string;
  endDate: string;
  phase: "in-progress" | "approved" | "completed" | "on-hold";
  site: string;
  capEx: number;
  yearlyOpEx: number;
}

interface TargetImpact {
  targetName: string;
  currentValue: number;
  targetValue: number;
  projectContribution: number;
  newProjectedValue: number;
  progressImprovement: number;
}

const IMPACT_METRICS = [
  { value: "withdrawals", label: "Withdrawals", unit: "m³", icon: Droplets },
  { value: "discharges", label: "Discharges", unit: "m³", icon: TrendingUp },
];

const TARGET_METRICS = [
  { value: "water-use-ratio", label: "Water Use Ratio", currentValue: 1800, targetValue: 2800, unit: "m³" },
  { value: "water-efficiency", label: "Water Efficiency", currentValue: 33458, targetValue: 34823, unit: "m³" },
  { value: "water-consumption", label: "Water Consumption", currentValue: 342458, targetValue: 453400, unit: "m³" },
];

export function ProjectCreationWizard({ isOpen, onClose, siteName }: ProjectCreationWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [projectData, setProjectData] = useState<ProjectData>({
    name: "",
    impactValue: 0,
    impactMetric: "",
    startDate: "",
    endDate: "",
    phase: "approved",
    site: siteName,
    capEx: 0,
    yearlyOpEx: 0,
  });

  const [targetImpacts, setTargetImpacts] = useState<TargetImpact[]>([]);

  // Ensure site name is set when component mounts or siteName changes
  useEffect(() => {
    if (siteName) {
      setProjectData(prev => ({ ...prev, site: siteName }));
    }
  }, [siteName]);

  const steps = [
    { number: 1, title: "Project Details", description: "Basic information and timeline" },
    { number: 2, title: "Impact & Metrics", description: "Define the project's impact and metrics" },
    { number: 3, title: "Financial Details", description: "Add investment and operational costs" },
    { number: 4, title: "Phase & Site", description: "Select project phase and site assignment" },
    { number: 5, title: "Review & Impact", description: "Review project and see target impact" },
  ];

  // Calculate target impacts automatically based on impact metric
  useEffect(() => {
    if (projectData.impactValue && projectData.impactMetric) {
      // Automatically determine which targets are affected based on the impact metric
      const affectedTargets: TargetImpact[] = [];

      // Both withdrawals and discharges affect multiple targets
      if (projectData.impactMetric === "withdrawals") {
        // Withdrawals affect Water Use Ratio and Water Consumption
        const waterUseRatio = TARGET_METRICS.find(t => t.value === "water-use-ratio");
        const waterConsumption = TARGET_METRICS.find(t => t.value === "water-consumption");

        [waterUseRatio, waterConsumption].forEach(target => {
          if (target) {
            const contribution = projectData.impactValue;
            const newProjectedValue = target.currentValue + contribution;
            const currentProgress = (target.currentValue / target.targetValue) * 100;
            const newProgress = (newProjectedValue / target.targetValue) * 100;
            const progressImprovement = newProgress - currentProgress;

            affectedTargets.push({
              targetName: target.label,
              currentValue: target.currentValue,
              targetValue: target.targetValue,
              projectContribution: contribution,
              newProjectedValue: newProjectedValue,
              progressImprovement: progressImprovement,
            });
          }
        });
      } else if (projectData.impactMetric === "discharges") {
        // Discharges primarily affect Water Efficiency
        const waterEfficiency = TARGET_METRICS.find(t => t.value === "water-efficiency");

        if (waterEfficiency) {
          const contribution = projectData.impactValue;
          const newProjectedValue = waterEfficiency.currentValue + contribution;
          const currentProgress = (waterEfficiency.currentValue / waterEfficiency.targetValue) * 100;
          const newProgress = (newProjectedValue / waterEfficiency.targetValue) * 100;
          const progressImprovement = newProgress - currentProgress;

          affectedTargets.push({
            targetName: waterEfficiency.label,
            currentValue: waterEfficiency.currentValue,
            targetValue: waterEfficiency.targetValue,
            projectContribution: contribution,
            newProjectedValue: newProjectedValue,
            progressImprovement: progressImprovement,
          });
        }
      }

      setTargetImpacts(affectedTargets);
    }
  }, [projectData.impactValue, projectData.impactMetric]);

  const updateProjectData = (field: keyof ProjectData, value: any) => {
    setProjectData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return projectData.name.trim() && projectData.startDate && projectData.endDate;
      case 2:
        return projectData.impactValue > 0 && projectData.impactMetric;
      case 3:
        return projectData.capEx >= 0;
      case 4:
        return projectData.phase;
      default:
        return true;
    }
  };

  const handleSubmit = () => {
    console.log("Creating project:", projectData);
    // Here you would integrate with your project creation API
    onClose();
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="project-name">Project Name *</Label>
                <Input
                  id="project-name"
                  placeholder="Enter project name"
                  value={projectData.name}
                  onChange={(e) => updateProjectData("name", e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Project Timeline *</Label>
                <div className="grid grid-cols-2 gap-4 mt-1">
                  <div>
                    <Label htmlFor="start-date" className="text-sm text-gray-600">Start Date</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={projectData.startDate}
                      onChange={(e) => updateProjectData("startDate", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-date" className="text-sm text-gray-600">End Date</Label>
                    <Input
                      id="end-date"
                      type="date"
                      value={projectData.endDate}
                      onChange={(e) => updateProjectData("endDate", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Site Assignment</Label>
                <div className="mt-1 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <MapPin className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{siteName}</div>
                      <div className="text-sm text-gray-600">This project will be assigned to the selected site</div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800 ml-auto">Current Site</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label>Project Impact Value *</Label>
                <div className="flex gap-3 mt-1">
                  <div className="flex-1 relative">
                    <Input
                      type="number"
                      placeholder="0"
                      value={projectData.impactValue || ""}
                      onChange={(e) => updateProjectData("impactValue", Number(e.target.value))}
                      className="pr-12"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                      m³
                    </span>
                  </div>
                  <Select value={projectData.impactMetric} onValueChange={(value) => updateProjectData("impactMetric", value)}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select metric" />
                    </SelectTrigger>
                    <SelectContent>
                      {IMPACT_METRICS.map((metric) => {
                        const IconComponent = metric.icon;
                        return (
                          <SelectItem key={metric.value} value={metric.value}>
                            <div className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4" />
                              {metric.label}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Simplified Live Impact Preview */}
            {targetImpacts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-blue-600" />
                  <h3 className="text-base font-semibold text-gray-900">Targets Impacted by This Project</h3>
                </div>

                {targetImpacts.map((impact, index) => (
                  <div key={index} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                    <div className="space-y-3">
                      {/* Target Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{impact.targetName}</h4>
                          <p className="text-xs text-gray-600">Target: {impact.targetValue.toLocaleString()} m³ by 2030</p>
                        </div>
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          +{impact.progressImprovement.toFixed(1)}%
                        </Badge>
                      </div>

                      {/* Impact Summary */}
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="bg-white rounded p-2">
                          <div className="flex flex-row justify-center items-center gap-1">
                            <div className="text-sm font-semibold text-gray-700">
                              {impact.currentValue.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-600">
                              m³
                            </div>
                          </div>
                          <div className="text-xs text-gray-600">Current impact progress</div>
                        </div>
                        <div className="bg-green-100 rounded p-2">
                          <div className="text-sm font-semibold text-green-600 flex flex-row justify-center items-center gap-1">
                            <span>+</span>
                            <span>{impact.projectContribution.toLocaleString()}</span>
                            <div className="text-xs text-green-700">
                              m³
                            </div>
                          </div>
                          <div className="text-xs text-green-700">New project impact</div>
                        </div>
                        <div className="bg-blue-100 rounded p-2">
                          <div className="flex flex-row justify-center items-center gap-1">
                            <div className="text-sm font-semibold text-blue-600">
                              {impact.newProjectedValue.toLocaleString()}
                            </div>
                            <div className="text-xs text-blue-700">
                              m³
                            </div>
                          </div>
                          <div className="text-xs text-blue-700">Target impact with new project</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress: {((impact.newProjectedValue / impact.targetValue) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((impact.newProjectedValue / impact.targetValue) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="capex">Capital Expenditure (CapEx)</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    id="capex"
                    type="number"
                    placeholder="0"
                    value={projectData.capEx || ""}
                    onChange={(e) => updateProjectData("capEx", Number(e.target.value))}
                  />
                  <span className="text-gray-600">USD</span>
                </div>
              </div>

              {/* Financial Summary */}
              {projectData.capEx > 0 && (
                <Card className="bg-gray-50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Financial Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Investment</span>
                      <span className="font-medium">${projectData.capEx.toLocaleString()} USD</span>
                    </div>
                    {projectData.impactValue > 0 && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span>Project Impact</span>
                          <span className="font-medium">{projectData.impactValue.toLocaleString()} m³</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 border-t">
                          <span>Cost per unit</span>
                          <span className="font-medium">
                            ${(projectData.capEx / projectData.impactValue).toFixed(2)} USD/m³
                          </span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label>Project Phase *</Label>
                <Select value={projectData.phase} onValueChange={(value) => updateProjectData("phase", value as typeof projectData.phase)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select project phase" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in-progress">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                          In progress
                        </Badge>
                        <span className="text-sm">Actively being executed</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="approved">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-teal-100 text-teal-800 border-teal-200">
                          Approved
                        </Badge>
                        <span className="text-sm">Ready for implementation</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="completed">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Completed
                        </Badge>
                        <span className="text-sm">Successfully finished</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="on-hold">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                          On hold
                        </Badge>
                        <span className="text-sm">Temporarily halted</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-6">
              {/* Project Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Project Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-gray-600">Project Name</span>
                      <div className="font-medium">{projectData.name}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Site</span>
                      <div className="font-medium">{projectData.site}</div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Impact</span>
                      <div className="font-medium">
                        {projectData.impactValue.toLocaleString()} {
                          IMPACT_METRICS.find(m => m.value === projectData.impactMetric)?.unit || ''
                        } ({IMPACT_METRICS.find(m => m.value === projectData.impactMetric)?.label || ''})
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Timeline</span>
                      <div className="font-medium">
                        {new Date(projectData.startDate).toLocaleDateString()} - {new Date(projectData.endDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Target Impact Analysis */}
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-600" />
                    Target Impact Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {targetImpacts.map((impact, index) => (
                    <div key={index} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{impact.targetName}</h4>
                        <Badge className="bg-green-200 text-green-800">
                          {impact.progressImprovement > 0 ? '+' : ''}{impact.progressImprovement.toFixed(1)}% improvement
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="text-center p-3 bg-white rounded border">
                          <div className="text-gray-600">Current Value</div>
                          <div className="font-bold text-lg">{impact.currentValue.toLocaleString()}</div>
                        </div>
                        <div className="text-center p-3 bg-white rounded border">
                          <div className="text-gray-600">Project Contribution</div>
                          <div className="font-bold text-lg text-green-600">+{impact.projectContribution.toLocaleString()}</div>
                        </div>
                        <div className="text-center p-3 bg-white rounded border">
                          <div className="text-gray-600">New Projected</div>
                          <div className="font-bold text-lg">{impact.newProjectedValue.toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress toward target</span>
                          <span>{((impact.newProjectedValue / impact.targetValue) * 100).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-green-500 h-3 rounded-full transition-all duration-1000"
                            style={{ width: `${Math.min((impact.newProjectedValue / impact.targetValue) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Create New Project - {siteName}
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6 px-4">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${currentStep > step.number
                  ? 'bg-green-500 text-white'
                  : currentStep === step.number
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }
              `}>
                {currentStep > step.number ? <Check className="h-4 w-4" /> : step.number}
              </div>
              {index < steps.length - 1 && (
                <div className={`
                  w-12 h-0.5 mx-2
                  ${currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'}
                `} />
              )}
            </div>
          ))}
        </div>

        {/* Step Header */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold">{steps[currentStep - 1].title}</h3>
          <p className="text-gray-600">{steps[currentStep - 1].description}</p>
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="text-sm text-gray-600">
            Step {currentStep} of {steps.length}
          </div>

          {currentStep < steps.length ? (
            <Button
              onClick={nextStep}
              disabled={!canProceed()}
              className="flex items-center gap-2"
              title={!canProceed() ? `Step ${currentStep} validation: ${currentStep === 3 ? `Start: ${projectData.startDate}, End: ${projectData.endDate}, Phase: ${projectData.phase}, Site: ${projectData.site}` : 'Missing required fields'}` : ''}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
            >
              <Check className="h-4 w-4" />
              Create Project
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
