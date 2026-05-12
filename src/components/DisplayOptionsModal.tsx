import { useState } from "react";
import { X, RotateCcw, Save, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ColumnConfig {
  key: string;
  label: string;
  enabled: boolean;
  required?: boolean;
}

interface DisplayOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  columns: ColumnConfig[];
  onSave: (columns: ColumnConfig[]) => void;
}

export function DisplayOptionsModal({
  isOpen,
  onClose,
  columns,
  onSave,
}: DisplayOptionsModalProps) {
  const [localColumns, setLocalColumns] = useState<ColumnConfig[]>(columns);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    if (localColumns[index].required) return;

    const updated = [...localColumns];
    updated[index].enabled = !updated[index].enabled;
    setLocalColumns(updated);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();

    if (draggedIndex === null) return;

    const updated = [...localColumns];
    const draggedItem = updated[draggedIndex];

    // Remove the dragged item
    updated.splice(draggedIndex, 1);

    // Insert it at the new position
    updated.splice(dropIndex, 0, draggedItem);

    setLocalColumns(updated);
    setDraggedIndex(null);
  };

  const handleReset = () => {
    setLocalColumns(columns);
  };

  const handleSave = () => {
    onSave(localColumns);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 [&>button]:hidden">
        <DialogHeader className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-medium text-gray-900">
              Display options
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="px-6 py-4">
          <div className="mb-4">
            <h3 className="text-base font-medium text-gray-900 mb-2">
              Display properties/columns
            </h3>
            <p className="text-sm text-gray-600">
              Add or remove properties/columns. Reorder the information as
              needed.
            </p>
          </div>

          <div className="space-y-2">
            {localColumns.map((column, index) => (
              <div
                key={column.key}
                draggable={!column.required}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                className={`flex items-center justify-between py-2 px-3 rounded-lg border border-gray-100 bg-white ${
                  !column.required ? "cursor-move hover:bg-gray-50" : ""
                } ${draggedIndex === index ? "opacity-50" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`${!column.required ? "text-gray-400" : "text-gray-300"}`}
                  >
                    <GripVertical className="h-4 w-4" />
                  </div>
                  <span className="text-sm text-gray-700">
                    {column.label}
                    {column.required && (
                      <span className="text-gray-500 ml-1">(required)</span>
                    )}
                  </span>
                </div>
                <Switch
                  checked={column.enabled}
                  onCheckedChange={() => handleToggle(index)}
                  disabled={column.required}
                  className="data-[state=checked]:bg-teal-600"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={handleReset}
            className="text-teal-600 hover:text-teal-700 hover:bg-teal-50"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button
            onClick={handleSave}
            className="bg-gray-600 hover:bg-gray-700 text-white"
          >
            <Save className="h-4 w-4 mr-2" />
            Save changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
