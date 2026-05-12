import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";

import { ProjectsDatabase } from "@/components/ProjectsDatabase";
import { ProjectTaggingProvider } from "@/contexts/ProjectTaggingContext";

describe("ProjectsDatabase", () => {
  it("renders roadmap mode without crashing", () => {
    const html = renderToString(
      <ProjectTaggingProvider>
        <ProjectsDatabase
          mode="roadmap"
          selectedTargetId="energy-intensity"
          linkedTargetOptions={[
            { id: "energy-intensity", name: "Reduce by 20% Energy Intensity" },
            { id: "scope-1-2-emissions", name: "Scope 1 & 2 Emissions - Manufacturing" },
          ]}
        />
      </ProjectTaggingProvider>,
    );

    expect(html).toContain("Linked targets");
    expect(html).toContain("Showing");
  });
});
