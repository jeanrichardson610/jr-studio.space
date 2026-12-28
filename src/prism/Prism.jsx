import { useEffect, useRef, useState } from "react";
import { RenderQueue } from "./spatia/RenderQueue";
import Library from "./Library";
import { readStorage, writeStorage } from "./spatia/model";
import "./prism/tokens.css";
import "./prism/components.css";
import "./spatia/spatia.css";
import "./library.css";
import "./prism.css";

export default function Prism() {
  const [theme, setTheme] = useState(() => readStorage("prism-spatia-theme-v1", "dark") === "light" ? "light" : "dark");
  const [library, setLibrary] = useState(false);
  const appRef = useRef(null);
  const initial = useRef(true);
  useEffect(() => {
    if (initial.current) { initial.current = false; return; }
    appRef.current?.querySelector("h1")?.focus();
  }, [library]);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    writeStorage("prism-spatia-theme-v1", next);
  };
  return (
    <section ref={appRef} className="prism-app" data-prism-theme={theme} aria-label="Spatia interactive concept">
      {library ? <Library theme={theme} toggleTheme={toggleTheme} onBack={() => setLibrary(false)} /> :
        <RenderQueue theme={theme} toggleTheme={toggleTheme} onLibrary={() => setLibrary(true)} />}
    </section>
  );
}
