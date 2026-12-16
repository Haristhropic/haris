import assert from "node:assert/strict";
import {test} from "node:test";
import {FALLBACK_PROJECTS, FALLBACK_NOTES, shotsFor, phonesFor, fallbackOverview, fallbackStory} from "../lib/fallback.js";
import {CATEGORIES, CERT_CATEGORIES} from "../lib/vocabulary.js";

test("fallback projects are complete in final public shape", () => {
  assert.equal(FALLBACK_PROJECTS.length, 6);
  assert.deepEqual(FALLBACK_PROJECTS.map((p) => p.index), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(
    FALLBACK_PROJECTS.filter((p) => !p.building).map((p) => p.slug),
    ["108-in-se", "sofa-store", "entrevue"],
  );
  assert.equal(FALLBACK_PROJECTS.filter((p) => p.building).length, 3);
  for (const p of FALLBACK_PROJECTS) {
    assert.equal(p.shots.length, 6, p.slug);
    assert.equal(p.phones.length, 5, p.slug);
    assert.equal(p.story.length, 3, p.slug);
    assert.equal(p.outcomes.length, 4, p.slug);
    assert.ok(p.overview.startsWith(p.desc), p.slug);
    assert.ok(CATEGORIES.includes(p.cat), `${p.slug} cat ${p.cat}`);
    assert.ok(p.platform && p.deliverables && p.website, p.slug);
    assert.equal(p.shots[0], `/images/shots/${p.slug}-1.jpg`);
    assert.equal(p.phones[4], `/images/shots/${p.slug}-m5.jpg`);
  }
});

test("fallback certificates are complete in final public shape", () => {
  assert.equal(FALLBACK_NOTES.length, 14);
  for (const n of FALLBACK_NOTES) {
    assert.ok(n.meta && n.desc && n.lead && n.tags, n.slug);
    assert.ok(CERT_CATEGORIES.includes(n.cat), `${n.slug} cat ${n.cat}`);
    assert.equal(n.image, `/images/notes/${n.slug}.jpg`);
    assert.equal(typeof n.body, "string");
  }
});

test("path generators and text fallbacks", () => {
  assert.equal(shotsFor("x")[5], "/images/shots/x-6.jpg");
  assert.equal(phonesFor("x")[0], "/images/shots/x-m1.jpg");
  assert.equal(fallbackOverview("DESC").startsWith("DESC"), true);
  assert.equal(fallbackStory("DESC")[0].startsWith("DESC"), true);
  assert.equal(fallbackStory("DESC").length, 3);
});
