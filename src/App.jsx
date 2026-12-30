import gsap from 'gsap'
import Draggable from 'gsap/Draggable'
import React, { Suspense, lazy, useEffect, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { NavBar, Welcome, Dock, Home } from '#components';
import useWindowStore from '#store/window'
import { figmaProjects } from './constants/figmaProjects'
import { getResume } from './constants/career'

const Finder = lazy(() => import('./windows/Finder.jsx'))
const Resume = lazy(() => import('./windows/Resume.jsx'))
const Safari = lazy(() => import('./windows/Safari.jsx'))
const Terminal = lazy(() => import('./windows/Terminal.jsx'))
const Text = lazy(() => import('./windows/Text.jsx'))
const Image = lazy(() => import('./windows/Image.jsx'))
const Contact = lazy(() => import('./windows/Contact.jsx'))
const Photos = lazy(() => import('./windows/Photos.jsx'))
const Music = lazy(() => import('./windows/Music.jsx'))
const Figma = lazy(() => import('./windows/Figma.jsx'))
const Vellum = lazy(() => import('./windows/Vellum.jsx'))
const CaseStudy = lazy(() => import('./windows/CaseStudy.jsx'))
const CaseStudy2 = lazy(() => import('./windows/CaseStudy2.jsx'))
const Trash = lazy(() => import('./windows/Trash.jsx'))

gsap.registerPlugin(Draggable);

const App = () => {
  const { windows, openWindow } = useWindowStore();
  const [eagerMount, setEagerMount] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem('wallpaperUrl');
    if (saved) {
      document.documentElement.style.setProperty(
        '--wallpaper-url', `url('${saved}')`
      );
    }
  }, []);

  useEffect(() => {
  document.documentElement.classList.add("dark-mode");
}, []);

  useEffect(() => {
    const start = () => {
      setEagerMount(true);
      // warm the import cache so subsequent mounts don't suspend
      import('./windows/Finder.jsx');
      import('./windows/Resume.jsx');
      import('./windows/Safari.jsx');
      import('./windows/Terminal.jsx');
      import('./windows/Text.jsx');
      import('./windows/Image.jsx');
      import('./windows/Contact.jsx');
      import('./windows/Photos.jsx');
      import('./windows/Music.jsx');
      import('./windows/Figma.jsx');
      import('./windows/Vellum.jsx');
      import('./windows/CaseStudy.jsx');
      import('./windows/CaseStudy2.jsx');
      import('./windows/Trash.jsx');
    };
    if ('requestIdleCallback' in window) {
      // @ts-ignore
      requestIdleCallback(start);
    } else {
      setTimeout(start, 100);
    }
  }, []);

  // Allow the lightweight recruiter page and shared URLs to launch a specific window.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("project");
    if (projectId && figmaProjects.some((project) => project.id === projectId)) {
      openWindow("figma", { projectId });
    } else if (params.get("view") === "figma") {
      openWindow("figma", { projectId: null });
    } else if (params.get("view") === "resume") {
      openWindow("resume", { resumeId: getResume(params.get("resume")).id });
    }
  }, [openWindow]);

  useEffect(() => {
    const favicon = document.querySelector("link[rel='icon']");

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const updateFavicon = (e) => {
      favicon.href = e.matches ? "/JR_white.svg" : "/JR_black.svg";
    };

    updateFavicon(media);
    media.addEventListener("change", updateFavicon);

    return () => media.removeEventListener("change", updateFavicon);
  }, []);
  
  return (
    <>
      <main style={{ isolation: "isolate" }}>
        <NavBar />
        <Welcome />
        <Dock />
        {(eagerMount || Object.values(windows).some((win) => win.isOpen)) ? (
          <>
            <Suspense fallback={null}><Terminal /></Suspense>
            <Suspense fallback={null}><Safari /></Suspense>
            <Suspense fallback={null}><Resume /></Suspense>
            <Suspense fallback={null}><Image /></Suspense>
            <Suspense fallback={null}><Text /></Suspense>
            <Suspense fallback={null}><Finder /></Suspense>
            <Suspense fallback={null}><Contact /></Suspense>
            <Suspense fallback={null}><Photos /></Suspense>
            <Suspense fallback={null}><Music /></Suspense>
            <Suspense fallback={null}><Figma /></Suspense>
            <Suspense fallback={null}><Vellum /></Suspense>
            <Suspense fallback={null}><CaseStudy /></Suspense>
            <Suspense fallback={null}><CaseStudy2 /></Suspense>
            <Suspense fallback={null}><Trash /></Suspense>
          </>
        ) : null}
        <Home />
      </main>
      <Analytics />
      <SpeedInsights />
    </>
  )
}

export default App
