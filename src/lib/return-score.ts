import type { ReturnTaskInput } from "@/lib/task-schema";

export type ScoreResult = {
  estimatedProbability: number;
  level: "높음" | "보통" | "낮음";
  confidence: "높음" | "보통" | "낮음";
  scoreBasis: Array<{ label: string; impact: number }>;
  missingInformation: string[];
};

function daysBetween(start: string, end: string) {
  if (!start || !end) return null;
  const a = new Date(`${start}T00:00:00`);
  const b = new Date(`${end}T00:00:00`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  return Math.floor((b.getTime() - a.getTime()) / 86_400_000);
}

export function calculateReturnScore(input: ReturnTaskInput): ScoreResult {
  let score = 50;
  const scoreBasis: Array<{ label: string; impact: number }> = [];
  const missingInformation: string[] = [];
  const add = (label: string, impact: number) => {
    score += impact;
    scoreBasis.push({ label, impact });
  };

  if (["defective", "not_as_described", "wrong_item"].includes(input.returnReason)) {
    add("하자·표시 불일치·오배송 사유", 20);
  } else if (input.returnReason === "late_delivery") {
    add("배송 지연 사유", 8);
  } else if (["simple_change", "size_or_color"].includes(input.returnReason)) {
    add("단순 변심·사이즈 사유", 0);
  }

  const requestGap = daysBetween(input.receivedDate, input.returnRequestDate);
  if (requestGap === null) {
    missingInformation.push("수령일과 반품 요청일");
  } else if (requestGap >= 0 && requestGap <= 7) {
    add("수령 후 7일 이내 요청", 15);
  } else if (requestGap <= 14) {
    add("수령 후 8~14일 사이 요청", 4);
  } else {
    add("수령 후 상당 기간 경과", -15);
  }

  if (input.itemCondition === "unused") add("미사용 상태", 12);
  if (input.itemCondition === "tried_only") add("확인 목적의 제한적 사용", 4);
  if (input.itemCondition === "used") add("사용 흔적 있음", -20);
  if (input.itemCondition === "unknown") missingInformation.push("상품 사용 상태");

  if (input.tagStatus === "intact") add("택·라벨 보존", 6);
  if (input.tagStatus === "removed") add("택·라벨 제거", -8);
  if (input.packagingStatus === "intact") add("포장 상태 양호", 5);
  if (input.packagingStatus === "damaged") add("포장 훼손", -6);

  if (input.customMade) add("주문제작·개인화 상품", -25);
  if (input.digitalContent && input.digitalContentUsed) add("디지털 콘텐츠 사용 개시", -25);
  if (input.perishable) add("신선·부패 가능 상품", -20);
  if (input.hygieneSealed && input.hygieneSealBroken) add("위생 밀봉 개봉", -20);

  if (input.evidence.includes("order")) add("주문내역 보유", 3);
  if (input.evidence.includes("photos")) add("상품 상태 사진 보유", 4);
  if (input.evidence.includes("product_page")) add("상세페이지 증거 보유", 4);
  if (input.evidence.includes("seller_messages")) add("판매자 답변 기록 보유", 4);
  if (input.evidence.length === 0) missingInformation.push("주문내역·사진·판매자 답변 등 증거자료");

  if (input.sellerStatus === "accepted") add("판매자가 반품 수락", 20);
  if (input.sellerStatus === "partially_accepted") add("판매자가 일부 수락", 8);
  if (input.sellerStatus === "refused") add("판매자가 반품 거절", -5);

  const estimatedProbability = Math.max(5, Math.min(95, Math.round(score)));
  const level = estimatedProbability >= 75 ? "높음" : estimatedProbability >= 50 ? "보통" : "낮음";
  const answeredCore = [input.receivedDate, input.returnRequestDate, input.itemCondition !== "unknown", input.reasonDetail.length > 10].filter(Boolean).length;
  const confidence = answeredCore >= 4 && input.evidence.length >= 2 ? "높음" : answeredCore >= 3 ? "보통" : "낮음";

  return { estimatedProbability, level, confidence, scoreBasis, missingInformation };
}
