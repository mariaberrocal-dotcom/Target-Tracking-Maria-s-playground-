import { useEffect, useMemo, useState } from "react";
import { Search, Plus, Copy, Settings2, ExternalLink, FileText, Edit3, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DisplayOptionsModal, ColumnConfig } from "./DisplayOptionsModal";
import { ProjectTaggingControl } from "./ProjectTaggingControl";
import { ProjectTagBadge } from "./ProjectTagBadge";
import { parseCapexValue, calculateProjectTag } from "@/utils/projectTagging";
import { useProjectTagging } from "@/contexts/ProjectTaggingContext";
import { ProjectProfile } from "./ProjectProfile";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProjectsDatabaseProps {
  initialSite?: string;
  mode?: "repository" | "roadmap";
  selectedTargetId?: string | null;
  linkedTargetOptions?: Array<{
    id: string;
    name: string;
  }>;
}

const getLinkedTargets = (
  projectId: number,
  linkedTargetOptions: Array<{ id: string; name: string }>,
) => {
  if (linkedTargetOptions.length === 0) return [] as Array<{ id: string; name: string }>;
  if (projectId % 5 === 0) return [] as Array<{ id: string; name: string }>;

  const first = linkedTargetOptions[projectId % linkedTargetOptions.length];
  const second =
    projectId % 3 === 0 && linkedTargetOptions.length > 1
      ? linkedTargetOptions[(projectId + 1) % linkedTargetOptions.length]
      : null;

  return [first, second]
    .filter((target): target is { id: string; name: string } => Boolean(target))
    .filter((target, index, array) => array.findIndex((item) => item.id === target.id) === index);
};

// Mapping function to convert full site names to shorter project site names
const mapSiteNameToProjectSite = (fullSiteName: string): string => {
  const mapping: Record<string, string> = {
    "Rio de Janeiro Plant": "Rio de Janeiro",
    "São Paulo Facility": "São Paulo",
    "Buenos Aires Plant": "Buenos Aires",
    "Lima Operations": "Lima",
    "Bogotá Site": "Bogotá",
    "Monterrey Facility": "Monterrey"
  };
  return mapping[fullSiteName] || fullSiteName;
};

