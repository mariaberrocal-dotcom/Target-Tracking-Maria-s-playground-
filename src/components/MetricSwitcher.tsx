import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Settings } from "lucide-react";

interface MetricSwitcherProps {
  onConfigureThresholds: () => void;
}

export function MetricSwitcher({ onConfigureThresholds }: MetricSwitcherProps) {
  const [activeMetric, setActiveMetric] = useState("water-efficiency");

  const metrics = [
    {
      id: "water-efficiency",
      title: "Water Efficiency",
      description: "Optimize water usage efficiency across operations",
      scenarios: 3,
      unit: "m³",
      colors: ["bg-blue-500", "bg-green-500", "bg-orange-500"]
    },
    {
      id: "water-use-ratio", 
      title: "Water Use Ratio",
      description: "Monitor and improve water use efficiency ratios",
      scenarios: 2,
      unit: "ratio",
      colors: ["bg-red-500", "bg-blue-500"]
    },
    {
      id: "water-consumption",
      title: "Water Consumption", 
      description: "Track and reduce total water consumption",
      scenarios: 3,
      unit: "m³",
      colors: ["bg-green-500", "bg-blue-500", "bg-purple-500"]
    }
  ];

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">Target Metric</h3>
          <p className="text-sm text-gray-600">
            Switch between different metrics and configure impact thresholds
          </p>
        </div>
        <Button
          variant="outline"
          className="flex items-center gap-2"
          onClick={onConfigureThresholds}
        >
          <Settings className="h-4 w-4" />
          Configure Thresholds
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <Card
            key={metric.id}
            className={`cursor-pointer transition-all ${
              activeMetric === metric.id
                ? "ring-2 ring-blue-500 bg-blue-50"
                : "hover:shadow-md"
            }`}
            onClick={() => setActiveMetric(metric.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{metric.title}</h4>
                {activeMetric === metric.id && (
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                    Active
                  </span>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mb-3">
                {metric.description}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">{metric.scenarios} scenarios</span>
                  <div className="flex gap-1">
                    {metric.colors.map((color, index) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full ${color}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">Unit: {metric.unit}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
