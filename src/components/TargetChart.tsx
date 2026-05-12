import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  Dot,
} from "recharts";

// Enhanced data with more realistic consumption patterns and strategic milestones
const chartData = [
  {
    year: 2020,
    consumption: 85000000, // Baseline year - observed data (converted to m3)
    baseline: 85000000,
    target: 85000000, // Starting point for reduction target
    forecastBase: null,
    forecastWithProjects: null,
    scenario1: null,
    scenario2: null,
    isBaseline: true,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2021,
    consumption: 83200000, // Observed - slight reduction (converted to m3)
    baseline: 85000000,
    target: 82000000,
    forecastBase: null,
    forecastWithProjects: null,
    scenario1: null,
    scenario2: null,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2022,
    consumption: 81800000, // Observed - continued reduction (converted to m3)
    baseline: 85000000,
    target: 79000000,
    forecastBase: null,
    forecastWithProjects: null,
    scenario1: null,
    scenario2: null,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2023,
    consumption: 80500000, // Observed - on track (converted to m3)
    baseline: 85000000,
    target: 76000000,
    forecastBase: null,
    forecastWithProjects: null,
    scenario1: null,
    scenario2: null,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2024,
    consumption: 78900000, // Last reported value (converted to m3)
    baseline: 85000000,
    target: 73000000,
    forecastBase: 78000000, // Forecast without interventions starts here
    forecastWithProjects: 76500000, // Forecast with current projects
    scenario1: 75000000, // Aggressive scenario
    scenario2: 77000000, // Conservative scenario
    isBaseline: false,
    isLastReported: true,
    isTarget: false,
  },
  {
    year: 2025,
    consumption: null, // Future projections only
    baseline: 85000000,
    target: 70000000,
    forecastBase: 77500000,
    forecastWithProjects: 74000000,
    scenario1: 71500000,
    scenario2: 75500000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2026,
    consumption: null,
    baseline: 85000000,
    target: 67000000,
    forecastBase: 77000000,
    forecastWithProjects: 71500000,
    scenario1: 68000000,
    scenario2: 74000000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2027,
    consumption: null,
    baseline: 85000000,
    target: 64000000,
    forecastBase: 76500000,
    forecastWithProjects: 69000000,
    scenario1: 64500000,
    scenario2: 72500000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2028,
    consumption: null,
    baseline: 85000000,
    target: 61000000,
    forecastBase: 76000000,
    forecastWithProjects: 66500000,
    scenario1: 61000000,
    scenario2: 71000000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2029,
    consumption: null,
    baseline: 85000000,
    target: 58000000,
    forecastBase: 75500000,
    forecastWithProjects: 64000000,
    scenario1: 57500000,
    scenario2: 69500000,
    isBaseline: false,
    isLastReported: false,
    isTarget: false,
  },
  {
    year: 2030,
    consumption: null,
    baseline: 85000000,
    target: 55000000, // 35% reduction target (converted to m3)
    forecastBase: 75000000,
    forecastWithProjects: 61500000,
    scenario1: 54000000, // Meets target
    scenario2: 68000000, // Falls short
    isBaseline: false,
    isLastReported: false,
    isTarget: true,
  },
];

