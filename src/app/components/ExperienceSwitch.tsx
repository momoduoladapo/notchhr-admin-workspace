// ─── Existing module ↔ Concept switch ─────────────────────────────────────────
// One link in every module header that moves stakeholders between the existing experience (reproduced from
// NotchHR Test / Figma) and the proposed Concept for the same module. It sits beside the Sidebar / Horizontal
// Bar control, in the same place on every module, and never replaces the module navigation or the filters.
// Destinations for each module are defined in moduleExperiences.ts.
import { ArrowLeftRight, Lightbulb } from "lucide-react";
import { Link } from "react-router";
import { Button } from "./ui/button";
import { C } from "../tokens";

export type Experience = "existing" | "concept";

/** On an existing module page, links to the Concept; on a Concept page, labels it as proposed and links back. */
export function ExperienceSwitchLink({ current, to, moduleName, compact = false }: { current: Experience; to: string; moduleName: string; compact?: boolean }) {
  if (current === "existing") {
    return (
      <Button asChild type="button" variant="outline" size="sm" className="h-8 text-[12px]">
        <Link to={to} title={`Open the proposed ${moduleName} Concept`} aria-label={`View Concept: proposed ${moduleName} experience`}>
          <Lightbulb aria-hidden="true" /> View Concept
        </Link>
      </Button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: C.magenta100, color: C.magenta }}>{compact ? "Concept" : "Proposed Concept"}</span>
      <Button asChild type="button" variant="outline" size="sm" className="h-8 text-[12px]">
        <Link to={to} title={`Open the existing ${moduleName} module, as in NotchHR Test`} aria-label={`View Existing Module: ${moduleName} as in NotchHR Test`}>
          <ArrowLeftRight aria-hidden="true" /> View Existing Module
        </Link>
      </Button>
    </span>
  );
}

/** Header controls: the experience switch followed by the navigation style control. */
export function ModuleHeaderControls({ experience, children }: { experience: React.ReactNode; children?: React.ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-2">{experience}{children}</div>;
}
