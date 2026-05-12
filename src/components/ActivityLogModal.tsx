import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { X, Filter, Search, Calendar, User, FileText, Calculator, PenTool, Download, RefreshCw, TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react";

interface ActivityLogEntry {
  id: string;
  action: string;
  field: string;
  previousValue?: string;
  newValue?: string;
  user: string;
  timestamp: Date;
  creationMethod?: 'calculator' | 'manual';
  target: string;
  site: string;
}

interface ActivityLogFilters {
  search: string;
  actionType: string;
  user: string;
  dateRange: string;
  creationMethod: string;
  site: string;
}

interface ActivityLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ActivityLogModal({ isOpen, onClose }: ActivityLogModalProps) {
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [filteredLog, setFilteredLog] = useState<ActivityLogEntry[]>([]);
  const [filters, setFilters] = useState<ActivityLogFilters>({
    search: '',
    actionType: 'all',
    user: 'all',
    dateRange: 'all',
    creationMethod: 'all',
    site: 'all'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Mock data for the activity log
  useEffect(() => {
    const mockData = [
      {
        id: '1',
        action: 'Create',
        field: 'Water Use Ratio',
        newValue: '2.8 m³',
        user: 'German Miller',
        timestamp: new Date('2024-09-05T09:30:00'),
        creationMethod: 'calculator' as const,
        target: 'Water Use Ratio',
        site: 'Calabasas'
      },
      {
        id: '2',
        action: 'Update',
        field: 'Target Value',
        previousValue: '2.70 m³',
        newValue: '3.8 m³',
        user: 'Mariah Carey',
        timestamp: new Date('2024-09-05T14:20:00'),
        creationMethod: 'manual' as const,
        target: 'Water Use Ratio',
        site: 'Alabama'
      },
      {
        id: '3',
        action: 'Update',
        field: 'Baseline Value',
        previousValue: '261,241.8 m³',
        newValue: '300,200 m³',
        user: 'Mariah Carey',
        timestamp: new Date('2024-09-05T11:45:00'),
        creationMethod: 'manual' as const,
        target: 'Water Use Ratio baseline values',
        site: 'Alabama'
      },
      {
        id: '4',
        action: 'Delete',
        field: 'Target',
        user: 'Site Alabama Admin',
        timestamp: new Date('2024-09-04T16:10:00'),
        target: 'Water Use Ratio',
        site: 'Alabama'
      },
      {
        id: '5',
        action: 'Create',
        field: 'Carbon Footprint',
        newValue: '150 kg CO2e',
        user: 'Sarah Johnson',
        timestamp: new Date('2024-09-03T10:15:00'),
        creationMethod: 'calculator' as const,
        target: 'Carbon Emissions',
        site: 'Texas Plant'
      },
      {
        id: '6',
        action: 'Edit',
        field: 'Target Year',
        previousValue: '2025',
        newValue: '2030',
        user: 'María Berrocal Olmos',
        timestamp: new Date('2024-09-02T15:30:00'),
        target: 'Water Use Ratio',
        site: 'São Paulo'
      },
      {
        id: '7',
        action: 'Update',
        field: 'Impact',
        previousValue: '12.5%',
        newValue: '14.84%',
        user: 'James Wilson',
        timestamp: new Date('2024-09-01T09:45:00'),
        target: 'Water Efficiency',
        site: 'California Hub'
      },
      {
        id: '8',
        action: 'Create',
        field: 'Energy Consumption',
        newValue: '2,500 kWh',
        user: 'Lisa Chen',
        timestamp: new Date('2024-08-31T13:20:00'),
        creationMethod: 'manual' as const,
        target: 'Energy Efficiency',
        site: 'Singapore Office'
      }
    ];
    setActivityLog(mockData);
    setFilteredLog(mockData);
  }, []);

  // Filter logic
  useEffect(() => {
    let filtered = activityLog;

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(entry => 
        entry.target.toLowerCase().includes(filters.search.toLowerCase()) ||
        entry.user.toLowerCase().includes(filters.search.toLowerCase()) ||
        entry.site.toLowerCase().includes(filters.search.toLowerCase()) ||
        entry.action.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    // Action type filter
    if (filters.actionType !== 'all') {
      filtered = filtered.filter(entry => entry.action.toLowerCase() === filters.actionType.toLowerCase());
    }

    // User filter
    if (filters.user !== 'all') {
      filtered = filtered.filter(entry => entry.user === filters.user);
    }

    // Site filter
    if (filters.site !== 'all') {
      filtered = filtered.filter(entry => entry.site === filters.site);
    }

    // Creation method filter
    if (filters.creationMethod !== 'all') {
      filtered = filtered.filter(entry => entry.creationMethod === filters.creationMethod);
    }

    // Date range filter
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
      }
      
      if (filters.dateRange !== 'all') {
        filtered = filtered.filter(entry => entry.timestamp >= filterDate);
      }
    }

    setFilteredLog(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [activityLog, filters]);

  // Get unique values for dropdowns
  const uniqueUsers = [...new Set(activityLog.map(entry => entry.user))];
  const uniqueActions = [...new Set(activityLog.map(entry => entry.action))];
  const uniqueSites = [...new Set(activityLog.map(entry => entry.site))];

  // Pagination
  const totalPages = Math.ceil(filteredLog.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredLog.slice(startIndex, endIndex);

  // Helper functions
  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getUserColor = (name: string) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-red-500'];
    const index = name.length % colors.length;
    return colors[index];
  };

  const getActionBadgeVariant = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
        return 'default';
      case 'update':
      case 'edit':
        return 'secondary';
      case 'delete':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const clearAllFilters = () => {
    setFilters({
      search: '',
      actionType: 'all',
      user: 'all',
      dateRange: 'all',
      creationMethod: 'all',
      site: 'all'
    });
  };

  const hasActiveFilters = () => {
    return filters.search !== '' || 
           Object.values(filters).some(value => value !== 'all' && value !== '');
  };

  const exportData = () => {
    // Mock export functionality
    console.log('Exporting activity log data...', filteredLog);
    // Here you would implement actual CSV/Excel export
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold">Activity Log</DialogTitle>
              <p className="text-sm text-gray-600 mt-1">
                Complete audit trail of all target-related activities across your organization
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={exportData}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Filters Section */}
          <div className="border-b border-gray-200 pb-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-3">
              {/* Search */}
              <div className="xl:col-span-2">
                <Label className="text-xs text-gray-600 mb-1">Search</Label>
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search by target, user, site..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pl-10 h-9"
                  />
                </div>
              </div>

              {/* Action Type */}
              <div>
                <Label className="text-xs text-gray-600 mb-1">Action</Label>
                <Select value={filters.actionType} onValueChange={(value) => setFilters(prev => ({...prev, actionType: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All actions</SelectItem>
                    {uniqueActions.map(action => (
                      <SelectItem key={action} value={action.toLowerCase()}>{action}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* User */}
              <div>
                <Label className="text-xs text-gray-600 mb-1">User</Label>
                <Select value={filters.user} onValueChange={(value) => setFilters(prev => ({...prev, user: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All users</SelectItem>
                    {uniqueUsers.map(user => (
                      <SelectItem key={user} value={user}>{user}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Site */}
              <div>
                <Label className="text-xs text-gray-600 mb-1">Site</Label>
                <Select value={filters.site} onValueChange={(value) => setFilters(prev => ({...prev, site: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sites</SelectItem>
                    {uniqueSites.map(site => (
                      <SelectItem key={site} value={site}>{site}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range */}
              <div>
                <Label className="text-xs text-gray-600 mb-1">Date Range</Label>
                <Select value={filters.dateRange} onValueChange={(value) => setFilters(prev => ({...prev, dateRange: value}))}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">Last 7 days</SelectItem>
                    <SelectItem value="month">Last 30 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Filter summary and clear */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Filter className="h-4 w-4" />
                <span>Showing {filteredLog.length} of {activityLog.length} entries</span>
                {hasActiveFilters() && (
                  <Badge variant="secondary" className="text-xs">
                    Filtered
                  </Badge>
                )}
              </div>
              {hasActiveFilters() && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear all filters
                </Button>
              )}
            </div>
          </div>

          {/* Company Target Impact Preview */}
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-blue-900 mb-1">Company Target Impact Preview</h3>
                <p className="text-sm text-blue-700 mb-3">
                  Based on recent site-level changes, here's how your company-wide target would be affected:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">Current Company Target</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-gray-900">2.5</span>
                      <span className="text-xs text-gray-500">m³</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">Suggested New Target</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        <span className="text-xs text-green-600">+1.9%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-green-600">2.55</span>
                      <span className="text-xs text-gray-500">m³</span>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border border-blue-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">Impact</span>
                      <AlertTriangle className="h-3 w-3 text-amber-500" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-amber-600">+0.05 m³</span>
                      <span className="text-xs text-gray-500">3 sites affected</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                    Apply Suggested Target
                  </Button>
                  <Button variant="outline" size="sm" className="text-blue-600 border-blue-300 hover:bg-blue-50">
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Action</TableHead>
                  <TableHead className="w-[120px]">Target</TableHead>
                  <TableHead className="w-[120px]">Field</TableHead>
                  <TableHead className="w-[150px]">Previous Value</TableHead>
                  <TableHead className="w-[150px]">New Value</TableHead>
                  <TableHead className="w-[140px]">User</TableHead>
                  <TableHead className="w-[100px]">Site</TableHead>
                  <TableHead className="w-[120px]">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      {hasActiveFilters() ? 'No entries match your filters' : 'No activity recorded yet'}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentData.map((entry) => (
                    <TableRow key={entry.id} className="hover:bg-gray-50">
                      <TableCell>
                        <Badge variant={getActionBadgeVariant(entry.action)} className="text-xs">
                          {entry.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <span className="font-medium text-sm">{entry.target}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">{entry.field}</span>
                      </TableCell>
                      <TableCell>
                        {entry.previousValue ? (
                          <span className="text-sm bg-red-50 text-red-700 px-2 py-1 rounded">
                            {entry.previousValue}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {entry.newValue ? (
                          <span className="text-sm bg-green-50 text-green-700 px-2 py-1 rounded">
                            {entry.newValue}
                          </span>
                        ) : entry.action === 'Delete' ? (
                          <span className="text-sm text-red-600 italic">Deleted</span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className={`text-xs text-white ${getUserColor(entry.user)}`}>
                              {getUserInitials(entry.user)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">{entry.user}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-gray-600">{entry.site}</span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">
                            {entry.timestamp.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                          <div className="text-xs text-gray-500">
                            {entry.timestamp.toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Page {currentPage} of {totalPages} • {filteredLog.length} total entries
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
