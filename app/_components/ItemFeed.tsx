"use client";

import Link from "next/link";
import {
  startTransition,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { deleteItem } from "@/app/_actions/items";
import type { Item, ItemPage } from "@/app/_data/items";

interface Props {
  /** 서버가 렌더한 첫 페이지. 서버 갱신(revalidatePath)마다 새 값이 내려온다. */
  initialItems: Item[];
  initialCursor: number | null;
  pageSize: number;
}

/**
 * 커서 페이지네이션 피드.
 *
 * 첫 페이지는 서버 렌더 결과를 그대로 쓰고, 이후 페이지만 클라이언트가
 * GET /api/items 로 가져와 쌓는다. 초기 페인트는 서버 것이고, 스크롤을 내려도
 * 이미 받은 항목을 다시 받지 않는다.
 *
 * 직접 들고 있어야 하는 것들 — 라이브러리(TanStack Query 등)를 쓰면 이 네 가지가
 * 전부 넘어간다:
 *   1. 누적 페이지와 커서
 *   2. 로딩·에러 상태
 *   3. 중복 요청 차단
 *   4. mutation 후 정합성 (경계 재요청)
 */
export default function ItemFeed({
  initialItems,
  initialCursor,
  pageSize,
}: Props) {
  const [extraItems, setExtraItems] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<number | null>(initialCursor);
  const [isNextLoading, startNextLoadTransition] = useTransition();

  const seenIds = new Set<number>();
  const baseItems = [...initialItems, ...extraItems].filter((item) => {
    // 첫 페이지 경계는 항목이 추가되면 한 칸씩 밀린다. 그때 같은 항목이
    // 양쪽에 걸릴 수 있어 id 로 한 번 걸러낸다.
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });

  // 진행 중인 삭제만 덮어쓰는 임시 레이어. baseItems 는 건드리지 않고 렌더
  // 결과만 바꾼다. startTransition 범위가 끝나면 자동으로 벗겨진다.
  const [items, removeOptimistically] = useOptimistic(
    baseItems,
    (current: Item[], removedId: number) =>
      current.filter((item) => item.id !== removedId),
  );

  const previousInitial = useRef(initialItems);
  useEffect(() => {
    if (previousInitial.current === initialItems) return;
    previousInitial.current = initialItems;

    const tailLength = extraItems.length;
    const boundary = initialItems.at(-1)?.id;

    if (tailLength === 0 || boundary === undefined) return;

    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(
          `/api/items?cursor=${boundary}&limit=${Math.min(tailLength, 100)}`,
        );
        if (!response.ok || cancelled) return;

        const page: ItemPage = await response.json();
        if (cancelled) return;
        setExtraItems(page.items);
        setCursor(page.nextCursor);
      } catch {}
    })();

    return () => {
      cancelled = true;
    };
  }, [initialItems, extraItems.length]);

  function loadMore() {
    if (cursor === null || isNextLoading) return;

    startNextLoadTransition(async () => {
      const response = await fetch(
        `/api/items?cursor=${cursor}&limit=${pageSize}`,
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const page: ItemPage = await response.json();
      setExtraItems((previous) => [...previous, ...page.items]);
      setCursor(page.nextCursor);
    });
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      removeOptimistically(id);

      try {
        await deleteItem(id);
        setExtraItems((previous) => previous.filter((item) => item.id !== id));
      } catch {
        // 되돌리는 건 React 가 한다. 범위가 끝나면 레이어가 벗겨진다.
      }
    });
  }

  if (items.length === 0) {
    return <p className="p-3 text-foreground/50">항목이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.id} className="flex items-center border-b">
          <Link href={`/app/child/${item.id}`} className="flex-1 p-3">
            {item.title}
          </Link>
          <button
            type="button"
            onClick={() => handleDelete(item.id)}
            className="p-3 text-foreground/50"
          >
            delete
          </button>
        </li>
      ))}

      {cursor !== null && (
        <li className="flex items-center justify-center p-3 border-b">
          <button
            type="button"
            onClick={loadMore}
            disabled={isNextLoading}
            className="flex items-center gap-2 disabled:opacity-50"
          >
            <span>{pageSize}개 더 보기</span>
            <span
              aria-hidden
              className={`size-4 rounded-full border-2 border-foreground/20 border-t-foreground/60 transition-opacity ${
                isNextLoading ? "opacity-100 animate-spin" : "opacity-0"
              }`}
            />
          </button>
        </li>
      )}
    </ul>
  );
}
