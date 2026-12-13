import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin-guard";
import {listProjects, upsertProject, deleteProject} from "@/lib/db";

const CATEGORIES = ["websites", "stores", "platforms", "personal", "apps"];
const STATUSES = ["launched", "building"];
const slugOk = (s) => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({projects: await listProjects()});
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const p = await req.json().catch(() => null);
  if (!p || !slugOk(p.slug) || !p.title?.trim()) {
    return NextResponse.json({error: "Slug dan judul wajib diisi (slug: huruf kecil, angka, tanda hubung)."}, {status: 400});
  }
  if (!CATEGORIES.includes(p.category) || !STATUSES.includes(p.status)) {
    return NextResponse.json({error: "Kategori/status tidak valid."}, {status: 400});
  }
  if ((p.story && (!Array.isArray(p.story) || p.story.some((s) => typeof s !== "string"))) ||
      (p.outcomes && (!Array.isArray(p.outcomes) || p.outcomes.some((s) => typeof s !== "string")))) {
    return NextResponse.json({error: "Story dan outcomes harus berupa daftar teks."}, {status: 400});
  }
  const row = await upsertProject({...p, title: p.title.trim()});
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true, slug: row.slug});
}

export async function DELETE(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const slug = new URL(req.url).searchParams.get("slug");
  if (!slug) return NextResponse.json({error: "Parameter slug wajib."}, {status: 400});
  await deleteProject(slug);
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true});
}
