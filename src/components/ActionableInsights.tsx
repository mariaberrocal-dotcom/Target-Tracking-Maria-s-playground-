import { AlertTriangle, CheckCircle, TrendingUp, Target, BarChart3, Calendar, Eye, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ActionableInsight {
  id: string;
  type: "off-track" | "proactive" | "historical";
  status: "warning" | "success" | "info";
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  cta: string[];
  actions: (() => void)[];
  priority: "high" | "medium" | "low";
  layout?: "column" | "row";
}

interface ActionableInsightsProps {
  context: "target-overview" | "wur-overview";
  onOpenScenarioSimulator?: () => void;
  onEditProductionProjections?: () => void;
  onCreateNewProject?: () => void;
  onTestDryScenario?: () => void;
  onViewSiteLogs?: () => void;
  onAdjustUsagePlan?: () => void;
}

export function ActionableInsights({
  context,
  onOpenScenarioSimulator,
  onEditProductionProjections,
  onCreateNewProject,
  onTestDryScenario,
  onViewSiteLogs,
  onAdjustUsagePlan,
}: ActionableInsightsProps) {
  const getInsights = (): ActionableInsight[] => {
    if (context === "wur-overview") {
      return [
        {
          id: "wur-off-track",
          type: "off-track",
          status: "warning",
          icon: Target,
          title: "Water Use Ratio target status is off track",
          description: "Consider funding a new initiative or simulate an scenario to help you boost the business case",
          cta: ["Simulate a project", "Find new projects"],
          actions: [onOpenScenarioSimulator || (() => {}), onCreateNewProject || (() => {})],
          priority: "high",
        },
        {
          id: "wur-production-overperform",
          type: "off-track",
          status: "warning",
          icon: Target,
          title: "Production to date is significantly over performing the annual forecast of 2025",
          description: "Would you like to adjust the full-year forecast based on the performance so far?",
          cta: ["Go to Production data"],
          actions: [onEditProductionProjections || (() => {})],
          priority: "high",
        },
        {
          id: "wur-production-trend",
          type: "proactive",
          status: "info",
          icon: TrendingUp,
          title: "Production to date is significantly over performing the annual forecast",
          description: "Historic data shows irregularities vs the projection. Review your production forecast",
          cta: [],
          actions: [],
          priority: "medium",
          layout: "row",
        },
      ];
    }

    // target-overview context
    return [
      {
        id: "wur-off-track",
        type: "off-track",
        status: "warning",
        icon: Target,
        title: "Water Use Ratio target is off track",
        description: "Consider funding a new initiative or simulate a project to build up your business case",
        cta: ["Create New Project", "Find new project"],
        actions: [onCreateNewProject || (() => {}), onCreateNewProject || (() => {})],
        priority: "high",
      },
      {
        id: "production-overperform",
        type: "off-track",
        status: "warning",
        icon: Target,
        title: "Production to date is significantly over performing the annual forecast of 2025",
        description: "Would you like to adjust the full-year forecast based on the performance so far?",
        cta: ["Go to Production data"],
        actions: [onEditProductionProjections || (() => {})],
        priority: "high",
      },
      {
        id: "targets-on-track",
        type: "proactive",
        status: "success",
        icon: CheckCircle,
        title: "2 out of 3 targets are on track",
        description: "Great progress! Consider testing robustness under different scenarios to maintain performance.",
        cta: ["Compare Scenarios"],
        actions: [onOpenScenarioSimulator || (() => {})],
        priority: "low",
      },
    ];
  };

  const insights = getInsights();
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  const sortedInsights = insights.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

  const getStatusBadge = (priority: string, status: string, insightId: string) => {
    if (priority === "high" && status === "warning") {
      return (
        <Badge className="bg-red-100 text-red-800 border-red-200">
          Action needed
        </Badge>
      );
    }
    if (status === "success") {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          Insight
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
        Insight
      </Badge>
    );
  };

  return (
    <Card className="mt-6">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-medium text-gray-900">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          Actionable Insights for Site Managers
        </CardTitle>
        <p className="text-sm text-gray-600">
          Context-aware recommendations to optimize target performance and address potential issues.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedInsights.map((insight) => {
          const IconComponent = insight.icon;
          const isRowLayout = insight.layout === "row";
          const isHighPriority = insight.priority === "high";

          return (
            <div
              key={insight.id}
              className={`p-4 rounded-lg border transition-all ${
                isRowLayout
                  ? "border-blue-200 bg-blue-50 flex items-center gap-5"
                  : isHighPriority
                  ? "border-red-200 bg-white"
                  : insight.status === "success"
                  ? "border-green-200 bg-white"
                  : "border-blue-200 bg-blue-50"
              }`}
            >
              <div className={`flex items-start ${isRowLayout ? "w-full" : "justify-between mb-3"}`}>
                <div className={`flex items-start gap-3 ${isRowLayout ? "w-full" : ""} justify-start`}>
                  <div
                    className={`p-2 rounded-lg ${
                      isRowLayout
                        ? "bg-blue-100"
                        : isHighPriority
                        ? "bg-red-100"
                        : insight.status === "success"
                        ? "bg-green-100"
                        : "bg-blue-100"
                    }`}
                  >
                    <IconComponent
                      className={`h-4 w-4 ${
                        isRowLayout
                          ? "text-blue-600"
                          : isHighPriority
                          ? "text-red-600"
                          : insight.status === "success"
                          ? "text-green-600"
                          : "text-blue-600"
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-900">{insight.title}</h4>
                      {getStatusBadge(insight.priority, insight.status, insight.id)}
                    </div>
                    <p className="text-sm text-gray-600">{insight.description}</p>
                  </div>
                </div>
              </div>
              {insight.cta.length > 0 && (
                <div className={`flex ${isRowLayout ? "" : "justify-end"} ${insight.cta.length > 1 ? "gap-3" : ""}`}>
                  {insight.cta.map((ctaText, index) => (
                    <Button
                      key={index}
                      variant={index === insight.cta.length - 1 && isHighPriority ? "default" : "outline"}
                      size="sm"
                      onClick={insight.actions[index]}
                      className={`${
                        index === insight.cta.length - 1 && isHighPriority
                          ? index === 0 && insight.cta.length > 1
                            ? "border-[#3F6EE8] text-[#3F6EE8] hover:bg-blue-50"
                            : "bg-[#3F6EE8] hover:bg-[#345FD4] text-white"
                          : index === 0 && insight.cta.length > 1
                          ? "border-[#3F6EE8] text-[#3F6EE8] hover:bg-blue-50"
                          : insight.status === "success"
                          ? "border-[#3F6EE8] text-[#3F6EE8] hover:bg-blue-50"
                          : "border-blue-300 text-blue-700 hover:bg-blue-50"
                      }`}
                    >
                      {ctaText}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
