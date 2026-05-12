import { cn } from "@/lib/utils";

type SmartNumberVariant = "number" | "percent";

function getPrecisionForNumber(absValue: number) {
  if (absValue < 10) return 3;
  if (absValue < 1_000) return 2;
  if (absValue < 1_000_000) return 0;
  return null;
}

function getAbbreviation(absValue: number) {
  if (absValue >= 1_000_000_000_000) return { divisor: 1_000_000_000_000, suffix: "T" };
  if (absValue >= 1_000_000_000) return { divisor: 1_000_000_000, suffix: "B" };
  return { divisor: 1_000_000, suffix: "M" };
}

function formatToParts(value: number, precision: number) {
  const formatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping: true,
  });
  return formatter.formatToParts(value);
}

function splitParts(parts: Intl.NumberFormatPart[]) {
  const main = parts
    .filter((p) => p.type === "integer" || p.type === "group" || p.type === "minusSign")
    .map((p) => p.value)
    .join("");

  const decimal = parts
    .filter((p) => p.type === "decimal" || p.type === "fraction")
    .map((p) => p.value)
    .join("");

  return { main, decimal };
}

export function SmartNumber({
  value,
  variant = "number",
  signed = false,
  className,
  decimalsClassName,
  suffix,
  suffixClassName,
}: {
  value: number;
  variant?: SmartNumberVariant;
  signed?: boolean;
  className?: string;
  decimalsClassName?: string;
  suffix?: string;
  suffixClassName?: string;
}) {
  const isNegative = value < 0;
  const signPrefix = signed && value > 0 ? "+" : "";

  if (variant === "percent") {
    const parts = splitParts(formatToParts(Math.abs(value), 2));
    const sign = isNegative ? "-" : signPrefix;

    return (
      <span className={className}>
        <span>{sign}{parts.main}</span>
        {parts.decimal && <span className={cn("opacity-50 text-[0.85em] font-medium", decimalsClassName)}>{parts.decimal}</span>}
        <span className={cn("opacity-70", suffixClassName)}>%</span>
      </span>
    );
  }

  const absValue = Math.abs(value);
  const precision = getPrecisionForNumber(absValue);

  if (precision === null) {
    const { divisor, suffix: abbrSuffix } = getAbbreviation(absValue);
    const scaled = value / divisor;

    // Keep it readable: one decimal for single-digit magnitudes, otherwise no decimals.
    const scaledAbs = Math.abs(scaled);
    const scaledPrecision = scaledAbs < 10 ? 1 : 0;

    const parts = splitParts(formatToParts(Math.abs(scaled), scaledPrecision));
    const sign = isNegative ? "-" : signPrefix;

    return (
      <span className={className}>
        <span>{sign}{parts.main}</span>
        {parts.decimal && <span className={cn("opacity-50 text-[0.85em] font-medium", decimalsClassName)}>{parts.decimal}</span>}
        <span className={cn("opacity-70", suffixClassName)}>{` ${abbrSuffix}`}</span>
        {suffix && <span className={cn("opacity-70", suffixClassName)}>{suffix}</span>}
      </span>
    );
  }

  const parts = splitParts(formatToParts(Math.abs(value), precision));
  const sign = isNegative ? "-" : signPrefix;

  return (
    <span className={className}>
      <span>{sign}{parts.main}</span>
      {parts.decimal && <span className={cn("opacity-50 text-[0.85em] font-medium", decimalsClassName)}>{parts.decimal}</span>}
      {suffix && <span className={cn("opacity-70", suffixClassName)}>{suffix}</span>}
    </span>
  );
}
