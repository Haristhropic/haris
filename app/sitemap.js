import {getProjects, getNotes} from "@/lib/server/content";
import {SITE_URL} from "@/lib/vocabulary";

export const revalidate = 60;

export default async function sitemap() {
  const [projects, notes] = await Promise.all([getProjects(), getNotes()]);
  const lastModified = new Date();
  return [
    {url: SITE_URL, lastModified},
    {url: `${SITE_URL}/work`, lastModified},
    {url: `${SITE_URL}/notes`, lastModified},
    {url: `${SITE_URL}/about`, lastModified},
    {url: `${SITE_URL}/contact`, lastModified},
    ...projects.map((p) => ({url: `${SITE_URL}/work/${p.slug}`, lastModified})),
    ...notes.map((n) => ({url: `${SITE_URL}/notes/${n.slug}`, lastModified})),
  ];
}
