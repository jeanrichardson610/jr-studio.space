import { ArrowDown, ArrowUpRight, Download, ExternalLink, FileText, Layers3, Mail, Monitor, Github, Linkedin } from "lucide-react";
import { career, resumes } from "../constants/career";
import { figmaProjects } from "../constants/figmaProjects";

const OutLink = ({ href, children, ...props }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}<ArrowUpRight size={15} aria-hidden="true" /></a>
);

function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <a className="project-cover" href={`/?project=${project.id}`} aria-label={`View ${project.title} case study`}>
        <img src={project.image} alt={project.imageAlt} loading="lazy" width="800" height="450" />
      </a>
      <div className="project-content">
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p className="project-subtitle">{project.subtitle}</p>
        <p className="project-description">{project.description}</p>
        <ul className="project-tags" aria-label="Project highlights">
          {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
        </ul>
        <div className="project-actions">
          <a href={`/?project=${project.id}`} className="case-study">Case study <ArrowUpRight size={15} aria-hidden="true" /></a>
          <OutLink href={project.url} aria-label={`Open ${project.title} native Figma file (new tab)`}>Figma file</OutLink>
          {project.prototype && <OutLink href={project.prototype} aria-label={`Open ${project.title} prototype (new tab)`}>Prototype</OutLink>}
          {project.github && <OutLink href={project.github} aria-label={`Open ${project.title} GitHub source (new tab)`}>GitHub</OutLink>}
          <OutLink href={project.demo} aria-label={`Open ${project.title} live demo (new tab)`}>Live demo</OutLink>
        </div>
      </div>
    </article>
  );
}

export default function Recruiter() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="/" aria-label="JR Studio desktop portfolio">
            <img src="/JR_white.svg" alt="" width="28" height="28" /><span>JR Studio</span>
          </a>
          <nav aria-label="Recruiter navigation">
            <a href="#projects">Projects</a>
            <a href="#resumes">Résumés</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="desktop-link" href="/"><Monitor size={17} aria-hidden="true" /> <span>Desktop portfolio</span></a>
        </div>
      </header>
      <main className="recruiter-main" id="main">
        <section className="career-hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-name">Jean Richardson · Phoenix, AZ</p>
            <h1 id="hero-title">UI/UX Designer<span>Product design, Figma &amp; design systems.</span></h1>
            <p className="hero-summary">{career.summary}</p>
            <div className="hero-actions">
              <a className="primary-action" href="#projects">Explore projects <ArrowDown size={17} aria-hidden="true" /></a>
              <a className="secondary-action" href={resumes[0].href} download={resumes[0].filename}>Download master resume <Download size={17} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="hero-visual">
            <a href="/?project=prism" aria-label="View Prism–Spatia case study">
              <img src="/images/figma-projects/prism-cover.png" alt="Prism–Spatia design system with dark desktop and light mobile reference interfaces" width="800" height="450" />
              <span className="visual-caption">Prism–Spatia <ArrowUpRight size={17} aria-hidden="true" /></span>
            </a>
          </div>
        </section>
        <section className="capability-grid" aria-label="Professional capabilities">
          {career.capabilities.map((capability) => <article key={capability.title}>
            <h2>{capability.title}</h2><p>{capability.detail}</p>
          </article>)}
        </section>
        <section className="section" id="projects" aria-labelledby="projects-title">
          <div className="section-heading">
            <div>
              <h2 id="projects-title">Selected Figma projects</h2>
              <p>Explore independent design and engineering projects, native Figma files and functional demonstrations.</p>
            </div>
            <a className="inline-link" href="/?view=figma"><Layers3 size={17} aria-hidden="true" /> Open design library <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
          <div className="project-grid">
            {figmaProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </section>
        <section className="section experience-section" aria-labelledby="experience-title">
          <div className="section-heading"><h2 id="experience-title">Professional experience</h2></div>
          <article>
            <div className="experience-date">June 2022 – Present</div>
            <div><h3>Dynata</h3><p className="role">UI/UX Designer · Design Systems &amp; Frontend Implementation</p>
              <p>Design consistent product workflows with Figma components, variables and interactive prototypes; support design-system implementation, accessibility remediation and cross-functional delivery.</p></div>
          </article>
          <article>
            <div className="experience-date">April 2020 – Present</div>
            <div><h3>Keep It Katelin Photography</h3><p className="role">UI/UX Designer · Ongoing client engagement</p>
              <p>Lead end-to-end design, development and ongoing management of a responsive photography website.</p>
              <OutLink href="https://www.keepitkatelin.com/">Visit live client site</OutLink></div>
          </article>
        </section>
        <section className="section" id="resumes" aria-labelledby="resumes-title">
          <div className="section-heading">
            <div><h2 id="resumes-title">Résumés</h2><p>Download the version most relevant to the role.</p></div>
            <OutLink href="/?view=resume">Open resume viewer</OutLink>
          </div>
          <div className="resume-list">
            {resumes.map((resume) => <article key={resume.id} className={resume.id === "master" ? "master-resume" : ""}>
              <div className="file-icon"><FileText size={23} aria-hidden="true" /></div>
              <div className="resume-info"><h3>{resume.label}</h3><p>{resume.emphasis} · {resume.pages} {resume.pages === 1 ? "page" : "pages"}</p></div>
              <div className="resume-links">
                <a href={resume.href} target="_blank" rel="noopener noreferrer" aria-label={`Preview ${resume.label} PDF`}>Preview <ExternalLink size={15} aria-hidden="true" /></a>
                <a href={resume.href} download={resume.filename} aria-label={`Download ${resume.label} PDF`}>Download <Download size={15} aria-hidden="true" /></a>
              </div>
            </article>)}
          </div>
        </section>
        <section className="section contact-section" id="contact" aria-labelledby="contact-title">
          <div><h2 id="contact-title">Let’s connect</h2><p>Open to Product Designer, Design Systems Designer, Design Engineer / Design Technologist and UI/UX Designer opportunities.</p></div>
          <div className="contact-actions">
            <a className="primary-action" href={`mailto:${career.email}`}><Mail size={17} aria-hidden="true" /> Email Jean</a>
            <OutLink href={career.linkedin}><Linkedin size={17} aria-hidden="true" /> LinkedIn</OutLink>
            <OutLink href={career.github}><Github size={17} aria-hidden="true" /> GitHub</OutLink>
          </div>
        </section>
        <footer><span>Jean Richardson · JR Studio</span><a href="/">Explore the interactive desktop portfolio <ArrowUpRight size={15} aria-hidden="true" /></a></footer>
      </main>
    </>
  );
}

