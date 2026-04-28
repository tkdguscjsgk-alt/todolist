"use client";

import { useState } from "react";
import { ClipboardList, Loader2, Share2 } from "lucide-react";

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function createRoom() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "방을 만들 수 없습니다.");
      window.location.href = `/r/${data.roomId}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 px-4 py-10">
      <section className="mx-auto flex min-h-[80vh] max-w-3xl flex-col items-center justify-center text-center">
        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <ClipboardList className="h-14 w-14" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">공유 투두리스트</h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
          로그인 없이 새 리스트를 만들고 링크만 보내면 친구들과 같이 할 일을 추가하고 체크할 수 있습니다.
        </p>
        <button
          onClick={createRoom}
          disabled={loading}
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-6 py-4 font-semibold text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}
          공유 리스트 만들기
        </button>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <p className="mt-8 text-sm text-slate-500">링크를 아는 사람은 누구나 편집할 수 있습니다.</p>
      </section>
    </main>
  );
}
