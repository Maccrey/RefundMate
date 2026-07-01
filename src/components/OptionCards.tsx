"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";
import type { Entitlement } from "@/lib/client-types";
import type { PurchaseOptionCode } from "@/lib/task-schema";

const options: Array<{
  code: PurchaseOptionCode;
  name: string;
  price: string;
  badge?: string;
  description: string;
  features: string[];
}> = [
  {
    code: "scenario",
    name: "맞춤 반품 시나리오",
    price: "4,900원",
    description: "판매자에게 처음 말할 내용부터 거절 대응까지 준비합니다.",
    features: ["개인 맞춤 통화·채팅 흐름", "예상 거절 답변", "후속 메시지 초안"]
  },
  {
    code: "live_chat",
    name: "실시간 답변 코치",
    price: "7,900원",
    description: "판매자 답변을 입력하면 다음에 할 말을 즉시 알려드립니다.",
    features: ["AI 답변 30회", "부드러운·명확한 말투", "다음 목표와 체크 항목"]
  },
  {
    code: "complete",
    name: "끝까지 반품 패키지",
    price: "12,900원",
    badge: "추천",
    description: "준비부터 실시간 대응, 후속 문서까지 한 태스크를 끝까지 돕습니다.",
    features: ["맞춤 시나리오", "AI 답변 50회", "후속 메시지·진행 관리"]
  }
];

export function OptionCards({ taskId, entitlements }: { taskId: string; entitlements: Record<string, Entitlement> }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function checkout(optionCode: PurchaseOptionCode) {
    setBusy(optionCode); setError("");
    try {
      const response = await authFetch("/api/polar/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, optionCode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "결제 페이지를 열지 못했습니다.");
      window.location.href = data.url;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "결제 오류가 발생했습니다.");
      setBusy(null);
    }
  }

  return (
    <section className="panel">
      <div className="sectionHeader"><div><span className="eyebrow">SELECT SUPPORT</span><h2>필요한 도움만 선택하세요.</h2><p className="muted">무료 진단을 확인한 뒤 이 반품 태스크에 사용할 옵션을 Polar에서 결제합니다.</p></div></div>
      <div className="optionGrid">
        {options.map((option) => {
          const owned = Boolean(entitlements[option.code]?.active);
          return (
            <article key={option.code} className={`optionCard ${option.badge ? "recommended" : ""}`}>
              {option.badge && <span className="recommendBadge">{option.badge}</span>}
              <h3>{option.name}</h3><div className="price">{option.price}</div><p>{option.description}</p>
              <ul>{option.features.map((feature) => <li key={feature}>✓ {feature}</li>)}</ul>
              <button className={`button ${owned ? "secondary" : ""}`} disabled={owned || busy !== null} onClick={() => checkout(option.code)}>{owned ? "구매 완료" : busy === option.code ? "결제 연결 중..." : "이 옵션 결제"}</button>
            </article>
          );
        })}
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  );
}
