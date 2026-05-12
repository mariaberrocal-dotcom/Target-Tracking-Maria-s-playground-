import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BriefcaseBusiness,
  ChevronDown,
  Languages,
  Settings,
  Share2,
} from "lucide-react";
import { Link } from "react-router-dom";

type HeaderProps = {
  onOpenSettings?: () => void;
};

export function Header({ onOpenSettings }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-[linear-gradient(180deg,rgba(217,233,251,0.9)_0%,rgba(237,245,255,0.9)_100%)] backdrop-blur">
      <div className="flex h-[70px] items-center justify-between px-8 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#1f2937] bg-white shadow-sm">
              <div
                className="h-8 w-8 rounded-full"
                style={{
                  backgroundImage:
                    "url(https://cdn.builder.io/api/v1/image/assets%2Fc8c28c0aa96f42fbbf85b3ee51039329%2F7ed221b0aac049e488f3fdec5ff592c4)",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "center",
                  backgroundSize: "cover",
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[25px] font-semibold tracking-[-0.03em] text-[#171717]">
                waterplan
              </span>
              <div className="h-5 w-5 rounded-[4px] border border-[#7b8794]" />
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-[#4b5563] hover:bg-white/70">
            <Share2 className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-[#4b5563] hover:bg-white/70">
                <BriefcaseBusiness className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent('quick-actions', { detail: { action: 'edit-target' } }))}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent('quick-actions', { detail: { action: 'activity-log' } }))}>
                Activity log
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent('quick-actions', { detail: { action: 'compare' } }))}>
                Compare
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent('quick-actions', { detail: { action: 'create-scenario' } }))}>
                Create new
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent('quick-actions', { detail: { action: 'breakdown-sites' } }))}>
                Breakdown
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-xl text-[#4b5563] hover:bg-white/70"
            onClick={onOpenSettings}
          >
            <Settings className="h-5 w-5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 rounded-xl px-3 text-[15px] font-medium text-[#4b5563] hover:bg-white/70">
                <Languages className="mr-2 h-5 w-5" />
                English
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>English</DropdownMenuItem>
              <DropdownMenuItem>Español</DropdownMenuItem>
              <DropdownMenuItem>Français</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            className="h-[68px] w-[68px] rounded-2xl border border-[#d5dde8] bg-white shadow-[0_8px_30px_rgba(31,41,55,0.08)] hover:bg-white"
          >
            <div
              className="h-10 w-10 rounded-full"
              style={{
                backgroundImage:
                  "url(https://cdn.builder.io/api/v1/image/assets%2Fc8c28c0aa96f42fbbf85b3ee51039329%2F7ed221b0aac049e488f3fdec5ff592c4)",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            />
          </Button>
        </div>
      </div>
    </header>
  );
}
