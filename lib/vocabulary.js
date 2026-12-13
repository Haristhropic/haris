// Shared site vocabulary: category/status values and labels, nav entries,
// and slug validation. Single home for client editors, server routes, and
// public archives so the spellings cannot drift apart.
export const CATEGORIES = ["websites", "stores", "platforms", "personal", "apps"];
export const STATUSES = ["launched", "building"];
export const CATEGORY_LABELS = {websites: "Websites", stores: "Stores", platforms: "Platforms", personal: "Personal", apps: "Apps"};
export const CATEGORY_LABELS_PUBLIC = {websites: "Websites", stores: "Stores", platforms: "Platforms", personal: "Personal sites", apps: "Apps"};
export const NAV = [["Work", "/work"], ["Notes", "/notes"], ["About", "/about"], ["Contact", "/contact"]];
export const isValidSlug = (s) => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
