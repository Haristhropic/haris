import assert from "node:assert/strict";
import {test} from "node:test";
import {captureFlight, captureFlightFromHost, flightPending, flightOwnsEntrance, playFlight} from "../lib/client/flight.js";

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
  assert.equal(await playFlight("entrevue", {}), false);
  assert.equal(flightPending(), null);
});
