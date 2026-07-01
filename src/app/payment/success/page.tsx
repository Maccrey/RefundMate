import Link from "next/link";
export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const taskId = typeof params.task_id === "string" ? params.task_id : "";
  return <section className="panel centered"><div className="successIcon">✓</div><h1>결제가 완료되었습니다.</h1><p className="muted">Polar 결제 웹훅이 확인되면 해당 반품 태스크에 옵션이 활성화됩니다. 반영까지 잠시 차이가 날 수 있습니다.</p><Link href={taskId ? `/tasks/${taskId}` : "/dashboard"} className="button">반품 태스크로 돌아가기</Link></section>;
}
