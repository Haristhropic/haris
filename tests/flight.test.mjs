import assert from "node:assert/strict";
import {test} from "node:test";
import {captureFlight, captureFlightFromHost, flightEaseInOut, flightEaseInOutQuad, flightPending, flightOwnsEntrance, flightRectAt, playFlight} from "../lib/client/flight.js";

const fakeEl = () => ({
  getBoundingClientRect: () => ({left: 0, top: 0, width: 100, height: 50}),
  matches: () => false,
  querySelector: () => null,
});

test("capture + flightOwnsEntrance match the destination slug segment", async () => {
  globalThis.getComputedStyle = () => ({background: "rgb(0, 0, 0)", borderRadius: "0px"});
  globalThis.CSS = {escape: (s) => s};

  assert.equal(flightPending(), null);
  assert.equal(flightOwnsEntrance("/work/sofa-store"), false);

  captureFlight("sofa-store", fakeEl());
  assert.equal(flightPending()?.slug, "sofa-store");
  assert.equal(flightPending()?.durationMs, 900);
  assert.equal(flightOwnsEntrance("/work/sofa-store"), true);
  assert.equal(flightOwnsEntrance("/work/sofa-store/"), true);
  assert.equal(flightOwnsEntrance("/about"), false);
  assert.equal(flightOwnsEntrance("/work"), false);
  assert.equal(flightOwnsEntrance(""), false);
  assert.equal(flightOwnsEntrance(null), false);

  // No clone host in this environment: play resolves false and clears pending.
  assert.equal(await playFlight("sofa-store", {}), false);
  assert.equal(flightPending(), null);
});

test("flightRectAt hits source, midpoint, and target exactly (clock tween)", () => {
  const src = {left: 671, top: 692, width: 307, height: 192};
  const dst = {left: 571, top: 36, width: 651, height: 407};
  assert.deepEqual(flightRectAt(src, dst, "3px", "4px", 0),
    {left: 671, top: 692, width: 307, height: 192, borderRadius: "3px"});
  assert.deepEqual(flightRectAt(src, dst, "3px", "4px", 0.5),
    {left: 621, top: 364, width: 479, height: 299.5, borderRadius: "3.5px"});
  assert.deepEqual(flightRectAt(src, dst, "3px", "4px", 1),
    {left: 571, top: 36, width: 651, height: 407, borderRadius: "4px"});
  // Out-of-range t clamps to the endpoints.
  assert.equal(flightRectAt(src, dst, "3px", "4px", -1).left, 671);
  assert.equal(flightRectAt(src, dst, "3px", "4px", 2).width, 651);
  // Quadratic ease (the /work 2s glide) is already moving early: at t=.25
  // it is 2x further along than cubic, so no dead zone after the click.
  assert.equal(flightEaseInOutQuad(0.25), 0.125);
  assert.equal(flightEaseInOut(0.25), 0.0625);
  assert.equal(flightRectAt(src, dst, "3px", "4px", 0.25, flightEaseInOutQuad).left, 658.5);
});

test("captureFlightFromHost finds the preview by data-flight-item slug", async () => {
  globalThis.getComputedStyle = () => ({background: "rgb(0, 0, 0)", borderRadius: "0px"});
  globalThis.CSS = {escape: (s) => s};
  let seenSelector = null;
  const item = fakeEl();
  const host = {
    getBoundingClientRect: () => ({left: 0, top: 0, width: 300, height: 190}),
    querySelector: (sel) => { seenSelector = sel; return item; },
  };
  captureFlightFromHost("entrevue", host);
  assert.equal(seenSelector, '[data-flight-item="entrevue"]');
  assert.equal(flightPending()?.slug, "entrevue");
  // /work hover-preview captures fly slower, on the quadratic ease.
  assert.equal(flightPending()?.durationMs, 2000);
  assert.equal(flightPending()?.ease, flightEaseInOutQuad);
  assert.equal(typeof flightPending()?.capturedAt, "number");
  assert.equal(await playFlight("entrevue", {}), false);
  assert.equal(flightPending(), null);
});
