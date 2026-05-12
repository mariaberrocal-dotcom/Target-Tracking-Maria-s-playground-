import React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export type TargetOption = {
  id: string;
  name: string; // human-friendly target title
  metric: string; // associated metric label
};

interface TargetPickerProps {
  value: string;
  onChange: (value: string) => void;
  options: TargetOption[];
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
  variant?: "inline" | "field"; // visual style of the trigger
}

export function TargetPicker({
  value,
  onChange,
  options,
  className,
  buttonClassName,
  disabled,
  variant = "inline",
}: TargetPickerProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.id === value) || options[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {variant === "inline" ? (
          <span
            role="combobox"
            aria-expanded={open}
            tabIndex={0}
            aria-haspopup="listbox"
            className={cn(
              "group inline-flex items-center gap-3 cursor-pointer select-none bg-sky-50/70 border border-sky-200 rounded-md px-3 py-2 shadow-sm hover:bg-sky-50",
              buttonClassName,
            )}
          >
            <span className="flex flex-col leading-tight min-w-0">
              <span className="text-base font-semibold text-slate-900 truncate">
                {selected?.name || "Select target"}
              </span>
              <span className="text-xs text-sky-800 bg-sky-100 border border-sky-200 rounded px-1.5 py-0.5 w-max truncate">
                {selected?.metric || "—"}
              </span>
            </span>
            <ChevronDown className={cn("h-4 w-4 opacity-60 transition-transform", open && "rotate-180")} />
          </span>
        ) : (
          <div
            role="combobox"
            aria-expanded={open}
            tabIndex={0}
            aria-haspopup="listbox"
            className={cn(
              "flex items-center justify-between gap-2 border border-[#35a1c9] bg-white rounded-md min-h-[44px] py-2 px-3 min-w-[260px] w-auto text-left shadow-sm hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300",
              buttonClassName,
            )}
          >
            <div className="text-left leading-tight flex-1 min-w-0">
              <div className="text-sm font-medium text-foreground truncate">
                {selected?.name || "Select target"}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                {selected?.metric || "—"}
              </div>
            </div>
            <ChevronDown className={cn("ml-2 h-4 w-4 opacity-70 transition-transform", open && "rotate-180")} />
          </div>
        )}
      </PopoverTrigger>
      <PopoverContent className={cn("p-0 w-[320px]", className)} align="start">
        <Command>
          <CommandInput placeholder="Search targets..." />
          <CommandEmpty>No target found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.id}
                  value={opt.id}
                  onSelect={() => {
                    onChange(opt.id);
                    setOpen(false);
                  }}
                >
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-medium text-foreground">{opt.name}</span>
                    <span className="text-xs text-muted-foreground">{opt.metric}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