const projectsDatabaseData = [
  {
    id: 1,
    name: "Advanced Water Recycling System",
    siteRelated: "Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 300000, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "15%",
    capEx: "2,500,000 USD",
    yearlyOpEx: "185,000 USD",
    netPresentValue: "4,200,000 USD",
    perUnitCost: "8.33 USD",
    paybackPeriodRate: "3.2 years",
    createdBy: "Sarah Chen",
    startDate: "Mar 15, 2025",
    endDate: "Dec 20, 2027",
  },
  {
    id: 2,
    name: "Industrial Cooling Tower Optimization",
    siteRelated: "ARG - Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 30000, unit: "m3", hasWarning: true },
    impactMetric: "Withdrawals",
    waterBenefitRate: "8%",
    capEx: "150,000 USD",
    yearlyOpEx: "25,000 USD",
    netPresentValue: "285,000 USD",
    perUnitCost: "5.00 USD",
    paybackPeriodRate: "2.8 years",
    createdBy: "Miguel Rodriguez",
    startDate: "Feb 10, 2025",
    endDate: "Aug 30, 2025",
  },
  {
    id: 3,
    name: "Membrane Bioreactor Upgrade",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 900000, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "22%",
    capEx: "8,200,000 USD",
    yearlyOpEx: "650,000 USD",
    netPresentValue: "12,400,000 USD",
    perUnitCost: "9.11 USD",
    paybackPeriodRate: "4.1 years",
    createdBy: "Ana Silva",
    startDate: "Apr 01, 2025",
    endDate: "Nov 15, 2028",
  },
  {
    id: 4,
    name: "Smart Irrigation Control System",
    siteRelated: "Buenos Aires",
    phase: "Draft",
    projectImpact: { value: 125000, unit: "m3", hasWarning: false },
    impactMetric: "Discharges",
    waterBenefitRate: "18%",
    capEx: "750,000 USD",
    yearlyOpEx: "95,000 USD",
    netPresentValue: "1,850,000 USD",
    perUnitCost: "6.00 USD",
    paybackPeriodRate: "2.9 years",
    createdBy: "Carlos Mendoza",
    startDate: "May 20, 2025",
    endDate: "Sep 10, 2026",
  },
  {
    id: 5,
    name: "Closed-Loop Cleaning Systems",
    siteRelated: "ARG - Mendoza",
    phase: "Draft",
    projectImpact: { value: 85000, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "12%",
    capEx: "420,000 USD",
    yearlyOpEx: "68,000 USD",
    netPresentValue: "980,000 USD",
    perUnitCost: "4.94 USD",
    paybackPeriodRate: "3.5 years",
    createdBy: "Elena Vasquez",
    startDate: "Jun 05, 2025",
    endDate: "Jan 15, 2027",
  },
  {
    id: 6,
    name: "Groundwater Monitoring Enhancement",
    siteRelated: "São Paulo",
    phase: "Proposed",
    projectImpact: { value: 100000, unit: "m3", hasWarning: false },
    impactMetric: "Discharges",
    waterBenefitRate: "14%",
    capEx: "320,000 USD",
    yearlyOpEx: "45,000 USD",
    netPresentValue: "720,000 USD",
    perUnitCost: "3.20 USD",
    paybackPeriodRate: "2.1 years",
    createdBy: "Thabo Mthembu",
    startDate: "Jul 12, 2025",
    endDate: "Mar 28, 2026",
  },
  {
    id: 7,
    name: "Atmospheric Water Generation",
    siteRelated: "ARG - Buenos Aires",
    phase: "Proposed",
    projectImpact: { value: 55000, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "10%",
    capEx: "1,200,000 USD",
    yearlyOpEx: "180,000 USD",
    netPresentValue: "1,650,000 USD",
    perUnitCost: "21.82 USD",
    paybackPeriodRate: "5.2 years",
    createdBy: "Isabella Martinez",
    startDate: "Aug 18, 2025",
    endDate: "Dec 05, 2027",
  },
  {
    id: 8,
    name: "Deep Well Water Extraction Project",
    siteRelated: "Lima",
    phase: "Proposed",
    projectImpact: { value: 220000, unit: "m3", hasWarning: false },
    impactMetric: "Discharges",
    waterBenefitRate: "19%",
    capEx: "1,850,000 USD",
    yearlyOpEx: "125,000 USD",
    netPresentValue: "3,200,000 USD",
    perUnitCost: "8.41 USD",
    paybackPeriodRate: "3.8 years",
    createdBy: "Pedro Gonzalez",
    startDate: "Sep 02, 2025",
    endDate: "Apr 20, 2027",
  },
  {
    id: 9,
    name: "Biological Process Control Modernization",
    siteRelated: "Buenos Aires",
    phase: "Proposed",
    projectImpact: { value: 648566, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "25%",
    capEx: "3,400,000 USD",
    yearlyOpEx: "285,000 USD",
    netPresentValue: "6,850,000 USD",
    perUnitCost: "5.24 USD",
    paybackPeriodRate: "2.7 years",
    createdBy: "Francesco Rossi",
    startDate: "Oct 15, 2025",
    endDate: "Jun 30, 2028",
  },
  {
    id: 10,
    name: "Emergency Water Supply Network",
    siteRelated: "Bogotá",
    phase: "Approved",
    projectImpact: { value: 75000, unit: "m3", hasWarning: false },
    impactMetric: "Discharges",
    waterBenefitRate: "9%",
    capEx: "950,000 USD",
    yearlyOpEx: "145,000 USD",
    netPresentValue: "1,280,000 USD",
    perUnitCost: "12.67 USD",
    paybackPeriodRate: "4.6 years",
    createdBy: "Marie Dubois",
    startDate: "Nov 08, 2025",
    endDate: "May 15, 2027",
  },
  {
    id: 11,
    name: "Aquifer Recharge Infrastructure",
    siteRelated: "Monterrey",
    phase: "Approved",
    projectImpact: { value: 185000, unit: "m3", hasWarning: false },
    impactMetric: "Withdrawals",
    waterBenefitRate: "16%",
    capEx: "2,100,000 USD",
    yearlyOpEx: "165,000 USD",
    netPresentValue: "3,850,000 USD",
    perUnitCost: "11.35 USD",
    paybackPeriodRate: "4.2 years",
    createdBy: "Diego Hernandez",
    startDate: "Dec 01, 2025",
    endDate: "Aug 12, 2028",
  },
  {
    id: 12,
    name: "Pipeline Integrity Management System",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 500000, unit: "m3", hasWarning: false },
    waterBenefitRate: "20%",
    capEx: "1,650,000 USD",
    yearlyOpEx: "95,000 USD",
    netPresentValue: "4,250,000 USD",
    perUnitCost: "3.30 USD",
    paybackPeriodRate: "2.4 years",
    createdBy: "Bruno Santos",
    startDate: "Jan 20, 2025",
    endDate: "Jul 18, 2026",
  },
  {
    id: 13,
    name: "Optimized Batch Processing Controls",
    siteRelated: "Brasil - Rio",
    phase: "In Progress",
    projectImpact: { value: 700000, unit: "m3", hasWarning: false },
    waterBenefitRate: "23%",
    capEx: "2,200,000 USD",
    yearlyOpEx: "180,000 USD",
    netPresentValue: "5,800,000 USD",
    perUnitCost: "3.14 USD",
    paybackPeriodRate: "2.2 years",
    createdBy: "Carla Oliveira",
    startDate: "Feb 14, 2025",
    endDate: "Oct 30, 2026",
  },
  {
    id: 14,
    name: "High-Efficiency Reverse Osmosis Plant",
    siteRelated: "São Paulo",
    phase: "In Progress",
    projectImpact: { value: 450000, unit: "m3", hasWarning: false },
    waterBenefitRate: "27%",
    capEx: "4,800,000 USD",
    yearlyOpEx: "320,000 USD",
    netPresentValue: "8,200,000 USD",
    perUnitCost: "10.67 USD",
    paybackPeriodRate: "3.6 years",
    createdBy: "Jennifer Lopez",
    startDate: "Mar 08, 2025",
    endDate: "Sep 25, 2027",
  },
  {
    id: 15,
    name: "Sustainable Water Recovery Initiative",
    siteRelated: "ARG - Buenos Aires",
    phase: "Completed",
    projectImpact: { value: 280000, unit: "m3", hasWarning: false },
    waterBenefitRate: "17%",
    capEx: "1,450,000 USD",
    yearlyOpEx: "85,000 USD",
    netPresentValue: "2,950,000 USD",
    perUnitCost: "5.18 USD",
    paybackPeriodRate: "2.9 years",
    createdBy: "Roberto Garcia",
    startDate: "Jan 10, 2023",
    endDate: "Dec 15, 2024",
  },
  {
    id: 16,
    name: "Integrated Rainwater Harvesting System",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 1000000, unit: "m3", hasWarning: false },
    waterBenefitRate: "30%",
    capEx: "6,500,000 USD",
    yearlyOpEx: "285,000 USD",
    netPresentValue: "15,200,000 USD",
    perUnitCost: "6.50 USD",
    paybackPeriodRate: "3.1 years",
    createdBy: "Lucas Ferreira",
    startDate: "Mar 05, 2022",
    endDate: "Nov 20, 2024",
  },
  {
    id: 17,
    name: "Advanced Filtration Technology Upgrade",
    siteRelated: "Brasil - Rio",
    phase: "Completed",
    projectImpact: { value: 350000, unit: "m3", hasWarning: false },
    waterBenefitRate: "21%",
    capEx: "2,800,000 USD",
    yearlyOpEx: "165,000 USD",
    netPresentValue: "5,400,000 USD",
    perUnitCost: "8.00 USD",
    paybackPeriodRate: "3.4 years",
    createdBy: "Patricia Lima",
    startDate: "Jun 12, 2022",
    endDate: "Apr 08, 2024",
  },
  {
    id: 18,
    name: "Leak Detection and Repair Program",
    siteRelated: "Lima",
    phase: "Completed",
    projectImpact: { value: 125000, unit: "m3", hasWarning: false },
    waterBenefitRate: "13%",
    capEx: "650,000 USD",
    yearlyOpEx: "75,000 USD",
    netPresentValue: "1,450,000 USD",
    perUnitCost: "5.20 USD",
    paybackPeriodRate: "2.6 years",
    createdBy: "Michael Thompson",
    startDate: "Aug 15, 2023",
    endDate: "Feb 28, 2025",
  },
  {
    id: 19,
    name: "Copacabana Beach Water Quality Monitoring",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 75000, unit: "m3", hasWarning: false },
    waterBenefitRate: "12%",
    capEx: "380,000 USD",
    yearlyOpEx: "45,000 USD",
    netPresentValue: "850,000 USD",
    perUnitCost: "5.07 USD",
    paybackPeriodRate: "2.8 years",
    createdBy: "Isabella Santos",
    startDate: "Apr 15, 2025",
    endDate: "Sep 30, 2025",
  },
  {
    id: 20,
    name: "Tijuca Forest Watershed Protection Initiative",
    siteRelated: "Rio de Janeiro",
    phase: "Draft",
    projectImpact: { value: 650000, unit: "m3", hasWarning: false },
    waterBenefitRate: "28%",
    capEx: "4,200,000 USD",
    yearlyOpEx: "280,000 USD",
    netPresentValue: "9,800,000 USD",
    perUnitCost: "6.46 USD",
    paybackPeriodRate: "3.8 years",
    createdBy: "Rafael Costa",
    startDate: "Jun 01, 2025",
    endDate: "Dec 15, 2027",
  },
  {
    id: 21,
    name: "Smart Water Grid Implementation - Zone Sul",
    siteRelated: "Rio de Janeiro",
    phase: "Proposed",
    projectImpact: { value: 420000, unit: "m3", hasWarning: false },
    waterBenefitRate: "19%",
    capEx: "2,800,000 USD",
    yearlyOpEx: "190,000 USD",
    netPresentValue: "5,600,000 USD",
    perUnitCost: "6.67 USD",
    paybackPeriodRate: "3.2 years",
    createdBy: "Camila Rodrigues",
    startDate: "Aug 10, 2025",
    endDate: "Mar 25, 2027",
  },
  {
    id: 22,
    name: "Barra da Tijuca Desalination Plant",
    siteRelated: "Rio de Janeiro",
    phase: "Proposed",
    projectImpact: { value: 1200000, unit: "m3", hasWarning: false },
    waterBenefitRate: "35%",
    capEx: "12,500,000 USD",
    yearlyOpEx: "850,000 USD",
    netPresentValue: "22,400,000 USD",
    perUnitCost: "10.42 USD",
    paybackPeriodRate: "4.5 years",
    createdBy: "Eduardo Silva",
    startDate: "Sep 01, 2025",
    endDate: "Jul 30, 2029",
  },
  {
    id: 23,
    name: "Guanabara Bay Water Treatment Expansion",
    siteRelated: "Rio de Janeiro",
    phase: "Approved",
    projectImpact: { value: 850000, unit: "m3", hasWarning: false },
    waterBenefitRate: "24%",
    capEx: "6,800,000 USD",
    yearlyOpEx: "420,000 USD",
    netPresentValue: "12,200,000 USD",
    perUnitCost: "8.00 USD",
    paybackPeriodRate: "3.9 years",
    createdBy: "Gabriela Mendes",
    startDate: "May 20, 2025",
    endDate: "Nov 15, 2027",
  },
  {
    id: 24,
    name: "Rio's Industrial District Water Recycling Hub",
    siteRelated: "Rio de Janeiro",
    phase: "Approved",
    projectImpact: { value: 950000, unit: "m3", hasWarning: false },
    waterBenefitRate: "26%",
    capEx: "7,900,000 USD",
    yearlyOpEx: "480,000 USD",
    netPresentValue: "14,100,000 USD",
    perUnitCost: "8.32 USD",
    paybackPeriodRate: "4.1 years",
    createdBy: "Fernando Alves",
    startDate: "Jul 08, 2025",
    endDate: "Jan 20, 2028",
  },
  {
    id: 25,
    name: "Carioca Aqueduct Modernization Project",
    siteRelated: "Rio de Janeiro",
    phase: "In Progress",
    projectImpact: { value: 520000, unit: "m3", hasWarning: false },
    waterBenefitRate: "22%",
    capEx: "3,600,000 USD",
    yearlyOpEx: "210,000 USD",
    netPresentValue: "7,400,000 USD",
    perUnitCost: "6.92 USD",
    paybackPeriodRate: "3.5 years",
    createdBy: "Mariana Pereira",
    startDate: "Jan 15, 2025",
    endDate: "Oct 30, 2026",
  },
  {
    id: 26,
    name: "Favela Water Access Improvement Program",
    siteRelated: "Rio de Janeiro",
    phase: "In Progress",
    projectImpact: { value: 280000, unit: "m3", hasWarning: true },
    waterBenefitRate: "18%",
    capEx: "1,850,000 USD",
    yearlyOpEx: "125,000 USD",
    netPresentValue: "3,200,000 USD",
    perUnitCost: "6.61 USD",
    paybackPeriodRate: "3.1 years",
    createdBy: "João Barbosa",
    startDate: "Mar 01, 2025",
    endDate: "Aug 15, 2026",
  },
  {
    id: 27,
    name: "Christ the Redeemer Area Water Conservation",
    siteRelated: "Rio de Janeiro",
    phase: "In Progress",
    projectImpact: { value: 180000, unit: "m3", hasWarning: false },
    waterBenefitRate: "15%",
    capEx: "980,000 USD",
    yearlyOpEx: "58,000 USD",
    netPresentValue: "1,750,000 USD",
    perUnitCost: "5.44 USD",
    paybackPeriodRate: "2.9 years",
    createdBy: "Leticia Cardoso",
    startDate: "Feb 20, 2025",
    endDate: "Dec 10, 2025",
  },
  {
    id: 28,
    name: "Maracanã Stadium Rainwater Collection System",
    siteRelated: "Rio de Janeiro",
    phase: "Completed",
    projectImpact: { value: 95000, unit: "m3", hasWarning: false },
    waterBenefitRate: "14%",
    capEx: "450,000 USD",
    yearlyOpEx: "32,000 USD",
    netPresentValue: "980,000 USD",
    perUnitCost: "4.74 USD",
    paybackPeriodRate: "2.4 years",
    createdBy: "André Nascimento",
    startDate: "Mar 10, 2023",
    endDate: "Sep 25, 2024",
  },
  {
    id: 29,
    name: "Ipanema Beach Water Quality Enhancement",
    siteRelated: "Rio de Janeiro",
    phase: "Completed",
    projectImpact: { value: 320000, unit: "m3", hasWarning: false },
    waterBenefitRate: "20%",
    capEx: "2,100,000 USD",
    yearlyOpEx: "140,000 USD",
    netPresentValue: "4,200,000 USD",
    perUnitCost: "6.56 USD",
    paybackPeriodRate: "3.3 years",
    createdBy: "Sofia Oliveira",
    startDate: "Jan 08, 2022",
    endDate: "Nov 30, 2024",
  },
  {
    id: 30,
    name: "Rio Olympic Legacy Water Infrastructure",
    siteRelated: "Rio de Janeiro",
    phase: "Completed",
    projectImpact: { value: 1450000, unit: "m3", hasWarning: false },
    waterBenefitRate: "32%",
    capEx: "8,900,000 USD",
    yearlyOpEx: "520,000 USD",
    netPresentValue: "18,600,000 USD",
    perUnitCost: "6.14 USD",
    paybackPeriodRate: "3.7 years",
    createdBy: "Ricardo Fernandes",
    startDate: "May 15, 2021",
    endDate: "Aug 20, 2024",
  },
  {
    id: 31,
    name: "Paulista Avenue Smart Water Distribution",
    siteRelated: "São Paulo",
    phase: "Draft",
    projectImpact: { value: 380000, unit: "m3", hasWarning: false },
    waterBenefitRate: "21%",
    capEx: "2,400,000 USD",
    yearlyOpEx: "180,000 USD",
    netPresentValue: "5,100,000 USD",
    perUnitCost: "6.32 USD",
    paybackPeriodRate: "3.1 years",
    createdBy: "Roberto Silva",
    startDate: "Jun 01, 2025",
    endDate: "Dec 15, 2026",
  },
  {
    id: 32,
    name: "São Paulo Metro Water Recovery System",
    siteRelated: "São Paulo",
    phase: "Proposed",
    projectImpact: { value: 620000, unit: "m3", hasWarning: false },
    waterBenefitRate: "25%",
    capEx: "4,200,000 USD",
    yearlyOpEx: "285,000 USD",
    netPresentValue: "8,500,000 USD",
    perUnitCost: "6.77 USD",
    paybackPeriodRate: "3.4 years",
    createdBy: "Marina Santos",
    startDate: "Jul 15, 2025",
    endDate: "Mar 30, 2027",
  },
  {
    id: 33,
    name: "Ibirapuera Park Water Conservation Initiative",
    siteRelated: "São Paulo",
    phase: "Approved",
    projectImpact: { value: 245000, unit: "m3", hasWarning: false },
    waterBenefitRate: "18%",
    capEx: "1,650,000 USD",
    yearlyOpEx: "95,000 USD",
    netPresentValue: "3,200,000 USD",
    perUnitCost: "6.73 USD",
    paybackPeriodRate: "2.8 years",
    createdBy: "Paulo Mendes",
    startDate: "Aug 20, 2025",
    endDate: "Feb 10, 2027",
  },
  {
    id: 34,
    name: "Bogotá Urban Wetlands Restoration",
    siteRelated: "Bogotá",
    phase: "Draft",
    projectImpact: { value: 320000, unit: "m3", hasWarning: false },
    waterBenefitRate: "23%",
    capEx: "1,950,000 USD",
    yearlyOpEx: "125,000 USD",
    netPresentValue: "4,100,000 USD",
    perUnitCost: "6.09 USD",
    paybackPeriodRate: "3.0 years",
    createdBy: "Alejandra Vargas",
    startDate: "May 10, 2025",
    endDate: "Nov 25, 2026",
  },
  {
    id: 35,
    name: "Chapinero District Water Management System",
    siteRelated: "Bogotá",
    phase: "Proposed",
    projectImpact: { value: 180000, unit: "m3", hasWarning: false },
    waterBenefitRate: "16%",
    capEx: "1,200,000 USD",
    yearlyOpEx: "85,000 USD",
    netPresentValue: "2,400,000 USD",
    perUnitCost: "6.67 USD",
    paybackPeriodRate: "3.2 years",
    createdBy: "Carlos Hernandez",
    startDate: "Sep 05, 2025",
    endDate: "Apr 20, 2026",
  },
  {
    id: 36,
    name: "Monterrey Industrial Water Recirculation Hub",
    siteRelated: "Monterrey",
    phase: "Draft",
    projectImpact: { value: 420000, unit: "m3", hasWarning: false },
    waterBenefitRate: "24%",
    capEx: "2,800,000 USD",
    yearlyOpEx: "195,000 USD",
    netPresentValue: "5,900,000 USD",
    perUnitCost: "6.67 USD",
    paybackPeriodRate: "3.3 years",
    createdBy: "Elena Rodriguez",
    startDate: "Jun 15, 2025",
    endDate: "Jan 30, 2027",
  },
  {
    id: 37,
    name: "Sierra Madre Water Catchment Project",
    siteRelated: "Monterrey",
    phase: "Proposed",
    projectImpact: { value: 580000, unit: "m3", hasWarning: false },
    waterBenefitRate: "27%",
    capEx: "3,900,000 USD",
    yearlyOpEx: "245,000 USD",
    netPresentValue: "7,800,000 USD",
    perUnitCost: "6.72 USD",
    paybackPeriodRate: "3.5 years",
    createdBy: "Miguel Jimenez",
    startDate: "Aug 01, 2025",
    endDate: "Dec 15, 2027",
  },
];

