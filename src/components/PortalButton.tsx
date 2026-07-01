"use client";

import { useState } from "react";
import { authFetch } from "@/lib/auth-fetch";

export function PortalButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function openPortal() {
    setBusy(true);
    setError("");

    try {
      const response = await authFetch("/api/polar/portal", {
        method: "POST"
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "결제 관리 화면을 열지 못했습니다.");
      }
      window.location.href = data.url;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "오류가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button className="button secondary" onClick={openPortal} disabled={busy}>
        {busy ? "결제 관리 화면 준비 중" : "Polar 영수증·결제 관리"}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
