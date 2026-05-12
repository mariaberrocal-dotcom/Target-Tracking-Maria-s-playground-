import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScenarioBuilder } from "@/components/ScenarioBuilder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Target, TrendingUp, Plus, BarChart3 } from "lucide-react";

interface SiteManagerModalsProps {
  activeModal: string | null;
  onClose: () => void;
}

export function SiteManagerModals({
  activeModal,
  onClose,
}: SiteManagerModalsProps) {
  const [formData, setFormData] = useState({
    targetReduction: "",
    targetDate: "",
    productionIncrease: "",
    forecastPeriod: "",
    projectName: "",
    projectType: "",
    expectedSavings: "",
    scenarioName: "",
    scenarioType: "",
  });

  const handleSubmit = () => {
    // Handle form submission
    console.log("Form submitted:", formData);
    onClose();
  };

  // Create Target Modal
  const CreateTargetModal = () => (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-500" />
          Set New Water Target
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="target">Water Reduction Goal (%)</Label>
          <Input
            id="target"
            type="number"
            placeholder="e.g., 15"
            value={formData.targetReduction}
            onChange={(e) =>
              setFormData({ ...formData, targetReduction: e.target.value })
            }
          />
          <p className="text-xs text-gray-500">
            Percentage reduction from current usage
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="targetDate">Target Date</Label>
          <Input
            id="targetDate"
            type="date"
            value={formData.targetDate}
            onChange={(e) =>
              setFormData({ ...formData, targetDate: e.target.value })
            }
          />
        </div>
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Current Usage:</strong> 12,500 m³/month
            <br />
            <strong>New Target:</strong>{" "}
            {formData.targetReduction
              ? (
                  12500 *
                  (1 - Number(formData.targetReduction) / 100)
                ).toLocaleString()
              : "---"}{" "}
            m³/month
          </p>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Create Target</Button>
      </DialogFooter>
    </DialogContent>
  );

  // Update Forecast Modal
  const UpdateForecastModal = () => (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-500" />
          Update Production Forecast
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="production">Expected Production Change (%)</Label>
          <Input
            id="production"
            type="number"
            placeholder="e.g., +10 or -5"
            value={formData.productionIncrease}
            onChange={(e) =>
              setFormData({ ...formData, productionIncrease: e.target.value })
            }
          />
          <p className="text-xs text-gray-500">
            Positive for increase, negative for decrease
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="period">Forecast Period</Label>
          <Select
            value={formData.forecastPeriod}
            onValueChange={(value) =>
              setFormData({ ...formData, forecastPeriod: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">Next 3 months</SelectItem>
              <SelectItem value="6months">Next 6 months</SelectItem>
              <SelectItem value="1year">Next year</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <p className="text-sm text-green-800">
            This will update your water usage projections and help calculate
            realistic targets.
          </p>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Update Forecast</Button>
      </DialogFooter>
    </DialogContent>
  );

  // Create Project Modal
  const CreateProjectModal = () => (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-purple-500" />
          Create New Project
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="projectName">Project Name</Label>
          <Input
            id="projectName"
            placeholder="e.g., Fix cooling tower leaks"
            value={formData.projectName}
            onChange={(e) =>
              setFormData({ ...formData, projectName: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="projectType">Project Type</Label>
          <Select
            value={formData.projectType}
            onValueChange={(value) =>
              setFormData({ ...formData, projectType: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="leak-repair">Leak Repair</SelectItem>
              <SelectItem value="equipment-upgrade">
                Equipment Upgrade
              </SelectItem>
              <SelectItem value="process-optimization">
                Process Optimization
              </SelectItem>
              <SelectItem value="recycling">Water Recycling</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="savings">Expected Water Savings (m³/month)</Label>
          <Input
            id="savings"
            type="number"
            placeholder="e.g., 500"
            value={formData.expectedSavings}
            onChange={(e) =>
              setFormData({ ...formData, expectedSavings: e.target.value })
            }
          />
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <p className="text-sm text-purple-800">
            💡 <strong>Tip:</strong> Start with small, quick wins that you can
            implement immediately.
          </p>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Create Project</Button>
      </DialogFooter>
    </DialogContent>
  );

  // Run Scenario Modal
  const RunScenarioModal = () => (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-orange-500" />
          Run Target Scenario
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="scenarioName">Scenario Name</Label>
          <Input
            id="scenarioName"
            placeholder="e.g., Aggressive Water Savings"
            value={formData.scenarioName}
            onChange={(e) =>
              setFormData({ ...formData, scenarioName: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="scenarioType">Scenario Type</Label>
          <Select
            value={formData.scenarioType}
            onValueChange={(value) =>
              setFormData({ ...formData, scenarioType: value })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select scenario" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="conservative">
                Conservative (10-15% reduction)
              </SelectItem>
              <SelectItem value="moderate">
                Moderate (15-25% reduction)
              </SelectItem>
              <SelectItem value="aggressive">
                Aggressive (25%+ reduction)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="bg-orange-50 p-3 rounded-lg space-y-2">
          <p className="text-sm text-orange-800">
            <strong>What this does:</strong>
          </p>
          <ul className="text-xs text-orange-700 space-y-1">
            <li>• Shows if your target is achievable</li>
            <li>• Identifies required projects</li>
            <li>• Estimates timeline and costs</li>
          </ul>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Run Scenario</Button>
      </DialogFooter>
    </DialogContent>
  );

  return (
    <>
      <Dialog open={!!activeModal && activeModal !== "create-scenario"} onOpenChange={() => onClose()}>
        {activeModal === "create-target" && <CreateTargetModal />}
        {activeModal === "update-forecast" && <UpdateForecastModal />}
        {activeModal === "create-project" && <CreateProjectModal />}
        {activeModal === "run-scenario" && <RunScenarioModal />}
      </Dialog>

      {/* Scenario Builder Modal */}
      <ScenarioBuilder
        isOpen={activeModal === "create-scenario"}
        onClose={onClose}
        targetName="Current Target"
        onSave={(scenario) => {
          console.log("Saving scenario:", scenario);
          onClose();
        }}
      />
    </>
  );
}
