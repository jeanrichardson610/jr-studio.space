import { resumes } from "./career.js";
import { relayProject } from "./figmaProjects.js";

const navLinks = [
  {
    id: 1,
    name: "Projects",
    type: "finder",
  },
  {
    id: 2,
    name: "Figma",
    type: "figma",
  },
  {
    id: 3,
    name: "Contact",
    type: "contact",
  },
  {
    id: 4,
    name: "Resume",
    type: "resume",
  },
];

const navIcons = [
  {
    id: 1,
    img: "/icons/wifi.svg",
    type: "wifi",
  },
  {
    id: 2,
    img: "/icons/search.svg",
    type: "safari",
  },
  {
    id: 3,
    img: "/icons/music.svg",
    type: "music",
  },
  {
    id: 4,
    img: "/icons/user.svg",
    type: "finder",
    action: "about",
  },
  {
    id: 5,
    img: "/icons/moon.svg",
    type: "themeToggle",
  },
];

const dockApps = [
  {
    id: "finder",
    name: "Portfolio", // was "Finder"
    icon: "finder.png",
    canOpen: true,
  },
  {
    id: "photos",
    name: "Gallery", // was "Photos"
    icon: "photos.png",
    canOpen: true,
  },
  {
    id: "contact",
    name: "Contact", // or "Get in touch"
    icon: "contact.png",
    canOpen: true,
  },
  {
    id: "terminal",
    name: "Skills", // was "Terminal"
    icon: "terminal.png",
    canOpen: true,
    hideOnSmall: true,
  },
  {
    id: "music",
    name: "Music", // was "Trash"
    icon: "music.png",
    canOpen: true,
  },
  {
    id: "figma",
    name: "Figma",
    icon: "figma-logo.webp",
    canOpen: true,
  },
  {
    id: "vellum",
    name: "Vellum: Component System", // Storybook project
    icon: "storybook.svg",
    canOpen: true,
  },
  {
    id: "caseStudy",
    name: "KIK: UI/UX Case Study", // UI/UX case study project
    icon: "kik.png",
    canOpen: true,
  },
  {
    id: "caseStudy2",
    name: "Radi8: UI/UX Case Study", // UI/UX case study project
    icon: "radi8_logo.png",
    canOpen: true,
  },
  {
    id: "trash", // unique id to avoid duplicate keys in Dock
    name: "Trash",
    icon: "trash.png",
    canOpen: true,
    action: "trash",
    hideOnSmall: true,
  },
];

const blogPosts = [
  {
    id: 1,
    date: "October 31, 2025",
    title: "Merzion - a cinematic experience with Lo-fi music",
    image: "/images/blog3.png",
    link: "https://merzion.vercel.app/",
  },
  {
    id: 2,
    date: "Novemeber 4, 2025",
    title: "Venture - an Immersive GSAP animation landing page",
    image: "/images/blog1.png",
    link: "https://jeanrichardson610.github.io/Venture/",
  },
  {
    id: 3,
    date: "May 20, 2025",
    title: "GSAP Macbook Landing Page - Apple style landing page",
    image: "/images/blog2.png",
    link: "https://gsap-macbook-landing-page-mauve.vercel.app/",
  },
];

const techStack = [
  { category: "Figma", items: ["Auto Layout", "Components", "Variants", "Variables", "Libraries", "Prototyping"] },
  { category: "Design Systems", items: ["Design tokens", "Semantic modes", "Storybook", "Pattern documentation"] },
  { category: "Product & UX", items: ["User flows", "Wireframing", "Interaction design", "Usability testing", "Adobe Creative Suite"] },
  { category: "Accessibility", items: ["WCAG 2.1 AA", "Section 508", "Keyboard interaction", "Remediation"] },
  { category: "Frontend", items: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "GSAP"] },
  { category: "Tools", items: ["Git", "GitHub", "Vercel"] },
];

const socials = [
  {
    id: 1,
    text: "Github",
    icon: "/icons/github.svg",
    bg: "#f4656b",
    link: "https://github.com/jeanrichardson610",
  },
  {
    id: 2,
    text: "LinkedIn",
    icon: "/icons/linkedin.svg",
    bg: "#05b6f6",
    link: "https://www.linkedin.com/in/jean-marsalais-richardson/",
  },
];

