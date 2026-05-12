export interface TagThresholds {
  green: { min: number; max: number };
  orange: { min: number; max: number };
  red: { min: number; max: number };
}

export type ProjectTag = "green" | "orange" | "red";

export const DEFAULT_THRESHOLDS: TagThresholds = {
  green: { min: 0, max: 5 },
  orange: { min: 5, max: 10 },
  red: { min: 10, max: 50 },
};

/**
 * Builds full tag thresholds from two boundary values.
 * lm: boundary between Low (green) and Medium (orange)
 * mh: boundary between Medium (orange) and High (red)
 */
export function buildTagThresholdsFromBoundaries(
  lm: number,
  mh: number,
): TagThresholds {
  const lowMedium = Math.max(0, lm || 0);
  const medHigh = Math.max(lowMedium, mh || 0);
  return {
    green: { min: 0, max: lowMedium },
    orange: { min: lowMedium, max: medHigh },
    red: { min: medHigh, max: Number.POSITIVE_INFINITY },
  };
}

/**
 * Extracts numeric value from a cost string like "8.33 USD"
 */
export function parseCapexValue(capexString: string): number {
  const match = capexString.match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1]) : 0;
}

/**
 * Determines the appropriate tag based on capex value and thresholds
 */
export function calculateProjectTag(
  capexValue: number,
  thresholds: TagThresholds,
): ProjectTag {
  if (
    capexValue >= thresholds.green.min &&
    capexValue <= thresholds.green.max
  ) {
    return "green";
  }
  if (
    capexValue >= thresholds.orange.min &&
    capexValue <= thresholds.orange.max
  ) {
    return "orange";
  }
  return "red";
}

/**
 * Validates that threshold ranges don't overlap and are in logical order
 */
export function validateThresholds(thresholds: TagThresholds): boolean {
  return (
    Number.isFinite(thresholds.green.min) &&
    thresholds.green.min >= 0 &&
    thresholds.green.min < thresholds.green.max &&
    thresholds.orange.min < thresholds.orange.max &&
    thresholds.red.min < thresholds.red.max &&
    thresholds.green.max <= thresholds.orange.min &&
    thresholds.orange.max <= thresholds.red.min
  );
}

/**
 * Gets the display information for a project tag
 */
export function getTagDisplayInfo(tag: ProjectTag) {
  const tagInfo = {
    green: {
      label: "Green",
      className: "bg-green-100 text-green-800 border-green-200",
      color: "#16a34a",
    },
    orange: {
      label: "Orange",
      className: "bg-orange-100 text-orange-800 border-orange-200",
      color: "#ea580c",
    },
    red: {
      label: "Red",
      className: "bg-red-100 text-red-800 border-red-200",
      color: "#dc2626",
    },
  };

  return tagInfo[tag];
}
