"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { authFetch } from "@/lib/auth-fetch";
import type { TaskDetailResponse } from "@/lib/client-types";
import { AuthGate } from "@/components/AuthGate";
import { OptionCards } from "@/components/OptionCards";
import { ScenarioPanel } from "@/components/ScenarioPanel";
import { LiveCoachChat } from "@/components/LiveCoachChat";
import { TaskProgress } from "@/components/TaskProgress";

function TaskDetailInner({ taskId }: { taskId: string }) {
  const [data, setData] = useState<TaskDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), (user) => {
    if (!user) return;
    authFetch(`/api/tasks/${taskId}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "태스크를 불러오지 못했습니다.");
        return body;
      })
      .then(setData)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "오류가 발생했습니다."))
      .finally(() => setLoading(false));
  }), [taskId]);

  const feature = useMemo(() => {
    const values = Object.values(data?.entitlements || {}).filter((item) => item.active);
    return {
      scenario: values.some((item) => item.grantsScenario),
      chat: values.some((item) => Number(item.chatTurnsGranted || 0) > Number(item.chatTurnsUsed || 0)),
      remaining: values.reduce((sum, item) => sum + Math.max(0, Number(item.chatTurnsGranted || 0) - Number(item.chatTurnsUsed || 0)), 0)
    };
  }, [data]);

  if (loading) return <section className="panel centered"><p>반품 태스크를 불러오고 있습니다.</p></section>;
  if (error || !data) return <section className="panel centered"><p className="error">{error || "태스크가 없습니다."}</p><Link href="/dashboard" className="button secondary">목록으로</Link></section>;

  const { task, entitlements } = data;
  const diagnosis = task.diagnosis;
  return (
    <div className="stack">
      <section className="taskTitleBar">
        <div><Link href="/dashboard" className="backLink">← 내 태스크</Link><h1>{task.title}</h1><p>{task.platform} · {task.input.productCategory} · {task.input.purchaseAmount.toLocaleString()}원</p></div>
        <span className={`statusPill status-${task.status}`}>{task.status === "completed" ? "환불 완료" : "진행 중"}</span>
      </section>

      {diagnosis && <section className="diagnosisLayout">
        <article className={`scoreCard score-${diagnosis.level}`}>
          <span className="eyebrow">AI ESTIMATE</span>
          <div className="scoreCircle"><strong>{diagnosis.estimatedProbability}</strong><span>%</span></div>
          <h2>반품 가능성 {diagnosis.level}</h2>
          <p>정보 신뢰도 {diagnosis.confidence}</p>
        </article>
        <article className="panel diagnosisSummary">
          <h2>AI 진단 요약</h2><p className="lead">{diagnosis.summary}</p>
          <div className="factColumns"><div><h3>유리한 점</h3><ul>{diagnosis.favorableFacts.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h3>주의할 점</h3><ul>{diagnosis.riskFacts.map((item) => <li key={item}>{item}</li>)}</ul></div></div>
          <details><summary>점수 산정 근거 보기</summary><div className="scoreBasis">{diagnosis.scoreBasis.map((item, index) => <span key={`${item.label}-${index}`} className={item.impact >= 0 ? "positive" : "negative"}>{item.label} {item.impact >= 0 ? `+${item.impact}` : item.impact}</span>)}</div></details>
          <p className="disclaimer">{diagnosis.disclaimer}</p>
        </article>
      </section>}

      <TaskProgress taskId={taskId} initialStatus={task.status} />
      <OptionCards taskId={taskId} entitlements={entitlements} />
      <ScenarioPanel taskId={taskId} initialScenario={task.scenario} enabled={feature.scenario} />
      <LiveCoachChat taskId={taskId} enabled={feature.chat} remainingInitial={feature.remaining} />

      <section className="panel">
        <h2>다음 행동 체크리스트</h2>
        <div className="checklistGrid">
          {(diagnosis?.nextActions || ["판매자에게 반품 의사를 전달하세요.", "주문내역과 상품 사진을 준비하세요."]).map((item, index) => <label key={`${item}-${index}`} className="checkItem"><input type="checkbox" /> <span>{item}</span></label>)}
          <label className="checkItem"><input type="checkbox" /> <span>반품 승인 여부와 접수번호 기록</span></label>
          <label className="checkItem"><input type="checkbox" /> <span>반송 송장번호 저장</span></label>
          <label className="checkItem"><input type="checkbox" /> <span>환불 입금 확인 후 완료 처리</span></label>
        </div>
      </section>
    </div>
  );
}

export function TaskDetailClient({ taskId }: { taskId: string }) {
  return <AuthGate><TaskDetailInner taskId={taskId} /></AuthGate>;
}
