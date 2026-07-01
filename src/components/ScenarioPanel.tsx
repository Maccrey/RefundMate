"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";
import type { Scenario } from "@/lib/task-schema";

export function ScenarioPanel({ taskId, initialScenario, enabled }: { taskId: string; initialScenario?: Scenario; enabled: boolean }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setBusy(true); setError("");
    try {
      const response = await authFetch(`/api/tasks/${taskId}/scenario`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "시나리오를 생성하지 못했습니다.");
      setScenario(data);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "오류가 발생했습니다."); }
    finally { setBusy(false); }
  }

  if (!enabled) return null;
  return (
    <section className="panel">
      <div className="sectionHeader"><div><span className="eyebrow">RETURN SCENARIO</span><h2>맞춤 반품 시나리오</h2></div>{!scenario && <button className="button" onClick={generate} disabled={busy}>{busy ? "생성 중..." : "시나리오 생성"}</button>}</div>
      {error && <p className="error">{error}</p>}
      {!scenario && <div className="emptyState compact"><p>결제한 옵션으로 현재 설문과 진단에 맞는 시나리오를 생성하세요.</p></div>}
      {scenario && <div className="scenarioStack">
        <div className="highlightBox"><span>이번 연락의 목표</span><strong>{scenario.objective}</strong></div>
        <article><h3>첫 문장</h3><blockquote>{scenario.openingScript}</blockquote></article>
        <article><h3>통화·채팅 진행 순서</h3><ol className="flowList">{scenario.callFlow.map((item, index) => <li key={`${item.stage}-${index}`}><b>{item.stage}</b><p>{item.say}</p><small>{item.purpose}</small></li>)}</ol></article>
        <article><h3>예상 거절 대응</h3><div className="objectionList">{scenario.objectionResponses.map((item, index) => <details key={`${item.objection}-${index}`}><summary>{item.objection}</summary><p>{item.reply}</p></details>)}</div></article>
        <article><h3>후속 메시지</h3><div className="copyBox">{scenario.followUpMessage}</div></article>
      </div>}
    </section>
  );
}
