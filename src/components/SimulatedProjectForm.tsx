import { useState } from "react";
import { Plus, X, Calendar } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

interface SimulatedProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: SimulatedProject) => void;
  editingProject?: SimulatedProject | null;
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

export function SimulatedProjectForm({
  isOpen,
  onClose,
  onSave,
  editingProject,
}: SimulatedProjectFormProps) {
  const [formData, setFormData] = useState({
    name: editingProject?.name || "",
    siteRelated: editingProject?.siteRelated || "",
    capEx: editingProject?.capEx?.replace(/[^\d.]/g, "") || "",
    startMonth: editingProject?.startDate?.split(" ")[0] || "",
    startYear: editingProject?.startDate?.split(" ")[1] || "",
  });

  const [metricImpacts, setMetricImpacts] = useState<MetricImpact[]>(
    editingProject?.metricImpacts || [
      { id: "1", metricType: "", value: 0, unit: "m³" },
    ],
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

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
    setFormData((prev) => ({ ...prev, capEx: formatted }));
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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Project name is required";
    }

    if (!formData.siteRelated) {
      newErrors.siteRelated = "Site selection is required";
    }

    if (!formData.capEx) {
      newErrors.capEx = "CapEx is required";
    }

    if (!formData.startMonth || !formData.startYear) {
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    // Calculate primary metric impact (first metric for compatibility)
    const primaryMetric = metricImpacts[0];
    const capExNumeric = parseFloat(formData.capEx.replace(/[^\d.]/g, ""));
    const perUnitCost =
      primaryMetric.value > 0
        ? (capExNumeric / primaryMetric.value).toFixed(2)
        : "0";

    const simulatedProject: SimulatedProject = {
      id: editingProject?.id || `sim_${Date.now()}`,
      name: formData.name,
      siteRelated: formData.siteRelated,
      capEx: formData.capEx,
      startDate: `${formData.startMonth} ${formData.startYear}`,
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

    onSave(simulatedProject);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: "",
      siteRelated: "",
      capEx: "",
      startMonth: "",
      startYear: "",
    });
    setMetricImpacts([{ id: "1", metricType: "", value: 0, unit: "m³" }]);
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
        <Card className="border-0">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">
              {editingProject
                ? "Edit Simulated Project"
                : "Create Simulated Project"}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Project Name */}
            <div>
              <Label htmlFor="project-name">Project Name *</Label>
              <Input
                id="project-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Scenario with Green Projects"
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <span className="text-red-500 text-xs">{errors.name}</span>
              )}
            </div>

            {/* Site Related */}
            <div>
              <Label htmlFor="site-related">Site Related *</Label>
              <Select
                value={formData.siteRelated}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, siteRelated: value }))
                }
              >
                <SelectTrigger
                  className={errors.siteRelated ? "border-red-500" : ""}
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
              {errors.siteRelated && (
                <span className="text-red-500 text-xs">
                  {errors.siteRelated}
                </span>
              )}
            </div>

            {/* CapEx */}
            <div>
              <Label htmlFor="capex">CapEx *</Label>
              <Input
                id="capex"
                value={formData.capEx}
                onChange={(e) => handleCapExChange(e.target.value)}
                placeholder="$0.00"
                className={errors.capEx ? "border-red-500" : ""}
              />
              {errors.capEx && (
                <span className="text-red-500 text-xs">{errors.capEx}</span>
              )}
            </div>

            {/* Start Date */}
            <div>
              <Label>Start Date *</Label>
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={formData.startMonth}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, startMonth: value }))
                  }
                >
                  <SelectTrigger
                    className={errors.startDate ? "border-red-500" : ""}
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
                  value={formData.startYear}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, startYear: value }))
                  }
                >
                  <SelectTrigger
                    className={errors.startDate ? "border-red-500" : ""}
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
              {errors.startDate && (
                <span className="text-red-500 text-xs">{errors.startDate}</span>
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
                            updateMetricImpact(metric.id, "metricType", value)
                          }
                        >
                          <SelectTrigger
                            className={
                              errors[`metric_${index}_type`]
                                ? "border-red-500"
                                : ""
                            }
                          >
                            <SelectValue placeholder="Select metric" />
                          </SelectTrigger>
                          <SelectContent>
                            {METRIC_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label} ({type.unit})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors[`metric_${index}_type`] && (
                          <span className="text-red-500 text-xs">
                            {errors[`metric_${index}_type`]}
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
                            className={`rounded-r-none ${errors[`metric_${index}_value`] ? "border-red-500" : ""}`}
                          />
                          <div className="bg-gray-100 border border-l-0 rounded-r px-3 py-2 text-sm text-gray-600 min-w-[60px] flex items-center justify-center">
                            {metric.unit}
                          </div>
                        </div>
                        {errors[`metric_${index}_value`] && (
                          <span className="text-red-500 text-xs">
                            {errors[`metric_${index}_value`]}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-[#3F6EE8] hover:bg-[#345FD4]"
              >
                {editingProject ? "Update Project" : "Create Project"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