// Custom tooltip component with detailed information
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const formatValue = (value: number) =>
      value ? `${(value / 1000000).toFixed(1)}M m³` : "N/A";

    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg min-w-[280px]">
        <h4 className="font-semibold text-gray-900 mb-2">
          {label}
          {data.isBaseline && " (Baseline Year)"}
          {data.isLastReported && " (Last Reported)"}
          {data.isTarget && " (Target Year)"}
        </h4>

        {data.consumption && (
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div className="w-3 h-0.5 bg-teal-600 mr-2"></div>
              <span className="text-sm text-gray-700">Actual Consumption:</span>
            </div>
            <span className="text-sm font-medium">
              {formatValue(data.consumption)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center">
            <div className="w-3 h-0.5 bg-black mr-2"></div>
            <span className="text-sm text-gray-700">Target:</span>
          </div>
          <span className="text-sm font-medium">
            {formatValue(data.target)}
          </span>
        </div>

        {data.forecastBase && (
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div className="w-3 h-0.5 bg-blue-500 border-dashed mr-2"></div>
              <span className="text-sm text-gray-700">
                Forecast (No Projects):
              </span>
            </div>
            <span className="text-sm font-medium">
              {formatValue(data.forecastBase)}
            </span>
          </div>
        )}

        {data.forecastWithProjects && (
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div className="w-3 h-0.5 bg-emerald-600 mr-2"></div>
              <span className="text-sm text-gray-700">
                Forecast (With Projects):
              </span>
            </div>
            <span className="text-sm font-medium">
              {formatValue(data.forecastWithProjects)}
            </span>
          </div>
        )}

        {data.scenario1 && (
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div className="w-3 h-0.5 bg-cyan-500 mr-2"></div>
              <span className="text-sm text-gray-700">
                Scenario 1 (Aggressive):
              </span>
            </div>
            <span className="text-sm font-medium">
              {formatValue(data.scenario1)}
            </span>
          </div>
        )}

        {data.scenario2 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-3 h-0.5 bg-purple-500 mr-2"></div>
              <span className="text-sm text-gray-700">
                Scenario 2 (Conservative):
              </span>
            </div>
            <span className="text-sm font-medium">
              {formatValue(data.scenario2)}
            </span>
          </div>
        )}

        {data.isTarget && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="text-xs text-gray-600">
              Target: 35% reduction from 2020 baseline
            </div>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Custom dot component for key milestones
const MilestoneDot = (props: any) => {
  const { cx, cy, payload } = props;

  if (payload.isBaseline || payload.isLastReported || payload.isTarget) {
    let fill = "#06b6d4";
    if (payload.isBaseline) fill = "#059669";
    if (payload.isLastReported) fill = "#dc2626";
    if (payload.isTarget) fill = "#7c3aed";

    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r="6"
          fill={fill}
          stroke="white"
          strokeWidth="2"
        />
        <circle cx={cx} cy={cy} r="3" fill="white" />
      </g>
    );
  }
  return null;
};

interface TargetChartProps {
  selectedScenarios?: string[];
  scenarios?: Array<{
    id: string;
    name: string;
    color: string;
    lineStyle: "solid" | "dashed";
  }>;
}

export function TargetChart({
  selectedScenarios = [],
  scenarios = [],
}: TargetChartProps) {
  // Determine which lines to show based on selected scenarios
  const shouldShowLine = (scenarioId: string) => {
    if (selectedScenarios.length === 0) return true; // Show all if none selected
    return selectedScenarios.includes(scenarioId);
  };
  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />

          <XAxis
            dataKey="year"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
            domain={["dataMin", "dataMax"]}
            type="number"
            scale="linear"
            orientation="bottom"
            width={60}
            height={60}
            allowDataOverflow={false}
            allowDecimals={true}
            allowDuplicatedCategory={true}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
            domain={["dataMin - 5000", "dataMax + 5000"]}
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
            type="number"
            orientation="left"
            width={60}
            height={60}
            allowDataOverflow={false}
            allowDecimals={true}
            allowDuplicatedCategory={true}
          />

          <Tooltip
            content={<CustomTooltip />}
            allowEscapeViewBox={{ x: false, y: false }}
            animationDuration={300}
            isAnimationActive={true}
          />

          {/* Reference areas for historical vs forecast periods */}
          <ReferenceArea
            x1={2020}
            x2={2024}
            fill="#f8fafc"
            fillOpacity={0.5}
            strokeOpacity={1}
            ifOverflow="extendDomain"
            strokeWidth={0}
            allowEscapeViewBox={false}
            animationDuration={400}
          />

          {/* Reference lines for key milestones */}
          <ReferenceLine
            x={2020}
            stroke="#059669"
            strokeDasharray="2 2"
            strokeOpacity={0.7}
            label={{ value: "Baseline", position: "topLeft", fontSize: 10 }}
            ifOverflow="extendDomain"
            strokeWidth={1}
            allowEscapeViewBox={false}
            animationDuration={400}
          />

          <ReferenceLine
            x={2024}
            stroke="#dc2626"
            strokeDasharray="2 2"
            strokeOpacity={0.7}
            label={{
              value: "Last Reported",
              position: "topLeft",
              fontSize: 10,
            }}
            ifOverflow="extendDomain"
            strokeWidth={1}
            allowEscapeViewBox={false}
            animationDuration={400}
          />

          <ReferenceLine
            x={2030}
            stroke="#7c3aed"
            strokeDasharray="2 2"
            strokeOpacity={0.7}
            label={{ value: "Target Year", position: "topLeft", fontSize: 10 }}
            ifOverflow="extendDomain"
            strokeWidth={1}
            allowEscapeViewBox={false}
            animationDuration={400}
          />

          {/* Observed consumption data (always shown) */}
          <Line
            type="monotone"
            dataKey="consumption"
            stroke="#14b8a6"
            strokeWidth={3}
            dot={false}
            connectNulls={false}
            name="Actual Consumption"
          />

          {/* Target line (always shown) */}
          <Line
            type="monotone"
            dataKey="target"
            stroke="#000000"
            strokeWidth={2}
            dot={false}
            connectNulls={true}
            name="Target"
          />

          {/* Baseline scenario */}
          {shouldShowLine("baseline") && (
            <Line
              type="monotone"
              dataKey="forecastBase"
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray="8 4"
              dot={false}
              connectNulls={false}
              name="Baseline"
            />
          )}

          {/* Aggressive scenario */}
          {shouldShowLine("aggressive") && (
            <Line
              type="monotone"
              dataKey="scenario1"
              stroke="#06b6d4"
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={false}
              connectNulls={false}
              name="Aggressive"
            />
          )}

          {/* Conservative scenario */}
          {shouldShowLine("conservative") && (
            <Line
              type="monotone"
              dataKey="scenario2"
              stroke="#8b5cf6"
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={false}
              connectNulls={false}
              name="Conservative"
            />
          )}

          {/* Optimized scenario */}
          {shouldShowLine("optimized") && (
            <Line
              type="monotone"
              dataKey="forecastWithProjects"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
              name="Optimized"
            />
          )}

          {/* Custom scenarios */}
          {shouldShowLine("custom1") && (
            <Line
              type="monotone"
              dataKey="forecastWithProjects"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
              name="Custom Scenario 1"
            />
          )}

          {shouldShowLine("custom2") && (
            <Line
              type="monotone"
              dataKey="scenario2"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={false}
              connectNulls={false}
              name="Custom Scenario 2"
            />
          )}

          {/* Milestone markers */}
          <Line
            type="monotone"
            dataKey="consumption"
            stroke="transparent"
            dot={<MilestoneDot />}
            connectNulls={false}
            activeDot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
