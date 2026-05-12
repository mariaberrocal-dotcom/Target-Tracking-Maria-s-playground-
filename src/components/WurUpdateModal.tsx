import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  TrendingUp, 
  TrendingDown, 
  Building, 
  Calendar, 
  Info, 
  ArrowRight, 
  AlertTriangle,
  CheckCircle,
  X,
  Edit,
  HelpCircle
} from "lucide-react";

interface SiteWurData {
  siteId: string;
  siteName: string;
  targetCreated: boolean;
  targetYear: number;
  oldProductionValue?: number;
  newProductionValue: number;
  oldConsumptionValue?: number;
  newConsumptionValue: number;
  oldTargetValue?: number;
  newTargetValue: number;
  hasChanges: boolean;
  changedFields: string[];
}

interface WurUpdateData {
  siteId: string;
  siteName: string;
  oldSiteWur: number;
  newSiteWur: number;
  effectiveDate: string;
  companyWurCurrent: number;
  companyWurProposed: number;
  deltaAbs: number;
  deltaPercent: number;
  aggregationRule: string;
  aggregationRuleLabel: string;
  // Enhanced data for multi-site support
  sites: SiteWurData[];
  totalProduction: number;
  totalConsumption: number;
  sitesWithTargets: number;
  totalSites: number;
}

interface WurUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: WurUpdateData;
  onApplyUpdate: (shouldUpdate: boolean, autoUpdate: boolean) => Promise<void>;
  loading?: boolean;
}

