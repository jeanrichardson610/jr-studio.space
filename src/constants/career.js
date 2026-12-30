// Shared recruiter-facing positioning and downloadable public PDFs.
export const career = {
  name: "Jean Richardson",
  headline: "UI/UX Designer | Product Design, Figma & Design Systems",
  summary: "UI/UX designer with 4+ years of professional experience designing accessible, responsive digital products and scalable design systems. I bridge Figma and frontend implementation to create functional digital experiences.",
  email: "jean.richardson610@gmail.com",
  linkedin: "https://www.linkedin.com/in/jean-marsalais-richardson/",
  github: "https://github.com/jeanrichardson610",
  capabilities: [
    { title: "Product & UI/UX design", detail: "User flows, information architecture, wireframes, responsive interfaces, usability research and accessible interactions." },
    { title: "Figma & design systems", detail: "Auto Layout, components, variants, variables, semantic modes, shared libraries, interactive prototyping and documentation." },
    { title: "Design engineering", detail: "React, TypeScript, HTML/CSS, reusable components, Storybook, state-driven interfaces and accessibility remediation." },
  ],
};

const resume = (id, label, file, name, pages, emphasis) => ({
  id, label,
  href: `/files/resumes/${file}.pdf`,
  filename: `Jean Richardson ${name} Resume.pdf`,
  pages, emphasis,
});

export const resumes = [
  resume("master", "Master resume", "jean-richardson-master", "Master", 2, "Complete professional profile and selected independent work."),
  resume("product", "Product Designer", "jean-richardson-product-designer", "Product Designer", 1, "Product workflows, usability research and prototyping."),
  resume("systems", "Design Systems Designer", "jean-richardson-design-systems-designer", "Design Systems Designer", 1, "Figma architecture, variables, components and tokens."),
  resume("engineering", "Design Engineer / Design Technologist", "jean-richardson-design-engineer", "Design Engineer", 1, "Frontend implementation, stateful experiences and design-to-code."),
  resume("uiux", "UI/UX Designer", "jean-richardson-ui-ux-designer", "UI UX Designer", 1, "Responsive UI, accessible interaction design and Figma."),
];

export const getResume = (id) => resumes.find((item) => item.id === id) || resumes[0];
