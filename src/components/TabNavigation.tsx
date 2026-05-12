interface TabNavigationProps {
  activeMainTab: string;
  onMainTabChange: (tab: string) => void;
}

export function TabNavigation({ activeMainTab, onMainTabChange }: TabNavigationProps) {
  return (
    <div className="border-b border-gray-200 bg-[rgba(232,238,247,1)] px-6 py-3">
      <div className="flex w-fit bg-transparent p-0 gap-0">
        <button
          onClick={() => onMainTabChange("target-tracking")}
          className={`px-3 py-2 text-sm font-medium shadow-none overflow-hidden h-8 rounded-lg ${
            activeMainTab === "target-tracking"
              ? "bg-white text-gray-700"
              : "bg-transparent text-gray-700 hover:bg-white/50"
          }`}
        >
          Target Tracking
        </button>
        <button
          onClick={() => onMainTabChange("target-tracking-op2")}
          className={`px-3 py-2 text-sm font-medium shadow-none overflow-hidden h-8 rounded-lg ${
            activeMainTab === "target-tracking-op2"
              ? "bg-white text-gray-700"
              : "bg-transparent text-gray-700 hover:bg-white/50"
          }`}
        >
          Target tracking op2
        </button>
        <button
          onClick={() => onMainTabChange("target-tracking-simplified")}
          className={`px-3 py-2 text-sm font-medium shadow-none overflow-hidden h-8 rounded-lg ${
            activeMainTab === "target-tracking-simplified"
              ? "bg-white text-gray-700"
              : "bg-transparent text-gray-700 hover:bg-white/50"
          }`}
        >
          Target Tracking Simplified
        </button>
      </div>
    </div>
  );
}
