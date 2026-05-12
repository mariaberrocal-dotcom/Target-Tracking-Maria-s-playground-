import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  DollarSign,
  Target,
  Calculator,
  Layers,
} from "lucide-react";

interface ScenarioMetricsProps {
  metrics: {
    totalCapex: number;
    totalImpact: number;
    totalOpex: number;
    averageCapexImpact: number;
    projectCount: number;
  };
}

export function ScenarioMetrics({ metrics }: ScenarioMetricsProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value.toLocaleString()}`;
  };

  const formatImpact = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M m³`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K m³`;
    }
    return `${value.toLocaleString()} m³`;
  };

  return (
    <Card className="shadow-none">
      <CardHeader className="p-3">
        <CardTitle className="text-base flex items-center gap-2 font-semibold">
          <Calculator className="h-4 w-4" />
          Scenario Metrics
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-5 gap-4">
          <div className="text-center rounded-[10px] overflow-hidden border border-[rgba(238,239,240,1)]">
            <div className="flex items-center justify-center mb-2">
              <Layers className="h-5 w-5 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-blue-600">
              {metrics.projectCount}
            </div>
            <div className="text-xs text-gray-600">Projects</div>
          </div>

          <div className="text-center rounded-[10px] overflow-hidden border border-[rgba(238,239,240,1)]">
            <div className="flex items-center justify-center mb-2">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-xl font-bold text-green-600">
              {formatCurrency(metrics.totalCapex)}
            </div>
            <div className="text-xs text-gray-600">Total CapEx</div>
          </div>

          <div className="text-center rounded-[10px] overflow-hidden border border-[rgba(238,239,240,1)]">
            <div className="flex items-center justify-center mb-2">
              <Target className="h-5 w-5 text-purple-600" />
            </div>
            <div className="text-xl font-bold text-purple-600">
              {formatImpact(metrics.totalImpact)}
            </div>
            <div className="text-xs text-gray-600">Total Impact</div>
          </div>

          <div className="text-center rounded-[10px] overflow-hidden border-[rgba(238,239,240,1)]">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
            <div className="text-xl font-bold text-orange-600">
              {formatCurrency(metrics.totalOpex)}
            </div>
            <div className="text-xs text-gray-600">Total OpEx</div>
          </div>

          <div className="text-center rounded-[10px] overflow-hidden border-[rgba(238,239,240,1)]">
            <div className="flex items-center justify-center mb-2">
              <Calculator className="h-5 w-5 text-teal-600" />
            </div>
            <div className="text-xl font-bold text-teal-600">
              ${metrics.averageCapexImpact.toFixed(2)}
            </div>
            <div className="text-xs text-gray-600">Avg CapEx/Impact</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
