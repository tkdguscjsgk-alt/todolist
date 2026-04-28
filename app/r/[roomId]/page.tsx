"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, Loader2, Plus, RefreshCcw, Trash2 } from "lucide-react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export default function RoomPage({ params }: { params: { roomId: string } }) {
  const { roomId } = params;
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location.href;
  }, []);

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const doneCount = todos.length - activeCount;

  const loadTodos = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${roomId}/todos`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "리스트를 불러올 수 없습니다.");
      setTodos(data.todos);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    loadTodos();
    const id = window.setInterval(loadTodos, 1500);
    return () => window.clearInterval(id);
  }, [loadTodos]);

  async function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/rooms/${roomId}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: value })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "추가할 수 없습니다.");
      setTodos((prev) => [...prev, data.todo]);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    setTodos((prev) => prev.map((item) => (item.id === todo.id ? { ...item, completed: !item.completed } : item)));

    const res = await fetch(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomId, completed: !todo.completed })
    });

    if (!res.ok) loadTodos();
  }

  async function deleteTodo(todoId: string) {
    const previous = todos;
    setTodos((prev) => prev.filter((todo) => todo.id !== todoId));

    const res = await fetch(`/api/todos/${todoId}?roomId=${roomId}`, { method: "DELETE" });
    if (!res.ok) setTodos(previous);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:py-10">
      <section className="mx-auto max-w-3xl">
        <div className="rounded-[2rem] bg-white p-5 shadow-xl ring-1 ring-slate-200 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Shared Todo</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">같이 쓰는 투두리스트</h1>
              <p className="mt-3 text-slate-600">이 링크를 보내면 다른 사람도 바로 같이 편집할 수 있습니다.</p>
            </div>
            <button
              onClick={copyLink}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 font-semibold transition hover:bg-slate-50"
            >
              {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
              {copied ? "복사됨" : "링크 복사"}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-100 p-4">
              <p className="text-sm text-slate-500">전체</p>
              <p className="mt-1 text-2xl font-bold">{todos.length}</p>
            </div>
            <div className="rounded-2xl bg-slate-100 p-4">
              <p className="text-sm text-slate-500">남은 일</p>
              <p className="mt-1 text-2xl font-bold">{activeCount}</p>
            </div>
            <div className="col-span-2 rounded-2xl bg-slate-100 p-4 sm:col-span-1">
              <p className="text-sm text-slate-500">완료</p>
              <p className="mt-1 text-2xl font-bold">{doneCount}</p>
            </div>
          </div>

          <form onSubmit={addTodo} className="mt-6 flex gap-2">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={240}
              placeholder="할 일을 입력하세요"
              className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-4 py-4 outline-none transition focus:border-slate-500"
            />
            <button
              disabled={saving || !text.trim()}
              className="inline-flex items-center justify-center rounded-2xl bg-slate-950 px-5 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
            </button>
          </form>

          {error && <p className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

          <div className="mt-6 space-y-3">
            {loading ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-50 p-8 text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin" /> 불러오는 중
              </div>
            ) : todos.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-8 text-center text-slate-500">아직 할 일이 없습니다.</div>
            ) : (
              todos.map((todo) => (
                <div key={todo.id} className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <button
                    onClick={() => toggleTodo(todo)}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      todo.completed ? "bg-slate-950 text-white" : "border-slate-300 hover:bg-slate-50"
                    }`}
                    aria-label="완료 상태 변경"
                  >
                    {todo.completed && <Check className="h-5 w-5" />}
                  </button>
                  <p className={`min-w-0 flex-1 break-words text-base ${todo.completed ? "text-slate-400 line-through" : "text-slate-900"}`}>
                    {todo.text}
                  </p>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="rounded-xl p-3 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label="삭제"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <button onClick={loadTodos} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900">
            <RefreshCcw className="h-4 w-4" /> 수동 새로고침
          </button>
        </div>
      </section>
    </main>
  );
}
