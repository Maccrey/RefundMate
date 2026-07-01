"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";
import type { TaskStatus } from "@/lib/task-schema";

const statuses: Array<{ value: TaskStatus; label: string }> = [
  { value: "diagnosed", label: "진단 완료" },
  { value: "preparing", label: "반품 준비" },
  { value: "contacted", label: "판매자 연락" },
  { value: "waiting_seller", label: "답변 대기" },
  { value: "approved", label: "반품 승인" },
  { value: "return_shipping", label: "상품 반송" },
  { value: "refund_pending", label: "환불 대기" },
  { value: "completed", label: "환불 완료" }
];

export function TaskProgress({ taskId, initialStatus }: { taskId: string; initialStatus: TaskStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [busy, setBusy] = useState(false);
  async function update(next: TaskStatus) {
    setBusy(true);
    const response = await authFetch(`/api/tasks/${taskId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
    if (response.ok) setStatus(next);
    setBusy(false);
  }
  const currentIndex = Math.max(0, statuses.findIndex((item) => item.value === status));
  return <section className="panel"><div className="sectionHeader"><div><span className="eyebrow">TASK PROGRESS</span><h2>반품 진행 단계</h2></div><select value={status} disabled={busy} onChange={(e) => update(e.target.value as TaskStatus)}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div><div className="stepper">{statuses.map((item, index) => <div key={item.value} className={index <= currentIndex ? "done" : ""}><span>{index + 1}</span><small>{item.label}</small></div>)}</div></section>;
}
