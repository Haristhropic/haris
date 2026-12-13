import assert from "node:assert/strict";
import {test} from "node:test";
import {CATEGORIES, CATEGORY_LABELS, CATEGORY_LABELS_PUBLIC, STATUSES, NAV, isValidSlug, slugTitleError, SITE_URL} from "../lib/vocabulary.js";

test("isValidSlug accepts kebab-case slugs only", () => {
  assert.equal(isValidSlug("a-kindergarten-before-the-photo-shoot"), true);
  assert.equal(isValidSlug("108-in-se"), true);
  assert.equal(isValidSlug("a"), true);
  assert.equal(isValidSlug(""), false);
  assert.equal(isValidSlug("A-b"), false);
  assert.equal(isValidSlug("-a"), false);
  assert.equal(isValidSlug("a-"), false);
  assert.equal(isValidSlug("a--b"), false);
  assert.equal(isValidSlug("a_b"), false);
  assert.equal(isValidSlug("a b"), false);
  assert.equal(isValidSlug(123), false);
  assert.equal(isValidSlug(null), false);
  assert.equal(isValidSlug(undefined), false);
});

test("every category has both admin and public labels", () => {
  for (const c of CATEGORIES) {
    assert.ok(CATEGORY_LABELS[c], `admin label for ${c}`);
    assert.ok(CATEGORY_LABELS_PUBLIC[c], `public label for ${c}`);
  }
  assert.deepEqual(STATUSES, ["launched", "building"]);
});

test("slugTitleError reports slug first, then missing title", () => {
  assert.equal(slugTitleError({slug: "Bad Slug", title: "X"}), "Slug wajib: huruf kecil, angka, tanda hubung.");
  assert.equal(slugTitleError({slug: "ok-slug", title: "  "}), "Judul wajib diisi.");
  assert.equal(slugTitleError({slug: "ok-slug", title: "X"}), null);
  assert.equal(slugTitleError({}), "Slug wajib: huruf kecil, angka, tanda hubung.");
  assert.equal(slugTitleError(null), "Slug wajib: huruf kecil, angka, tanda hubung.");
});

test("SITE_URL is the canonical www https origin", () => {
  assert.equal(SITE_URL, "https://www.harisabdil.web.id");
});

test("NAV entries are internal routes", () => {
  assert.equal(NAV.length, 4);
  for (const [, href] of NAV) assert.ok(href.startsWith("/"), href);
});
