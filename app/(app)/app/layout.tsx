import Link from "next/link";

export default function AppLayout({ children }: LayoutProps<"/">) {
  const MENUS = [
    { href: "/app", name: "메뉴1" },
    { href: "/app/test", name: "메뉴2" },
    { href: "/app/test2", name: "메뉴3" },
    { href: "/app/test3", name: "메뉴4" },
  ];

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="h-13 border p-3">header</header>
      <div className="flex flex-1">
        <aside className="hidden lg:block w-75 border p-3">
          <nav className="flex flex-col">
            {MENUS.map((menu) => (
              <Link key={menu.href} href={menu.href} className="p-1">
                {menu.name}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="border w-full p-3">{children}</main>
      </div>
      <footer className="border lg:hidden">
        <nav className="h-13 flex items-center justify-evenly">
          {MENUS.map((menu) => (
            <Link key={menu.href} href={menu.href} className="p-1">
              {menu.name}
            </Link>
          ))}
        </nav>
      </footer>
      <footer className="hidden lg:block border p-3">footer</footer>
    </div>
  );
}
