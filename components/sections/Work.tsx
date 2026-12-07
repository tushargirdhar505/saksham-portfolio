import { projects } from "@/content/sections";
import { SectionHead } from "./SectionHead";
import { ProjectFolder } from "./work/ProjectFolder";

/** (02) Work: the projects come out of a folder as cards (see work/ProjectFolder). */
export function Work() {
  return (
    <section id="work" aria-label="Work" className="relative">
      <div className="section pb-0 md:pb-0">
        <SectionHead index="02" label="Work" muted="Selected" ink="work" />
      </div>
      <ProjectFolder projects={projects} />
    </section>
  );
}
