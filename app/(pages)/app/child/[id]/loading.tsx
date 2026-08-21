import BackButton from "@/app/_components/BackButton";

/**
 * 동적 라우트의 Suspense 경계.
 *
 * 이 파일이 없으면 App Router 는 RSC payload 가 도착할 때까지 커밋을 미루므로,
 * 느린 네트워크에서 클릭 후 아무 반응이 없다가 갑자기 바뀐다.
 * 경계가 있으면 네비게이션이 즉시 커밋되고 이 fallback 이 먼저 그려진다.
 *
 * 부수 효과로 <Link prefetch="auto"> 가 "가장 가까운 loading 경계까지"
 * 프리페치하게 되어, 프리페치도 실제로 효과를 갖는다.
 *
 * 헤더는 실제 페이지와 같은 높이·구조로 둔다. 다르면 콘텐츠가 도착할 때
 * 레이아웃이 튄다.
 */
export default function Loading() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center px-3 gap-3">
        <BackButton fallbackHref="/app">back</BackButton>
        <span>child header</span>
      </div>
      <div className="p-3">
        <div className="h-5 w-32 rounded bg-foreground/10 animate-pulse" />
      </div>
    </div>
  );
}
