import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Grid2X2, Layers3, Search, X } from "lucide-react";
import { WindowControls } from "#components";
import { figmaProjects } from "../constants/figmaProjects";
import WindowWrapper from "#hoc/WindowWrapper";
import useWindowStore from "#store/window";
import "./figma.css";
import NexusProject from "./NexusProject";
import SynapseProject from "./SynapseProject";
import PrismProject from "./PrismProject";
import AuraProject from "./AuraProject";
import FormaProject from "./FormaProject";
import VectorProject from "./VectorProject";
import RelayProject from "./RelayProject";

const ALL = "All files";
const categories = [...new Set(figmaProjects.map((project) => project.category))];

function ProjectCard({ project, onSelect }) {
  const content = (
    <>
      <div className="figma-project-image">
        <img src={project.image} alt={project.imageAlt} loading="lazy" />
      </div>
      <div className="figma-card-detail">
        <div className="figma-card-heading">
          <div>
            <h4>{project.title}</h4>
            <p>{project.subtitle}</p>
          </div>
          <span className="figma-open-icon" aria-hidden="true">
            <ArrowUpRight size={19} strokeWidth={1.7} />
          </span>
        </div>
        <p className="figma-description">{project.description}</p>
        <ul className="figma-tags" aria-label="Project highlights">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
        <div className="figma-card-footer">
          <span className="figma-file-kind"><img src="/images/figma-logo.webp" alt="" /> {project.caseStudy ? "Independent project" : "Figma design file"}</span>
          {project.caseStudy && <a className="figma-file-link" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} Figma file (new tab)`}>Figma file <ArrowUpRight size={13} aria-hidden="true" /></a>}
          {project.caseStudy ? (
            <button type="button" className="nexus-card-open" onClick={() => onSelect(project)} aria-label={`View ${project.title} case study`}>View case study <ArrowUpRight size={13} aria-hidden="true" /></button>
          ) : (
            <span>Open in Figma <span className="sr-only">(opens in a new tab)</span><ArrowUpRight size={13} aria-hidden="true" /></span>
          )}
        </div>
      </div>
    </>
  );
  // Preserve direct links for future file-only projects.
  return project.caseStudy ? (
    <article className="figma-project-card figma-project-card-button">
      {content}
    </article>
  ) : (
    <a className="figma-project-card" href={project.url} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  );
}

function Figma() {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [activeProject, setActiveProject] = useState(null);
  const headingRef = useRef(null);
  const isOpen = useWindowStore((state) => state.windows.figma.isOpen);
  const request = useWindowStore((state) => state.windows.figma.data);
  // A direct URL or portfolio shortcut selects a known project, or resets to the library.
  useEffect(() => {
    if (!isOpen) {
      setActiveProject(null);
      return;
    }
    if (request) {
      setActiveProject(figmaProjects.find((project) => project.id === request.projectId) || null);
      setCategory(ALL);
      setQuery("");
    }
  }, [request, isOpen]);

  useEffect(() => {
    if (isOpen && !activeProject) headingRef.current?.focus({ preventScroll: true });
  }, [isOpen, activeProject]);

  const term = query.trim().toLowerCase();
  const filtered = figmaProjects.filter((project) => {
    const inCategory = category === ALL || project.category === category;
    const searchable = [project.title, project.subtitle, project.category, project.description, ...project.tags]
      .join(" ").toLowerCase();
    return inCategory && searchable.includes(term);
  });

  const resetFilters = () => {
    setCategory(ALL);
    setQuery("");
  };

  return (
    <div className="figma-shell">
      <div id="window-header" className="window-drag-handle figma-titlebar">
        <WindowControls target="figma" />
        <h2>Figma</h2>
        <span className="figma-window-label">JR Studio</span>
      </div>

      {activeProject ? (
        activeProject.id === "relay" ? (
          <RelayProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : activeProject.id === "prism" ? (
          <PrismProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : activeProject.id === "synapse" ? (
          <SynapseProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : activeProject.id === "aura" ? (
          <AuraProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : activeProject.id === "forma" ? (
          <FormaProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : activeProject.id === "vector" ? (
          <VectorProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        ) : (
          <NexusProject project={activeProject} onBack={() => setActiveProject(null)} isOpen={isOpen} />
        )
      ) : (
      <div className="figma-workspace">
        <aside className="figma-rail" aria-label="Project categories">
          <div className="figma-brand">
            <div className="figma-brand-icon"><img src="/images/figma-logo.webp" alt="" /></div>
            <div><strong>JR Studio</strong><span>Design library</span></div>
          </div>
          <div className="figma-rail-label">Library</div>
          <div className="figma-category-list" role="group" aria-label="Filter design files by category">
            {[ALL, ...categories].map((item) => {
              const Icon = item === ALL ? Grid2X2 : Layers3;
              const count = item === ALL ? figmaProjects.length : figmaProjects.filter((p) => p.category === item).length;
              return (
                <button
                  type="button"
                  key={item}
                  className="figma-category"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  <span>{item}</span>
                  <span className="figma-category-count">{count}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="figma-content">
          <div className="figma-content-top">
            <div>
              <h3 ref={headingRef} tabIndex={-1}>Design projects</h3>
              <p>Explore original design and engineering projects, Figma source files and interactive demos.</p>
            </div>
            <div className="figma-search">
              <Search size={17} strokeWidth={1.7} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search design files"
                placeholder="Search files"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="figma-results">
            <span>{category}</span>
            <span role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? "file" : "files"}</span>
          </div>

          {filtered.length > 0 ? (
            <div className="figma-project-grid">
              {filtered.map((project) => <ProjectCard key={project.id} project={project} onSelect={setActiveProject} />)}
            </div>
          ) : (
            <div className="figma-empty">
              <Search size={30} strokeWidth={1.5} aria-hidden="true" />
              <h4>No matching files</h4>
              <p>Try another search or choose a different category.</p>
              <button type="button" onClick={resetFilters}>Clear filters</button>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

const FigmaWindow = WindowWrapper(Figma, "figma");

export default FigmaWindow;