const photosLinks = [
  {
    id: 1,
    icon: "/icons/gicon1.svg",
    title: "Library",
  },
  {
    id: 2,
    icon: "/icons/gicon2.svg",
    title: "Memories",
  },
  {
    id: 3,
    icon: "/icons/file.svg",
    title: "Places",
  },
  {
    id: 4,
    icon: "/icons/gicon4.svg",
    title: "People",
  },
  {
    id: 5,
    icon: "/icons/gicon5.svg",
    title: "Favorites",
  },
];

const gallery = [
  {
    id: 1,
    img: "/images/gall1.jpg",
  },
  {
    id: 2,
    img: "/images/gall2.jpg",
  },
  {
    id: 3,
    img: "/images/gall3.webp",
  },
  {
    id: 4,
    img: "/images/gall4.jpg",
  },
  {
    id: 5,
    img: "/images/gall5.jpg",
  },
  {
    id: 6,
    img: "/images/gall6.jpg",
  },
  {
    id: 7,
    img: "/images/wallpaper.webp",
  },
  {
    id: 8,
    img: "/images/gall7.jpg",
  },
  {
    id: 9,
    img: "/images/gall8.jpg",
  },
  {
    id: 10,
    img: "/images/gall9.webp",
  },
  {
    id: 11,
    img: "/images/gall10.jpg",
  },
  {
    id: 12,
    img: "/images/gall11.jpeg",
  },
  {
    id: 13,
    img: "/images/gall12.jpeg",
  },
  {
    id: 14,
    img: "/images/gall13.jpeg",
  },
  {
    id: 15,
    img: "/images/gall14.jpeg",
  },
  {
    id: 16,
    img: "/images/gall15.jpeg",
  },
  {
    id: 17,
    img: "/images/gall16.jpeg",
  },
  {
    id: 18,
    img: "/images/gall17.jpeg",
  },
  {
    id: 19,
    img: "/images/gall18.jpeg",
  },
  {
    id: 20,
    img: "/images/gall19.jpeg",
  },
  {
    id: 21,
    img: "/images/gall20.jpeg",
  },
  {
    id: 22,
    img: "/images/wall1.jpg",
  },
  {
    id: 23,
    img: "/images/wall2.jpg",
  },
];

const songs = [
  {
    id: 1,
    title: "Good Night - Lofi Cozy Chill Muisc",
    author: "FASSounds",
    src: "/audio/music1.mp3",
    cover: "/images/music1.jpg",
  },
  {
    id: 2,
    title: "Lofi",
    author: "vividillustrate",
    src: "/audio/music2.mp3",
    cover: "/images/music2.jpg",
  },
  {
    id: 3,
    title: "Lofi Girl Lofi Ambient Muisc",
    author: "lofidreams",
    src: "/audio/music3.mp3",
    cover: "/images/music3.jpg",
  },
  {
    id: 4,
    title: "Lofi Study - Calm Peaceful Chill Hop",
    author: "FASSounds",
    src: "/audio/music4.mp3",
    cover: "/images/music4.jpg",
  },
  {
    id: 5,
    title: "Spring Lofi Vibes - Lofi Music",
    author: "lofidreams",
    src: "/audio/music5.mp3",
    cover: "/images/music5.jpg",
  },
];

export {
  navLinks,
  navIcons,
  dockApps,
  blogPosts,
  techStack,
  socials,
  photosLinks,
  gallery,
  songs,
};

