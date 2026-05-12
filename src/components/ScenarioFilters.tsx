import { Filter, RotateCcw } from "lucide-react";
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

interface ProjectFilters {
  tagFilter: string;
  capexMin: string;
  capexMax: string;
  startDateAfter: string;
  phaseFilter: string;
  siteFilter: string;
}

interface ScenarioFiltersProps {
  filters: ProjectFilters;
  onFiltersChange: (filters: ProjectFilters) => void;
  onReset: () => void;
}

export function ScenarioFilters({
  filters,
  onFiltersChange,
  onReset,
}: ScenarioFiltersProps) {
  const updateFilter = (key: keyof ProjectFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="grid grid-cols-4 gap-3">
      <div>
        <Label htmlFor="tag-filter" className="text-xs text-gray-600">
          Threshold tag
        </Label>
        <Select
          value={filters.tagFilter}
          onValueChange={(value) => updateFilter("tagFilter", value)}
        >
          <SelectTrigger className="h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="green">Green</SelectItem>
            <SelectItem value="orange">Orange</SelectItem>
            <SelectItem value="red">Red</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="phase-filter" className="text-xs text-gray-600">
          Phase
        </Label>
        <Select
          value={filters.phaseFilter}
          onValueChange={(value) => updateFilter("phaseFilter", value)}
        >
          <SelectTrigger className="h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Proposed">Proposed</SelectItem>
            <SelectItem value="Approved">Approved</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="site-filter" className="text-xs text-gray-600">
          Site
        </Label>
        <Select
          value={filters.siteFilter}
          onValueChange={(value) => updateFilter("siteFilter", value)}
        >
          <SelectTrigger className="h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Buenos Aires">Buenos Aires</SelectItem>
            <SelectItem value="Rio de Janeiro">Rio de Janeiro</SelectItem>
            <SelectItem value="São Paulo">São Paulo</SelectItem>
            <SelectItem value="Lima">Lima</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="w-full h-8"
        >
          <RotateCcw className="h-3 w-3 mr-1" />
          Reset
        </Button>
      </div>
    </div>
  );
}
