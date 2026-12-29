import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ExternalLink, Play, ShieldCheck } from "lucide-react";
import "./nexus-project.css";
import "./forma-project.css";

const ASSETS = "/images/figma-projects/forma";
const FIGMA = "https://www.figma.com/design/OnWRHEJpMDI3NIoWQYaNDH/Forma?node-id=";
const signatureFeatures = [
  ["Editorial discovery", "A considered home, collections, journal and curated rooms turn inspiration into browsable pieces."],
  ["Find your form", "Category, material, price and stock filters narrow the catalog. Search and no-results recovery keep discovery open."],
  ["Product confidence", "A four-view Globe light gallery, finish availability, quantity and wishlist decisions make details easy to inspect."],
  ["Considered checkout", "A bag, delivery choices, review, simulated payment decline and confirmation form a complete purchase journey."],
];
function Action({ href, children }) {
  return <a className="nexus-action" href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in new tab)</span></a>;
}
function Figure({ file, alt, caption }) {
  return <figure><img src={ASSETS + "/" + file + ".png"} alt={alt} loading="lazy" /><figcaption>{caption}</figcaption></figure>;
}

export default function FormaProject({ project, onBack, isOpen }) {
  const [view, setView] = useState("study");
  const titleRef = useRef(null);
  const scrollRef = useRef(null);
  useEffect(() => {
    if (isOpen) titleRef.current?.focus({ preventScroll: true });
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [view, isOpen]);
  const launch = () => setView("demo");
  return (
    <section className="nexus-project forma-project" aria-label="FORMA portfolio project">
      <nav className="nexus-project-nav" aria-label="FORMA navigation">
        <button type="button" className="nexus-back" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" /> All projects</button>
        <div className="nexus-view-switch" role="group" aria-label="Project view">
          <button type="button" aria-pressed={view === "study"} onClick={() => setView("study")}><BookOpen size={15} aria-hidden="true" /> Case study</button>
          <button type="button" aria-pressed={view === "demo"} onClick={launch}><Play size={15} aria-hidden="true" /> Live experience</button>
        </div>
      </nav>
      {view === "study" ? (
        <div className="nexus-study" ref={scrollRef}>
          <article className="nexus-study-inner">
            <header className="nexus-hero forma-study-hero">
              <div className="nexus-hero-copy">
                <p className="nexus-eyebrow">Editorial commerce · Original product concept</p>
                <h3 ref={titleRef} tabIndex={-1}>FORMA</h3>
                <p className="nexus-hero-tagline">Spaces worth living in.</p>
                <p className="nexus-lead">Thoughtful furniture, lighting and objects for a more considered everyday. A photography-led shopping experience that connects editorial inspiration, product discovery and a complete responsive commerce journey.</p>
                <div className="nexus-hero-actions">
                  <button className="nexus-action nexus-primary" type="button" onClick={launch}><Play size={15} aria-hidden="true" /> Launch live experience <ArrowRight size={16} aria-hidden="true" /></button>
                  <Action href={project.url}>Figma case study</Action>
                  <Action href={project.prototype}>Figma prototype</Action>
                </div>
              </div>
              <figure className="nexus-hero-figure"><img src={ASSETS + "/home.png"} alt="Original FORMA desktop landing page with a dark editorial panel and a warm living-room photograph." /><figcaption>Original Figma desktop storefront · Spaces worth living in</figcaption></figure>
            </header>
            <dl className="nexus-metrics">
              <div><dt>Responsive prototype frames</dt><dd>69</dd></div>
              <div><dt>Figma source photographs</dt><dd>25</dd></div>
              <div><dt>Fictional catalog products</dt><dd>12</dd></div>
              <div><dt>Reference breakpoints</dt><dd>3</dd></div>
            </dl>
            <section className="nexus-section nexus-brief">
              <div><h4>The opportunity</h4><p>Furniture discovery is visual and emotional, but shoppers also need confidence in materials, availability, and delivery. FORMA explores a balance between quiet editorial storytelling and practical shopping tools.</p><p>This is an original design hypothesis, not participant research.</p></div>
              <div><h4>The approach</h4><p>Follow the journey from inspiration to consideration and purchase. Set a consistent editorial language, use licensed stock photography, and design recoverable commerce states across desktop, tablet and mobile.</p><Action href={FIGMA + "57-18"}>Product strategy</Action></div>
            </section>
            <section className="nexus-section">
              <h4>Designed around the shopping journey</h4>
              <div className="nexus-workflows">{signatureFeatures.map(([title, description]) => <div key={title}><h5>{title}</h5><p>{description}</p></div>)}</div>
              <div className="forma-evidence"><Figure file="strategy" alt="The FORMA case study audience and shopping journey, from inspiration to order." caption="Design hypothesis · Audience and journey" /></div>
            </section>
            <section className="nexus-section">
              <h4>A quiet visual language</h4><p>Warm paper, ink, timber tones and natural photography create a recognizable brand. Cormorant Garamond gives the editorial headings character, while DM Sans supports shopping controls and details. Reusable components and semantic tokens tie the storefront together.</p>
              <div className="forma-evidence"><Figure file="system" alt="FORMA design system case-study board with typography, semantic color tokens and component examples." caption="Native Figma foundations and reusable components" /></div>
              <Action href={FIGMA + "58-2"}>Inspect the design system</Action>
            </section>
            <section className="nexus-section">
              <h4>Editorial commerce, not just a product grid</h4><p>Original Figma room, collection and journal treatments use the actual Pexels photography. Customers can enter through a room or a category and discover related pieces without losing context.</p>
              <div className="forma-evidence"><Figure file="editorial" alt="Figma case study showing FORMA editorial storefront, collections and room discovery." caption="Selected storefront and editorial screens from Figma" /></div>
            </section>
            <section className="nexus-section">
              <h4>Make discovery and comparison useful</h4><p>Clear categories, filter and sort controls, stock status, saved pieces and a product image gallery support confident decisions. The warm-bronze unavailable finish demonstrates transparent configuration rather than substituting a misleading image.</p>
              <div className="forma-evidence"><Figure file="discovery" alt="Figma catalog discovery and filtering case-study board." caption="Catalog, filter and no-match states" /><Figure file="detail" alt="Globe table light product details, alternate gallery views and finish selection." caption="Product confidence · Gallery and finish availability" /></div>
            </section>
            <section className="nexus-section">
              <h4>One experience across three screen sizes</h4><p>The native prototype includes 33 desktop, 12 tablet and 24 mobile screen frames. The coded storefront adapts its navigation, gallery, filtering and checkout layouts to the available width.</p>
              <div className="forma-evidence"><Figure file="responsive" alt="FORMA desktop, tablet and mobile responsive storefront specimens." caption="Responsive Figma reference · 1440, 768 and 390 pixels" /></div>
              <Action href={FIGMA + "52-3883"}>Prototype launch guide</Action>
            </section>
            <section className="nexus-section">
              <h4>A purchase flow with room for recovery</h4><p>Review the shopping bag, choose a delivery method, and try a fictional payment. Empty bags, unavailable items, no matching results and declined payments have clear recovery paths. No financial transaction or shipment takes place.</p>
              <div className="forma-evidence"><Figure file="checkout" alt="FORMA case study showing checkout delivery, payment review and order confirmation." caption="Checkout from delivery to order confirmation" /><Figure file="recovery" alt="FORMA case study showing error, unavailable product and recovery states." caption="Designing for the edge cases" /></div>
              <Action href={FIGMA + "59-981"}>Recovery evidence</Action>
            </section>
            <section className="nexus-section nexus-brief">
              <div><h4>Design to implementation</h4><p>The locally hosted demo uses HTML, CSS, JavaScript, the same 25 photographic exports, and local fonts. It includes functional routing, reusable rendering, gallery controls and simulated commerce state, isolated from JR Studio's interface.</p><Action href={FIGMA + "68-2"}>Implementation handoff</Action></div>
              <div><h4>Scope and evidence</h4><p>FORMA is a fictional independent concept. Catalog and pricing are sample data; the photo credits accompany the app. The Figma case study and local demo are visual and technical evidence, not proof of customer research, business impact or production integration.</p><Action href={FIGMA + "59-1459"}>Prototype scope</Action></div>
            </section>
            <section className="nexus-finale">
              <ShieldCheck size={24} aria-hidden="true" />
              <div><h4>Experience FORMA</h4><p>Browse the catalog, open the Globe table light, try finish selection, add it to your bag and explore the sample checkout.</p></div>
              <button type="button" className="nexus-action nexus-primary" onClick={launch}>Launch demo <ArrowRight size={16} aria-hidden="true" /></button>
            </section>
          </article>
        </div>
      ) : (
        <div className="nexus-live forma-live">
          <header className="nexus-live-header">
            <div><h3 ref={titleRef} tabIndex={-1}>FORMA · Live experience</h3><p>Fictional storefront · Maximize the window for desktop shopping, or open separately.</p></div>
            <a className="nexus-action" href={project.demo} target="_blank" rel="noopener noreferrer">Open in new tab <ExternalLink size={15} aria-hidden="true" /></a>
          </header>
          {isOpen && <iframe className="nexus-live-frame forma-frame" title="FORMA live storefront" src={project.demo} />}
        </div>
      )}
    </section>
  );
}
