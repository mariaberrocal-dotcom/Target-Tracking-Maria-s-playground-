import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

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

interface ScenarioComparisonChartProps {
  selectedScenarios: string[];
  scenarios: Scenario[];
  scenarioData: ScenarioData[];
  targetType: "water" | "carbon";
  currentTargetId: string;
}

// Generate chart data for scenario comparison
const generateComparisonChartData = (
  selectedScenarios: string[],
  scenarios: Scenario[],
  scenarioData: ScenarioData[],
  targetType: "water" | "carbon",
  currentTargetId: string,
) => {
  const years = [
    2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030,
  ];

  // Define target values based on target type and ID
  const getTargetValue = () => {
    if (targetType === "water") {
      return 51000000; // 51M m³ target for 2030
    } else {
      return 25500000; // 25.5M kg CO2e target for 2030
    }
  };

  const targetValue = getTargetValue();
  const baseValue = 85000000; // Starting point in 2020

  return years.map((year) => {
    const dataPoint: any = { year };

    // Add target line (constant value)
    dataPoint.target = targetValue;

    selectedScenarios.forEach((scenarioId) => {
      const scenario = scenarioData.find((s) => s.id === scenarioId);
      if (!scenario) return;

      // Generate realistic projection data based on scenario type
      let value: number;
      const targetYear = 2030;
      const progressRatio = (year - 2020) / (targetYear - 2020);

      if (scenarioId === "baseline") {
        // Baseline: slower reduction
        value = baseValue * (1 - progressRatio * 0.15);
      } else if (scenarioId === "aggressive") {
        // Aggressive: steeper reduction
        value = baseValue * (1 - progressRatio * 0.4);
      } else if (scenarioId === "conservative") {
        // Conservative: minimal reduction
        value = baseValue * (1 - progressRatio * 0.09);
      } else if (scenarioId.includes("tech") || scenarioId.includes("smart")) {
        // Technology-focused: moderate to good reduction
        value = baseValue * (1 - progressRatio * 0.3);
      } else if (
        scenarioId.includes("renewable") ||
        scenarioId.includes("efficiency")
      ) {
        // Renewable/efficiency: good reduction
        value = baseValue * (1 - progressRatio * 0.35);
      } else {
        // Default: moderate reduction
        value = baseValue * (1 - progressRatio * 0.25);
      }

      // Add some realistic variation
      const variation = Math.sin(year * 0.5) * (baseValue * 0.02);
      value += variation;

      dataPoint[scenarioId] = Math.max(value, baseValue * 0.3); // Minimum threshold
    });

    return dataPoint;
  });
};

const CustomTooltip = ({ active, payload, label, targetType }: any) => {
  if (active && payload && payload.length) {
    const targetEntry = payload.find((p: any) => p.dataKey === "target");
    const targetValue = targetEntry?.value || 0;
    const unit = targetType === "water" ? "m³" : "kg CO2e";

    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg min-w-[240px]">
        <p className="font-medium text-gray-900 mb-2">{`Year: ${label}`}</p>
        {payload.map((entry: any, index: number) => {
          if (entry.dataKey === "target") {
            return (
              <p
                key={index}
                style={{ color: entry.color }}
                className="text-sm font-medium"
              >
                {`Target: ${(entry.value / 1000000).toFixed(1)}M ${unit}`}
              </p>
            );
          } else {
            const gap = entry.value - targetValue;
            const gapPercent = targetValue > 0 ? (gap / targetValue) * 100 : 0;
            const isOnTrack = entry.value <= targetValue;

            return (
              <div key={index} className="text-sm mt-1">
                <p style={{ color: entry.color }} className="font-medium">
                  {`${entry.name}: ${(entry.value / 1000000).toFixed(1)}M ${unit}`}
                </p>
                <p
                  className={`text-xs ${isOnTrack ? "text-green-600" : "text-red-600"}`}
                >
                  {`Gap: ${gapPercent > 0 ? "+" : ""}${gapPercent.toFixed(1)}% ${isOnTrack ? "(On Track)" : "(Off Track)"}`}
                </p>
              </div>
            );
          }
        })}
      </div>
    );
  }
  return null;
};

export function ScenarioComparisonChart({
  selectedScenarios,
  scenarios,
  scenarioData,
  targetType,
  currentTargetId,
}: ScenarioComparisonChartProps) {
  const chartData = generateComparisonChartData(
    selectedScenarios,
    scenarios,
    scenarioData,
    targetType,
    currentTargetId,
  );

  if (selectedScenarios.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>Select scenarios to view comparison chart</p>
      </div>
    );
  }

  return (
    <div className="h-96 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="year"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
          />
          <Tooltip content={<CustomTooltip targetType={targetType} />} />
          <Legend />

          {/* Target line */}
          <Line
            type="monotone"
            dataKey="target"
            stroke="#dc2626"
            strokeWidth={3}
            strokeDasharray="8 4"
            name="Target"
            dot={false}
            activeDot={{ r: 6, fill: "#dc2626" }}
          />

          {selectedScenarios.map((scenarioId) => {
            const scenario = scenarios.find((s) => s.id === scenarioId);
            if (!scenario) return null;

            return (
              <Line
                key={scenarioId}
                type="monotone"
                dataKey={scenarioId}
                stroke={scenario.color}
                strokeWidth={scenario.id === "baseline" ? 3 : 2}
                strokeDasharray={scenario.lineStyle === "dashed" ? "5 5" : "0"}
                name={scenario.name}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
