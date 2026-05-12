import {
  Activity,
  BarChart3,
  Building2,
  CircleGauge,
  Droplets,
  FlaskConical,
  Leaf,
  LineChart,
  ListChecks,
  MapPin,
  Sprout,
  Target,
  Waves,
} from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onSiteSelect?: (site: string | null) => void;
  selectedSite?: string | null;
  activeTargetFeature?: "water-targets" | "energy-targets";
  onTargetFeatureChange?: (feature: "water-targets" | "energy-targets") => void;
}

type NavItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
  active?: boolean;
  dimmed?: boolean;
};

type NavSection = {
  title?: string;
  items: NavItem[];
};

const baseNavSections: NavSection[] = [
  {
    items: [
      { label: "Hydrometeorology", icon: Waves, dimmed: true },
      { label: "Site Prioritization", icon: Target },
      { label: "Future Projections", icon: LineChart },
      { label: "Mitigation Actions", icon: ListChecks },
    ],
  },
  {
    title: "Measure",
    items: [
      { label: "Water Accounting", icon: BarChart3 },
      { label: "Scenario Analyses", icon: Activity },
      { label: "Meters", icon: FlaskConical },
      { label: "Production", icon: CircleGauge },
      { label: "Utility Bills", icon: Building2 },
      { label: "Water Balance", icon: Droplets },
    ],
  },
  {
    title: "Respond",
    items: [
      { label: "Water Stewardship", icon: Sprout },
      { label: "Water Stewardsh...", icon: Sprout },
      { label: "Projects", icon: ListChecks },
      { label: "Implementing Pa...", icon: Building2 },
      { label: "Target Tracking", icon: Target },
      { label: "Water Targets", icon: Droplets },
      { label: "Energy Targets", icon: Leaf },
    ],
  },
  {
    title: "Report",
    items: [
      { label: "Insights", icon: Sprout },
      { label: "Executive Summ...", icon: BarChart3, dimmed: true },
    ],
  },
];

export function Sidebar({
  onSiteSelect,
  activeTargetFeature = "water-targets",
  onTargetFeatureChange,
}: SidebarProps) {
  const navSections = baseNavSections.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      if (item.label === "Water Targets") {
        return { ...item, active: activeTargetFeature === "water-targets" };
      }
      if (item.label === "Energy Targets") {
        return { ...item, active: activeTargetFeature === "energy-targets" };
      }
      return item;
    }),
  }));

  return (
    <aside className="h-full w-[236px] shrink-0 overflow-y-auto bg-transparent px-2 pb-4 pt-4 overscroll-contain">
      <div className="flex flex-col gap-5">
        {navSections.map((section, sectionIndex) => (
          <div key={section.title ?? `section-${sectionIndex}`} className="space-y-2">
            {section.title ? (
              <div className="px-4 text-[12px] font-semibold text-[#6d7f96]">
                {section.title}
              </div>
            ) : null}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.label === "Water Targets") {
                        onTargetFeatureChange?.("water-targets");
                      }
                      if (item.label === "Energy Targets") {
                        onTargetFeatureChange?.("energy-targets");
                      }
                      if (item.active && onSiteSelect) onSiteSelect(null);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-[14px] px-4 py-2.5 text-left text-[14px] font-medium transition-colors",
                      item.active
                        ? "bg-white text-[#2d65ea] shadow-[0_8px_24px_rgba(113,144,194,0.16)]"
                        : item.dimmed
                          ? "text-[#9ca9b8] hover:bg-white/50"
                          : "text-[#475569] hover:bg-white/60",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0",
                        item.active ? "text-[#2d65ea]" : item.dimmed ? "text-[#b0bcc9]" : "text-[#5f7288]",
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
