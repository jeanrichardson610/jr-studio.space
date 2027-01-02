import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Github, ShieldCheck } from "lucide-react";
import "./nexus-project.css";
import "./relay-project.css";

const ASSETS = "/images/figma-projects/relay";
const FIGMA = "https://www.figma.com/design/zinnjfgGfsigPM3ygMfRWT?node-id=";
const features = [
  ["Build the workflow", "Add typed trigger, logic, data, action and result nodes. Connect ports and configure each step in the inspector."],
  ["Validate before running", "Graph checks catch missing triggers, invalid ports, unreachable nodes, loops and incomplete configurations before execution."],
  ["Inspect the actual outcome", "Run with sample JSON, follow the selected branch and inspect recorded inputs, outputs, skipped steps and concrete failures."],
  ["Iterate without losing context", "A shared graph model drives Canvas and Steps. Committed edits persist locally; run snapshots keep the original workflow revision."],
];

function Action({ href, children, primary = false }) {
  return <a className={`nexus-action${primary ? " nexus-primary" : ""}`} href={href} target="_blank" rel="noopener noreferrer">
    {children}<ArrowUpRight size={15} aria-hidden="true"/><span className="sr-only"> (opens in new tab)</span>
  </a>;
}

function Figure({ file, alt, caption, className }) {
  return <figure className={className}><img src={`${ASSETS}/${file}`} alt={alt} loading="lazy"/><figcaption>{caption}</figcaption></figure>;
}

export default function RelayProject({ project, onBack, isOpen }) {
  const title = useRef(null);
  useEffect(() => { if (isOpen) title.current?.focus({ preventScroll: true }); }, [isOpen]);

  return (
    <section className="nexus-project relay-project" aria-label="Relay portfolio project">
      <nav className="nexus-project-nav" aria-label="Relay navigation">
        <button className="nexus-back" type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/> All projects</button>
        <Action href={project.demo}><Play size={14} aria-hidden="true"/> Live experience</Action>
      </nav>
      <div className="nexus-study">
        <article className="nexus-study-inner">
          <header className="nexus-hero relay-study-hero">
            <div className="nexus-hero-copy">
              <p className="nexus-eyebrow">Independent project · Design to code</p>
              <h3 ref={title} tabIndex={-1}>relay.</h3>
              <p className="nexus-hero-tagline">Make workflow logic visible.</p>
              <p className="nexus-lead">A visual automation studio for building connected steps, validating logic and understanding what happened in a run — without writing code.</p>
              <div className="nexus-hero-actions">
                <Action href={project.demo} primary><Play size={15} aria-hidden="true"/> Launch Relay</Action>
                <Action href={project.url}>Figma design</Action>
                <Action href={project.github}><Github size={15} aria-hidden="true"/> GitHub source</Action>
              </div>
            </div>
            <figure className="nexus-hero-figure">
              <img src={project.image} alt={project.imageAlt} />
              <figcaption>Implemented React workflow editor · Customer request triage</figcaption>
            </figure>
          </header>

          <dl className="nexus-metrics" aria-label="Project implementation and verification">
            <div><dt>Figma variables</dt><dd>97</dd></div>
            <div><dt>Typed node types</dt><dd>8</dd></div>
            <div><dt>Unit &amp; integration tests</dt><dd>65</dd></div>
            <div><dt>Cross-browser checks</dt><dd>30</dd></div>
          </dl>

          <section className="nexus-section nexus-brief">
            <div><h4>The challenge</h4><p>A workflow is more than a connected diagram. Users need to understand the data flowing through it, the reason a branch executes and what to correct when something fails. Relay explores a single workspace for those decisions.</p></div>
            <div><h4>The design approach</h4><p>Keep authoring, validation and execution connected through one model. Use clear node categories, explicit output ports, reusable interaction states and a non-drag Steps representation for narrow viewports.</p><Action href={FIGMA + "4-973"}>Inspect the Figma editor</Action></div>
          </section>

          <section className="nexus-section">
            <h4>From authoring to understanding</h4>
            <div className="nexus-workflows">{features.map(([heading, description]) => <div key={heading}><h5>{heading}</h5><p>{description}</p></div>)}</div>
            <div className="relay-evidence">
              <Figure file="editor-dark.png" alt="Relay dark theme showing a branching workflow, node catalog and configuration panel" caption="Visual graph · dark appearance and selected node"/>
              <Figure file="run-detail.png" alt="Relay run inspection with recorded steps and JSON input and output" caption="Run detail · inspect real local execution results"/>
            </div>
            <div className="nexus-hero-actions"><Action href={FIGMA + "4-297"}>Workflow library</Action><Action href={FIGMA + "4-684"}>Run detail design</Action></div>
          </section>

          <section className="nexus-section">
            <h4>One workflow, multiple ways to interact</h4>
            <div className="relay-responsive">
              <div>
                <p>Figma variables, semantic color states and shared CSS tokens maintain consistent interfaces across light and dark modes. Keyboard graph movement, accessible inspector controls, focus management and Steps provide alternatives to dragging.</p>
                <p>Release QA covered 65 unit and integration tests, 30 checkpoints across Chromium, Firefox and WebKit, and 24 automated accessibility scans with zero detected violations. Targeted verification does not establish full WCAG conformance.</p>
                <div className="nexus-hero-actions"><Action href={FIGMA + "5-37"}>Mobile Steps design</Action></div>
              </div>
              <Figure file="mobile-steps.png" alt="Mobile Relay Steps view displaying the same branching workflow as a list" caption="Mobile · non-drag workflow authoring"/>
            </div>
          </section>

          <section className="nexus-section nexus-brief">
            <div><h4>Implementation</h4><p>React 19, TypeScript, React Flow, Zustand and Zod. A framework-independent graph and simulation engine, lazy-loaded routes, editable nodes, versioned JSON import/export, browser persistence and revision-aware run snapshots.</p></div>
            <div><h4>Scope and trust</h4><p>This is a local simulation, not a production automation platform. Notifications and records are mock previews; no service calls, customer data or credentials are needed. The live application opens separately so its workspace remains accessible at its published address.</p></div>
          </section>
          <section className="nexus-finale">
            <ShieldCheck size={24} aria-hidden="true"/>
            <div><h4>Try the working application</h4><p>Open Customer request triage, run the sample and inspect the executed branch. Then change the priority and compare the results.</p></div>
            <Action href={project.demo} primary>Open Relay <ArrowRight size={15} aria-hidden="true"/></Action>
          </section>
        </article>
      </div>
    </section>
  );
}
