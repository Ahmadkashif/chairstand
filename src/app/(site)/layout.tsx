import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/client/logo";
import { Menu } from "@/client/menu";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top site-top">
        <Link href="/" aria-label="chairstand, home"><Logo /></Link>
        <Menu><nav aria-label="Main"><Link href="/how-it-works">How it works</Link> <Link href="/method">How well it counts</Link> <Link href="/pricing">Pricing</Link> <Link href="/sign-in">Sign in</Link> <Link href="/sign-up" className="button">Create account</Link></nav></Menu>
      </header>
      <div id="main">{children}</div>
      <footer className="foot">
        <div><Logo /><p>For people who lead fitness classes at senior centers.</p></div>
        <nav aria-label="More"><Link href="/help">Help</Link> <Link href="/contact">Contact</Link> <Link href="/privacy">Privacy</Link> <Link href="/terms">Terms</Link></nav>
      </footer>
    </>
  );
}
