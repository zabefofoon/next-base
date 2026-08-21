"use client";

import Link from "next/link";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { produce } from "immer";
import { deleteItem } from "@/app/_actions/items";
import type { ItemPage } from "@/app/_data/items";
import { ITEMS_QUERY_KEY } from "@/app/_lib/queryKeys";

interface Props {
  pageSize: number;
}

/**
 * 커서 페이지네이션 피드 (TanStack Query 판).
 *
 * 손으로 만들었을 때 직접 들고 있던 것들이 전부 넘어갔다:
 *   - 누적 페이지와 커서      → useInfiniteQuery 의 pages / pageParams
 *   - 로딩 상태               → isFetchingNextPage
 *   - 중복 요청 차단          → 같은 키의 요청은 라이브러리가 합친다
 *   - mutation 후 정합성      → invalidateQueries 가 로드된 페이지를 전부 다시 받는다
 *
 * 마지막 항목 덕분에 렌더 중 중복 제거 filter 와 경계 재요청 effect 가 통째로
 * 사라졌다. 무효화하면 1페이지부터 커서를 다시 이어 받으므로 겹침도 구멍도
 * 생기지 않는다.
 *
 * 첫 페이지도 여기서 가져온다. 서버에서 렌더해 넘기면 탭을 오갈 때마다 페이지
 * 세그먼트가 다시 서버 렌더되어 스켈레톤이 보였다 — 캐시에 이미 데이터가 있어도.
 */
export default function ItemFeed({ pageSize }: Props) {
  // 구조분해하면 안 된다. QueryClient 의 메서드는 this.#queryCache 를 쓰는
  // 프로토타입 메서드라, 떼어내 호출하면 TypeError 가 난다.
  const queryClient = useQueryClient();

  const {
    data,
    error,
    isPending,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ITEMS_QUERY_KEY,
    queryFn: async ({ pageParam }) => {
      const query = new URLSearchParams({ limit: String(pageSize) });
      if (pageParam !== null) query.set("cursor", String(pageParam));

      const response = await fetch(`/api/items?${query}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      return (await response.json()) as ItemPage;
    },
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const items = data?.pages.flatMap((page) => page.items) ?? [];

  const remove = useMutation({
    mutationFn: deleteItem,
    // useOptimistic 과 달리 낙관적 갱신과 롤백을 직접 쓴다. 대신 캐시에 직접
    // 쓰는 것이라 이 컴포넌트 밖에서도 같은 목록을 보는 곳이 함께 갱신된다.
    onMutate: async (id: number) => {
      // 진행 중인 리페치가 낙관적 갱신을 덮어쓰지 않도록 먼저 취소한다.
      await queryClient.cancelQueries({ queryKey: ITEMS_QUERY_KEY });

      const previous = queryClient.getQueryData<InfiniteData<ItemPage>>(ITEMS_QUERY_KEY);

      // 커링 produce(recipe) 는 undefined 를 못 받는다(타입·런타임 모두).
      // previous 를 base 로 직접 넘기면 그 문제가 사라지고, 캐시가 비어 있으면
      // 애초에 낙관적 갱신을 할 것도 없다.
      if (previous) {
        // 건드린 페이지만 새 객체가 되고 나머지 페이지는 참조가 유지된다.
        queryClient.setQueryData<InfiniteData<ItemPage>>(
          ITEMS_QUERY_KEY,
          produce(previous, (draft) => {
            for (const page of draft.pages) {
              const index = page.items.findIndex((item) => item.id === id);
              if (index !== -1) page.items.splice(index, 1);
            }
          }),
        );
      }

      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(ITEMS_QUERY_KEY, context.previous);
    },
    // 성공이든 실패든 서버 상태로 맞춘다.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY }),
  });

  // 캐시가 비어 있는 첫 방문에만 보인다. 탭을 오갈 때는 캐시가 살아 있어
  // 이 경로로 오지 않는다.
  if (isPending) {
    return (
      <ul className="flex flex-col">
        {Array.from({ length: pageSize }, (_, index) => (
          <li key={index} className="p-3 border-b">
            <div className="h-5 w-32 rounded bg-foreground/10 animate-pulse" />
          </li>
        ))}
      </ul>
    );
  }

  if (items.length === 0) {
    return <p className="p-3 text-foreground/50">항목이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col">
      {error && (
        <li className="p-3 border-b text-sm text-red-600">
          불러오지 못했습니다.
        </li>
      )}
      {items.map((item) => (
        <li key={item.id} className="flex items-center border-b">
          <Link href={`/app/child/${item.id}`} className="flex-1 p-3">
            {item.title}
          </Link>
          <button
            type="button"
            onClick={() => remove.mutate(item.id)}
            className="p-3 text-foreground/50"
          >
            delete
          </button>
        </li>
      ))}

      {hasNextPage && (
        <li className="flex items-center justify-center p-3 border-b">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="flex items-center gap-2 disabled:opacity-50"
          >
            <span>{pageSize}개 더 보기</span>
            <span
              aria-hidden
              className={`size-4 rounded-full border-2 border-foreground/20 border-t-foreground/60 transition-opacity ${
                isFetchingNextPage ? "opacity-100 animate-spin" : "opacity-0"
              }`}
            />
          </button>
        </li>
      )}
    </ul>
  );
}