const WORK_LOCATION = {
  id: 1,
  type: "work",
  name: "Work",
  icon: "/icons/work.svg",
  kind: "folder",
  children: [
    // ▶ Project 1 UI/UX Case Studies
    {
      id: 5,
      name: "UI/UX Case Studies",
      icon: "/images/folder.png",
      kind: "folder",
      position: "top-80 right-5",
      windowPosition: "top-[15vh] right-13",
      children: [
        {
          id: 1,
          name: "UI/UX Case Studies.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-5 left-10",
          description: [
            "Radi8 Redesign is a UX overhaul of a real Phoenix hot yoga studio's website, identifying critical friction in the booking flow and information architecture and redesigning both around the studio's actual customer journey.",
            "The redesign replaces a buried scheduling dropdown with a location-aware booking modal, restructures flat, unlabeled navigation into a clear hierarchy, and reworks details like the rating system to reflect the studio's specific identity — a heat gauge in place of generic stars — all while preserving what made the original site recognizable as theirs.",
            "Keep It Katelin is a live, shipped photography portfolio built for a real client, designed around a gallery-first experience where the photography is the interface rather than a template wrapped around it.",
            "Every decision serves one rule: the work speaks, the UI disappears. That meant a custom image preload/decode pipeline to kill flicker between galleries, velocity-based swipe gestures that feel native rather than web-like, and a dual-layer background crossfade — motion and performance choices made entirely in service of an uninterrupted viewing experience.",
          ],
        },
        {
          id: 2,
          name: "Radi8 Redesign Case Study.app",
          icon: "/images/radi8_logo.png",
          kind: "app",
          action: "openCaseStudy2",
          position: "top-50 left-20",
        },
        {
          id: 4,
          name: "Keep It Katelin Case Study.app",
          icon: "/images/kik.png",
          kind: "app",
          action: "openCaseStudy",
          position: "top-15 right-30",
        },
      ],
    },

    // ▶ Project 2 Vellum Component System
    {
      id: 6,
      name: "Vellum Component System",
      icon: "/images/folder.png",
      kind: "folder",
      position: "top-10 left-0", // icon position inside Finder
      windowPosition: "top-[28vh] right-10",
      children: [
        {
          id: 1,
          name: "Vellum Component System.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-5 left-10",
          description: [
            "Vellum is a token-driven React component system — 23 components built on Radix UI primitives, styled entirely through a single design-token file, and documented live in Storybook.",
            "Every color, type scale, spacing, radius, and motion value lives in one token file, so changing a value once updates every component that uses it — including a live Token Playground for testing changes in real time. Each interactive component inherits correct keyboard navigation, focus trapping, and ARIA behavior from Radix, and Framer Motion and GSAP handle transitions and signature motion moments without touching the token layer.",
          ],
        },
        {
          id: 2,
          name: "Vellum Component System.com",
          icon: "/images/safari.png",
          kind: "file",
          fileType: "url",
          href: "https://vellum-dusky-xi.vercel.app/",
          position: "top-10 right-15",
        },
        {
          id: 4,
          name: "vellum-component-system.png",
          icon: "/images/image.png",
          kind: "file",
          fileType: "img",
          position: "top-52 right-80",
          imageUrl: "/images/vellum.png",
        },
        {
          id: 5,
          name: "vellum-component-system.github",
          icon: "/images/plain.png",
          kind: "file",
          fileType: "fig",
          href: "https://github.com/jeanrichardson610/vellum",
          position: "top-65 right-30",
        },
        {
          id: 6,
          name: "Vellum Component System.app",
          icon: "/images/storybook.svg",
          kind: "app",
          action: "openvellum",
          position: "top-30 left-50",
        },
      ],
    },

    // ▶ Project 3 In Orbit Solar System
    {
      id: 7,
      name: "In Orbit Solar System",
      icon: "/images/folder.png",
      kind: "folder",
      position: "top-10 left-50",
      windowPosition: "top-[40vh] right-12",
      children: [
        {
          id: 1,
          name: "In Orbit Solar System.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-25 left-30",
          description: [
            "In Orbit is a single-page, client-only 3D solar system — the Sun and eight planets, each running its own hand-written GLSL shader or real texture map. Click any body to dolly the camera in with an eased cinematic transition and read a panel of real facts about it; click again to fly back out.",
            "The project demonstrates graphics and interaction judgment specifically: a procedural, animated Sun shader; a physically-driven day/night terminator on Earth computed from the actual sun-angle each frame; a satellite (the Moon) correctly nested in its parent's orbital hierarchy; a camera controller built from scratch on THREE.Spherical; and — the centerpiece — an actual Kepler-equation solver that can place every body at its real position for any date, not just a decorative constant-speed loop.",
          ],
        },
        {
          id: 2,
          name: "In Orbit Solar System.com",
          icon: "/images/safari.png",
          kind: "file",
          fileType: "url",
          href: "https://in-orbit-solar-system.vercel.app/",
          position: "top-10 right-20",
        },
        {
          id: 4,
          name: "In Orbit Solar System.png",
          icon: "/images/image.png",
          kind: "file",
          fileType: "img",
          position: "top-67 right-85",
          imageUrl: "/images/in-orbit-solar-system.png",
        },
        {
          id: 5,
          name: "In Orbit Solar System.github",
          icon: "/images/plain.png",
          kind: "file",
          fileType: "fig",
          href: "https://github.com/jeanrichardson610/in-orbit-solar-system",
          position: "top-60 right-20",
        },
      ],
    },

    // ▶ Project 4 Formation: Onboarding Demo
    {
      id: 8,
      name: "Formation: Onboarding Demo",
      icon: "/images/folder.png",
      kind: "folder",
      position: "top-80 right-55",
      windowPosition: "top-[52vh] right-11",
      children: [
        {
          id: 1,
          name: "formation.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-5 right-10",
          description: [
            "Formation is a multi-step onboarding flow built around a real question: what happens to a user who gets interrupted halfway through signing up? Every step is designed to survive a refresh, a closed tab, or a lost connection without losing their progress.",
            "That meant designing resumable drafts that pick up exactly where someone left off, a progress indicator and step structure built around natural decision points rather than arbitrary form-field groupings, and validation that surfaces errors at the moment they're relevant instead of all at once at the end. Every step is fully keyboard-operable with managed focus on transitions, and sensitive fields are deliberately excluded from what gets saved — the flow remembers your progress, never your password.",
          ],
        },
        {
          id: 2,
          name: "formation.com",
          icon: "/images/safari.png",
          kind: "file",
          fileType: "url",
          href: "https://formation-mocha.vercel.app/",
          position: "top-20 left-10",
        },
        {
          id: 4,
          name: "formation.png",
          icon: "/images/image.png",
          kind: "file",
          fileType: "img",
          position: "top-52 left-80",
          imageUrl: "/images/formation.png",
        },
        {
          id: 5,
          name: "formation.github",
          icon: "/images/plain.png",
          kind: "file",
          fileType: "fig",
          href: "https://github.com/jeanrichardson610/formation",
          position: "top-70 right-70",
        },
      ],
    },

    // ▶ Project 6 Relay — Visual Automation Studio
    {
      id: 9,
      name: "Relay",
      icon: "/images/folder.png",
      kind: "folder",
      position: "top-40 right-5",
      windowPosition: "top-[64vh] right-22",
      children: [
        {
          id: 1,
          name: "Relay.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-5 left-5",
          subtitle: "Relay — Visual Automation Studio",
          description: [
            "Relay is an independent design-to-code project that makes workflow automation approachable. Users create, configure, connect, validate and simulate workflows without writing code, then inspect individual step results to understand why a branch ran or where an error occurred.",
            "Built in React 19 and TypeScript with React Flow, Zustand, Zod and a Figma-derived design system, Relay combines editable node graphs, a keyboard-friendly Steps view, local execution, revision-aware run history, undo/redo, JSON import/export, workspace recovery and light/dark themes. Eight node types demonstrate triggers, logic, data transformation and simulated actions. All automation runs locally with sample data; no external services or production credentials are required.",
            "The implemented experience was verified with 65 unit and integration tests, 30 release checks across Chromium, Firefox and WebKit, and 24 automated accessibility scans with no detected violations. These are targeted QA results, not a claim of full WCAG conformance.",
          ],
        },
        {
          id: 2,
          name: "Relay.com",
          icon: "/images/safari.png",
          kind: "file",
          fileType: "url",
          href: relayProject.demo,
          position: "top-45 left-20",
        },
        {
          id: 4,
          name: "Relay.png",
          icon: "/images/image.png",
          kind: "file",
          fileType: "img",
          position: "top-5 right-5",
          imageUrl: relayProject.image,
        },
        {
          id: 5,
          name: "Relay.github",
          icon: "/images/plain.png",
          kind: "file",
          fileType: "fig",
          href: relayProject.github,
          position: "top-45 right-20",
        },
        {
          id: 6,
          name: "Relay.fig",
          icon: "/images/figma-logo.webp",
          kind: "file",
          fileType: "fig",
          href: relayProject.url,
          position: "top-5 left-52",
        },
      ],
    },
    // How To Use This Portfolio
    {
          id: 10,
          name: "How To Use This Portfolio",
          icon: "/images/folder.png",
          kind: "folder",
          position: "top-55 left-10",
          windowPosition: "top-[16vh] left-12",
      children: [
        {
          id: 1,
          name: "How To Use This Portfolio.txt",
          icon: "/images/txt.png",
          kind: "file",
          fileType: "txt",
          position: "top-5 left-10",
          description: [
            "Hello! Welcome to my portfolio. This is a fully interactive, MacOS-style experience built in React and TypeScript. You can click on the icons in the Dock to open different windows, explore my projects, read about me, and even listen to some music while you browse.",
            "Start with Figma projects on the welcome screen or the Figma icon in the Dock. All seven independent design and engineering projects include original Figma file links, case studies and working demos. The Résumés window offers a master resume and four role-specific PDFs.",
            "If you prefer a conventional portfolio, select Recruiter view on the welcome screen. It gives you direct links to projects, resumes and contact details without opening desktop windows. The Finder retains my earlier work, GitHub links and project descriptions.",
            "Feel free to click around and explore! If you have any questions or want to get in touch, you can find my contact information in the Contact window. Enjoy your visit!",
            "Fun fact! The moon symbol at the top right is the dark and light mode toggle. The background will change as well as fonts and window colors. You can also click on the music icon in the Dock and top right to open the music player and listen to some lofi music while you explore. You can also click on the trash icon in the Dock to see some fun images I've added there.",
          ],
        },
      ]
      }
  ],
};

