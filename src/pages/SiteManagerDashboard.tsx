import { useState } from "react";
import {
  Target,
  TrendingUp,
  Plus,
  Calendar,
  Droplets,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Settings,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteManagerModals } from "@/components/SiteManagerModals";

export default function SiteManagerDashboard() {
  const [siteName] = useState("Rio de Janeiro Plant");
  const [currentProgress] = useState(78);
  const [targetProgress] = useState(85);
  const [monthlyUsage] = useState(12500);
  const [monthlyTarget] = useState(11000);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const alerts = [
    {
      type: "warning",
      message: "Monthly usage 13% above target",
      urgent: true,
    },
    {
      type: "info",
      message: "New efficiency project ready for review",
      urgent: false,
    },
  ];

  const recentProjects = [
    {
      name: "Cooling Tower Optimization",
      status: "In Progress",
      impact: "Save 2,500 m³/month",
      completion: 65,
    },
    {
      name: "Leak Detection System",
      status: "Completed",
      impact: "Saved 1,800 m³/month",
      completion: 100,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simplified Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-3">
            <Droplets className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                {siteName}
              </h1>
              <p className="text-sm text-gray-500">
                Water Management Dashboard
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Status Overview - At-a-glance clarity */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Current Progress */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Progress to Target
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {currentProgress}%
                  </span>
                  <span className="text-sm text-gray-500">
                    of {targetProgress}% target
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                    style={{
                      width: `${(currentProgress / targetProgress) * 100}%`,
                    }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  {currentProgress < targetProgress ? (
                    <span className="text-orange-600">
                      Need {targetProgress - currentProgress}% improvement
                    </span>
                  ) : (
                    <span className="text-green-600">Target achieved!</span>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Usage */}
          <Card className="border-l-4 border-l-orange-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Droplets className="h-5 w-5 text-orange-500" />
                This Month's Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {monthlyUsage.toLocaleString()}
                  </span>
                  <span className="text-sm text-gray-500">m³</span>
                </div>
                <p className="text-sm">
                  Target: {monthlyTarget.toLocaleString()} m³
                </p>
                <div className="flex items-center gap-1">
                  {monthlyUsage > monthlyTarget ? (
                    <>
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <span className="text-orange-600 text-sm">
                        {(
                          ((monthlyUsage - monthlyTarget) / monthlyTarget) *
                          100
                        ).toFixed(0)}
                        % over target
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-green-600 text-sm">On track</span>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Status */}
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-500" />
                Quick Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Active Projects</span>
                  <Badge variant="secondary">3</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Alerts</span>
                  <Badge variant="destructive">2</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Next Review</span>
                  <span className="text-sm font-medium">In 5 days</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts - Immediate attention items */}
        {alerts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Needs Your Attention
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.map((alert, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.urgent
                      ? "bg-orange-50 border-l-orange-500"
                      : "bg-blue-50 border-l-blue-500"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {alert.message}
                    </p>
                    <Button size="sm" variant="outline">
                      Review
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Recent Projects - Show what's happening */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Projects</CardTitle>
            <Button size="sm" variant="outline">
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProjects.map((project, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">
                      {project.name}
                    </h4>
                    <Badge
                      variant={
                        project.status === "Completed" ? "default" : "secondary"
                      }
                      className={
                        project.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : ""
                      }
                    >
                      {project.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{project.impact}</p>
                  {project.status !== "Completed" && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${project.completion}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Simple Historical Data View */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Water Usage Trend</CardTitle>
            <Button size="sm" variant="outline">
              View Details
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-500">
                <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p className="text-sm">
                  Simple chart showing last 6 months usage vs targets
                </p>
                <p className="text-xs text-gray-400">
                  Click "View Details" for full historical data
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modals for actions */}
      <SiteManagerModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}
