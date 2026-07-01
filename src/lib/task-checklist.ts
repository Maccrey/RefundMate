export type ChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

export const defaultChecklistItems: ChecklistItem[] = [
  { id: "prepare_evidence", label: "주문내역과 상품 사진을 준비하기", completed: false },
  { id: "contact_seller", label: "판매자에게 반품 의사를 전달하기", completed: false },
  { id: "record_approval", label: "반품 승인 여부와 접수번호 기록하기", completed: false },
  { id: "ship_return", label: "반송 송장번호 저장하기", completed: false },
  { id: "confirm_refund", label: "환불 입금 확인 후 완료 처리하기", completed: false }
];

export function normalizeChecklistItems(value: unknown): ChecklistItem[] {
  if (!Array.isArray(value)) return defaultChecklistItems;

  const existing = new Map(
    value
      .filter((item): item is Partial<ChecklistItem> & { id: string } => (
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { id?: unknown }).id === "string"
      ))
      .map((item) => [
        item.id,
        {
          id: item.id,
          label: typeof item.label === "string" && item.label.trim() ? item.label : item.id,
          completed: Boolean(item.completed)
        }
      ])
  );

  return defaultChecklistItems.map((item) => existing.get(item.id) ?? item);
}

export function updateChecklistItem(
  value: unknown,
  itemId: string,
  completed: boolean
): ChecklistItem[] {
  return normalizeChecklistItems(value).map((item) => (
    item.id === itemId ? { ...item, completed } : item
  ));
}
