import { axis, drill } from "@ssgoi/react/view-transitions";
import type { AnyTransitionConfig, SsgoiConfig } from "@ssgoi/react";

// 탭바로 오가는 최상위 라우트. ordered 는 "양 끝점이 모두 이 집합에 있을 때만"
// 매칭되므로, 탭↔탭 이동에만 정확히 걸린다. 배열 순서가 방향을 정한다.
export const TAB_ROUTES = [
  "/app",
  "/app/root1",
  "/app/root2",
  "/app/root3",
] as const;

// 하위 페이지(동적 라우트). on 은 route family 규칙으로, 이 집합에
// "들어가면 forward, 나가면 backward" 로 해석된다 → drill in / out 자동 분기.
// 패턴은 정확한 경로, `*` 한 세그먼트, 접미 `**` 를 지원한다.
export const CHILD_ROUTE_PATTERN = "/app/child/*";

/** 라우트 boundary 의 key 계산에 쓴다. 패턴 매칭을 한 곳에만 둔다. */
export function isChildRoute(pathname: string): boolean {
  return pathname.startsWith("/app/child/");
}

/**
 * 프리셋 속도를 올린다.
 *
 * axis()/drill() 의 public 옵션은 { type, variant, options } 뿐이고
 * options 는 Record<string, never> 라 스프링을 직접 못 건드린다.
 * 대신 Animation 베이스 클래스에 playbackRate setter 가 있어서,
 * 프리셋이 만든 애니메이션을 감싸 배속만 올릴 수 있다.
 *
 * 프리셋 기본 스프링 (번들 실측):
 *   axis  x variant="snappy" → stiffness 600 / damping 40  (내장 중 최속)
 *   axis  x variant="default" → inertia + spring 180 / 34
 *   drill type="parallax"    → stiffness 230 / damping 25
 *   drill type="slide"       → stiffness 250 / damping 23
 */
function speedUp(
  transition: AnyTransitionConfig,
  rate: number
): AnyTransitionConfig {
  return {
    ...transition,
    animation: (args) => {
      const animation = transition.animation(args);

      // play() 전에 설정하면 안 먹는다. 내부 setter 가
      //   set playbackRate(t) { super.playbackRate = t; this.waapi && (...) }
      // 형태라, WAAPI 인스턴스가 만들어지기 전에는 전파되지 않는다.
      // 그래서 play() 를 감싸 재생 직후에 배속을 건다.
      const play = animation.play.bind(animation);
      animation.play = () => {
        play();
        animation.playbackRate = rate;
      };

      return animation;
    },
  };
}

export const ssgoiConfig: SsgoiConfig = {
  // PC 에서는 빈 배열 → 매칭되는 규칙이 없어 전환이 실행되지 않는다.
  // (ssgoi 에 none 프리셋은 없다. 규칙을 안 주는 것이 곧 전환 없음이다.)
  transitions: ({ isMobile }) =>
    isMobile
      ? [
          {
            ordered: [...TAB_ROUTES],
            // variant 가 정식 옵션이다. feel 은 deprecated (v6 부터).
            transition: speedUp(axis({ type: "x", variant: "snappy" }), 1.6),
          },
          {
            on: CHILD_ROUTE_PATTERN,
            // drill 은 기본 스프링이 느린 편이라 더 세게 올린다.
            transition: speedUp(drill(), 2),
          },
        ]
      : [],
};
