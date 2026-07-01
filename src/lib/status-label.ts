import type { TaskStatus } from "@/lib/task-schema";

export const statusOptions: Array<{ value: TaskStatus; label: string }> = [
  { value: "draft", label: "설문 작성" },
  { value: "diagnosed", label: "진단 완료" },
  { value: "preparing", label: "반품 준비" },
  { value: "contacted", label: "판매자 연락" },
  { value: "waiting_seller", label: "답변 대기" },
  { value: "approved", label: "반품 승인" },
  { value: "return_shipping", label: "상품 반송" },
  { value: "refund_pending", label: "환불 대기" },
  { value: "completed", label: "환불 완료" },
  { value: "closed", label: "종료" }
];

export const statusLabel = Object.fromEntries(
  statusOptions.map((item) => [item.value, item.label])
) as Record<TaskStatus, string>;
