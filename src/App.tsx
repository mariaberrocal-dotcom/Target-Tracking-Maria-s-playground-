import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SiteProvider } from "@/contexts/SiteContext";
import { UserProvider } from "@/contexts/UserContext";
import { ProjectTaggingProvider } from "@/contexts/ProjectTaggingContext";
import HomePage from "./pages/HomePage";
import Index from "./pages/Index";
import TargetTrackingAsIs from "./pages/TargetTrackingAsIs";
import SiteManagerDashboard from "./pages/SiteManagerDashboard";
import NotFound from "./pages/NotFound";

const App = () => (
  <TooltipProvider>
    <Toaster />
    <Sonner />
    <UserProvider>
      <SiteProvider>
        <ProjectTaggingProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/target-tracking" element={<Index />} />
              <Route
                path="/target-tracking-asis"
                element={<TargetTrackingAsIs />}
              />
              <Route path="/site-manager" element={<SiteManagerDashboard />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ProjectTaggingProvider>
      </SiteProvider>
    </UserProvider>
  </TooltipProvider>
);

export default App;
