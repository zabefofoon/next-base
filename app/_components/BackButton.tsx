"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

interface Props {
  /** 히스토리가 없을 때(딥링크 진입 등) 돌아갈 곳. */
  fallbackHref: string;
  className?: string;
  children: ReactNode;
}

/**
 * 뒤로가기 버튼.
 *
 * router.back() 이 우선이다. 어느 탭에서 들어왔는지와 무관하게 "왔던 화면" 으로
 * 돌아가므로 네이티브 앱과 동작이 같고, 히스토리 엔트리가 늘지 않는다.
 *
 * 단 딥링크나 새로고침으로 이 화면에 바로 들어온 경우 돌아갈 엔트리가 없어
 * 앱을 벗어나거나 아무 일도 일어나지 않는다. 그때만 fallbackHref 로 replace
 * 한다(push 가 아니라 replace 여야 히스토리가 오염되지 않는다).
 *
 * 판정은 클릭 시점에 읽는다. 렌더 중 상태를 두지 않으므로 effect 도, setState 도
 * 필요 없다.
 */
export default function BackButton({
  fallbackHref,
  className,
  children,
}: Props) {
  const router = useRouter();

  const handleClick = () => {
    // navigation.canGoBack 은 Chromium 전용이라 없으면 history.length 로 근사한다.
    const canGoBack = window.navigation?.canGoBack ?? window.history.length > 1;

    if (canGoBack) router.back();
    else router.replace(fallbackHref);
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
