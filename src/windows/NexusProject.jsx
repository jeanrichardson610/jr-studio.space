import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ExternalLink, Play, ShieldCheck } from "lucide-react";
import "./nexus-project.css";

const assets = "/images/figma-projects/nexus";
const workflows = [
  ["Executive", "Identify regional performance gaps and save evidence for investigation."],
  ["Store manager", "Prioritize critical exceptions, assign a follow-up, retry a failed save and verify recovery."],
  ["Analyst", "Filter and compare stores, export CSV data and create a scoped report."],
  ["Platform admin", "Inspect data freshness, request a refresh and review role boundaries."],
];

function ExternalAction({ href, children, className = "" }) {
  return (
    <a className={`nexus-action ${className}`} href={href} target="_blank" rel="noopener noreferrer">
      {children}<ArrowUpRight size={15} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function NexusProject({ project, onBack, isOpen }) {
  const [view, setView] = useState("study");
  const titleRef = useRef(null);
  const scrollRef = useRef(null);
  useEffect(() => {
    if (isOpen) titleRef.current?.focus({ preventScroll: true });
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [view, isOpen]);

  return (
    <section className="nexus-project" aria-label="NEXUS portfolio project">
      <nav className="nexus-project-nav" aria-label="NEXUS navigation">
        <button type="button" className="nexus-back" onClick={onBack}>
          <ArrowLeft size={17} aria-hidden="true" /> <span>All projects</span>
        </button>
        <div className="nexus-view-switch" role="group" aria-label="Project view">
          <button type="button" aria-pressed={view === "study"} onClick={() => setView("study")}>
            <BookOpen size={15} aria-hidden="true" /> Case study
          </button>
          <button type="button" aria-pressed={view === "demo"} onClick={() => setView("demo")}>
            <Play size={15} aria-hidden="true" /> Live experience
          </button>
        </div>
      </nav>
      {view === "study" ? (
        <div className="nexus-study" ref={scrollRef}>
          <article className="nexus-study-inner">
            <header className="nexus-hero">
              <div className="nexus-hero-copy">
                <p className="nexus-eyebrow">Enterprise product design · Original concept</p>
                <h3 ref={titleRef} tabIndex={-1}>NEXUS</h3>
                <p className="nexus-hero-tagline">Turn retail intelligence into coordinated action.</p>
                <p className="nexus-lead">A role-based decision workspace for a fictional multi-location retailer. NEXUS connects performance visibility, store-level investigation, operational follow-up and data trust in one responsive product.</p>
                <div className="nexus-hero-actions">
                  <button className="nexus-action nexus-primary" type="button" onClick={() => setView("demo")}>
                    <Play size={15} aria-hidden="true" /> Launch live experience <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <ExternalAction href={project.url}>View Figma design</ExternalAction>
                  <ExternalAction href={project.prototype}>Figma prototype</ExternalAction>
                </div>
              </div>
              <figure className="nexus-hero-figure">
                <img src={project.image} alt={project.imageAlt} />
                <figcaption>Actual working prototype · Executive overview</figcaption>
              </figure>
            </header>
            <dl className="nexus-metrics">
              <div><dt>Demo roles</dt><dd>4</dd></div>
              <div><dt>Fictional stores</dt><dd>48</dd></div>
              <div><dt>Synthetic data records</dt><dd>2,688</dd></div>
              <div><dt>Design to development</dt><dd>9 phases</dd></div>
            </dl>
            <section className="nexus-section nexus-brief">
              <div>
                <h4>The problem</h4>
                <p>Retail leaders need to move from a performance signal to a specific store, understand context and act without losing sight of ownership, data quality or permissions.</p>
              </div>
              <div>
                <h4>The approach</h4>
                <p>Define role-specific journeys and a common information architecture; design reusable Prism-based UI, responsive states and Figma interactions; then implement a deterministic data model and test the actual workflows.</p>
              </div>
            </section>
            <section className="nexus-section">
              <h4>Four roles. One connected workflow.</h4>
              <div className="nexus-workflows">
                {workflows.map(([role, description]) => (
                  <div key={role}><h5>{role}</h5><p>{description}</p></div>
                ))}
              </div>
            </section>
            <section className="nexus-section">
              <h4>From overview to resolution</h4>
              <div className="nexus-showcase">
                <figure>
                  <img src={`${assets}/operations.png`} alt="NEXUS manager exception queue with store, severity, owner and status filters." loading="lazy" />
                  <figcaption>Operations · Prioritize store exceptions</figcaption>
                </figure>
                <figure>
                  <img src={`${assets}/mobile.png`} alt="NEXUS store exception workflow on a narrow mobile display." loading="lazy" />
                  <figcaption>Mobile · Investigate on the move</figcaption>
                </figure>
              </div>
            </section>
            <section className="nexus-section nexus-brief">
              <div>
                <h4>Design system and handoff</h4>
                <p>Native Figma variables, component variants, reusable patterns, responsive frames, interactive prototype paths and developer specifications. The working app reuses Prism engineering components and semantic tokens.</p>
                <ExternalAction href="https://www.figma.com/design/n2vSdvwFtuJHRf38HGW0Lu/NEXUS?node-id=61-529">Engineering handoff</ExternalAction>
              </div>
              <div>
                <h4>Validation</h4>
                <p>11 model tests, 7 browser scenarios, 96 responsive layout checks and 3 automated accessibility scans completed for the standalone demo. Synthetic fixtures and local storage support repeatable workflows; this is not a production service or a participant-tested product.</p>
                <ExternalAction href="https://www.figma.com/design/n2vSdvwFtuJHRf38HGW0Lu/NEXUS?node-id=61-2">Validation documentation</ExternalAction>
              </div>
            </section>
            <section className="nexus-finale">
              <ShieldCheck size={24} aria-hidden="true" />
              <div><h4>Experience the implementation</h4><p>Switch roles, work with filters, resolve an exception or create a report. All records and actions are simulated; changes stay in the current browser.</p></div>
              <button className="nexus-action nexus-primary" type="button" onClick={() => setView("demo")}>Launch demo <ArrowRight size={16} aria-hidden="true" /></button>
            </section>
          </article>
        </div>
      ) : (
        <div className="nexus-live">
          <header className="nexus-live-header">
            <div>
              <h3 ref={titleRef} tabIndex={-1}>NEXUS · Live experience</h3>
              <p>Functional demo with synthetic data. Maximize this window or open the demo separately for more space.</p>
            </div>
            <a className="nexus-action" href={project.demo} target="_blank" rel="noopener noreferrer">
              Open in new tab <ExternalLink size={15} aria-hidden="true" />
            </a>
          </header>
          {isOpen && <iframe className="nexus-live-frame" title="NEXUS live application" src={project.demo} />}
        </div>
      )}
    </section>
  );
}
