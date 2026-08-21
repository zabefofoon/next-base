"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// pathname → scrollTop. 모듈 레벨이라 컴포넌트가 리마운트돼도 값이 살아남는다.
// 클라이언트 전용 모듈이므로 서버 요청 간 공유 걱정이 없다.
const positions = new Map<string, number>();

// 콘텐츠 레이아웃이 끝나기 전에는 scrollTop 이 먹지 않아 몇 프레임 재시도한다.
const MAX_RESTORE_FRAMES = 12;

// 보정을 포기할 시점. ssgoi 가 끝내 절대배치하지 않으면 옵저버를 정리한다.
const CORRECT_DEADLINE_MS = 600;

// 이 값 이상에서 한 번에 0 으로 떨어지면 사용자 스크롤이 아니라 클램프로 본다.
const CLAMP_DROP_THRESHOLD = 40;

interface Props {
  className?: string;
  children: ReactNode;
}

/**
 * 스크롤 컨테이너 + 위치 복원.
 *
 * ssgoi 가 이걸 못 해주는 이유: 이 컨테이너가 app-shell boundary 의 "자손" 이라,
 * boundary 에서 부모 방향으로 올라가는 ssgoi 의 컨테이너 탐색에 걸리지 않는다.
 *
 * 하는 일 세 가지.
 *
 * 1. 페이지별 스크롤 위치 저장·복원
 * 2. drill 보정 — app-shell key 가 바뀌면 이 컴포넌트가 언마운트되고, ssgoi 가
 *    이 노드를 전환용으로 DOM 에 다시 꽂는다. 스크롤 가능한 요소가 분리 →
 *    재삽입되면 브라우저가 scrollTop 을 0 으로 리셋하므로 되돌린다.
 * 3. 탭 이동 보정 — 이탈 노드가 사용자가 보던 위치에 남아 있게 한다.
 */
export default function ScrollContainer({ className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const unmountedRef = useRef(false);
  const pathname = usePathname();

  // 언마운트 여부만 기록한다. mount 에서 false 로 되돌리는 것이 중요하다 —
  // dev 의 Strict Mode 는 mount → cleanup → mount 로 돌리므로, 되돌리지 않으면
  // 첫 가짜 cleanup 때문에 플래그가 영구히 true 가 된다.
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let previous = element.scrollTop;
    const save = () => {
      const next = element.scrollTop;

      // 클램프로 발생한 scroll 이벤트를 걸러낸다.
      //
      // 페이지가 바뀌어 콘텐츠가 짧아지면 브라우저가 scrollTop 을 0 으로
      // 클램프하고, 그것도 scroll 이벤트를 발생시킨다. 그대로 저장하면 방금까지의
      // 실제 위치가 0 으로 지워진다 — 이 이벤트가 cleanup 보다 먼저 도달하는지가
      // 기기·타이밍에 따라 갈려 간헐적으로 복원이 깨졌다.
      //
      // 클램프는 "한 번에 0 으로 급락"하는 형태다. 사용자가 직접 맨 위로 올릴
      // 때는 중간값들을 거치므로 급락으로 보이지 않는다.
      const clamped = next === 0 && previous > CLAMP_DROP_THRESHOLD;
      previous = next;
      if (clamped) return;

      positions.set(pathname, next);
    };

    const target = positions.get(pathname) ?? 0;

    // 0 도 반드시 명시적으로 넣는다. 짧은 페이지로 이동할 때 이전 스크롤이
    // 남아 있으면 새 콘텐츠가 뷰포트 위로 벗어난다.
    element.scrollTop = target;

    let raf = 0;
    if (target > 0) {
      let frames = 0;
      const restore = () => {
        element.scrollTop = target;
        frames += 1;
        if (
          Math.abs(element.scrollTop - target) > 1 &&
          frames < MAX_RESTORE_FRAMES
        ) {
          raf = requestAnimationFrame(restore);
        }
      };
      raf = requestAnimationFrame(restore);
    }

    element.addEventListener("scroll", save, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      element.removeEventListener("scroll", save);

      // cleanup 시점의 scrollTop 은 믿을 수 없다. React 가 DOM 을 교체하는 커밋
      // 단계에서 콘텐츠가 짧아지면 브라우저가 먼저 0 으로 클램프하고, effect
      // cleanup 은 그 뒤에 돈다. 그래서 저장값을 우선 쓴다.
      const live = Math.max(positions.get(pathname) ?? 0, element.scrollTop);
      if (live <= 0) return;

      if (unmountedRef.current) {
        // drill: 재삽입 후 scrollTop 이 0 이 되므로 되돌린다.
        // 타이머는 ssgoi 의 재삽입(MutationObserver 마이크로태스크)보다 늦게 돈다.
        setTimeout(() => {
          if (element.isConnected && element.scrollTop !== live) element.scrollTop = live;
        }, 0);
        return;
      }

      // 탭 이동: 이탈 노드가 사용자가 보던 위치에 있어야 한다.
      //
      // ssgoi 도 같은 보정을 시도한다 — 절대배치할 때
      //   style.top = `${-scrollOffset.y}px`
      // 를 쓴다. 그런데 scrollOffset 을 읽는 시점이 플랫폼마다 달라 커밋 단계의
      // 클램프 이후를 읽으면 0 이 된다(데스크톱은 -273, iOS 는 0 으로 관측됨).
      // 그래서 맡길 수도, 무조건 덮어쓸 수도 없다.
      //
      // 그래서 "목표 위치와 실제 위치의 차이"만 보정한다. ssgoi 가 이미 맞게
      // 넣었으면 차이가 0 이라 아무 일도 안 하고, 0 을 넣었으면 그만큼 올린다.
      // 보정은 margin-top 으로 한다 — ssgoi 가 건드리지 않는 속성이라 같은 값을
      // 두고 경쟁하지 않는다.
      // 타이머로 재시도하면 보정이 1~2 프레임 늦어 잘못된 위치가 한 번 그려진다
      // (눈에 깜빡임으로 보임). MutationObserver 는 ssgoi 가 style 을 쓰는 것과
      // 같은 마이크로태스크 배치에서 콜백이 돌아, 다음 페인트 전에 보정된다.
      const correct = (): boolean => {
        const outgoing = Array.from(element.children).find(
          (child): child is HTMLElement =>
            child instanceof HTMLElement &&
            child.getAttribute("data-ssgoi-transition") === pathname
        );
        if (!outgoing || getComputedStyle(outgoing).position !== "absolute") {
          return false;
        }
        const actual =
          outgoing.getBoundingClientRect().top -
          element.getBoundingClientRect().top;
        const delta = -live - actual;
        if (Math.abs(delta) > 1) outgoing.style.marginTop = `${delta}px`;
        return true;
      };

      if (!correct()) {
        const observer = new MutationObserver(() => {
          if (correct()) observer.disconnect();
        });
        observer.observe(element, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["style"],
        });
        setTimeout(() => observer.disconnect(), CORRECT_DEADLINE_MS);
      }
    };
  }, [pathname]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
