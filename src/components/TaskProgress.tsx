"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";
import type { TaskStatus } from "@/lib/task-schema";
import { statusOptions } from "@/lib/status-label";

export function TaskProgress({ taskId, initialStatus }: { taskId: string; initialStatus: TaskStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function update(next: TaskStatus) {
    setBusy(true); setError("");
    try {
      const response = await authFetch(`/api/tasks/${taskId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "진행 상태를 저장하지 못했습니다.");
      setStatus(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "진행 상태를 저장하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  const progressOptions = statusOptions.filter((item) => item.value !== "closed");
  const foundIndex = progressOptions.findIndex((item) => item.value === status);
  const currentIndex = status === "closed" ? progressOptions.length - 1 : Math.max(0, foundIndex);
  return <section className="panel"><div className="sectionHeader"><div><span className="eyebrow">TASK PROGRESS</span><h2>반품 진행 단계</h2></div><select value={status} disabled={busy} onChange={(e) => update(e.target.value as TaskStatus)}>{statusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>{error && <p className="error">{error}</p>}<div className="stepper">{progressOptions.map((item, index) => <div key={item.value} className={index <= currentIndex ? "done" : ""}><span>{index + 1}</span><small>{item.label}</small></div>)}</div></section>;
}
