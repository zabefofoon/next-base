"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AppFooter() {
  const pathname = usePathname();

  return (
    <footer className="md:hidden border-t bg-white relative z-100">
      {!pathname.includes("/child") && (
        <nav className="flex items-center justify-evenly h-13">
          <Link href="/app" replace>
            App
          </Link>
          <Link href="/app/root1" replace>
            Root1
          </Link>
          <Link href="/app/root2" replace>
            Root2
          </Link>
          <Link href="/app/root3" replace>
            Root3
          </Link>
        </nav>
      )}
    </footer>
  );
}
