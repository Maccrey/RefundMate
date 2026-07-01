"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { authFetch } from "@/lib/auth-fetch";
import type { ReturnTask } from "@/lib/client-types";
import { AuthGate } from "@/components/AuthGate";
import { PortalButton } from "@/components/PortalButton";

const statusLabel: Record<string, string> = {
  draft: "설문 작성",
  diagnosed: "진단 완료",
  preparing: "반품 준비",
  contacted: "판매자 연락",
  waiting_seller: "답변 대기",
  approved: "반품 승인",
  return_shipping: "상품 반송",
  refund_pending: "환불 대기",
  completed: "환불 완료",
  closed: "종료"
};

function DashboardInner() {
  const [tasks, setTasks] = useState<ReturnTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), (user) => {
    if (!user) return;
    authFetch("/api/tasks")
      .then(async (response) => {
        if (!response.ok) throw new Error((await response.json()).error || "태스크를 불러오지 못했습니다.");
        return response.json();
      })
      .then((data) => setTasks(data.tasks))
      .catch((reason) => setError(reason instanceof Error ? reason.message : "오류가 발생했습니다."))
      .finally(() => setLoading(false));
  }), []);

  return (
    <div className="stack">
      <section className="dashboardHero">
        <div>
          <span className="eyebrow">MY RETURN TASKS</span>
          <h1>반품을 끝까지 태스크로 관리하세요.</h1>
          <p className="muted">설문 진단부터 판매자 연락, 반송, 환불 완료까지 한 화면에서 이어갑니다.</p>
        </div>
        <div className="row"><PortalButton /><Link href="/tasks/new" className="button large">+ 새 반품 태스크</Link></div>
      </section>

      <section className="metricGrid">
        <article className="metricCard"><strong>{tasks.length}</strong><span>전체 태스크</span></article>
        <article className="metricCard"><strong>{tasks.filter((task) => !["completed", "closed"].includes(task.status)).length}</strong><span>진행 중</span></article>
        <article className="metricCard"><strong>{tasks.filter((task) => task.status === "completed").length}</strong><span>환불 완료</span></article>
      </section>

      <section className="panel">
        <div className="sectionHeader"><div><h2>내 반품 태스크</h2><p className="muted">물품명을 제목으로 등록하고 진행 상태를 업데이트합니다.</p></div></div>
        {loading && <p>불러오는 중입니다.</p>}
        {error && <p className="error">{error}</p>}
        {!loading && tasks.length === 0 && (
          <div className="emptyState">
            <h3>아직 등록한 반품 건이 없습니다.</h3>
            <p>첫 태스크를 만들면 AI가 필요한 질문부터 시작합니다.</p>
            <Link href="/tasks/new" className="button">첫 태스크 만들기</Link>
          </div>
        )}
        <div className="taskList">
          {tasks.map((task) => (
            <Link key={task.id} href={`/tasks/${task.id}`} className="taskCard">
              <div className="taskIcon">↩</div>
              <div className="taskMain">
                <div className="row between"><h3>{task.title}</h3><span className={`statusPill status-${task.status}`}>{statusLabel[task.status] || task.status}</span></div>
                <p>{task.platform} · {task.input?.productCategory || "상품"}</p>
                {task.diagnosis && <div className="miniScore"><span>AI 추정 가능성</span><b>{task.diagnosis.estimatedProbability}%</b></div>}
              </div>
              <span className="arrow">›</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function DashboardClient() {
  return <AuthGate><DashboardInner /></AuthGate>;
}
