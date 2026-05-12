import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Settings, Plus } from "lucide-react";

interface ThresholdConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThresholdConfigModal({ isOpen, onClose }: ThresholdConfigModalProps) {
  const [thresholds, setThresholds] = useState([
    { id: 1, name: "High Impact", min: 75, max: 100, color: "bg-red-500" },
    { id: 2, name: "Medium Impact", min: 50, max: 74, color: "bg-yellow-500" },
    { id: 3, name: "Low Impact", min: 0, max: 49, color: "bg-green-500" }
  ]);

  if (!isOpen) return null;

  const handleSave = () => {
    console.log("Saving thresholds:", thresholds);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-gray-500" />
            <h2 className="text-xl font-semibold text-gray-900">Configure Thresholds</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Impact Thresholds</h3>
            <p className="text-sm text-gray-600">
              Define ranges for categorizing scenario impacts. These thresholds help classify 
              the level of impact each scenario will have on your targets.
            </p>
          </div>

          <div className="space-y-4">
            {thresholds.map((threshold, index) => (
              <div key={threshold.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full ${threshold.color}`} />
                    <Label className="font-medium">{threshold.name}</Label>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Threshold {index + 1}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`min-${threshold.id}`} className="text-sm">
                      Minimum %
                    </Label>
                    <Input
                      id={`min-${threshold.id}`}
                      type="number"
                      value={threshold.min}
                      onChange={(e) => {
                        const newThresholds = [...thresholds];
                        newThresholds[index].min = parseInt(e.target.value) || 0;
                        setThresholds(newThresholds);
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`max-${threshold.id}`} className="text-sm">
                      Maximum %
                    </Label>
                    <Input
                      id={`max-${threshold.id}`}
                      type="number"
                      value={threshold.max}
                      onChange={(e) => {
                        const newThresholds = [...thresholds];
                        newThresholds[index].max = parseInt(e.target.value) || 0;
                        setThresholds(newThresholds);
                      }}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            className="w-full mt-4 border-dashed"
            onClick={() => {
              const newId = Math.max(...thresholds.map(t => t.id)) + 1;
              setThresholds([...thresholds, {
                id: newId,
                name: `Custom Threshold ${newId}`,
                min: 0,
                max: 100,
                color: "bg-blue-500"
              }]);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Threshold
          </Button>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-[#3F6EE8] hover:bg-[#345FD4]">
            Save Thresholds
          </Button>
        </div>
      </div>
    </div>
  );
}