export function WurUpdateModal({
  isOpen,
  onClose,
  data,
  onApplyUpdate,
  loading = false
}: WurUpdateModalProps) {
  const [updateChoice, setUpdateChoice] = useState<'apply' | 'keep'>('apply');
  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Mock data for demonstration
  const mockSites: SiteWurData[] = [
    {
      siteId: "wb",
      siteName: "White bear",
      targetCreated: true,
      targetYear: 2030,
      oldProductionValue: 9000,
      newProductionValue: 10000,
      oldConsumptionValue: 9500,
      newConsumptionValue: 10000,
      oldTargetValue: 9.5,
      newTargetValue: 10.0,
      hasChanges: true,
      changedFields: ["production", "target"]
    },
    {
      siteId: "bm",
      siteName: "Black Mirror",
      targetCreated: true,
      targetYear: 2030,
      newProductionValue: 100000,
      newConsumptionValue: 10000,
      newTargetValue: 10.0,
      hasChanges: false,
      changedFields: []
    },
    {
      siteId: "fmm",
      siteName: "Fifteen Million Merits",
      targetCreated: true,
      targetYear: 2030,
      oldProductionValue: 950000,
      newProductionValue: 1000000,
      newConsumptionValue: 10000,
      oldTargetValue: 9.8,
      newTargetValue: 10.0,
      hasChanges: true,
      changedFields: ["production", "target"]
    },
    {
      siteId: "uc",
      siteName: "USS Callister",
      targetCreated: true,
      targetYear: 2030,
      oldProductionValue: 95000000,
      newProductionValue: 100000000,
      newConsumptionValue: 10000,
      oldTargetValue: 9.9,
      newTargetValue: 10.0,
      hasChanges: true,
      changedFields: ["production", "target"]
    }
  ];

  const enhancedData = {
    ...data,
    sites: mockSites,
    totalProduction: 40000,
    totalConsumption: 40000,
    sitesWithTargets: 5,
    totalSites: 5
  };

  const hasChanges = enhancedData.sites.some(site => site.hasChanges);
  const changedSites = enhancedData.sites.filter(site => site.hasChanges);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onApplyUpdate(updateChoice === 'apply', autoUpdateEnabled);
      onClose();
    } catch (error) {
      console.error('Failed to update company target:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatValue = (value: number, unit: string = "m³") => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M ${unit}`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}k ${unit}`;
    }
    return `${value.toLocaleString()} ${unit}`;
  };

  const formatWurValue = (value: number) => value.toFixed(1);

  const renderChangeTooltip = (site: SiteWurData, field: string) => {
    let oldValue, newValue, unit = "m³";
    
    switch (field) {
      case "production":
        oldValue = site.oldProductionValue;
        newValue = site.newProductionValue;
        break;
      case "consumption":
        oldValue = site.oldConsumptionValue;
        newValue = site.newConsumptionValue;
        break;
      case "target":
        oldValue = site.oldTargetValue;
        newValue = site.newTargetValue;
        unit = "WUR";
        break;
      default:
        return null;
    }

    if (!oldValue || !site.changedFields.includes(field)) return null;

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Edit className="h-3 w-3 text-amber-500 ml-1" />
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              Previous: {field === "target" ? formatWurValue(oldValue) : formatValue(oldValue, unit)} → 
              New: {field === "target" ? formatWurValue(newValue) : formatValue(newValue, unit)}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  const ReviewModal = () => (
    <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Review and Update Company Target</DialogTitle>
          <DialogDescription>
            Compare current and proposed company values based on site changes
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Company Target Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Current Company Target</Label>
                  <div className="p-3 bg-gray-50 rounded border">
                    <span className="text-lg font-bold">{formatWurValue(enhancedData.companyWurCurrent)}</span>
                    <span className="text-sm text-gray-500 ml-1">m³</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Proposed Company Target</Label>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <span className="text-lg font-bold text-blue-900">{formatWurValue(enhancedData.companyWurProposed)}</span>
                    <span className="text-sm text-blue-700 ml-1">m³</span>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp className="h-3 w-3 text-blue-600" />
                      <span className="text-xs text-blue-600">+{enhancedData.deltaPercent.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Changed Sites */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sites That Caused Changes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {changedSites.map((site) => (
                  <div key={site.siteId} className="flex items-center justify-between p-2 bg-amber-50 border border-amber-200 rounded">
                    <span className="font-medium">{site.siteName}</span>
                    <div className="flex items-center gap-2">
                      {site.changedFields.map((field) => (
                        <Badge key={field} variant="outline" className="text-xs">
                          {field} updated
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowReviewModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                setUpdateChoice('apply');
                setShowReviewModal(false);
                handleSubmit();
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Apply Update
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-blue-600" />
                  Site-group level WUR summary
                </DialogTitle>
                <DialogDescription className="mt-1">
                  Review site-level targets and their impact on company WUR target
                </DialogDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Changes Banner */}
            {hasChanges && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-medium text-amber-900">Updates detected in site targets</h3>
                    <p className="text-sm text-amber-800 mt-1">
                      Changes in site production or WUR target values may affect your company target.
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <Button 
                        size="sm" 
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                        onClick={() => setShowReviewModal(true)}
                      >
                        Review and update company target
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setUpdateChoice('keep');
                          handleSubmit();
                        }}
                      >
                        Keep current target
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <Label className="text-sm text-gray-600">Sites with target</Label>
                <p className="text-lg font-bold text-gray-900">
                  {enhancedData.sitesWithTargets}/{enhancedData.totalSites}
                </p>
              </div>
              <div>
                <Label className="text-sm text-gray-600">Total Production</Label>
                <p className="text-lg font-bold text-gray-900">
                  {formatValue(enhancedData.totalProduction)}
                </p>
              </div>
              <div>
                <Label className="text-sm text-gray-600">Total Consumption</Label>
                <p className="text-lg font-bold text-gray-900">
                  {formatValue(enhancedData.totalConsumption)}
                </p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 p-3 bg-blue-50 rounded border border-blue-200">
              <div>
                <Label className="text-xs font-medium text-blue-900">Production value legends</Label>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
                    <span className="text-xs text-blue-700">Calculated by the WUR calculator (sum of site production lines)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded"></div>
                    <span className="text-xs text-blue-700">Manually entered by the system</span>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-blue-900">Target value legends</Label>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-purple-100 border border-purple-300 rounded"></div>
                    <span className="text-xs text-blue-700">Suggested by the WUR calculator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-100 border border-orange-300 rounded"></div>
                    <span className="text-xs text-blue-700">Manually entered by the site</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sites Table */}
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-[120px]">Sites</TableHead>
                    <TableHead className="w-[100px] text-center">
                      <div className="flex items-center gap-1 justify-center">
                        Target metric created
                        <HelpCircle className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[80px] text-center">
                      <div className="flex items-center gap-1 justify-center">
                        Target year
                        <HelpCircle className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[140px] text-center">
                      <div className="flex items-center gap-1 justify-center">
                        Production value [20XX]
                        <HelpCircle className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[140px] text-center">
                      <div className="flex items-center gap-1 justify-center">
                        Consumption value [20XX]
                        <HelpCircle className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableHead>
                    <TableHead className="w-[140px] text-center">
                      <div className="flex items-center gap-1 justify-center">
                        Target value (WUR) [20XX]
                        <HelpCircle className="h-3 w-3 text-gray-400" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enhancedData.sites.map((site) => (
                    <TableRow 
                      key={site.siteId} 
                      className={site.hasChanges ? "bg-amber-50 border-l-2 border-l-amber-400" : ""}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {site.siteName}
                          {site.hasChanges && (
                            <Badge variant="outline" className="text-xs bg-amber-100 text-amber-700 border-amber-300">
                              Updated
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="ml-1 text-sm">Yes</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="text-sm">{site.targetYear}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium">
                              {formatValue(site.newProductionValue)}
                            </span>
                            <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
                            {renderChangeTooltip(site, "production")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium">
                              {formatValue(site.newConsumptionValue)}
                            </span>
                            <div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded"></div>
                            {renderChangeTooltip(site, "consumption")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium">
                              {formatWurValue(site.newTargetValue)}
                            </span>
                            <div className="w-3 h-3 bg-orange-100 border border-orange-300 rounded"></div>
                            {renderChangeTooltip(site, "target")}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Current Company Target Display */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Company WUR Target Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded border">
                    <Label className="text-sm font-medium text-gray-700">Current Target Value</Label>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                      {formatWurValue(enhancedData.companyWurCurrent)} m³
                    </p>
                  </div>
                  {hasChanges && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <Label className="text-sm font-medium text-blue-700">Proposed Target Value</Label>
                      <p className="text-xl font-bold text-blue-900 mt-1">
                        {formatWurValue(enhancedData.companyWurProposed)} m³
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingUp className="h-3 w-3 text-blue-600" />
                        <span className="text-xs text-blue-600">+{enhancedData.deltaPercent.toFixed(1)}% change</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ReviewModal />
    </>
  );
}