export function ProjectsDatabase({
  initialSite,
  mode = "repository",
  selectedTargetId = null,
  linkedTargetOptions = [],
}: ProjectsDatabaseProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSite, setSelectedSite] = useState(
    initialSite ? mapSiteNameToProjectSite(initialSite) : "All"
  );

  useEffect(() => {
    setSelectedSite(initialSite ? mapSiteNameToProjectSite(initialSite) : "All");
  }, [initialSite]);
  const [selectedProject, setSelectedProject] = useState("All");
  const [selectedPhase, setSelectedPhase] = useState("All");
  const [isDisplayOptionsOpen, setIsDisplayOptionsOpen] = useState(false);
  const [isSidepanelOpen, setIsSidepanelOpen] = useState(false);
  const [selectedProjectDetails, setSelectedProjectDetails] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState<any>(null);
  const [showProjectProfile, setShowProjectProfile] = useState(false);
  const [profileProjectData, setProfileProjectData] = useState<any>(null);
  const { thresholds: tagThresholds, setThresholds: setTagThresholds } =
    useProjectTagging();

  // Default column configuration
  const defaultColumns: ColumnConfig[] = [
    { key: "name", label: "Project/Initiative", enabled: true, required: true },
    { key: "linkedTargets", label: "Linked targets", enabled: true },
    { key: "siteRelated", label: "Site related", enabled: true },
    { key: "phase", label: "Project phase", enabled: true },
    { key: "projectImpact", label: "Project impact", enabled: true },
    { key: "capEx", label: "CapEX", enabled: true },
    { key: "yearlyOpEx", label: "Yearly OpEX", enabled: true },
    {
      key: "capexProjectImpact",
      label: "Cost per unit",
      enabled: true,
    },
    { key: "projectTag", label: "Tag thresholds", enabled: true },
    { key: "waterBenefitRate", label: "Water Benefit ratio", enabled: true },
    { key: "startDate", label: "Start date", enabled: true },
    { key: "endDate", label: "End date", enabled: true },
    { key: "createdBy", label: "Created by", enabled: true },
  ];

  const [columns, setColumns] = useState<ColumnConfig[]>(defaultColumns);

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case "Draft":
        return "bg-gray-100 text-gray-800";
      case "Proposed":
        return "bg-blue-100 text-blue-800";
      case "Approved":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-orange-100 text-orange-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      case "On hold":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const baseProjects = useMemo(() => {
    return projectsDatabaseData
      .map((project) => ({
        ...project,
        linkedTargets: getLinkedTargets(Number(project.id), linkedTargetOptions),
      }))
      .filter((project) => {
        if (mode !== "roadmap") return true;
        if (project.linkedTargets.length === 0) return false;
        if (!selectedTargetId) return true;
        return project.linkedTargets.some((target) => target.id === selectedTargetId);
      });
  }, [linkedTargetOptions, mode, selectedTargetId]);

  const filteredProjects = baseProjects.filter((project) => {
    const matchesSearch = project.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSite =
      selectedSite === "All" || project.siteRelated.includes(selectedSite);
    const matchesPhase =
      selectedPhase === "All" || project.phase === selectedPhase;
    return matchesSearch && matchesSite && matchesPhase;
  });

  const handleDuplicate = (projectId: number) => {
    console.log("Duplicate project:", projectId);
    // Implement duplicate functionality
  };

  const handleSaveColumns = (newColumns: ColumnConfig[]) => {
    setColumns(newColumns);
  };

  // Get enabled columns for rendering
  const enabledColumns = columns.filter((col) => col.enabled);

  // Helper function to render cell content based on column key
  const renderCell = (project: any, columnKey: string) => {
    switch (columnKey) {
      case "name":
        return (
          <div className="group relative flex items-center">
            <span
              className="font-medium text-gray-900 block truncate pr-2"
              title={project.name}
            >
              {project.name}
            </span>
            <button
              className="opacity-0 group-hover:opacity-100 transition-all duration-200 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-md px-2 py-1 ml-auto flex-shrink-0 flex items-center gap-1 text-xs font-medium text-gray-700"
              onClick={() => {
                setSelectedProjectDetails(project);
                setIsSidepanelOpen(true);
              }}
              title="View project details"
            >
              <FileText className="h-3 w-3" />
              Open
            </button>
          </div>
        );
      case "siteRelated":
        return <span className="text-gray-600">{project.siteRelated}</span>;
      case "linkedTargets": {
        const linkedTargets = project.linkedTargets ?? [];

        if (linkedTargets.length === 0) {
          return <span className="text-sm text-gray-400">Not linked yet</span>;
        }

        const [firstTarget, ...remainingTargets] = linkedTargets;

        return (
          <TooltipProvider delayDuration={120}>
            <div className="flex items-center gap-1 overflow-hidden">
              <span
                className="max-w-[136px] truncate rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                title={firstTarget.name}
              >
                {firstTarget.name}
              </span>
              {remainingTargets.length > 0 ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600"
                    >
                      +{remainingTargets.length}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[260px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-lg">
                    <div className="space-y-1">
                      {linkedTargets.map((target) => (
                        <div key={`${project.id}-tooltip-${target.id}`}>{target.name}</div>
                      ))}
                    </div>
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </div>
          </TooltipProvider>
        );
      }
      case "phase":
        return (
          <Badge variant="secondary" className={getPhaseColor(project.phase)}>
            {project.phase}
          </Badge>
        );
      case "projectImpact":
        return project.projectImpact.noImpact ? (
          <span className="text-gray-400"></span>
        ) : (
          <div className="flex items-center gap-1">
            <span className="font-medium">
              {project.projectImpact.value.toLocaleString()}
            </span>
            <span className="text-gray-500 text-xs">
              {project.projectImpact.unit}
            </span>
            {project.projectImpact.hasWarning && (
              <span className="text-orange-500 text-xs">⚠</span>
            )}
          </div>
        );
      case "waterBenefitRate":
        return (
          <span className="text-gray-600">{project.waterBenefitRate}</span>
        );
      case "capEx":
        return <span className="text-gray-600">{project.capEx}</span>;
      case "yearlyOpEx":
        return <span className="text-gray-600">{project.yearlyOpEx}</span>;
      case "capexProjectImpact":
        const costValue = parseFloat(project.perUnitCost.replace(/[^\d.]/g, ''));
        return (
          <div className="flex items-center gap-1">
            <span className="text-gray-600">${costValue.toFixed(2)}</span>
            <span className="text-gray-500 text-xs">USD/m³</span>
          </div>
        );
      case "projectTag":
        const capexValue = parseCapexValue(project.perUnitCost);
        const tag = calculateProjectTag(capexValue, tagThresholds);
        return <ProjectTagBadge tag={tag} thresholds={tagThresholds} />;
      case "startDate":
        return (
          <span className="text-gray-600 text-sm">{project.startDate}</span>
        );
      case "endDate":
        return <span className="text-gray-600 text-sm">{project.endDate}</span>;
      case "createdBy":
        return project.createdBy ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium">
              {project.createdBy
                .split(" ")
                .map((name: string) => name[0])
                .join("")}
            </div>
            <span className="text-sm text-gray-600">{project.createdBy}</span>
          </div>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg">
      <div className="pb-6 space-y-2">
        {mode === "repository" ? (
          <div className="px-5 pt-1">
            <p className="text-[14px] leading-6 text-gray-600">
              This is the company-wide list of projects. A project can exist here even if it is
              not tied to a target, and later be linked to one or more targets.
            </p>
          </div>
        ) : null}
        {/* Search at top */}
        <div className="flex items-center gap-4 px-5">
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
        </div>

        {/* Filters below */}
        <div className="flex flex-col gap-2 px-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select
                value={selectedProject}
                onValueChange={setSelectedProject}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Projects: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Projects: All</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedPhase} onValueChange={setSelectedPhase}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Project phase: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Project phase: All</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Proposed">Proposed</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="On hold">On hold</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedProject("All");
                  setSelectedPhase("All");
                  setSearchTerm("");
                }}
              >
                Clear all
              </Button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <ProjectTaggingControl />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDisplayOptionsOpen(true)}
              >
                <Settings2 className="h-4 w-4 mr-2" />
                Display options
              </Button>
            </div>
          </div>
        </div>

        {/* Projects Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-fixed">
            <thead className="bg-[#f5f7fa]">
              <tr className="border-b border-gray-200">
                {enabledColumns.map((column) => (
                  <th
                    key={column.key}
                    className={`text-left py-3 px-4 font-medium text-gray-600 ${
                      column.key === 'projectTag' ? 'w-[200px]' :
                      column.key === 'linkedTargets' ? 'w-[180px]' :
                      column.key === 'name' ? 'w-[250px]' : 'w-[180px]'
                    }`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project) => (
                <tr
                  key={project.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  {enabledColumns.map((column) => (
                    <td
                      key={column.key}
                      className={`py-3 px-4 text-left align-top ${
                        column.key === 'projectTag' ? 'w-[200px]' :
                        column.key === 'linkedTargets' ? 'w-[180px]' :
                        column.key === 'name' ? 'w-[250px]' : 'w-[180px]'
                      }`}
                      title={typeof renderCell(project, column.key) === 'string' ? renderCell(project, column.key) as string : ''}
                    >
                      <div className="truncate max-w-full">
                        {renderCell(project, column.key)}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Results summary */}
        <div className="text-sm text-gray-600 pt-4">
          Showing {filteredProjects.length} of {baseProjects.length}{" "}
          {mode === "roadmap" ? "linked projects" : "company projects"}
        </div>
      </div>

      {/* Display Options Modal */}
      <DisplayOptionsModal
        isOpen={isDisplayOptionsOpen}
        onClose={() => setIsDisplayOptionsOpen(false)}
        columns={columns}
        onSave={handleSaveColumns}
      />

      {/* Project Details Sidepanel */}
      <Sheet open={isSidepanelOpen} onOpenChange={setIsSidepanelOpen}>
        <SheetContent className="!w-[90vw] sm:!w-[40vw] md:!w-[40vw] lg:!w-[40vw] xl:!w-[40vw] !max-w-[600px] p-5">
          {selectedProjectDetails && (
            <>
              <SheetHeader>
                <div className="flex justify-between flex-col">
                  <div>
                    <SheetTitle>Project Summary</SheetTitle>
                    <SheetDescription className="mt-0">
                      Detailed information about the selected project
                    </SheetDescription>
                  </div>
                  <div className="flex gap-2 mt-5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (isEditing) {
                          // Save changes
                          setSelectedProjectDetails(editedProject);
                          setIsEditing(false);
                        } else {
                          // Start editing
                          setEditedProject({ ...selectedProjectDetails });
                          setIsEditing(true);
                        }
                      }}
                    >
                      <Edit3 className="h-4 w-4 mr-1" />
                      {isEditing ? "Save" : "Edit"}
                    </Button>
                    <Button
                      size="sm"
                      className="bg-[#3F6EE8] text-white hover:bg-[#345FD4]"
                      onClick={() => {
                        setProfileProjectData(selectedProjectDetails);
                        setShowProjectProfile(true);
                        setIsSidepanelOpen(false);
                      }}
                    >
                      <span>→</span>
                      <span>View full profile</span>
                    </Button>
                  </div>
                </div>
              </SheetHeader>

              <div className="mt-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)] pr-2">
                {/* Basic Project Info */}
                <div className="flex flex-col gap-5 w-full">
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">Project Name</h4>
                    {isEditing ? (
                      <Input
                        value={editedProject?.name || ''}
                        onChange={(e) => setEditedProject({...editedProject, name: e.target.value})}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{selectedProjectDetails.name}</p>
                    )}
                  </div>
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">Project Phase</h4>
                    {isEditing ? (
                      <select
                        value={editedProject?.phase || ''}
                        onChange={(e) => setEditedProject({...editedProject, phase: e.target.value})}
                        className="text-sm border rounded px-2 py-1"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Proposed">Proposed</option>
                        <option value="Approved">Approved</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="On hold">On hold</option>
                      </select>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        {selectedProjectDetails.phase}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">Site</h4>
                    {isEditing ? (
                      <Input
                        value={editedProject?.siteRelated || ''}
                        onChange={(e) => setEditedProject({...editedProject, siteRelated: e.target.value})}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{selectedProjectDetails.siteRelated} Plant</p>
                    )}
                  </div>
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">Start date</h4>
                    {isEditing ? (
                      <Input
                        value={editedProject?.startDate || ''}
                        onChange={(e) => setEditedProject({...editedProject, startDate: e.target.value})}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{selectedProjectDetails.startDate}</p>
                    )}
                  </div>
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">End date</h4>
                    {isEditing ? (
                      <Input
                        value={editedProject?.endDate || ''}
                        onChange={(e) => setEditedProject({...editedProject, endDate: e.target.value})}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{selectedProjectDetails.endDate}</p>
                    )}
                  </div>
                  <div className="flex flex-row">
                    <h4 className="text-sm font-medium text-gray-500 w-[200px]">Created By</h4>
                    {isEditing ? (
                      <Input
                        value={editedProject?.createdBy || ''}
                        onChange={(e) => setEditedProject({...editedProject, createdBy: e.target.value})}
                        className="text-sm"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">{selectedProjectDetails.createdBy}</p>
                    )}
                  </div>
                </div>

                {/* Project Impact Analysis */}
                <div className="bg-[#ebf6fa] rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-6 h-6 bg-[#35a1c9] rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">◎</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Project Impact Analysis</h3>
                  </div>

                  <div>
                    {/* Project Metric Impact */}
                    <div className="bg-white rounded-lg p-4 border border-blue-100 mb-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Project Metric Impact</h4>
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <select
                            value={editedProject?.impactMetric || ''}
                            onChange={(e) => setEditedProject({...editedProject, impactMetric: e.target.value})}
                            className="border rounded px-3 py-1 text-sm"
                          >
                            <option value="Withdrawals">Withdrawals</option>
                            <option value="Discharges">Discharges</option>
                          </select>
                        ) : (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
                            {selectedProjectDetails.impactMetric}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Impact Value */}
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <div className="flex justify-between flex-col">
                        <h4 className="text-sm font-medium text-gray-700">Impact Value</h4>
                        <div className="flex items-center gap-2 text-lg font-bold text-gray-900">
                          {isEditing ? (
                            <Input
                              type="number"
                              value={editedProject?.projectImpact?.value || ''}
                              onChange={(e) => setEditedProject({
                                ...editedProject,
                                projectImpact: {
                                  ...editedProject.projectImpact,
                                  value: parseInt(e.target.value) || 0
                                }
                              })}
                              className="w-32 text-right"
                            />
                          ) : (
                            <span>{selectedProjectDetails.projectImpact.value.toLocaleString()}</span>
                          )}
                          <span className="text-xs text-gray-500 font-normal">m³ / year</span>
                        </div>
                      </div>
                    </div>

                    {/* Financial Metrics */}
                    <div className="grid grid-cols-1 gap-4 mt-3">
                      {/* CapEx */}
                      <div className="bg-white rounded-lg p-4 border border-blue-100">
                        <div className="flex justify-between flex-col">
                          <h4 className="text-sm font-medium text-gray-700">CapEx</h4>
                          <div className="flex items-center gap-1">
                            {isEditing ? (
                              <Input
                                value={editedProject?.capEx?.replace(' USD', '') || ''}
                                onChange={(e) => setEditedProject({...editedProject, capEx: e.target.value + ' USD'})}
                                className="w-32 text-right"
                                placeholder="8,200,000"
                              />
                            ) : (
                              <span className="text-lg font-bold text-gray-900">
                                {parseCapexValue(selectedProjectDetails.capEx).toLocaleString()}
                              </span>
                            )}
                            <span className="text-xs text-gray-500">USD</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CapEx per Unit */}
                    <div className="bg-white rounded-lg p-4 border border-blue-100 mt-3">
                      <div className="flex justify-between flex-col">
                        <h4 className="text-sm font-medium text-gray-700">Cost per unit</h4>
                        <div className="text-right flex flex-row justify-start items-center gap-1">
                          <div className="flex items-center gap-1 mb-2">
                            {isEditing ? (
                              <Input
                                value={editedProject?.perUnitCost?.replace(' USD', '') || ''}
                                onChange={(e) => setEditedProject({...editedProject, perUnitCost: e.target.value + ' USD'})}
                                className="w-24 text-right"
                                placeholder="9.11"
                              />
                            ) : (
                              <span className="text-lg font-bold text-gray-900">
                                {parseCapexValue(selectedProjectDetails.perUnitCost).toFixed(2)}
                              </span>
                            )}
                            <span className="text-xs text-gray-500">USD/m³</span>
                          </div>
                          <div className="flex justify-end">
                            <ProjectTagBadge
                              tag={calculateProjectTag(parseCapexValue(isEditing ? editedProject?.perUnitCost || '0' : selectedProjectDetails.perUnitCost), tagThresholds)}
                              thresholds={tagThresholds}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Targets Impacted */}
                    <div className="bg-white rounded-lg p-4 border border-blue-100 mt-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Targets impacted by the project</h4>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(isEditing ? editedProject?.impactMetric : selectedProjectDetails.impactMetric) === "Withdrawals" ? (
                          <>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              Water Use Ratio
                            </Badge>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              Water Consumption
                            </Badge>
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              Total Incoming Water
                            </Badge>
                          </>
                        ) : (
                          <>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              Water Efficiency
                            </Badge>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              Net Zero Water Potential
                            </Badge>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        These targets will be impacted based on the project's {(isEditing ? editedProject?.impactMetric : selectedProjectDetails.impactMetric)?.toLowerCase()} metric changes.
                      </p>
                    </div>
                  </div>
                </div>


              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Project Profile Sheet */}
      <ProjectProfile
        isOpen={showProjectProfile}
        projectId={profileProjectData?.id}
        initialData={profileProjectData}
        onClose={() => {
          setShowProjectProfile(false);
          setProfileProjectData(null);
        }}
        onSave={(data) => {
          // TODO: Save project data
          console.log('Saving project data:', data);
          setShowProjectProfile(false);
          setProfileProjectData(null);
        }}
      />
    </div>
  );
}
