# JR Studio Career Launch Phase 4

## Install only the changed files (recommended)

The changes archive is structured from the repository root. Extract it into the root of the existing VS Code project (the folder containing `package.json`), preserving all directory paths, and overwrite the listed files when prompted. The baseline is `jr-studio.space-main(7).zip`, the supplied version that includes all six Figma projects. If you have edited the same files since exporting that archive, compare/merge those edits first rather than overwriting them.

The full source archive is an alternative complete copy of the updated baseline. It excludes `node_modules`, generated `dist` output and Git metadata. Use it when you prefer a fresh project folder. No new npm dependencies are required.

```bash
npm install
npm run dev
```

Check the site in your browser, then run:

```bash
npm run build
npm run preview
```

Deploy using your existing Git/Vercel workflow after the checks below. The live site was not changed by this package.

## Changes

- The desktop retains its existing windows, Dock, wallpapers, original work, and six Figma case studies/demos.
- The welcome screen now identifies UI/UX design, product design, Figma and design systems, with Figma projects, Résumés, and Recruiter view shortcuts.
- The Figma library presents a clearly labeled external native-file link on every project card. The case-study button still opens the existing case study in its window. The old help folder is moved to the upper left to keep the central desktop shortcuts clear.
- The Resume window provides a selector for five PDFs, a scrollable fit-to-width PDF preview, Open PDF and Download. The PDF.js worker is bundled locally. The former public resume URL remains valid and contains the new master document.
- Finder's Resume folder lists all five versions. About Me, How To Use This Portfolio and the Skills window reflect the current career positioning.
- The new standalone `recruiter.html` entry provides a conventional responsive route to projects, direct case studies, original Figma files, prototypes where available, live demos, work history, all five PDFs and contact links.
- The title, description, canonical URL and social preview metadata now describe Jean's design portfolio rather than a frontend developer portfolio.

## Recruiter links after deploy

- Main desktop: https://www.jr-studio.space/
- Direct recruiter view: https://www.jr-studio.space/recruiter.html
- Direct design library: https://www.jr-studio.space/?view=figma
- Direct resume selection: https://www.jr-studio.space/?view=resume
- Individual project: use `/?project=prism`, `/?project=nexus`, `/?project=synapse`, `/?project=aura`, `/?project=forma`, `/?project=vector`.
- Individual master/targeted PDF: public paths in `src/constants/career.js`; direct viewer accepts `?view=resume&resume=master|product|systems|engineering|uiux` (choose one ID).

The shared project manifest stays in `src/constants/figmaProjects.js`; shared career positioning and PDF paths stay in `src/constants/career.js`. Only the public PDFs are included; editable Word files and the private accomplishment bank remain separate.

## Verification already completed

- Vite production build passed with the recruiter and all original entry points.
- 47 existing project model/logic tests passed.
- Two new source/file assertions passed.
- React server-rendered recruiter markup contained six project cards, six direct Figma links, six live demo links and five PDF downloads.
- HTTP checks against the generated static build returned all eight HTML pages, all six project query routes, all five PDFs and the matching local PDF worker. PDF page counts: master two, each specialized resume one. The legacy PDF matched the new master byte-for-byte.
- Targeted ESLint passed on the changed main components, with no errors or warnings.
- All six native Figma design links opened in a signed-out cloud browser, displaying the design viewer and sign-up prompt. No permissions were changed. Separate prototype links were not independently exercised.

**Remaining verification before publishing:** The local Chromium executable was unavailable, and the cloud browser could not reach the local preview. The new client-side visual and interaction regression was therefore not executed. The production build, HTTP routes, server-rendered markup and project logic were checked independently. Follow the checklist below; do not assume that these checks constitute a full browser/accessibility audit.

## Local release checklist

1. Desktop welcome: confirm the three new shortcuts do not cover folders or the Dock. Check at desktop and phone sizes.
2. Open Figma projects; confirm six cards, source-file links, case study navigation, and back navigation. Try all six live-demo actions. Verify one native Figma file and one prototype in a private/incognito window.
3. Open Résumés; switch through all five versions, check preview page counts and test opening/downloading. Resize/maximize the window and repeat on mobile.
4. In Finder, open Resume and select a role-specific PDF; verify that the intended version opens. Read About Me and How To Use This Portfolio; inspect the Skills window.
5. Open `/recruiter.html` directly. Check the page at desktop and phone sizes, all six case study deep links, PDF previews/downloads and contact links.
6. After deploying, repeat the main and recruiter routes on the actual hosted domain. Inspect the new browser tab title and verify the legacy PDF now serves the master.
7. Run `node --test tests/career-static.test.mjs` and the existing tests if editing further. An optional browser test is supplied in `tests/career-browser.py`. With the preview server running, install Playwright and set `CAREER_BASE_URL` and `CAREER_CHROMIUM_PATH` if needed. This test has not been executed against the changes here.

After all checks pass, share the recruiter route with time-constrained recruiters and the desktop route with hiring teams who want the interactive portfolio experience.
