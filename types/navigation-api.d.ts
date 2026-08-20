// TypeScript 의 lib.dom 에 아직 Navigation API 가 없다.
// Chromium 계열 전용이므로 optional 로 선언해 사용처에서 가드를 강제한다.
// 현재 필요한 표면만 최소로 둔다.
interface Navigation {
  readonly canGoBack: boolean;
  readonly canGoForward: boolean;
}

interface Window {
  readonly navigation?: Navigation;
}
