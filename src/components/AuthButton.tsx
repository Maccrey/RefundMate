"use client";

import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import {
  getFirebaseClientConfigError,
  getFirebaseAuth,
  getGoogleProvider
} from "@/lib/firebase-client";

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const configError = getFirebaseClientConfigError();

  useEffect(() => {
    if (configError) return;
    return onAuthStateChanged(getFirebaseAuth(), setUser);
  }, [configError]);

  async function login() {
    if (configError) return;
    setBusy(true);
    try {
      await signInWithPopup(getFirebaseAuth(), getGoogleProvider());
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (configError) return;
    setBusy(true);
    try {
      await signOut(getFirebaseAuth());
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <button className="button secondary" onClick={logout} disabled={busy}>
        로그아웃
      </button>
    );
  }

  if (configError) {
    return (
      <button className="button secondary" disabled title={configError}>
        Firebase 설정 필요
      </button>
    );
  }

  return (
    <button className="button" onClick={login} disabled={busy}>
      Google로 로그인
    </button>
  );
}
