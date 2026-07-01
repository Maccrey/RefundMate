"use client";

import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import {
  getFirebaseAuth,
  getGoogleProvider
} from "@/lib/firebase-client";

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => onAuthStateChanged(getFirebaseAuth(), setUser), []);

  async function login() {
    setBusy(true);
    try {
      await signInWithPopup(getFirebaseAuth(), getGoogleProvider());
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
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

  return (
    <button className="button" onClick={login} disabled={busy}>
      Google로 로그인
    </button>
  );
}
