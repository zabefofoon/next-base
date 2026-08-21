import AppFooter from "@/app/_components/AppFooter";
import QueryProvider from "@/app/_components/QueryProvider";
import { SsgoiProvider } from "@/app/_components/SsgoiProvider";
import ScrollContainer from "@/app/_components/ScrollContainer";
import { SsgoiRouteBoundary } from "@/app/_components/SsgoiRouteBoundary";
import Link from "next/link";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    // 셸 제약: 이탈 노드를 position:absolute 로 되꽂으므로 containing block
    // (relative)과 stacking context(z-0)가 필요하다. overflow-x 는 hidden 이
    // 아니라 clip 이어야 한다 — hidden 은 잘못된 스크롤 복원 대상을 만든다.
    <main className="relative z-0 min-h-dvh overflow-x-clip">
      <QueryProvider>
      <SsgoiProvider>
        {/* 하위 페이지 진입 시에만 key 가 바뀐다 → 탭바까지 통째로 drill */}
        <SsgoiRouteBoundary name="app-shell">
          <div className="flex flex-col h-dvh overflow-hidden">
            <header className="z-1 bg-white h-15 border-b hidden md:block shrink-0">
              global navigation
            </header>
            <div className="flex flex-1 overflow-hidden">
              <aside className="w-70 border-r hidden md:block shrink-0">
                <nav className="flex flex-col bg-white p-5">
                  <Link href="/app">app</Link>
                  <Link href="/app/root1">root1</Link>
                  <Link href="/app/root2">root2</Link>
                  <Link href="/app/root3">root3</Link>
                </nav>
              </aside>
              <ScrollContainer className="relative flex flex-col bg-background w-full overflow-auto overflow-x-clip">
                {/* 탭 이동 시 key 가 바뀐다 → 콘텐츠만 axis.
                AppFooter 는 두 boundary "사이"에 있어야 탭바가 제자리에 남는다. */}
                <SsgoiRouteBoundary
                  name="main-content"
                  className="flex flex-col"
                >
                  {children}
                </SsgoiRouteBoundary>
              </ScrollContainer>
            </div>
            <AppFooter />
          </div>
        </SsgoiRouteBoundary>
      </SsgoiProvider>
      </QueryProvider>
    </main>
  );
}
