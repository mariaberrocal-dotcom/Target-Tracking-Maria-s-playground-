import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScenarioComparisonChart } from "@/components/ScenarioComparisonChart";
import { ScenarioComparisonTable } from "@/components/ScenarioComparisonTable";

interface Scenario {
  id: string;
  name: string;
  color: string;
  lineStyle: "solid" | "dashed";
}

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

interface ScenarioComparisonProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: "water" | "carbon";
  currentTargetId: string;
  availableScenarios: ScenarioData[];
}

export function ScenarioComparison({
  isOpen,
  onClose,
  targetType,
  currentTargetId,
  availableScenarios,
}: ScenarioComparisonProps) {
  // Convert available scenarios to display format with colors and line styles
  const getAvailableScenarios = (): Scenario[] => {
    const colors = ["#000000", "#06b6d4", "#8b5cf6", "#10b981", "#f59e0b"];
    const lineStyles: ("solid" | "dashed")[] = [
      "solid",
      "dashed",
      "dashed",
      "solid",
      "dashed",
    ];

    console.log("Available scenarios:", availableScenarios);
    console.log("Current target ID:", currentTargetId);
    console.log("Target type:", targetType);

    return availableScenarios.map((scenario, index) => ({
      id: scenario.id,
      name: scenario.name,
      color: colors[index % colors.length],
      lineStyle: lineStyles[index % lineStyles.length],
    }));
  };

  const scenarios = getAvailableScenarios();
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>([]);

  // Initialize selected scenarios after scenarios are available
  useEffect(() => {
    if (scenarios.length > 0 && selectedScenarios.length === 0) {
      setSelectedScenarios([scenarios[0].id]);
    }
  }, [scenarios.length, selectedScenarios.length]);

  const toggleScenario = (scenarioId: string) => {
    setSelectedScenarios((prev) =>
      prev.includes(scenarioId)
        ? prev.filter((id) => id !== scenarioId)
        : [...prev, scenarioId],
    );
  };

  if (!isOpen) return null;

  // Handle empty scenarios case
  if (!availableScenarios || availableScenarios.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full m-4 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              No Scenarios Available
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <p className="text-gray-600 mb-4">
            No scenarios are available for this target. Please create scenarios
            first.
          </p>
          <Button onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Compare Scenarios -{" "}
              {currentTargetId
                .replace("-", " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Select scenarios to compare their projected outcomes and
              implementation approaches.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Scenario Selection */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Select Scenarios to Compare ({selectedScenarios.length}/
              {scenarios.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scenarios.map((scenario) => (
                <div
                  key={scenario.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedScenarios.includes(scenario.id)
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => toggleScenario(scenario.id)}
                >
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={selectedScenarios.includes(scenario.id)}
                      onChange={() => {}} // handled by div onClick
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: scenario.color }}
                        />
                        <span className="font-medium text-gray-900">
                          {scenario.name || scenario.id}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Charts and Results */}
          {selectedScenarios.length > 0 && (
            <>
              {/* Charts Section */}
              <div className="mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <ScenarioComparisonChart
                    selectedScenarios={selectedScenarios}
                    scenarios={scenarios}
                    scenarioData={availableScenarios}
                    targetType={targetType}
                    currentTargetId={currentTargetId}
                  />
                </div>
              </div>

              {/* Table Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Scenario Metrics Comparison
                </h3>
                <ScenarioComparisonTable
                  selectedScenarios={selectedScenarios}
                  scenarios={scenarios}
                  scenarioData={availableScenarios}
                  targetType={targetType}
                  currentTargetId={currentTargetId}
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            disabled={selectedScenarios.length === 0}
            className="bg-[#3F6EE8] hover:bg-[#345FD4]"
          >
            <Check className="w-4 h-4 mr-2" />
            Analyze Selected ({selectedScenarios.length})
          </Button>
        </div>
      </div>
    </div>
  );
}
