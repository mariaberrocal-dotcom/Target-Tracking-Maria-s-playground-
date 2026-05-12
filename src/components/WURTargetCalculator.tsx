import { useState, useEffect } from "react";
import { Plus, X, Info, HelpCircle } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";

interface ProductionLine {
  id: string;
  productType: string;
  techType: string;
  cipPerDay: string;
  tunnelPasteurizer: boolean;
  roSwMembrane: boolean;
  productionTarget: number;
  consumptionTarget: number;
}

interface WURTargetCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: any) => void;
}

const FACILITIES = [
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

const TARGET_YEARS = ["2025", "2026", "2027", "2028", "2029", "2030"];

const WATER_TURBIDITY_OPTIONS = [
  "Low (< 1 NTU)",
  "Medium (1-5 NTU)",
  "High (5-10 NTU)",
  "Very High (> 10 NTU)",
];

const TDS_OPTIONS = [
  "Low (< 150 mg/L)",
  "Medium (150-500 mg/L)",
  "High (500-1000 mg/L)",
  "Very High (> 1000 mg/L)",
];

const PRODUCT_TYPES = [
  "Carbonated Soft Drinks",
  "Still Water",
  "Juices",
  "Energy Drinks",
  "Sports Drinks",
  "Beer",
  "Other",
];

const TECH_TYPES = [
  "Standard",
  "High Efficiency",
  "Ultra High Efficiency",
  "Advanced Technology",
];

const CIP_OPTIONS = [
  "1 time/day",
  "2 times/day",
  "3 times/day",
  "4+ times/day",
];

export function WURTargetCalculator({
  isOpen,
  onClose,
  onSave,
}: WURTargetCalculatorProps) {
  // General Site Information
  const [facility, setFacility] = useState("");
  const [targetYear, setTargetYear] = useState("");
  const [waterTurbidity, setWaterTurbidity] = useState("");
  const [tds, setTds] = useState("");
  const [co2Production, setCo2Production] = useState("");
  const [preformManufacturing, setPreformManufacturing] = useState("");

  // Production Lines
  const [productionLines, setProductionLines] = useState<ProductionLine[]>([
    {
      id: "1",
      productType: "",
      techType: "",
      cipPerDay: "",
      tunnelPasteurizer: false,
      roSwMembrane: false,
      productionTarget: 0,
      consumptionTarget: 0,
    },
  ]);

  // Calculated metrics
  const [totalProduction, setTotalProduction] = useState(0);
  const [totalConsumption, setTotalConsumption] = useState(0);
  const [totalWUR, setTotalWUR] = useState(0);

  // Calculate totals in real-time
  useEffect(() => {
    const production = productionLines.reduce(
      (sum, line) => sum + (line.productionTarget || 0),
      0,
    );
    const consumption = productionLines.reduce(
      (sum, line) => sum + (line.consumptionTarget || 0),
      0,
    );
    const wur = production > 0 ? consumption / production : 0;

    setTotalProduction(production);
    setTotalConsumption(consumption);
    setTotalWUR(wur);
  }, [productionLines]);

  const addProductionLine = () => {
    const newLine: ProductionLine = {
      id: Date.now().toString(),
      productType: "",
      techType: "",
      cipPerDay: "",
      tunnelPasteurizer: false,
      roSwMembrane: false,
      productionTarget: 0,
      consumptionTarget: 0,
    };
    setProductionLines([...productionLines, newLine]);
  };

  const removeProductionLine = (id: string) => {
    if (productionLines.length > 1) {
      setProductionLines(productionLines.filter((line) => line.id !== id));
    }
  };

  const updateProductionLine = (
    id: string,
    field: keyof ProductionLine,
    value: any,
  ) => {
    setProductionLines(
      productionLines.map((line) =>
        line.id === id ? { ...line, [field]: value } : line,
      ),
    );
  };

  const isFormValid = () => {
    return (
      facility &&
      targetYear &&
      waterTurbidity &&
      tds &&
      productionLines.every(
        (line) => line.productType && line.techType && line.cipPerDay,
      )
    );
  };

  const handleSave = () => {
    const data = {
      facility,
      targetYear,
      waterTurbidity,
      tds,
      co2Production: co2Production ? parseFloat(co2Production) : null,
      preformManufacturing: preformManufacturing
        ? parseFloat(preformManufacturing)
        : null,
      productionLines,
      calculatedMetrics: {
        totalProduction,
        totalConsumption,
        totalWUR,
      },
    };
    onSave?.(data);
    onClose();
  };

  const handleCancel = () => {
    // Reset form
    setFacility("");
    setTargetYear("");
    setWaterTurbidity("");
    setTds("");
    setCo2Production("");
    setPreformManufacturing("");
    setProductionLines([
      {
        id: "1",
        productType: "",
        techType: "",
        cipPerDay: "",
        tunnelPasteurizer: false,
        roSwMembrane: false,
        productionTarget: 0,
        consumptionTarget: 0,
      },
    ]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-xl">WUR Target Calculator</DialogTitle>
          <Button variant="ghost" size="sm" onClick={handleCancel}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* General Site Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  General Site Information
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="h-4 w-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Basic facility and environmental parameters for WUR
                          calculation
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="facility">Facility *</Label>
                    <Select value={facility} onValueChange={setFacility}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select facility" />
                      </SelectTrigger>
                      <SelectContent>
                        {FACILITIES.map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="target-year">Target Year *</Label>
                    <Select value={targetYear} onValueChange={setTargetYear}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {TARGET_YEARS.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="water-turbidity">Water Turbidity *</Label>
                    <Select
                      value={waterTurbidity}
                      onValueChange={setWaterTurbidity}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select turbidity" />
                      </SelectTrigger>
                      <SelectContent>
                        {WATER_TURBIDITY_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="tds">TDS (Total Dissolved Solids) *</Label>
                    <Select value={tds} onValueChange={setTds}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select TDS level" />
                      </SelectTrigger>
                      <SelectContent>
                        {TDS_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="co2-production">
                      CO₂ Production (tCO₂)
                    </Label>
                    <Input
                      id="co2-production"
                      type="number"
                      value={co2Production}
                      onChange={(e) => setCo2Production(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <Label htmlFor="preform-manufacturing">
                      Pre-form Manufacturing
                    </Label>
                    <Input
                      id="preform-manufacturing"
                      type="number"
                      value={preformManufacturing}
                      onChange={(e) => setPreformManufacturing(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Production Line Details */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    Production Line Details
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <HelpCircle className="h-4 w-4 text-gray-400" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Add one or more production lines with specific
                            parameters
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addProductionLine}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add production line
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {productionLines.map((line, index) => (
                  <Card key={line.id} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">
                        Production Line {index + 1}
                      </h4>
                      {productionLines.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProductionLine(line.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label>Product Type *</Label>
                        <Select
                          value={line.productType}
                          onValueChange={(value) =>
                            updateProductionLine(line.id, "productType", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select product type" />
                          </SelectTrigger>
                          <SelectContent>
                            {PRODUCT_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Tech Type *</Label>
                        <Select
                          value={line.techType}
                          onValueChange={(value) =>
                            updateProductionLine(line.id, "techType", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select tech type" />
                          </SelectTrigger>
                          <SelectContent>
                            {TECH_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>CIP per day *</Label>
                        <Select
                          value={line.cipPerDay}
                          onValueChange={(value) =>
                            updateProductionLine(line.id, "cipPerDay", value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select CIP frequency" />
                          </SelectTrigger>
                          <SelectContent>
                            {CIP_OPTIONS.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Tunnel Pasteurizer</Label>
                          <Switch
                            checked={line.tunnelPasteurizer}
                            onCheckedChange={(checked) =>
                              updateProductionLine(
                                line.id,
                                "tunnelPasteurizer",
                                checked,
                              )
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>RO/SW Membrane</Label>
                          <Switch
                            checked={line.roSwMembrane}
                            onCheckedChange={(checked) =>
                              updateProductionLine(
                                line.id,
                                "roSwMembrane",
                                checked,
                              )
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Production Target (m³)</Label>
                        <Input
                          type="number"
                          value={line.productionTarget || ""}
                          onChange={(e) =>
                            updateProductionLine(
                              line.id,
                              "productionTarget",
                              parseFloat(e.target.value) || 0,
                            )
                          }
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <Label>Consumption Target (m³)</Label>
                        <Input
                          type="number"
                          value={line.consumptionTarget || ""}
                          onChange={(e) =>
                            updateProductionLine(
                              line.id,
                              "consumptionTarget",
                              parseFloat(e.target.value) || 0,
                            )
                          }
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Calculated Metrics */}
          <div className="space-y-6">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Auto-Calculated Metrics
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="h-4 w-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Real-time calculations based on your input data</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">
                    Total Production
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {totalProduction.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">m³</div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">
                    Total Consumption
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {totalConsumption.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">m³</div>
                </div>

                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Total WUR</div>
                  <div className="text-3xl font-bold text-orange-600">
                    {totalWUR.toFixed(3)}
                  </div>
                  <div className="text-xs text-gray-500">
                    (Consumption ÷ Production)
                  </div>
                </div>

                <div className="text-xs text-gray-500 mt-4">
                  <Info className="h-3 w-3 inline mr-1" />
                  Values update automatically as you enter data
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center pt-6 border-t">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" disabled>
              Back
            </Button>
            <Button
              onClick={handleSave}
              disabled={!isFormValid()}
              className="bg-[#3F6EE8] hover:bg-[#345FD4]"
            >
              Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
