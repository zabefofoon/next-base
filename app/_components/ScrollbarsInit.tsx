"use client";

import { useEffect } from "react";
import { OverlayScrollbars } from "overlayscrollbars";

const DARK_QUERY = "(prefers-color-scheme: dark)";

// 스크롤바 테마는 배경과 반대여야 보인다.
const themeFor = (isDark: boolean) =>
  isDark ? "os-theme-light" : "os-theme-dark";

/**
 * document.body 에 커스텀 스크롤바를 붙인다.
 * 문서 스크롤 구조를 바꾸지 않으므로 레이아웃 영향이 가장 작다.
 *
 * 브라우저 전용 라이브러리라 client 이고, DOM 이 필요하므로 effect 에서만
 * 초기화한다. setState 가 없어 set-state-in-effect 룰에 걸리지 않는다.
 */
export default function ScrollbarsInit() {
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);

    const instance = OverlayScrollbars(document.body, {
      scrollbars: {
        theme: themeFor(media.matches),
        autoHide: "scroll",
      },
    });

    // 시스템 테마가 바뀌면 스크롤바 색도 따라가야 한다.
    const handleThemeChange = (event: MediaQueryListEvent) => {
      instance.options({ scrollbars: { theme: themeFor(event.matches) } });
    };
    media.addEventListener("change", handleThemeChange);

    return () => {
      media.removeEventListener("change", handleThemeChange);
      instance.destroy();
    };
  }, []);

  return null;
}