const ABOUT_LOCATION = {
  id: 2,
  type: "about",
  name: "About me",
  icon: "/icons/info.svg",
  kind: "folder",
  children: [
    {
      id: 1,
      name: "Jean.linkedin",
      icon: "/images/safari.png",
      kind: "file",
      fileType: "url",
      href: "https://www.linkedin.com/in/jean-marsalais-richardson/",
      position: "top-60 left-50",
    },
    {
      id: 2,
      name: "Jean.github",
      icon: "/images/plain.png",
      kind: "file",
      fileType: "fig",
      href: "https://github.com/jeanrichardson610",
      position: "top-60 left-95",
    },
    {
      id: 3,
      name: "AboutMe.txt",
      icon: "/images/txt.png",
      kind: "file",
      fileType: "txt",
      position: "top-18 left-50",
      subtitle: "UI/UX Designer · Product Design · Figma & Design Systems",
      description: [
        "I'm Jean, a Phoenix-based UI/UX designer with 4+ years of professional experience designing accessible, responsive digital products and maintaining scalable design systems.",
        "At Dynata, I use Figma Auto Layout, components, variants, variables, shared libraries and interactive prototyping to design consistent product interfaces. I partner with product, engineering and QA teams on workflow design and accessibility remediation.",
        "My independent portfolio demonstrates product design, native Figma systems and interactive frontend implementation across seven concepts: Relay, Prism–Spatia, Nexus, Synapse, Aura, Forma and Vector. I also manage the live Keep It Katelin photography website.",
        "I am interested in Product Designer, Design Systems Designer, Design Engineer / Design Technologist and UI/UX Designer opportunities. I enjoy turning complex product requirements into clear, functional interfaces.",
      ],
    },
  ],
};

