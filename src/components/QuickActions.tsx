import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Target,
  Layers,
  TrendingUp,
  Plus,
  Zap,
} from "lucide-react";

interface QuickActionsProps {
  siteName?: string;
  onAddProject?: () => void;
  onCreateScenario?: () => void;
}

export function QuickActions({ siteName, onAddProject, onCreateScenario }: QuickActionsProps) {
  const quickActions = [
    {
      id: "create-target",
      label: "Create Target",
      description: (
        <>
          Set new <br />
          sustainability goals
        </>
      ),
      icon: Target,
      color: "bg-blue-50 hover:bg-blue-100 border-blue-200",
      iconColor: "text-blue-600",
    },
    {
      id: "create-scenario",
      label: "Create Scenario",
      description: (
        <>
          Plan implementation <br />
          strategies
        </>
      ),
      icon: Layers,
      color: "bg-green-50 hover:bg-green-100 border-green-200",
      iconColor: "text-green-600",
    },
    {
      id: "production-forecast",
      label: "Set Production Forecast",
      description: (
        <>
          Update production
          <br />
          &nbsp;projections
        </>
      ),
      icon: TrendingUp,
      color: "bg-orange-50 hover:bg-orange-100 border-orange-200",
      iconColor: "text-orange-600",
    },

    {
      id: "add-project",
      label: "Add Project",
      description: (
        <>
          Create new <br />
          sustainability project
        </>
      ),
      icon: Plus,
      color: "bg-teal-50 hover:bg-teal-100 border-teal-200",
      iconColor: "text-teal-600",
    }
  ];

  return (
    <Card className="mt-5 border-gray-200 shadow-sm bg-gradient-to-br from-white to-gray-50/30">
      <CardContent className="p-6">
        <div className="mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Quick Actions
            </h3>
            <p className="text-sm text-gray-600">
              Fast access to key actions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const IconComponent = action.icon;
            return (
              <Button
                key={action.id}
                variant="outline"
                className={`
                  h-auto p-4 flex flex-col items-center gap-3 text-center
                  ${action.color} border hover:shadow-lg hover:-translate-y-1
                  transition-all duration-200 group relative overflow-hidden
                  backdrop-blur-sm
                `}
                onClick={() => {
                  if (action.id === "add-project" && onAddProject) {
                    onAddProject();
                  } else if (action.id === "create-scenario" && onCreateScenario) {
                    onCreateScenario();
                  } else {
                    // Handle other actions
                    console.log(`Clicked: ${action.id}`);
                  }
                }}
              >
                <div
                  className={`p-2 rounded-lg bg-white/80 ${action.iconColor} group-hover:scale-110 transition-transform duration-200`}
                >
                  <IconComponent className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900 text-sm">
                    {action.label}
                  </div>
                  <div className="text-xs text-gray-600 leading-tight">
                    {action.description}
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
