import { useState } from "react";
import { X, Calculator, TrendingUp, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CompanyWURTargetFlowProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: any) => void;
}

interface SiteData {
  name: string;
  hasTarget: boolean;
  targetYear: number | null;
  productionValue: number;
  consumptionValue: number;
  targetValue: number;
  dataSource: 'calculator' | 'forecast';
  warningTriangle?: boolean;
}

const siteData: SiteData[] = [
  { name: "White bear", hasTarget: true, targetYear: 2030, productionValue: 10000, consumptionValue: 10000, targetValue: 1000, dataSource: 'calculator' },
  { name: "San Junipero", hasTarget: false, targetYear: null, productionValue: 100000, consumptionValue: 10000, targetValue: 1000, dataSource: 'forecast', warningTriangle: true },
  { name: "Black mirror", hasTarget: true, targetYear: 2035, productionValue: 100000, consumptionValue: 10000, targetValue: 1000, dataSource: 'forecast', warningTriangle: true },
  { name: "Fifteen Million Merits", hasTarget: true, targetYear: 2030, productionValue: 10000, consumptionValue: 10000, targetValue: 1000, dataSource: 'calculator' },
  { name: "USS Callister", hasTarget: true, targetYear: 2030, productionValue: 10000, consumptionValue: 10000, targetValue: 1000, dataSource: 'calculator' },
  { name: "Black Museum", hasTarget: true, targetYear: 2030, productionValue: 10000, consumptionValue: 10000, targetValue: 1000, dataSource: 'calculator' },
  { name: "Bandersnatch", hasTarget: false, targetYear: null, productionValue: 12000, consumptionValue: 11000, targetValue: 1200, dataSource: 'forecast', warningTriangle: true },
  { name: "Striking Vipers", hasTarget: true, targetYear: 2030, productionValue: 8500, consumptionValue: 8000, targetValue: 850, dataSource: 'calculator' },
  { name: "Smithereens", hasTarget: false, targetYear: null, productionValue: 9500, consumptionValue: 9200, targetValue: 950, dataSource: 'forecast', warningTriangle: true },
  { name: "Rachel, Jack", hasTarget: true, targetYear: 2030, productionValue: 11000, consumptionValue: 10500, targetValue: 1100, dataSource: 'calculator' },
  { name: "Nosedive", hasTarget: true, targetYear: 2030, productionValue: 7500, consumptionValue: 7200, targetValue: 750, dataSource: 'calculator' },
  { name: "Shut Up and Dance", hasTarget: false, targetYear: null, productionValue: 6800, consumptionValue: 6500, targetValue: 680, dataSource: 'forecast', warningTriangle: true },
];

