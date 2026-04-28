import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST() {
  const { data, error } = await supabaseAdmin
    .from("rooms")
    .insert({ title: "Shared Todo List" })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to create room" }, { status: 500 });
  }

  return NextResponse.json({ roomId: data.id });
}
