"use client";

import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { AuthButton } from "@/components/AuthButton";

export function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => onAuthStateChanged(getFirebaseAuth(), setUser), []);
  if (user === undefined) return <section className="panel centered"><p>로그인 정보를 확인하고 있습니다.</p></section>;
  if (!user) {
    return (
      <section className="panel centered">
        <span className="eyebrow">로그인 필요</span>
        <h1>반품 태스크를 저장하려면 로그인해 주세요.</h1>
        <p className="muted">Google 로그인 후 설문 결과, 결제 옵션, 진행 상태를 기기 간에 이어서 관리할 수 있습니다.</p>
        <AuthButton />
      </section>
    );
  }
  return <>{children}</>;
}
