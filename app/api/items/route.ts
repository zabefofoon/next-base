import { listItems, PAGE_SIZE } from "@/app/_data/items";

/**
 * 목록 페이지 조회. 클라이언트가 "더 보기" 를 누를 때 부른다.
 *
 * 왜 Server Action 이 아니라 GET Route Handler 인가:
 * 액션은 POST 전용이라 캐시가 안 되고, 클라이언트가 한 번에 하나씩 순차로
 * 디스패치한다. 읽기는 GET 이어야 캐시·재시도·중복 제거가 자연스럽다.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;

  // 외부에서 직접 부를 수 있는 엔드포인트다. 값은 전부 여기서 검증한다.
  const rawCursor = Number(params.get("cursor"));
  const cursor = Number.isInteger(rawCursor) && rawCursor > 0 ? rawCursor : undefined;

  const rawLimit = Number(params.get("limit"));
  const limit = Number.isInteger(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), 100)
    : PAGE_SIZE;

  const page = await listItems({ cursor, limit });

  return Response.json(page);
}
