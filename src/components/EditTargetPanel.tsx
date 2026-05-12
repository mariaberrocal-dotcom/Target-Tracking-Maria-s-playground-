import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { X, ChevronDown, HelpCircle, Clock, User, Edit3, Rocket, ClipboardList, FileText, Trash2, Calculator, PenTool, Undo2, Info } from "lucide-react";
import { WurCompanyUpdateBanner } from "@/components/WurCompanyUpdateBanner";

interface ActivityLogEntry {
  id: string;
  action: string;
  field: string;
  previousValue?: string;
  newValue?: string;
  user: string;
  timestamp: Date;
  creationMethod?: 'calculator' | 'manual';
}

interface ActivityLogFilters {
  actionType: string;
  user: string;
  dateRange: string;
  creationMethod: string;
}

interface EditTargetPanelProps {
  isOpen: boolean;
  onClose: () => void;
  suggestedValue?: number;
  showWurBanner?: boolean;
  wurBannerData?: any;
  userCanEditCompanyTargets?: boolean;
  onWurReviewUpdate?: () => void;
  onWurBannerDismiss?: () => void;
  onWurAutoUpdateToggle?: (enabled: boolean) => void;
}

export function EditTargetPanel({ isOpen, onClose, suggestedValue, showWurBanner, wurBannerData, userCanEditCompanyTargets, onWurReviewUpdate, onWurBannerDismiss, onWurAutoUpdateToggle }: EditTargetPanelProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'activity'>('details');
  const [targetName, setTargetName] = useState("Water Use Ratio increase by 50% in Asia sites");
  const [baselineYear, setBaselineYear] = useState("2020");
  const [baselineValue, setBaselineValue] = useState("10,000");
  const [targetYear, setTargetYear] = useState("2030");
  const [suggested, setSuggested] = useState<number>(suggestedValue ?? 2.5);
  const [targetValue, setTargetValue] = useState<string>(String(suggestedValue ?? 2.5));
  const [mode, setMode] = useState<'suggested' | 'override'>("suggested");
  const [overrideReason, setOverrideReason] = useState<string>("");
  const [errors, setErrors] = useState<{ targetValue?: string; overrideReason?: string }>({});
  const [dirty, setDirty] = useState<boolean>(false);
  const [impact, setImpact] = useState("14.84");
  const [showPublicDisclosures, setShowPublicDisclosures] = useState(false);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [filteredLog, setFilteredLog] = useState<ActivityLogEntry[]>([]);
  const [filters, setFilters] = useState<ActivityLogFilters>({
    actionType: 'all',
    user: 'all',
    dateRange: 'all',
    creationMethod: 'all'
  });

  // Previous values for change tracking
  const [prevTargetName, setPrevTargetName] = useState(targetName);
  const [prevBaselineYear, setPrevBaselineYear] = useState(baselineYear);
  const [prevBaselineValue, setPrevBaselineValue] = useState(baselineValue);
  const [prevTargetYear, setPrevTargetYear] = useState(targetYear);
  const [prevTargetValue, setPrevTargetValue] = useState(targetValue);
  const [prevImpact, setPrevImpact] = useState(impact);

  // Initialize suggested/target values when opened or suggestion changes
  useEffect(() => {
    const s = typeof suggestedValue === 'number' ? suggestedValue : suggested;
    setSuggested(s);
    setTargetValue(String(s));
    setMode('suggested');
    setOverrideReason("");
    setErrors({});
    setDirty(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestedValue, isOpen]);

  // Mock initial activity log data
  useEffect(() => {
    const initialLog = [
      {
        id: '1',
        action: 'Create',
        field: 'Water Use Ratio',
        newValue: '2.8 m³',
        user: 'German Miller',
        timestamp: new Date('2024-09-05T09:30:00'),
        creationMethod: 'calculator' as const
      },
      {
        id: '2',
        action: 'Update',
        field: 'Water Use Ratio',
        previousValue: '2.70 m³',
        newValue: '3.8 m³',
        user: 'Mariah Carey',
        timestamp: new Date('2024-09-05T14:20:00'),
        creationMethod: 'manual' as const
      },
      {
        id: '3',
        action: 'Update',
        field: 'Water Use Ratio baseline values',
        previousValue: '261,241.8 m³',
        newValue: '300,200 m³',
        user: 'Mariah Carey',
        timestamp: new Date('2024-09-05T11:45:00'),
        creationMethod: 'manual' as const
      },
      {
        id: '4',
        action: 'Delete',
        field: 'Water Use Ratio',
        user: 'Site Alabama',
        timestamp: new Date('2024-09-04T16:10:00')
      }
    ];
    setActivityLog(initialLog);
    setFilteredLog(initialLog);
  }, []);

  // Filter activity log based on filters
  useEffect(() => {
    let filtered = activityLog;

    // Filter by action type
    if (filters.actionType !== 'all') {
      filtered = filtered.filter(entry => entry.action.toLowerCase() === filters.actionType.toLowerCase());
    }

    // Filter by user
    if (filters.user !== 'all') {
      filtered = filtered.filter(entry => entry.user === filters.user);
    }

    // Filter by creation method
    if (filters.creationMethod !== 'all') {
      filtered = filtered.filter(entry => 
        entry.creationMethod === filters.creationMethod || 
        (filters.creationMethod === 'created' && entry.action === 'Create')
      );
    }

    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        default:
          break;
      }
      
      if (filters.dateRange !== 'all') {
        filtered = filtered.filter(entry => entry.timestamp >= filterDate);
      }
    }

    setFilteredLog(filtered);
  }, [activityLog, filters]);

  // Get unique users for filter dropdown
  const uniqueUsers = [...new Set(activityLog.map(entry => entry.user))];
  const uniqueActions = [...new Set(activityLog.map(entry => entry.action))];

  // Function to add activity log entry
  const addActivityLogEntry = (action: string, field: string, previousValue?: string, newValue?: string, creationMethod?: 'calculator' | 'manual') => {
    const newEntry: ActivityLogEntry = {
      id: Date.now().toString(),
      action,
      field,
      previousValue,
      newValue,
      user: 'María Berrocal Olmos', // Current user
      timestamp: new Date(),
      creationMethod
    };
    setActivityLog(prev => [newEntry, ...prev]);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      actionType: 'all',
      user: 'all',
      dateRange: 'all',
      creationMethod: 'all'
    });
  };

  // Check if any filters are active
  const hasActiveFilters = Object.values(filters).some(value => value !== 'all');

  if (!isOpen) return null;

  const handleSave = () => {
    // Handle save logic here
    addActivityLogEntry('Save', 'Target', undefined, 'All changes saved');
    console.log("Saving target changes...");
    onClose();
  };

  // Helper functions for activity log
  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return <Rocket className="h-5 w-5 text-blue-600" />;
      case 'update':
      case 'edit':
        return <ClipboardList className="h-5 w-5 text-orange-600" />;
      case 'delete':
        return <ClipboardList className="h-5 w-5 text-red-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getUserColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500'];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Edit</h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-blue-500 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Target details
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'activity'
                ? 'border-blue-500 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Activity log
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'details' ? (
            <div className="p-6">
              {/* Target Name */}
              <div>
                <Label htmlFor="target-name" className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                  Target name
                  <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="target-name"
                    value={targetName}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      if (newValue !== prevTargetName) {
                        addActivityLogEntry('Edit', 'Target Name', prevTargetName, newValue);
                        setPrevTargetName(newValue);
                      }
                      setTargetName(newValue);
                    }}
                    className="pr-8"
                  />
                  <HelpCircle className="h-4 w-4 text-gray-400 absolute right-2 top-1/2 transform -translate-y-1/2" />
                </div>
              </div>

              {/* Baseline Year & Value */}
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <Label htmlFor="baseline-year" className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    Baseline year
                    <HelpCircle className="h-3 w-3 text-gray-400" />
                  </Label>
                  <Select value={baselineYear} onValueChange={(value) => {
                    if (value !== prevBaselineYear) {
                      addActivityLogEntry('Edit', 'Baseline Year', prevBaselineYear, value);
                      setPrevBaselineYear(value);
                    }
                    setBaselineYear(value);
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2018">2018</SelectItem>
                      <SelectItem value="2019">2019</SelectItem>
                      <SelectItem value="2020">2020</SelectItem>
                      <SelectItem value="2021">2021</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="baseline-value" className="text-sm font-medium text-gray-700 mb-1">
                    Baseline value
                  </Label>
                  <div className="relative">
                    <Input
                      id="baseline-value"
                      value={baselineValue}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        if (newValue !== prevBaselineValue) {
                          addActivityLogEntry('Edit', 'Baseline Value', `${prevBaselineValue} m³`, `${newValue} m³`);
                          setPrevBaselineValue(newValue);
                        }
                        setBaselineValue(newValue);
                      }}
                      className="pr-10"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">
                      m³
                    </span>
                  </div>
                </div>
              </div>

              {/* Target Year & Value */}
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <Label htmlFor="target-year" className="text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    Target year
                    <HelpCircle className="h-3 w-3 text-gray-400" />
                  </Label>
                  <Select value={targetYear} onValueChange={(value) => {
                    if (value !== prevTargetYear) {
                      addActivityLogEntry('Edit', 'Target Year', prevTargetYear, value);
                      setPrevTargetYear(value);
                    }
                    setTargetYear(value);
                  }}>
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
                  <div className="flex items-center justify-between mb-1">
                    <Label htmlFor="target-value" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      Target value
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-gray-400" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs text-xs">
                            This value is calculated by the system. You can override it if needed.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </Label>
                    <Badge className={mode === 'override' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-blue-100 text-blue-800 border-blue-200'} variant="outline">
                      {mode === 'override' ? 'Manual override' : 'Suggested'}
                    </Badge>
                  </div>
                  <div className="relative">
                    <Input
                      id="target-value"
                      value={targetValue}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        setTargetValue(newValue);
                        const num = Number(newValue);
                        if (!Number.isNaN(num) && num > 0) {
                          setErrors(prev => ({ ...prev, targetValue: undefined }));
                        }
                        if (newValue !== String(suggested) && mode !== 'override') {
                          setMode('override');
                          setDirty(true);
                        }
                        if (mode === 'override' && newValue === String(suggested)) {
                          setMode('suggested');
                          setOverrideReason("");
                          setErrors(prev => ({ ...prev, overrideReason: undefined }));
                          setDirty(false);
                        }
                      }}
                      onBlur={() => {
                        const num = Number(targetValue);
                        if (Number.isNaN(num) || num <= 0) {
                          setErrors(prev => ({ ...prev, targetValue: 'Enter a valid number greater than 0.' }));
                        }
                        if (mode === 'override') {
                          const len = overrideReason.trim().length;
                          if (len < 10 || len > 500) {
                            setErrors(prev => ({ ...prev, overrideReason: 'Please add a brief reason (10–500 characters).' }));
                          }
                        }
                      }}
                      className={`pr-20 ${errors.targetValue ? 'border-red-500' : ''}`}
                    />
                    <span className="absolute right-16 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">m³</span>
                    {mode === 'suggested' ? (
                      <button
                        type="button"
                        onClick={() => { setMode('override'); setDirty(true); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-blue-600 hover:underline"
                      >
                        Override
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setTargetValue(String(suggested));
                          setMode('suggested');
                          setOverrideReason("");
                          setErrors(prev => ({ ...prev, overrideReason: undefined }));
                          setDirty(false);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Undo2 className="h-3 w-3" /> Revert
                      </button>
                    )}
                  </div>
                  {errors.targetValue && (
                    <p className="text-xs text-red-600 mt-1">{errors.targetValue}</p>
                  )}
                  {mode === 'override' && (
                    <div className="mt-2">
                      <Label htmlFor="override-reason" className="text-xs text-gray-600">Reason for manual override</Label>
                      <Textarea
                        id="override-reason"
                        value={overrideReason}
                        onChange={(e) => {
                          setOverrideReason(e.target.value);
                          const len = e.target.value.trim().length;
                          if (len >= 10 && len <= 500) {
                            setErrors(prev => ({ ...prev, overrideReason: undefined }));
                          }
                          setDirty(true);
                        }}
                        placeholder="Adjusted to align with site-specific operational goals"
                        className={`mt-1 ${errors.overrideReason ? 'border-red-500' : ''}`}
                      />
                      <div className="mt-1 text-xs text-gray-600">
                        Suggested value: {String(suggested)} · <button type="button" className="text-blue-600 hover:underline" onClick={() => {
                          setTargetValue(String(suggested));
                          setMode('suggested');
                          setOverrideReason("");
                          setErrors(prev => ({ ...prev, overrideReason: undefined }));
                          setDirty(false);
                        }}>Revert</button>
                      </div>
                      {errors.overrideReason && (
                        <p className="text-xs text-red-600 mt-1">{errors.overrideReason}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Impact */}
              <div className="mt-3">
                <Label htmlFor="impact" className="text-sm font-medium text-gray-700 mb-1">
                  Impact (%)
                </Label>
                <div className="relative">
                  <Input
                    id="impact"
                    value={impact}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      if (newValue !== prevImpact) {
                        addActivityLogEntry('Edit', 'Impact', `${prevImpact}%`, `${newValue}%`);
                        setPrevImpact(newValue);
                      }
                      setImpact(newValue);
                    }}
                    className="pr-8"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-500">
                    %
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-50 p-4 rounded-lg mt-3">
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Summary
                </Label>
                <p className="text-sm text-gray-600">
                  By the year 2030, WUR needs to increase by 14.84%
                </p>
              </div>
              {showWurBanner && wurBannerData && (
                <WurCompanyUpdateBanner
                  bannerData={wurBannerData}
                  userCanEditCompanyTargets={!!userCanEditCompanyTargets}
                  onReviewUpdate={() => onWurReviewUpdate && onWurReviewUpdate()}
                  onDismiss={() => onWurBannerDismiss && onWurBannerDismiss()}
                  onAutoUpdateToggle={(enabled) => onWurAutoUpdateToggle && onWurAutoUpdateToggle(enabled)}
                  className="mt-5 mb-2"
                />
              )}

              {/* Public Disclosures */}
              <div className="mt-6">
                <button
                  onClick={() => setShowPublicDisclosures(!showPublicDisclosures)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Public disclosures (Optional)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-blue-600">Show more</span>
                    <ChevronDown className={`h-4 w-4 text-blue-600 transition-transform ${showPublicDisclosures ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {showPublicDisclosures && (
                  <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      For ESRS, CDP, and other reporting standards, we highly recommend completing the following fields to streamline your reporting process.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col">
              {/* Activity Log Filters */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex gap-3 mb-3">
                  <div className="flex-1">
                    <Select value={filters.actionType} onValueChange={(value) => setFilters(prev => ({...prev, actionType: value}))}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Log type: All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Log type: All</SelectItem>
                        {uniqueActions.map(action => (
                          <SelectItem key={action} value={action.toLowerCase()}>Log type: {action}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1">
                    <Select value={filters.user} onValueChange={(value) => setFilters(prev => ({...prev, user: value}))}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Site: All" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Site: All</SelectItem>
                        {uniqueUsers.map(user => (
                          <SelectItem key={user} value={user}>Site: {user}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {hasActiveFilters && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={clearFilters}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Clear filters
                  </Button>
                )}
              </div>

              {/* Activity Entries */}
              <div className="flex-1 overflow-y-auto p-4">
                {filteredLog.length === 0 ? (
                  <div className="text-center text-sm text-gray-500 py-8">
                    {hasActiveFilters ? 'No entries match your filters' : 'No changes recorded yet'}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredLog.map((entry) => (
                      <div key={entry.id} className="flex gap-4 p-4 bg-white rounded-lg border border-gray-200">
                        {/* Icon */}
                        <div className="flex-shrink-0 mt-1">
                          {getActionIcon(entry.action)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge 
                                  variant={entry.action === 'Create' ? 'default' : 'secondary'}
                                  className="text-xs font-medium"
                                >
                                  {entry.action === 'Create' ? 'New!' : entry.action}
                                </Badge>
                                {entry.creationMethod && (
                                  <Badge 
                                    variant="outline"
                                    className={`text-xs font-medium ${
                                      entry.creationMethod === 'calculator' 
                                        ? 'border-purple-200 text-purple-700 bg-purple-50' 
                                        : 'border-green-200 text-green-700 bg-green-50'
                                    }`}
                                  >
                                    {entry.creationMethod === 'calculator' ? (
                                      <>📐 From calculator</>
                                    ) : (
                                      <>👍 Manual input</>
                                    )}
                                  </Badge>
                                )}
                              </div>
                              <h3 className="font-medium text-gray-900 mb-1">
                                {entry.action === 'Create' ? `${entry.user.split(' ')[0]} site created a '${entry.field}' target` : 
                                 entry.action === 'Delete' ? `Site ${entry.user} deleted '${entry.field}' target` :
                                 `${entry.user} updated '${entry.field}' ${entry.field.toLowerCase().includes('target') ? 'target' : ''} value`}
                              </h3>
                              {entry.action === 'Create' && entry.newValue && (
                                <p className="text-sm text-gray-600 mb-2">
                                  Target value: {entry.newValue}
                                </p>
                              )}
                              {entry.previousValue && entry.newValue && entry.action !== 'Create' && (
                                <>
                                  <p className="text-sm text-gray-600 mb-1">
                                    Previous {entry.field.toLowerCase()}: {entry.previousValue}
                                  </p>
                                  <p className="text-sm text-gray-600 mb-2">
                                    New {entry.field.toLowerCase()}: <span className="font-medium">{entry.newValue}</span>
                                  </p>
                                </>
                              )}
                              {entry.action === 'Delete' && (
                                <p className="text-sm text-red-600 italic mb-2">
                                  Target was deleted
                                </p>
                              )}
                              {(entry.action === 'Create' || entry.action === 'Delete') && (
                                <p className="text-sm text-gray-500 mb-2">
                                  User description of what changed and the reason for publishing this version which may be whatever the user co...
                                </p>
                              )}
                              {(entry.action === 'Create' || entry.action === 'Delete') && (
                                <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                                  View more
                                </button>
                              )}
                            </div>
                            <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                              {entry.timestamp.toLocaleDateString('en-US', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          
                          {/* User */}
                          <div className="flex items-center gap-2 mt-3">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className={`text-xs text-white ${getUserColor(entry.user)}`}>
                                {getUserInitials(entry.user)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-gray-600">{entry.user}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions - only show for details tab */}
        {activeTab === 'details' && (
          <div className="flex justify-end gap-3 p-6 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button
              onClick={() => {
                const errs: { targetValue?: string; overrideReason?: string } = {};
                const num = Number(targetValue);
                if (Number.isNaN(num) || num <= 0) errs.targetValue = 'Enter a valid number greater than 0.';
                if (mode === 'override') {
                  const len = overrideReason.trim().length;
                  if (len < 10 || len > 500) errs.overrideReason = 'Please add a brief reason (10–500 characters).';
                }
                setErrors(errs);
                if (Object.keys(errs).length === 0) {
                  handleSave();
                }
              }}
              className={`flex items-center gap-2 ${dirty && !errors.targetValue && !(mode==='override' && errors.overrideReason) ? 'bg-[#3F6EE8] hover:bg-[#345FD4] text-white' : 'bg-gray-300 hover:bg-gray-400 text-gray-600'}`}
              disabled={!dirty || !!errors.targetValue || (mode==='override' && !!errors.overrideReason)}
            >
              <span>💾</span>
              Save changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
