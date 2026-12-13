import assert from "node:assert/strict";
import {test} from "node:test";
import {
  widthForKey, cloudinaryUrl, rowUrl, formatBytes,
  MEDIA_KEY_RE, CLOUDINARY_ID_RE,
  PORTRAIT_KEY, CV_KEY, noteCoverKey, projectShotKey, projectPhoneKey,
} from "../lib/media.js";

test("widthForKey maps key kinds to delivery widths", () => {
  assert.equal(widthForKey(PORTRAIT_KEY), 800);
  assert.equal(widthForKey(projectPhoneKey("sofa-store", 2)), 750);
  assert.equal(widthForKey(projectShotKey("sofa-store", 1)), 1600);
  assert.equal(widthForKey(noteCoverKey("dont-fight-the-clothes")), 1200);
  assert.equal(widthForKey(CV_KEY), 1200);
  assert.equal(widthForKey(""), 1200);
});

test("key builders spell the canonical keys", () => {
  assert.equal(PORTRAIT_KEY, "site/portrait");
  assert.equal(CV_KEY, "site/cv");
  assert.equal(noteCoverKey("x"), "note/x");
  assert.equal(projectShotKey("x", 3), "project/x/3");
  assert.equal(projectPhoneKey("x", 3), "project/x/m3");
});

test("rowUrl branches legacy vs Cloudinary rows", () => {
  assert.equal(rowUrl(null), "");
  assert.equal(rowUrl(undefined), "");
  const legacy = rowUrl({key: "site/cv", cloudinary_id: null, updated_at: "2026-01-02T00:00:00Z"});
  assert.ok(legacy.startsWith("/api/media/site/cv?v="), legacy);
  const cloud = rowUrl({key: PORTRAIT_KEY, cloudinary_id: "harisport/site/portrait", updated_at: "2026-01-02T00:00:00Z"});
  assert.ok(cloud.startsWith("https://res.cloudinary.com/"), cloud);
  assert.ok(cloud.includes("w_800"), cloud);
  assert.ok(cloud.includes("/f_webp/"), cloud);
  assert.ok(cloud.includes("/harisport/site/portrait"), cloud);
});

test("cloudinaryUrl returns null without a public id", () => {
  assert.equal(cloudinaryUrl(null), null);
  assert.equal(cloudinaryUrl(""), null);
  const url = cloudinaryUrl("harisport/project/x/1", projectShotKey("x", 1));
  assert.ok(url.includes("w_1600") && url.includes("/f_webp/"), url);
});

test("formatBytes formats B/KB/MB and empty input", () => {
  assert.equal(formatBytes(0), "");
  assert.equal(formatBytes(undefined), "");
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(2048), "2 KB");
  assert.equal(formatBytes(1536 * 1024), "1.5 MB");
});

test("media key and cloudinary id validation regexes", () => {
  assert.ok(MEDIA_KEY_RE.test("project/108-in-se/1"));
  assert.ok(MEDIA_KEY_RE.test("site/portrait"));
  assert.ok(MEDIA_KEY_RE.test("messages/123-file.jpg"));
  assert.equal(MEDIA_KEY_RE.test("../etc/passwd"), false);
  assert.equal(MEDIA_KEY_RE.test("project/"), false);
  assert.equal(MEDIA_KEY_RE.test("evil/x"), false);
  assert.ok(CLOUDINARY_ID_RE.test("harisport/project/x/1"));
  assert.equal(CLOUDINARY_ID_RE.test("other/x"), false);
});
