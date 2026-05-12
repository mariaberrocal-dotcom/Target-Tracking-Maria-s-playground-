import { createContext, useContext, useState, ReactNode } from "react";
import { TagThresholds, DEFAULT_THRESHOLDS } from "@/utils/projectTagging";

interface ProjectTaggingContextType {
  thresholds: TagThresholds;
  setThresholds: (thresholds: TagThresholds) => void;
}

const ProjectTaggingContext = createContext<
  ProjectTaggingContextType | undefined
>(undefined);

export function useProjectTagging() {
  const context = useContext(ProjectTaggingContext);
  if (context === undefined) {
    throw new Error(
      "useProjectTagging must be used within a ProjectTaggingProvider",
    );
  }
  return context;
}

interface ProjectTaggingProviderProps {
  children: ReactNode;
}

export function ProjectTaggingProvider({
  children,
}: ProjectTaggingProviderProps) {
  const [thresholds, setThresholds] =
    useState<TagThresholds>(DEFAULT_THRESHOLDS);

  return (
    <ProjectTaggingContext.Provider value={{ thresholds, setThresholds }}>
      {children}
    </ProjectTaggingContext.Provider>
  );
}
