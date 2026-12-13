// App-ready gate: entrance animations wait for the loader to finish.
// PageLoader closes the gate when a loader run starts and opens it when the
// run completes (or immediately when no loader will show: refresh, reduced
// motion, non-navbar navigations). The `app-ready` class on <html> gates the
// pure-CSS entrance animations the same way.
let ready = false;
const subs = new Set();

export function appLoaded() {
  return ready;
}

export function setAppLoaded(v) {
  ready = v;
  if (typeof document !== "undefined") document.documentElement.classList.toggle("app-ready", v);
  if (v) {
    subs.forEach((f) => f());
    subs.clear();
  }
}

export function onAppLoaded(cb) {
  if (ready) { cb(); return () => {}; }
  subs.add(cb);
  return () => { subs.delete(cb); };
}
