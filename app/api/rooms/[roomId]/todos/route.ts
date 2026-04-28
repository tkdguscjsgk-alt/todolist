import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Params = { params: { roomId: string } };

export async function GET(_request: NextRequest, { params }: Params) {
  const { roomId } = params;

  const { data: room, error: roomError } = await supabaseAdmin
    .from("rooms")
    .select("id")
    .eq("id", roomId)
    .single();

  if (roomError || !room) {
    return NextResponse.json({ error: "List not found" }, { status: 404 });
  }

  const { data, error } = await supabaseAdmin
    .from("todos")
    .select("id,text,completed,created_at,updated_at")
    .eq("room_id", roomId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ todos: data || [] });
}

export async function POST(request: NextRequest, { params }: Params) {
  const { roomId } = params;
  const body = await request.json().catch(() => null);
  const text = String(body?.text || "").trim();

  if (!text) {
    return NextResponse.json({ error: "Todo text is required" }, { status: 400 });
  }

  if (text.length > 240) {
    return NextResponse.json({ error: "Todo text is too long" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("todos")
    .insert({ room_id: roomId, text })
    .select("id,text,completed,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to add todo" }, { status: 500 });
  }

  return NextResponse.json({ todo: data });
}