const RESUME_LOCATION = {
  id: 3,
  type: "resume",
  name: "Resume",
  icon: "/icons/file.svg",
  kind: "folder",
  children: resumes.map((resume, index) => ({
    id: index + 1,
    name: resume.label + ".pdf",
    icon: "/images/pdf.png",
    kind: "file",
    fileType: "pdf",
    resumeId: resume.id,
    href: resume.href,
    position: ["top-5 left-5", "top-5 left-48", "top-5 left-91", "top-42 left-5", "top-42 left-48"][index],
  })),
};

const TRASH_LOCATION = {
  id: 4,
  type: "trash",
  name: "Trash",
  icon: "/icons/trash.svg",
  kind: "folder",
  children: [
    {
      id: 1,
      name: "Trash1.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-10 left-10",
      imageUrl: "/images/Trash1.png",
    },
    {
      id: 4,
      name: "Trash4.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-65 left-80",
      imageUrl: "/images/Trash4.png",
    },
    {
      id: 3,
      name: "Trash3.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-55 left-30",
      imageUrl: "/images/Trash3.png",
    },
    {
      id: 2,
      name: "Trash2.png",
      icon: "/images/image.png",
      kind: "file",
      fileType: "img",
      position: "top-20 left-55",
      imageUrl: "/images/Trash2.png",
    },
  ],
};

export const locations = {
  work: WORK_LOCATION,
  about: ABOUT_LOCATION,
  resume: RESUME_LOCATION,
  trash: TRASH_LOCATION,
};

const INITIAL_Z_INDEX = 1000;

const WINDOW_CONFIG = {
  finder: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  contact: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  resume: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  safari: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  photos: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  terminal: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  txtfile: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  imgfile: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  music: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  figma: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  vellum: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  caseStudy: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  caseStudy2: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
  trash: {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: INITIAL_Z_INDEX,
    data: null,
  },
};

export { INITIAL_Z_INDEX, WINDOW_CONFIG };
