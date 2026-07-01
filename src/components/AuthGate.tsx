"use client";

import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth, getFirebaseClientConfigError } from "@/lib/firebase-client";
import { AuthButton } from "@/components/AuthButton";

export function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const configError = getFirebaseClientConfigError();

  useEffect(() => {
    if (configError) return;
    return onAuthStateChanged(getFirebaseAuth(), setUser);
  }, [configError]);

  if (configError) {
    return (
      <section className="panel centered">
        <span className="eyebrow">환경 설정 필요</span>
        <h1>Firebase 로컬 설정이 필요합니다.</h1>
        <p className="muted">배포 여부와 무관하게 로컬 실행에서도 `.env.local`에 Firebase 웹 앱 설정값을 넣어야 로그인과 태스크 저장을 사용할 수 있습니다.</p>
      </section>
    );
  }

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
