import { Badge } from "@/components/ui/badge";
import {
  ProjectTag,
  getTagDisplayInfo,
  TagThresholds,
} from "@/utils/projectTagging";

interface ProjectTagBadgeProps {
  tag: ProjectTag;
  thresholds?: TagThresholds;
  className?: string;
}

export function ProjectTagBadge({
  tag,
  thresholds,
  className,
}: ProjectTagBadgeProps) {
  const tagInfo = getTagDisplayInfo(tag);

  const formatVal = (n: number) =>
    Number.isFinite(n) ? n.toFixed(2) : "∞";

  const getThresholdRange = () => {
    if (!thresholds) return "";
    const threshold = thresholds[tag];
    const min = formatVal(threshold.min);
    const max = threshold.max === Number.POSITIVE_INFINITY
      ? "+"
      : `–${formatVal(threshold.max)}`;
    const suffix = threshold.max === Number.POSITIVE_INFINITY
      ? `${min}+ USD/m³`
      : `${min}${max} USD/m³`;
    return ` (${suffix})`;
  };

  return (
    <Badge
      variant="secondary"
      className={`${tagInfo.className} rounded-sm overflow-hidden ${className || ""}`}
    >
      ・{tagInfo.label}
      {getThresholdRange()}
    </Badge>
  );
}
