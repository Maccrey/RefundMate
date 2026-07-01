"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authFetch } from "@/lib/auth-fetch";
import type { ReturnTaskInput } from "@/lib/task-schema";

const initial: ReturnTaskInput = {
  title: "",
  platform: "",
  purchaseChannel: "online",
  productCategory: "의류",
  purchaseAmount: 0,
  purchaseDate: "",
  receivedDate: "",
  returnRequestDate: new Date().toISOString().slice(0, 10),
  returnReason: "simple_change",
  reasonDetail: "",
  itemCondition: "unused",
  tagStatus: "intact",
  packagingStatus: "intact",
  customMade: false,
  digitalContent: false,
  digitalContentUsed: false,
  perishable: false,
  hygieneSealed: false,
  hygieneSealBroken: false,
  sellerResponse: "",
  sellerStatus: "not_contacted",
  evidence: ["order"],
  desiredOutcome: "full_refund"
};

const steps = ["기본 정보", "반품 사유", "상품 상태", "판매자·증거", "확인"];

function Toggle({ checked, onChange, label, help }: { checked: boolean; onChange: (value: boolean) => void; label: string; help?: string }) {
  return <label className={`toggleCard ${checked ? "selected" : ""}`}><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span><b>{label}</b>{help && <small>{help}</small>}</span></label>;
}

