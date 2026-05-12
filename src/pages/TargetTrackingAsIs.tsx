import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { TabNavigation } from "@/components/TabNavigation";
import { Sidebar } from "@/components/Sidebar";
import { DashboardControls } from "@/components/DashboardControls";
import { TargetChart } from "@/components/TargetChart";
import { TargetTable } from "@/components/TargetTable";
import { ScenarioImpact } from "@/components/TargetScenariosMetrics";
import { TargetEvolutionChart } from "@/components/TargetEvolutionChart";
import { TargetProjectsTable } from "@/components/TargetProjectsTable";
import { ProjectsDatabase } from "@/components/ProjectsDatabase";
import { SiteManagerView } from "@/components/SiteManagerView";
import { useSite } from "@/contexts/SiteContext";

export default function TargetTrackingAsIs() {
  const navigate = useNavigate();
  const [activeMainTab, setActiveMainTab] = useState("target-tracking");
  const [activeSubSection, setActiveSubSection] = useState("target-dashboard");
  const { selectedSite, setSelectedSite, isSiteManagerMode } = useSite();

  const handleMainTabChange = (tab: string) => {
    setActiveMainTab(tab);
    navigate(`/target-tracking?tab=${encodeURIComponent(tab)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <TabNavigation activeMainTab={activeMainTab} onMainTabChange={handleMainTabChange} />

      <div className="flex w-auto self-stretch">
        <Sidebar onSiteSelect={setSelectedSite} selectedSite={selectedSite} />

        <main className="flex-1 w-auto max-w-[1200px]">
          {isSiteManagerMode ? (
            <SiteManagerView />
          ) : (
            <div className="p-6 w-full flex flex-col justify-center items-start self-stretch">
              {/* Page header */}
              <div className="mb-5 w-full flex flex-row gap-3">
                <button
                  className="flex items-center justify-center w-9 h-9 rounded-full overflow-hidden"
                  style={{ backgroundColor: "rgba(218, 234, 253, 1)" }}
                >
                  <div className="relative h-auto text-blue-600 text-xl">◎</div>
                </button>
                <div className="flex flex-col">
                  <h1
                    className="text-xl font-semibold mb-0"
                    style={{ color: "rgba(42, 43, 45, 1)" }}
                  >
                    Target Tracking As Is
                  </h1>
                  <p className="text-gray-600 text-sm">
                    Ensure efficient, accurate, and effective target tracking
                    targets across all facilities
                  </p>
                </div>
              </div>

              {/* Tab navigation for dashboard sections */}
              <div className="overflow-hidden w-full self-center">
                <div className="w-auto self-center">
                  <nav
                    className="-mb-0 flex overflow-hidden rounded-lg h-auto flex-grow-0 w-auto self-center gap-2 p-2"
                    style={{ backgroundColor: "rgba(232, 238, 247, 0.48)" }}
                  >
                    <button
                      onClick={() => setActiveSubSection("target-dashboard")}
                      className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                        activeSubSection === "target-dashboard"
                          ? "bg-white text-gray-700"
                          : "text-gray-700 hover:bg-white/50"
                      }`}
                    >
                      Target dashboard
                    </button>
                    <button
                      onClick={() => setActiveSubSection("target-scenarios")}
                      className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                        activeSubSection === "target-scenarios"
                          ? "bg-white text-gray-700"
                          : "text-gray-700 hover:bg-white/50"
                      }`}
                    >
                      Target scenarios
                    </button>
                    <button
                      onClick={() => setActiveSubSection("project-database")}
                      className={`py-1 px-3 text-xs font-medium overflow-hidden rounded h-auto self-center ${
                        activeSubSection === "project-database"
                          ? "bg-white text-gray-700"
                          : "text-gray-700 hover:bg-white/50"
                      }`}
                    >
                      Project database
                    </button>
                  </nav>
                </div>
              </div>

              {/* Conditional content based on active sub-section */}
              {activeSubSection === "target-dashboard" && (
                <div className="bg-white mt-3 w-full rounded-lg overflow-hidden border border-gray-200">
                  <div className="mt-5 flex flex-row gap-5 w-full px-5">
                    <div className="flex flex-col items-start w-full flex-grow-0 justify-center">
                      <h2 className="text-lg font-medium text-gray-900 mb-1">
                        Target Dashboard
                      </h2>
                      <p className="text-sm text-gray-600 w-full self-center">
                        Compare different scenarios to evaluate progress toward
                        your targets
                      </p>
                    </div>
                    <div className="w-auto flex flex-col justify-end items-end flex-grow-0">
                      <DashboardControls />
                    </div>
                  </div>

                  {/* Chart section */}
                  <div className="bg-white border border-gray-200 rounded-lg flex-1 m-6 p-4">
                    <div className="text-sm text-gray-600 mb-2">
                      Target evolution
                    </div>
                    <div className="h-[280px] w-full">
                      <TargetChart />
                    </div>

                    <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-0.5 bg-teal-500"></div>
                        <span className="text-[10px]">Actual Consumption</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div
                          className="w-3 h-0.5 bg-blue-500"
                          style={{
                            borderTop: "1px dashed #3b82f6",
                            background: "transparent",
                          }}
                        ></div>
                        <span className="text-[10px]">
                          Forecast (No Projects)
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-0.5 bg-black"></div>
                        <span className="text-[10px]">Target</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-0.5 bg-emerald-600"></div>
                        <span className="text-[10px]">
                          Forecast (With Projects)
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div
                          className="w-3 h-0.5 bg-cyan-500"
                          style={{
                            borderTop: "1px dashed #06b6d4",
                            background: "transparent",
                          }}
                        ></div>
                        <span className="text-[10px]">
                          Scenario 1 (Aggressive)
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div
                          className="w-3 h-0.5 bg-purple-500"
                          style={{
                            borderTop: "1px dashed #8b5cf6",
                            background: "transparent",
                          }}
                        ></div>
                        <span className="text-[10px]">
                          Scenario 2 (Conservative)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Table section */}
                  <div className="bg-white border-0 mt-6 overflow-hidden">
                    <TargetTable />
                  </div>
                </div>
              )}

              {/* Target Scenarios content */}
              {activeSubSection === "target-scenarios" && (
                <div className="mt-3 w-full space-y-6">
                  <ScenarioImpact />
                  <TargetEvolutionChart />
                  <TargetProjectsTable />
                </div>
              )}

              {/* Project Database content */}
              {activeSubSection === "project-database" && (
                <div className="mt-3 w-full">
                  <ProjectsDatabase />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
