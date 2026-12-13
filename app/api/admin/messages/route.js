import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/server/auth";
import {listMessages, setMessageRead, deleteMessage} from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({messages: await listMessages()});
}

export async function PATCH(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const {id, read} = await req.json().catch(() => ({}));
  if (!Number.isFinite(Number(id))) return NextResponse.json({error: "Invalid message id."}, {status: 400});
  await setMessageRead(Number(id), read);
  revalidatePath("/admin", "layout");
  return NextResponse.json({ok: true});
}

export async function DELETE(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({error: "Missing message id."}, {status: 400});
  await deleteMessage(Number(id));
  revalidatePath("/admin", "layout");
  return NextResponse.json({ok: true});
}