export function QuestionnaireForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ReturnTaskInput>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof ReturnTaskInput>(key: K, value: ReturnTaskInput[K]) => setForm((current) => ({ ...current, [key]: value }));
  const toggleEvidence = (value: ReturnTaskInput["evidence"][number]) => set("evidence", form.evidence.includes(value) ? form.evidence.filter((item) => item !== value) : [...form.evidence, value]);

  async function submit() {
    setBusy(true); setError("");
    try {
      const response = await authFetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "태스크를 만들지 못했습니다.");
      const diagnosis = await authFetch(`/api/tasks/${data.taskId}/diagnosis`, { method: "POST" });
      if (!diagnosis.ok) throw new Error((await diagnosis.json()).error || "진단을 생성하지 못했습니다.");
      router.push(`/tasks/${data.taskId}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "오류가 발생했습니다.");
    } finally { setBusy(false); }
  }

  return (
    <div className="questionnaireShell">
      <header className="questionHeader">
        <span className="eyebrow">새 반품 태스크</span>
        <h1>{steps[step]}</h1>
        <div className="progressTrack"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
        <p className="muted">{step + 1} / {steps.length}</p>
      </header>

      <section className="panel questionnaireCard">
        {step === 0 && <div className="formGrid">
          <label className="full">태스크 제목(물품명)<input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="예: 사이즈가 맞지 않는 운동화" /></label>
          <label>구매처·플랫폼<input value={form.platform} onChange={(e) => set("platform", e.target.value)} placeholder="예: 네이버 스마트스토어" /></label>
          <label>상품 종류<select value={form.productCategory} onChange={(e) => set("productCategory", e.target.value)}><option>의류</option><option>신발</option><option>가방·잡화</option><option>전자제품</option><option>생활용품</option><option>화장품</option><option>식품</option><option>디지털 콘텐츠</option><option>기타</option></select></label>
          <label>구매 방식<select value={form.purchaseChannel} onChange={(e) => set("purchaseChannel", e.target.value as "online" | "offline")}><option value="online">온라인 구매</option><option value="offline">오프라인 구매</option></select></label>
          <label>결제 금액<input type="number" min="0" value={form.purchaseAmount} onChange={(e) => set("purchaseAmount", Number(e.target.value))} /></label>
          <label>구매일<input type="date" value={form.purchaseDate} onChange={(e) => set("purchaseDate", e.target.value)} /></label>
          <label>수령일<input type="date" value={form.receivedDate} onChange={(e) => set("receivedDate", e.target.value)} /></label>
        </div>}

        {step === 1 && <div className="formStack">
          <label>반품 사유<select value={form.returnReason} onChange={(e) => set("returnReason", e.target.value as ReturnTaskInput["returnReason"])}><option value="defective">상품 하자</option><option value="not_as_described">상세페이지와 다름</option><option value="wrong_item">오배송</option><option value="simple_change">단순 변심</option><option value="size_or_color">사이즈·색상</option><option value="late_delivery">배송 지연</option><option value="other">기타</option></select></label>
          <label>구체적인 상황<textarea value={form.reasonDetail} onChange={(e) => set("reasonDetail", e.target.value)} placeholder="언제 상품을 받고, 어떤 문제를 확인했으며, 무엇을 요청하려는지 적어주세요." /></label>
          <label>반품 요청일<input type="date" value={form.returnRequestDate} onChange={(e) => set("returnRequestDate", e.target.value)} /></label>
          <label>원하는 결과<select value={form.desiredOutcome} onChange={(e) => set("desiredOutcome", e.target.value as ReturnTaskInput["desiredOutcome"])}><option value="full_refund">전액 환불</option><option value="exchange">교환</option><option value="repair">수리</option><option value="partial_refund">일부 환불</option></select></label>
        </div>}

        {step === 2 && <div className="formStack">
          <label>상품 사용 상태<select value={form.itemCondition} onChange={(e) => set("itemCondition", e.target.value as ReturnTaskInput["itemCondition"])}><option value="unused">사용하지 않음</option><option value="tried_only">확인을 위해 잠깐 착용·작동</option><option value="used">실제 사용함</option><option value="unknown">잘 모르겠음</option></select></label>
          <div className="formGrid">
            <label>택·라벨<select value={form.tagStatus} onChange={(e) => set("tagStatus", e.target.value as ReturnTaskInput["tagStatus"])}><option value="intact">그대로 있음</option><option value="removed">제거함</option><option value="not_applicable">해당 없음</option><option value="unknown">모름</option></select></label>
            <label>포장 상태<select value={form.packagingStatus} onChange={(e) => set("packagingStatus", e.target.value as ReturnTaskInput["packagingStatus"])}><option value="intact">원래 상태</option><option value="opened">개봉함</option><option value="damaged">훼손됨</option><option value="not_applicable">해당 없음</option><option value="unknown">모름</option></select></label>
          </div>
          <div className="toggleGrid">
            <Toggle checked={form.customMade} onChange={(v) => set("customMade", v)} label="주문제작·개인화 상품" />
            <Toggle checked={form.digitalContent} onChange={(v) => set("digitalContent", v)} label="디지털 콘텐츠" />
            {form.digitalContent && <Toggle checked={form.digitalContentUsed} onChange={(v) => set("digitalContentUsed", v)} label="다운로드·사용을 시작함" />}
            <Toggle checked={form.perishable} onChange={(v) => set("perishable", v)} label="신선·부패 가능 상품" />
            <Toggle checked={form.hygieneSealed} onChange={(v) => set("hygieneSealed", v)} label="위생 밀봉 상품" />
            {form.hygieneSealed && <Toggle checked={form.hygieneSealBroken} onChange={(v) => set("hygieneSealBroken", v)} label="위생 밀봉을 개봉함" />}
          </div>
        </div>}

        {step === 3 && <div className="formStack">
          <label>판매자 연락 상태<select value={form.sellerStatus} onChange={(e) => set("sellerStatus", e.target.value as ReturnTaskInput["sellerStatus"])}><option value="not_contacted">아직 연락하지 않음</option><option value="pending">답변 대기 중</option><option value="refused">거절당함</option><option value="partially_accepted">일부만 수락</option><option value="accepted">반품 수락</option></select></label>
          <label>판매자가 한 말<textarea value={form.sellerResponse} onChange={(e) => set("sellerResponse", e.target.value)} placeholder="예: 개봉한 상품은 내부 규정상 반품이 어렵다고 답변함" /></label>
          <fieldset><legend>보유한 증거자료</legend><div className="toggleGrid">
            {[['order','주문·결제 내역'],['photos','상품 상태 사진'],['product_page','상세페이지 캡처'],['seller_messages','판매자 답변 기록'],['inspection_result','검수 결과']] .map(([value,label]) => <Toggle key={value} checked={form.evidence.includes(value as ReturnTaskInput["evidence"][number])} onChange={() => toggleEvidence(value as ReturnTaskInput["evidence"][number])} label={label} />)}
          </div></fieldset>
        </div>}

        {step === 4 && <div className="reviewList">
          <article><span>태스크</span><b>{form.title || "미입력"}</b></article>
          <article><span>구매처</span><b>{form.platform || "미입력"}</b></article>
          <article><span>반품 사유</span><b>{form.reasonDetail || "미입력"}</b></article>
          <article><span>상품 상태</span><b>{form.itemCondition === "unused" ? "미사용" : form.itemCondition === "tried_only" ? "확인 목적 사용" : "사용 흔적 있음"}</b></article>
          <article><span>증거자료</span><b>{form.evidence.length}개</b></article>
          <div className="noticeBox">AI는 입력 내용을 바탕으로 규칙 기반 추정 점수를 계산합니다. 통계적 성공 확률이나 법률적 판단은 아닙니다.</div>
        </div>}

        {error && <p className="error">{error}</p>}
        <div className="formActions">
          <button className="button secondary" disabled={step === 0 || busy} onClick={() => setStep((value) => value - 1)}>이전</button>
          {step < steps.length - 1 ? <button className="button" onClick={() => setStep((value) => value + 1)}>다음</button> : <button className="button" disabled={busy || !form.title || !form.platform || !form.reasonDetail} onClick={submit}>{busy ? "AI가 진단 중..." : "태스크 만들고 진단하기"}</button>}
        </div>
      </section>
    </div>
  );
}
