import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";

export function Nav() {
  return (
    <header className="nav">
      <Link href="/" className="brand"><span>↩</span> 반품메이트 AI</Link>
      <nav className="navLinks"><Link href="/dashboard">내 반품 태스크</Link><Link href="/tasks/new">새 태스크</Link><AuthButton /></nav>
    </header>
  );
}
