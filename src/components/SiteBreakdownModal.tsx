import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Building2 } from "lucide-react";

interface SiteBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SiteBreakdownModal({ isOpen, onClose }: SiteBreakdownModalProps) {
  if (!isOpen) return null;

  const sitesData = [
    {
      name: "ARG - Buenos Aires",
      targetCreated: "Yes",
      status: "On Track",
      targetValue: "2.5 m³",
      targetYear: "2030",
      baselineValue: "4.2 m³",
      baselineYear: "2024",
    },
    {
      name: "BRA - Rio de Janeiro",
      targetCreated: "Yes", 
      status: "On Track",
      targetValue: "2.8 m³",
      targetYear: "2030",
      baselineValue: "4.5 m³",
      baselineYear: "2024",
    },
    {
      name: "BRA - São Paulo",
      targetCreated: "Yes",
      status: "Off Track", 
      targetValue: "2.2 m³",
      targetYear: "2030",
      baselineValue: "3.8 m³",
      baselineYear: "2024",
    },
    {
      name: "COL - Bogotá",
      targetCreated: "No",
      status: "N/A",
      targetValue: "-",
      targetYear: "-",
      baselineValue: "8.2 m³",
      baselineYear: "2024",
    },
    {
      name: "VEN - Caracas",
      targetCreated: "No",
      status: "N/A", 
      targetValue: "-",
      targetYear: "-",
      baselineValue: "9.1 m³",
      baselineYear: "2024",
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Site-Level WUR Breakdown</h2>
            <p className="text-sm text-gray-600 mt-1">
              Track WUR target implementation and progress across all facilities.
            </p>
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
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-6 font-medium text-gray-600">
                    Site Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Target Created
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Target Value
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Target Year
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Baseline Value
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Baseline Year
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {sitesData.map((site, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-gray-400" />
                        <span className="font-medium text-gray-900">
                          {site.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge className={site.targetCreated === "Yes" ? "bg-green-100 text-green-800 border-green-200" : "bg-red-100 text-red-800 border-red-200"}>
                        {site.targetCreated}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <Badge className={
                        site.status === "On Track" ? "bg-green-100 text-green-800 border-green-200" :
                        site.status === "Off Track" ? "bg-red-100 text-red-800 border-red-200" :
                        "bg-gray-100 text-gray-600 border-gray-200"
                      }>
                        {site.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-4">
                      <span className={site.targetValue === "-" ? "text-gray-400" : "font-medium"}>
                        {site.targetValue}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={site.targetYear === "-" ? "text-gray-400" : ""}>
                        {site.targetYear}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-medium">{site.baselineValue}</span>
                    </td>
                    <td className="py-4 px-4">{site.baselineYear}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {site.targetCreated === "No" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs px-2 py-1 border-[#35a1c9] text-[#35a1c9]"
                          >
                            + Create Target
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs px-2 py-1"
                          >
                            View Details
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
