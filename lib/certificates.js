// Certificate field parsing for the Phase 1 notes-table mapping:
// meta is "Issuer · Year", tags are skills separated by " · ".
export const issuerOf = (meta) => String(meta || "").split("·")[0].trim();
export const yearOf = (meta) => Number((String(meta || "").match(/\d{4}/g) || []).pop()) || null;
export const skillsOf = (tags) => String(tags || "").split("·").map((s) => s.trim()).filter(Boolean);
