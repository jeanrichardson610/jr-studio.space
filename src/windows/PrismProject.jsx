import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Play, ShieldCheck } from "lucide-react";
import "./prism-project.css";

const Prism = lazy(() => import("../prism/Prism"));
const ASSETS = "/images/figma-projects/prism";
const FIGMA = "https://www.figma.com/design/YiB98dYtuD0b4X5N3GJkuu/Prism?node-id=";
const pillars = [
  ["Foundations", "Primitive values feed semantic tokens and two modes; typography, radius and spacing support a consistent visual language."],
  ["Components", "30 component families and 124 native variants give designers a reusable vocabulary from buttons to dialogs and product-specific patterns."],
  ["Responsive product", "Spatia explores the render queue, configuration and confirmation journey across desktop, tablet and mobile in both themes."],
  ["Engineering", "React and TypeScript components make token values, validation, state and interaction contracts tangible in a browser."],
];
function Action({href,children}) {
  return <a className="nexus-action" href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={15}/><span className="sr-only"> (opens in new tab)</span></a>;
}
function Figure({file,alt,caption}) {
  return <figure><img src={ASSETS+"/"+file} alt={alt} loading="lazy"/><figcaption>{caption}</figcaption></figure>;
}

export default function PrismProject({project,onBack,isOpen}) {
  const [view,setView] = useState("study");
  const title = useRef(null), scroll = useRef(null);
  useEffect(()=>{if(isOpen) title.current?.focus({preventScroll:true});scroll.current?.scrollTo({top:0});},[isOpen,view]);
  return <section className="nexus-project prism-project" aria-label="Prism portfolio project">
    <div className="nexus-project-nav" role="group" aria-label="Prism navigation">
      <button type="button" className="nexus-back" onClick={onBack}><ArrowLeft size={17}/> All projects</button>
      <div className="nexus-view-switch" role="group" aria-label="Project view">
        <button type="button" aria-pressed={view==="study"} onClick={()=>setView("study")}>Case study</button>
        <button type="button" aria-pressed={view==="demo"} onClick={()=>setView("demo")}><Play size={14}/> Live experience</button>
      </div>
    </div>
    {view==="study" ? <div className="nexus-study" ref={scroll}><article className="nexus-study-inner">
      <header className="nexus-hero prism-study-hero">
        <div className="nexus-hero-copy">
          <p className="nexus-eyebrow">Design system · UX engineering</p>
          <h3 ref={title} tabIndex={-1}>Prism.</h3>
          <p className="nexus-hero-tagline">Designed to scale.</p>
          <p className="nexus-lead">A native Figma system and a responsive visualization workspace that prove how a shared design language travels from foundation to product to code.</p>
          <div className="nexus-hero-actions"><button type="button" className="nexus-action nexus-primary" onClick={()=>setView("demo")}><Play size={15}/> Launch live demo</button><Action href={project.url}>Open Figma file</Action></div>
        </div>
        <figure className="nexus-hero-figure"><img src={project.image} alt={project.imageAlt}/><figcaption>Prism × Spatia · Desktop and mobile product experience</figcaption></figure>
      </header>
      <dl className="nexus-metrics"><div><dt>Native variables</dt><dd>68</dd></div><div><dt>Component families</dt><dd>30</dd></div><div><dt>Native variants</dt><dd>124</dd></div><div><dt>Responsive reference screens</dt><dd>18</dd></div></dl>
      <section className="nexus-section nexus-brief"><div><h4>The challenge</h4><p>A design system is more than a component collection. The same decisions must survive different modes, viewports, interaction states and implementation constraints.</p></div><div><h4>The approach</h4><p>Start with semantic foundations, build composable components, pressure-test them through a complete product flow, then document the engineering and release contracts.</p><Action href={FIGMA+"68-3"}>Original Figma narrative</Action></div></section>
      <section className="nexus-section"><h4>System to product</h4><div className="nexus-workflows">{pillars.map(([title,description])=><div key={title}><h5>{title}</h5><p>{description}</p></div>)}</div></section>
      <section className="nexus-section"><h4>Spatia · A responsive workflow</h4><p className="prism-section-intro">From the render queue to configuring a new visualization and receiving explicit confirmation, the same semantic component contract adapts across devices.</p><div className="nexus-showcase"><Figure file="desktop-queue.png" alt="Spatia dark theme desktop render queue with status and progress cards" caption="Desktop · render queue"/><Figure file="mobile-queue.png" alt="Spatia mobile render queue in light theme" caption="Mobile · compact queue"/></div><div className="prism-evidence-grid"><Figure file="desktop-configure.png" alt="Spatia configuration form and render summary" caption="Configuration · product reference"/><Figure file="desktop-confirmation.png" alt="Spatia confirmation and updated render queue" caption="Confirmation · product reference"/></div></section>
      <section className="nexus-section"><h4>One system, reusable contracts</h4><div className="prism-evidence-grid"><Figure file="library.png" alt="Prism component library with examples and semantic color tokens" caption="Phase 4 · React component catalog"/><Figure file="governance.png" alt="Prism native governance architecture board" caption="Phase 7 · Native architecture and governance"/></div><div className="nexus-hero-actions"><Action href={FIGMA+"105-2"}>Governance &amp; scalability</Action><Action href={FIGMA+"4-84"}>Native components</Action></div></section>
      <section className="nexus-section"><h4>Interaction and accessibility lab</h4><p className="prism-section-intro">Phase 8 identifies gaps, repairs the four native focus variants, documents contrast evidence and traces keyboard and error-recovery paths. Eight lab boards and nine simulation frames make the design intent inspectable. This is targeted evidence, not a claim of full WCAG conformance.</p><div className="prism-evidence-grid"><Figure file="focus.png" alt="Figma board showing outer focus ring repair and contrast evidence" caption="Focus geometry · 2 px outline, 2 px gap"/><Figure file="narrow.png" alt="Figma board documenting 320, 360 and 390 pixel width stress" caption="Narrow-width stress · constraints and remediation"/></div><div className="prism-evidence-grid"><Figure file="recovery.png" alt="Native error-recovery documentation board with states and guidance" caption="Error recovery · actionable status and retry"/><Figure file="tablet-configure.png" alt="Tablet configuration reference with a single-column render summary" caption="Tablet · responsive configuration reference"/></div><div className="nexus-hero-actions"><Action href={FIGMA+"116-2"}>Explore interaction lab</Action></div></section>
      <section className="nexus-section nexus-brief"><div><h4>Implemented in the browser</h4><p>Try the real queue, change the theme, configure a render, recover from a rejected file, confirm or cancel a dialog, and inspect the searchable component catalog. The app uses local fixtures and scoped styles.</p></div><div><h4>What is simulated</h4><p>No rendering service, upload, notification, or production analytics is connected. Queue entries and theme preferences persist locally, and Reset demo restores the original queue.</p></div></section>
      <section className="nexus-finale"><ShieldCheck size={24}/><div><h4>Experience the system in motion</h4><p>Open the local React experience and test the design decisions yourself.</p></div><button type="button" className="nexus-action nexus-primary" onClick={()=>setView("demo")}>Launch demo <ArrowRight size={16}/></button></section>
    </article></div> : <div className="nexus-live prism-live"><div className="nexus-live-header"><div><h3 ref={title} tabIndex={-1}>Spatia · Live experience</h3><p>Local simulation · Open separately for the full workspace.</p></div><a className="nexus-action" href={project.demo} target="_blank" rel="noopener noreferrer">Open in new tab <ExternalLink size={15}/></a></div><div className="prism-live-body" ref={scroll}>{isOpen&&<Suspense fallback={<div className="prism-loading" role="status">Loading Spatia workspace…</div>}><Prism/></Suspense>}</div></div>}
  </section>;
}
