"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isChildRoute } from "../ssgoi.config";

// app-shell 은 탭 라우트 전체에서 key 를 공유한다. key 가 안 바뀌면 React 가
// 언마운트하지 않으므로 헤더/푸터가 탭 이동 중 제자리에 남는다.
const SHARED_SHELL_KEY = "ssgoi-app-shell";

type BoundaryName = "app-shell" | "main-content";

interface Props {
  name: BoundaryName;
  children: ReactNode;
  className?: string;
}

/**
 * ssgoi 의 route boundary.
 *
 * key 가 바뀌면 React 가 이전 영역을 언마운트하고, ssgoi 가 그 detached 노드를
 * position: absolute 로 되꽂아 OUT/IN 을 돌린다. 즉 어디서 key 가 바뀌는지가
 * "무엇이 애니메이션되는지" 를 결정한다.
 *
 * - app-shell  : 하위 페이지 진입 시에만 key 변경 → 헤더/푸터까지 통째로 drill
 * - main-content: 탭 이동 시 key 변경 → 콘텐츠만 sheet, 탭바는 유지
 *
 * key 와 id 는 역할이 다르다. key 는 공유될 수 있지만 id 는 항상 실제 라우트여야
 * config 매칭이 맞는다.
 */
export function SsgoiRouteBoundary({ name, children, className }: Props) {
  const pathname = usePathname();
  const key =
    name === "app-shell" && !isChildRoute(pathname)
      ? SHARED_SHELL_KEY
      : pathname;

  return (
    <div key={key} data-ssgoi-transition={pathname} className={className}>
      {children}
    </div>
  );
}
