import { useState } from "react";
import { Settings, RotateCcw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DEFAULT_THRESHOLDS,
  buildTagThresholdsFromBoundaries,
  TagThresholds,
} from "@/utils/projectTagging";
import { useProjectTagging } from "@/contexts/ProjectTaggingContext";

interface ProjectTaggingControlProps {
  className?: string;
}

export function ProjectTaggingControl({
  className,
}: ProjectTaggingControlProps) {
  const { thresholds, setThresholds } = useProjectTagging();
  const [isOpen, setIsOpen] = useState(false);

  // Two-boundary model
  const [lm, setLm] = useState<number>(thresholds.green.max);
  const [mh, setMh] = useState<number>(thresholds.orange.max);

  const handleApply = () => {
    if (!isValid()) return;
    const computed = buildTagThresholdsFromBoundaries(lm, mh);
    setThresholds(computed);
    setIsOpen(false);
  };

  const handleReset = () => {
    const defaultLm = DEFAULT_THRESHOLDS.green.max;
    const defaultMh = DEFAULT_THRESHOLDS.orange.max;
    setLm(defaultLm);
    setMh(defaultMh);
    setThresholds(buildTagThresholdsFromBoundaries(defaultLm, defaultMh));
  };

  const isValid = () => Number.isFinite(lm) && Number.isFinite(mh) && lm >= 0 && mh > lm;

  const formatVal = (n: number) =>
    new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  const computed: TagThresholds = buildTagThresholdsFromBoundaries(lm, mh);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (open) {
        setLm(thresholds.green.max);
        setMh(thresholds.orange.max);
      }
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Settings className="h-4 w-4 mr-2" />
          Tag thresholds
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl p-0">
        <div className="flex flex-col">
          <div className="px-6 pt-6">
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-xl">Set project impact tags</DialogTitle>
              <DialogDescription>
                Tags are based on the CapEx / project impact value (USD/m³). Use tags to classify projects based on threshold ranges.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="px-6 pt-2">
            <div className="flex items-start gap-2 text-gray-700">
              <div className="mt-0.5 rounded-full bg-blue-50 p-1 border border-blue-100">
                <Info className="h-4 w-4 text-blue-600" />
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Tags are based on the CapEx / project impact value (USD/m³).</span>
                <span className="block">Use tags to classify projects based on threshold ranges.</span>
              </div>
            </div>
          </div>

          <div className="px-6 pt-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="text-sm text-gray-700 mb-3">
                Define the medium thresholds; low and high will be calculated automatically.
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lm" className="text-xs text-gray-700">Min</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="lm"
                      type="number"
                      value={lm}
                      onChange={(e) => setLm(parseFloat(e.target.value) || 0)}
                      className="h-9"
                      step="0.01"
                      min={0}
                    />
                    <span className="text-xs text-gray-500">USD/m³</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Values below are low cost projects</div>
                </div>
                <div>
                  <Label htmlFor="mh" className="text-xs text-gray-700">Max</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="mh"
                      type="number"
                      value={mh}
                      onChange={(e) => setMh(parseFloat(e.target.value) || 0)}
                      className="h-9"
                      step="0.01"
                      min={0}
                    />
                    <span className="text-xs text-gray-500">USD/m³</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Values above are high cost projects</div>
                </div>
              </div>

              {!isValid() && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded mt-3">
                  Thresholds must be non-negative and Max must be greater than Min.
                </div>
              )}
            </div>
          </div>

          <div className="px-6 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-md border border-green-200 bg-green-50 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">Low cost</Badge>
                </div>
                <div className="text-sm font-medium text-gray-800">0 – {formatVal(computed.green.max)} USD/m³</div>
              </div>
              <div className="rounded-md border border-orange-200 bg-orange-50 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">Medium cost</Badge>
                </div>
                <div className="text-sm font-medium text-gray-800">{formatVal(computed.orange.min)} – {formatVal(computed.orange.max)} USD/m³</div>
              </div>
              <div className="rounded-md border border-red-200 bg-red-50 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-200">High cost</Badge>
                </div>
                <div className="text-sm font-medium text-gray-800">{formatVal(computed.red.min)}, no limit USD/m³</div>
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-5">
            <div className="ml-auto flex gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleApply} disabled={!isValid()} className="bg-[#3F6EE8] hover:bg-[#345FD4]">Save changes</Button>
              <Button variant="ghost" onClick={handleReset}><RotateCcw className="h-4 w-4 mr-1" />Reset</Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
