import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "반품메이트 AI",
  description: "설문 진단부터 판매자 대응, 반송과 환불 완료까지 관리하는 AI 반품 태스크 코치"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko"><body><Nav /><main className="container">{children}</main><footer className="footer">AI 추정 점수와 답변은 법률 자문이나 반품 결과 보장이 아닙니다.</footer></body></html>;
}
