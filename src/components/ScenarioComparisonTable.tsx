import { Badge } from "@/components/ui/badge";

interface ScenarioData {
  id: string;
  name: string;
  description: string;
  targetValue: string;
  projectedValue: string;
  reductionPercent: string;
  status: string;
  createdDate: string;
  lastModified: string;
}

interface Scenario {
  id: string;
  name: string;
  color: string;
  lineStyle: "solid" | "dashed";
}

interface ScenarioComparisonTableProps {
  selectedScenarios: string[];
  scenarios: Scenario[];
  scenarioData: ScenarioData[];
  targetType: "water" | "carbon";
  currentTargetId: string;
}

// Calculate scenario metrics
const calculateScenarioMetrics = (
  scenarioId: string,
  targetType: "water" | "carbon",
  currentTargetId: string,
) => {
  const baseValue = 85000000; // Starting value
  const targetValue = targetType === "water" ? 51000000 : 25500000; // Target for 2030

  // Calculate scenario impact based on type
  let scenarioImpact: number;
  if (scenarioId === "baseline") {
    scenarioImpact = baseValue * 0.15; // 15% reduction
  } else if (scenarioId === "aggressive") {
    scenarioImpact = baseValue * 0.4; // 40% reduction
  } else if (scenarioId === "conservative") {
    scenarioImpact = baseValue * 0.09; // 9% reduction
  } else if (scenarioId.includes("tech") || scenarioId.includes("smart")) {
    scenarioImpact = baseValue * 0.3; // 30% reduction
  } else if (
    scenarioId.includes("renewable") ||
    scenarioId.includes("efficiency")
  ) {
    scenarioImpact = baseValue * 0.35; // 35% reduction
  } else {
    scenarioImpact = baseValue * 0.25; // 25% reduction
  }

  const projectedValue = baseValue - scenarioImpact;
  const gapFromTarget = projectedValue - targetValue;
  const gapPercent = targetValue > 0 ? (gapFromTarget / targetValue) * 100 : 0;
  const isOnTrack = projectedValue <= targetValue;

  // Calculate CAPEX based on scenario complexity
  let capex: number;
  if (scenarioId === "baseline") {
    capex = 2500000; // €2.5M
  } else if (scenarioId === "aggressive") {
    capex = 8500000; // €8.5M
  } else if (scenarioId === "conservative") {
    capex = 1800000; // €1.8M
  } else if (scenarioId.includes("tech") || scenarioId.includes("smart")) {
    capex = 6200000; // €6.2M
  } else if (
    scenarioId.includes("renewable") ||
    scenarioId.includes("efficiency")
  ) {
    capex = 7100000; // €7.1M
  } else {
    capex = 4500000; // €4.5M
  }

  const capexPerImpact =
    scenarioImpact > 0 ? capex / (scenarioImpact / 1000000) : 0;

  return {
    scenarioImpact,
    projectedValue,
    gapFromTarget,
    gapPercent,
    isOnTrack,
    capex,
    capexPerImpact,
  };
};

export function ScenarioComparisonTable({
  selectedScenarios,
  scenarios,
  scenarioData,
  targetType,
  currentTargetId,
}: ScenarioComparisonTableProps) {
  if (selectedScenarios.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Select scenarios to view detailed comparison</p>
      </div>
    );
  }

  const unit = targetType === "water" ? "m³" : "kg CO2e";

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-200 bg-white rounded-lg">
        <thead className="bg-gray-50">
          <tr>
            <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">
              Scenario
            </th>
            <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-900">
              Status
            </th>
            <th className="border border-gray-200 px-4 py-3 text-right text-sm font-medium text-gray-900">
              Expected impact by 2030
            </th>
            <th className="border border-gray-200 px-4 py-3 text-right text-sm font-medium text-gray-900">
              Gap from Target
            </th>
            <th className="border border-gray-200 px-4 py-3 text-right text-sm font-medium text-gray-900">
              Gap %
            </th>
            <th className="border border-gray-200 px-4 py-3 text-right text-sm font-medium text-gray-900">
              CAPEX
            </th>
            <th className="border border-gray-200 px-4 py-3 text-right text-sm font-medium text-gray-900">
              CAPEX / Impact
            </th>
          </tr>
        </thead>
        <tbody>
          {selectedScenarios.map((scenarioId) => {
            const scenario = scenarios.find((s) => s.id === scenarioId);
            const metrics = calculateScenarioMetrics(
              scenarioId,
              targetType,
              currentTargetId,
            );

            if (!scenario) return null;

            return (
              <tr key={scenarioId} className="hover:bg-gray-50">
                <td className="border border-gray-200 px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: scenario.color }}
                    />
                    <span className="font-medium text-gray-900">
                      {scenario.name}
                    </span>
                  </div>
                </td>
                <td className="border border-gray-200 px-4 py-3">
                  <Badge
                    variant={metrics.isOnTrack ? "default" : "destructive"}
                    className={`
                      ${
                        metrics.isOnTrack
                          ? "bg-green-100 text-green-800 hover:bg-green-100"
                          : "bg-red-100 text-red-800 hover:bg-red-100"
                      }
                    `}
                  >
                    {metrics.isOnTrack ? "On Track" : "Off Track"}
                  </Badge>
                </td>
                <td className="border border-gray-200 px-4 py-3 text-right text-sm text-gray-900">
                  {(metrics.scenarioImpact / 1000000).toFixed(1)}M {unit}
                </td>
                <td className="border border-gray-200 px-4 py-3 text-right text-sm">
                  <span
                    className={
                      metrics.gapFromTarget > 0
                        ? "text-red-600"
                        : "text-green-600"
                    }
                  >
                    {metrics.gapFromTarget > 0 ? "+" : ""}
                    {(metrics.gapFromTarget / 1000000).toFixed(1)}M {unit}
                  </span>
                </td>
                <td className="border border-gray-200 px-4 py-3 text-right text-sm">
                  <span
                    className={
                      metrics.gapPercent > 0 ? "text-red-600" : "text-green-600"
                    }
                  >
                    {metrics.gapPercent > 0 ? "+" : ""}
                    {metrics.gapPercent.toFixed(1)}%
                  </span>
                </td>
                <td className="border border-gray-200 px-4 py-3 text-right text-sm text-gray-900">
                  €{(metrics.capex / 1000000).toFixed(1)}M
                </td>
                <td className="border border-gray-200 px-4 py-3 text-right text-sm text-gray-900">
                  €{metrics.capexPerImpact.toFixed(0)}/M{unit}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
