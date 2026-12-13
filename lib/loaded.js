// App-ready gate: there is no page loader anymore, so entrances are
// ready immediately. Kept as a tiny shim so existing consumers
// (Reveal, HeroBio, CaseIntro, template) need no changes.
export function appLoaded() {
  return true;
}

export function onAppLoaded(cb) {
  cb();
  return () => {};
}
