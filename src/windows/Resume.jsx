import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useWindowStore from "#store/window";
import { getResume, resumes } from "../constants/career";
import { Download, ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pdfjs, Document, Page } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import "./resume.css";

// Bundle the matching PDF.js worker locally; no runtime CDN requirement.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const PdfPreview = ({ resume }) => {
  const [numPages, setNumPages] = useState(null);
  const [width, setWidth] = useState(612);
  const areaRef = useRef(null);
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const update = () => setWidth(Math.max(1, Math.min(760, area.clientWidth - 24)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="resume-preview" ref={areaRef}>
      <Document
        key={resume.id}
        file={resume.href}
        onLoadSuccess={({ numPages: count }) => setNumPages(count)}
        loading={<p className="resume-message" role="status">Loading PDF…</p>}
        error={
          <div className="resume-message" role="status">
            <p>The preview could not load. The PDF is still available directly.</p>
            <a href={resume.href} target="_blank" rel="noopener noreferrer">Open PDF in a new tab</a>
          </div>
        }
      >
        {Array.from({ length: numPages || 0 }, (_, index) => (
          <Page key={index} pageNumber={index + 1} width={width}
            renderTextLayer renderAnnotationLayer />
        ))}
      </Document>
    </div>
  );
};

const Resume = () => {
  const isOpen = useWindowStore((state) => state.windows.resume.isOpen);
  const resumeId = useWindowStore((state) => state.windows.resume.data?.resumeId);
  const openWindow = useWindowStore((state) => state.openWindow);
  const selected = getResume(resumeId);

  return (
    <div className="resume-shell">
      <div id="window-header" className="window-drag-handle">
        <WindowControls target="resume" />
        <h2>Jean Richardson · Résumés</h2>
      </div>
      <div className="resume-toolbar">
        <div className="resume-select">
          <label htmlFor="resume-version">Resume version</label>
          <select id="resume-version" value={selected.id}
            onChange={(event) => openWindow("resume", { resumeId: event.target.value })}>
            {resumes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="resume-actions">
          <a href={selected.href} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden="true" /> Open PDF
          </a>
          <a href={selected.href} download={selected.filename} className="resume-download">
            <Download size={16} aria-hidden="true" /> Download
          </a>
        </div>
        <p className="resume-meta">{selected.emphasis} · {selected.pages} {selected.pages === 1 ? "page" : "pages"}</p>
      </div>
      {isOpen && <PdfPreview key={selected.id} resume={selected} />}
    </div>
  );
};

const ResumeWindow = WindowWrapper(Resume, "resume");
export default ResumeWindow;