export function CompanyWURTargetFlow({
  isOpen,
  onClose,
  onSave,
}: CompanyWURTargetFlowProps) {
  const [step, setStep] = useState(1);
  const [baselineYear, setBaselineYear] = useState("");
  const [targetYear, setTargetYear] = useState("2030");
  const [baselineValue, setBaselineValue] = useState("10,000");
  const [targetValue, setTargetValue] = useState("1,000");
  const [isTargetSuggested, setIsTargetSuggested] = useState(false);

  const totalProduction = siteData.reduce((sum, site) => sum + site.productionValue, 0);
  const totalConsumption = siteData.reduce((sum, site) => sum + site.consumptionValue, 0);
  const calculatedTargetValue = siteData.reduce((sum, site) => sum + site.targetValue, 0);

  const handleContinue = () => {
    if (step === 1) {
      setIsTargetSuggested(true);
      setTargetValue(calculatedTargetValue.toLocaleString());
      setStep(2);
    } else {
      onSave?.({
        baselineYear,
        targetYear,
        baselineValue,
        targetValue,
        step,
      });
    }
  };

  const handleSkipSuggestion = () => {
    setIsTargetSuggested(false);
    setStep(2);
  };

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <>
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Step 3</h3>
            <p className="text-sm text-gray-600">
              Based on your sites information here's a suggestion for the target metric value
            </p>
          </div>

          {/* Warning Banner */}
          <div className="mb-5 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-orange-800">
                Some sites in this group are missing a target or have a different target year.
              </p>
              <p className="text-sm text-orange-700 mt-1">
                Their production and consumption values will not be included in the site group target calculation.
              </p>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center flex flex-col justify-start items-center rounded-[10px] overflow-hidden py-3 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">(Company) Total Production</p>
              <div className="flex flex-row justify-start items-center gap-1">
                <p className="text-2xl font-bold text-blue-600">{totalProduction.toLocaleString()}</p>
                <p className="text-xs text-gray-500">m3</p>
              </div>
            </div>
            <div className="text-center flex flex-col justify-center items-center rounded-3 overflow-hidden py-3 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">(Company) Total Consumption</p>
              <div className="flex flex-row gap-1 justify-start items-center">
                <p className="text-2xl font-bold text-blue-600">{totalConsumption.toLocaleString()}</p>
                <p className="text-xs text-gray-500">m3</p>
              </div>
            </div>
            <div className="text-center flex flex-col justify-center items-center rounded-3 overflow-hidden py-3 border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">(Company) Suggested Target Value</p>
              <div className="flex flex-row gap-1 justify-start items-center">
                <div className="flex items-center gap-1 justify-center">
                  <p className="text-2xl font-bold text-teal-600">{calculatedTargetValue.toLocaleString()}</p>
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                </div>
                <p className="text-xs text-gray-500">m3</p>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-gray-700">
                  The value comes from the WUR calculator used when the site created the target
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-700">
                  If no WUR calculator data is available, the value comes from the site's forecasted production
                </span>
              </div>
            </div>
          </div>

          {/* Sites Table */}
          <div className="mb-6">
            <div className="border border-gray-200 rounded-lg max-h-80 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Sites</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Target metric created</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Target year</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Production value [2030]</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Consumption [2030]</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Target value [2030]</th>
                  </tr>
                </thead>
                <tbody>
                  {siteData.map((site, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{site.name}</span>
                          {site.warningTriangle && (
                            <AlertTriangle className="h-4 w-4 text-orange-500" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={site.hasTarget ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                          {site.hasTarget ? "Yes" : "No"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className={site.targetYear ? "text-gray-900" : "text-gray-400"}>
                          {site.targetYear || "2035"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span>{site.productionValue.toLocaleString()}</span>
                          <span className="text-xs text-gray-500">m³</span>
                          {site.dataSource === 'calculator' ? (
                            <Calculator className="h-3 w-3 text-blue-600" />
                          ) : (
                            <TrendingUp className="h-3 w-3 text-green-600" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span>{site.consumptionValue.toLocaleString()}</span>
                          <span className="text-xs text-gray-500">m³</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span>{site.targetValue.toLocaleString()}</span>
                          <span className="text-xs text-gray-500">m³</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Step 3</h3>
          <p className="text-sm text-gray-600">
            Confirm the baseline and target year values
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-800">
              The information has been auto populated with the previous information
            </p>
            <p className="text-sm text-blue-700 mt-1">
              Keep in mind that any change made to individual site targets will have a direct impact to the target group.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="baseline-year" className="flex items-center gap-2">
                Baseline year
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Select the baseline year for comparison</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select value={baselineYear} onValueChange={setBaselineYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Select the year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2020">2020</SelectItem>
                  <SelectItem value="2021">2021</SelectItem>
                  <SelectItem value="2022">2022</SelectItem>
                  <SelectItem value="2023">2023</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="target-year" className="flex items-center gap-2">
                Target year
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-gray-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Select the target year for achievement</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select value={targetYear} onValueChange={setTargetYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2030">2030</SelectItem>
                  <SelectItem value="2035">2035</SelectItem>
                  <SelectItem value="2040">2040</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-gray-600">Summary</Label>
              <p className="text-sm text-gray-500 italic mt-1">
                Please select a baseline and target values to calculate the summary
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="baseline-value">Baseline value</Label>
              <div className="relative">
                <Input
                  id="baseline-value"
                  value={baselineValue}
                  onChange={(e) => setBaselineValue(e.target.value)}
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                  m³
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="target-value" className="flex items-center gap-2">
                Target value
                {isTargetSuggested && (
                  <Badge className="bg-blue-100 text-blue-800 text-xs">
                    Suggested
                  </Badge>
                )}
              </Label>
              <div className="relative">
                <Input
                  id="target-value"
                  value={targetValue}
                  onChange={(e) => setTargetValue(e.target.value)}
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                  m³
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="impact">Impact (%)</Label>
              <div className="relative">
                <Input
                  id="impact"
                  value="0.0"
                  readOnly
                  className="pr-8 bg-gray-50"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <TooltipProvider>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg font-medium">
                Create target for (company level)
              </DialogTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto">
            {renderStepContent()}
          </div>

          <div className="flex-shrink-0 flex justify-end gap-3 pt-6 border-t">
            <Button variant="outline" onClick={onClose}>
              Back
            </Button>
            {step === 1 && (
              <Button variant="outline" onClick={handleSkipSuggestion}>
                Skip suggestion
              </Button>
            )}
            <Button onClick={handleContinue} className="bg-[#3F6EE8] hover:bg-[#345FD4]">
              {step === 1 ? "Continue" : "Create target"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
