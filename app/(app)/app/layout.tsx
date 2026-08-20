import AppFooter from "@/app/components/AppFooter";
import { SsgoiProvider } from "@/app/ssgoi-provider";
import { SsgoiRouteBoundary } from "@/app/ssgoi-route-boundary";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    // 셸 제약: 이탈 노드를 position:absolute 로 되꽂으므로 containing block
    // (relative)과 stacking context(z-0)가 필요하다. overflow-x 는 hidden 이
    // 아니라 clip 이어야 한다 — hidden 은 잘못된 스크롤 복원 대상을 만든다.
    <main className="relative z-0 min-h-dvh overflow-x-clip">
      <SsgoiProvider>
        {/* 하위 페이지 진입 시에만 key 가 바뀐다 → 탭바까지 통째로 drill */}
        <SsgoiRouteBoundary name="app-shell">
          <div className="min-h-dvh flex flex-col bg-background">
            {/* 탭 이동 시 key 가 바뀐다 → 콘텐츠만 axis.
                AppFooter 는 두 boundary "사이"에 있어야 탭바가 제자리에 남는다. */}
            <SsgoiRouteBoundary
              name="main-content"
              className="flex-1 flex flex-col"
            >
              {children}
            </SsgoiRouteBoundary>
            <AppFooter />
          </div>
        </SsgoiRouteBoundary>
      </SsgoiProvider>
    </main>
  );
}
