import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { locations } from "../src/constants/index.js";
import { relayProject, figmaProjects } from "../src/constants/figmaProjects.js";

test("Relay retains Three Worlds' Finder slot and shares canonical destinations", () => {
  const folders = locations.work.children;
  const relay = folders.find(item => item.id === 9);
  assert.equal(relay.name, "Relay");
  assert.equal(relay.position, "top-40 right-5");
  assert.equal(relay.windowPosition, "top-[64vh] right-11");
  assert.equal(folders.filter(item => item.id === 9).length, 1);
  assert.equal(folders.some(item => item.name === "Three Worlds Dashboard"), false);
  assert.deepEqual(relay.children.map(item => item.name), ["Relay.txt", "Relay.com", "Relay.png", "Relay.github", "Relay.fig"]);
  assert.equal(new Set(relay.children.map(item => item.id)).size, 5);
  const byName = name => relay.children.find(item => item.name === name);
  assert.equal(byName("Relay.com").href, relayProject.demo);
  assert.equal(byName("Relay.github").href, relayProject.github);
  assert.equal(byName("Relay.fig").href, relayProject.url);
  assert.equal(byName("Relay.png").imageUrl, relayProject.image);
  assert.equal(figmaProjects[0], relayProject);
  for (const file of [relayProject.image, ...["editor-dark.png", "run-detail.png", "mobile-steps.png"].map(name => "/images/figma-projects/relay/" + name)]) {
    const image = fs.readFileSync(new URL("../public" + file, import.meta.url));
    assert.equal(image.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
});
