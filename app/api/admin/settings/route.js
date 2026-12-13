import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/server/auth";
import {getSettings, saveSettings} from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({settings: await getSettings()});
}

export async function PUT(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({error: "Invalid settings payload."}, {status: 400});
  }
  if (JSON.stringify(body).length > 200_000) {
    return NextResponse.json({error: "Settings payload is too large."}, {status: 400});
  }
  await saveSettings(body);
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true});
}
