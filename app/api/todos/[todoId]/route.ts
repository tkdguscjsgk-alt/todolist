import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Params = { params: { todoId: string } };

async function todoBelongsToRoom(todoId: string, roomId: string) {
  const { data, error } = await supabaseAdmin
    .from("todos")
    .select("id")
    .eq("id", todoId)
    .eq("room_id", roomId)
    .single();

  return !error && !!data;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const body = await request.json().catch(() => null);
  const roomId = String(body?.roomId || "");

  if (!roomId || !(await todoBelongsToRoom(params.todoId, roomId))) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  const updates: { text?: string; completed?: boolean } = {};

  if (typeof body?.completed === "boolean") updates.completed = body.completed;
  if (typeof body?.text === "string") {
    const text = body.text.trim();
    if (!text) return NextResponse.json({ error: "Todo text is required" }, { status: 400 });
    if (text.length > 240) return NextResponse.json({ error: "Todo text is too long" }, { status: 400 });
    updates.text = text;
  }

  const { data, error } = await supabaseAdmin
    .from("todos")
    .update(updates)
    .eq("id", params.todoId)
    .eq("room_id", roomId)
    .select("id,text,completed,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to update todo" }, { status: 500 });
  }

  return NextResponse.json({ todo: data });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId") || "";

  if (!roomId || !(await todoBelongsToRoom(params.todoId, roomId))) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  const { error } = await supabaseAdmin
    .from("todos")
    .delete()
    .eq("id", params.todoId)
    .eq("room_id", roomId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
