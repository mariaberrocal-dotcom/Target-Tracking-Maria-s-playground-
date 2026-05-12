import React, { createContext, useContext, useState, ReactNode } from "react";

interface SiteContextType {
  selectedSite: string | null;
  isSiteManagerMode: boolean;
  setSelectedSite: (site: string | null) => void;
  getSiteInfo: (siteId: string) => any;
}

interface SiteInfo {
  id: string;
  name: string;
  status: string;
  usage: string;
  manager: string;
  location: string;
  currentProgress: number;
  targetProgress: number;
  monthlyUsage: number;
  monthlyTarget: number;
}

const siteData: Record<string, SiteInfo> = {
  rio: {
    id: "rio",
    name: "Rio de Janeiro Plant",
    status: "active",
    usage: "12.5k m³/month",
    manager: "Carlos Silva",
    location: "Rio de Janeiro, Brazil",
    currentProgress: 78,
    targetProgress: 85,
    monthlyUsage: 12500,
    monthlyTarget: 11000,
  },
  "sao-paulo": {
    id: "sao-paulo",
    name: "São Paulo Facility",
    status: "active",
    usage: "8.2k m³/month",
    manager: "Ana Santos",
    location: "São Paulo, Brazil",
    currentProgress: 82,
    targetProgress: 80,
    monthlyUsage: 8200,
    monthlyTarget: 7800,
  },
  "buenos-aires": {
    id: "buenos-aires",
    name: "Buenos Aires Plant",
    status: "active",
    usage: "15.1k m³/month",
    manager: "Diego Rodriguez",
    location: "Buenos Aires, Argentina",
    currentProgress: 65,
    targetProgress: 80,
    monthlyUsage: 15100,
    monthlyTarget: 13500,
  },
  lima: {
    id: "lima",
    name: "Lima Operations",
    status: "active",
    usage: "6.8k m³/month",
    manager: "Maria Gonzalez",
    location: "Lima, Peru",
    currentProgress: 88,
    targetProgress: 85,
    monthlyUsage: 6800,
    monthlyTarget: 6500,
  },
  bogota: {
    id: "bogota",
    name: "Bogotá Site",
    status: "maintenance",
    usage: "4.2k m³/month",
    manager: "Luis Herrera",
    location: "Bogotá, Colombia",
    currentProgress: 45,
    targetProgress: 75,
    monthlyUsage: 4200,
    monthlyTarget: 4000,
  },
  monterrey: {
    id: "monterrey",
    name: "Monterrey Facility",
    status: "active",
    usage: "9.7k m³/month",
    manager: "Isabel Martinez",
    location: "Monterrey, Mexico",
    currentProgress: 91,
    targetProgress: 85,
    monthlyUsage: 9700,
    monthlyTarget: 8800,
  },
};

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [selectedSite, setSelectedSite] = useState<string | null>(null);

  const getSiteInfo = (siteId: string) => {
    return siteData[siteId];
  };

  const isSiteManagerMode = selectedSite !== null;

  return (
    <SiteContext.Provider
      value={{
        selectedSite,
        isSiteManagerMode,
        setSelectedSite,
        getSiteInfo,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (context === undefined) {
    throw new Error("useSite must be used within a SiteProvider");
  }
  return context;
}
