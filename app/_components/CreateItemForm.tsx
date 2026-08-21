"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, type FormEvent } from "react";
import { createItem } from "@/app/_actions/items";
import { ITEMS_QUERY_KEY } from "@/app/_lib/queryKeys";

/**
 * 추가도 목록과 같은 캐시를 통해 돌게 한다.
 *
 * useActionState 로 두면 폼은 JS 없이도 제출되지만, 성공 후 갱신되는 것은
 * "서버가 렌더한 첫 페이지" 뿐이라 TanStack 캐시와 어긋난다. 목록의 주인이
 * 캐시로 넘어갔으니 쓰기도 같은 문을 쓰는 편이 일관된다 — 대신 점진적 향상을
 * 잃는다.
 */
export default function CreateItemForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (title: string) => {
      const result = await createItem(title);
      // 액션이 검증 실패를 데이터로 돌려준다. 여기서 throw 해야
      // useMutation 의 error 경로로 들어간다.
      if (!result.ok) throw new Error(result.error);
      return result.item;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITEMS_QUERY_KEY });
      formRef.current?.reset();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    mutate(String(formData.get("title") ?? ""));
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-1 p-3 border-b"
    >
      <div className="flex gap-2">
        <input
          name="title"
          placeholder="새 항목"
          maxLength={40}
          className="flex-1 border rounded px-2 h-9"
        />
        <button
          type="submit"
          disabled={isPending}
          className="border rounded px-3 h-9 disabled:opacity-50"
        >
          {isPending ? "추가 중…" : "추가"}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error.message}</p>}
    </form>
  );
}
