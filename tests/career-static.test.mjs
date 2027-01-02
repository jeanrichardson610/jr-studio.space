import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resumes, getResume } from "../src/constants/career.js";
import { figmaProjects } from "../src/constants/figmaProjects.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("five unique public PDF resumes plus a compatible updated legacy URL", () => {
  assert.equal(resumes.length, 5);
  assert.equal(new Set(resumes.map((resume) => resume.id)).size, 5);
  assert.equal(getResume("nonexistent").id, "master");
  assert.equal(getResume("systems").label, "Design Systems Designer");
  for (const resume of resumes) {
    const data = fs.readFileSync(path.join(root, "public", resume.href.slice(1)));
    assert.equal(data.subarray(0, 4).toString(), "%PDF");
    assert.equal(resume.pages, resume.id === "master" ? 2 : 1);
    assert.ok(resume.filename.endsWith(".pdf"));
  }
  assert.deepEqual(
    fs.readFileSync(path.join(root,"public/files/Jean Richardson Designer Resume.pdf")),
    fs.readFileSync(path.join(root,"public",resumes[0].href.slice(1)))
  );
});
test("all seven native Figma URLs and preview assets are distinct and available in source", () => {
  assert.equal(figmaProjects.length, 7);
  assert.equal(new Set(figmaProjects.map((project) => project.id)).size, 7);
  assert.equal(new Set(figmaProjects.map((project) => project.url)).size, 7);
  for (const project of figmaProjects) {
    assert.match(project.url, /^https:\/\/www\.figma\.com\/design\//);
    assert.ok(project.caseStudy);
    assert.ok(fs.existsSync(path.join(root, "public", project.image.slice(1))));
    if (project.id === "relay") {
      assert.equal(project.demo, "https://relay-blond-delta.vercel.app/");
      assert.equal(project.github, "https://github.com/jeanrichardson610/relay");
    } else {
      const demo = project.demo.slice(1);
      assert.ok(fs.existsSync(path.join(root, demo)) || fs.existsSync(path.join(root,"public",demo)), project.demo);
    }
  }
});
