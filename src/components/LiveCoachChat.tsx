"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";
import type { ChatReply } from "@/lib/task-schema";
import type { ConversationItem } from "@/lib/client-types";

const quickInputs = [
  "내부 규정상 반품이 어렵다고 합니다.",
  "상품을 사용해서 반품이 안 된다고 합니다.",
  "담당자에게 확인 후 연락하겠다고 합니다.",
  "책임자 연결은 어렵다고 합니다.",
  "반품 배송비를 제가 모두 내야 한다고 합니다."
];

export function LiveCoachChat({ taskId, enabled, remainingInitial }: { taskId: string; enabled: boolean; remainingInitial: number }) {
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<ConversationItem[]>([]);
  const [reply, setReply] = useState<ChatReply | null>(null);
  const [remaining, setRemaining] = useState(remainingInitial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(value = message) {
    if (!value.trim()) return;
    setBusy(true); setError("");
    try {
      const compact = conversation.slice(-8).map((item) => ({ role: item.role, text: item.text }));
      const response = await authFetch(`/api/tasks/${taskId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerMessage: value, conversation: compact })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "답변을 생성하지 못했습니다.");
      const result = data.reply as ChatReply;
      setConversation((items) => [...items, { role: "user", text: value }, { role: "assistant", text: result.recommendedReply, reply: result }]);
      setReply(result); setRemaining(data.remaining); setMessage("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "오류가 발생했습니다."); }
    finally { setBusy(false); }
  }

  if (!enabled) return null;
  return (
    <section className="panel liveCoach">
      <div className="sectionHeader"><div><span className="eyebrow">LIVE TEXT COACH</span><h2>실시간 답변 코치</h2><p className="muted">상담원이나 판매자가 방금 한 말을 입력하세요. 통화 중에는 다른 기기 사용을 권장합니다.</p></div><span className="remainingBadge">남은 답변 {remaining}회</span></div>
      <div className="quickChips">{quickInputs.map((item) => <button key={item} onClick={() => send(item)} disabled={busy}>{item}</button>)}</div>
      <div className="chatInputRow"><textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="판매자가 방금 한 말을 그대로 또는 짧게 입력하세요." /><button className="button" disabled={busy || !message.trim() || remaining <= 0} onClick={() => send()}>{busy ? "답변 준비 중..." : "다음 답변 받기"}</button></div>
      {error && <p className="error">{error}</p>}
      {reply && <div className="replyBoard">
        <div className="replyGoal"><span>지금 목표</span><b>{reply.nextGoal}</b></div>
        <div className="mainReply"><span>추천 답변</span><strong>{reply.recommendedReply}</strong></div>
        <div className="replyAlternatives"><article><span>더 부드럽게</span><p>{reply.softReply}</p></article><article><span>더 명확하게</span><p>{reply.firmReply}</p></article><article><span>시간 벌기</span><p>{reply.pauseReply}</p></article></div>
        {reply.warning && <p className="warningText">{reply.warning}</p>}
      </div>}
      {conversation.length > 0 && <details className="conversationLog"><summary>최근 대화 기록 보기</summary>{conversation.map((item, index) => <p key={index} className={item.role === "user" ? "sellerLine" : "coachLine"}><b>{item.role === "user" ? "판매자" : "AI 코치"}</b>{item.text}</p>)}</details>}
    </section>
  );
}
