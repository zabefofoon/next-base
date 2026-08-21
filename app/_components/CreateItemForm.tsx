"use client";

import { useActionState, useEffect, useRef } from "react";
import { createItem, type CreateItemState } from "@/app/_actions/items";

const initialState: CreateItemState = {};

/**
 * useActionState 를 쓰려면 클라이언트 컴포넌트여야 한다.
 * pending 이 필요 없다면 서버 컴포넌트에서 <form action={createItem}> 만으로도 된다.
 */
export default function CreateItemForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(createItem, initialState);

  // 성공했을 때만 입력을 비운다. 실패하면 사용자가 쓴 값이 남아야 한다.
  useEffect(() => {
    if (!pending && !state.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-1 p-3 border-b">
      <div className="flex gap-2">
        <input
          name="title"
          placeholder="새 항목"
          maxLength={40}
          className="flex-1 border rounded px-2 h-9"
        />
        <button
          type="submit"
          disabled={pending}
          className="border rounded px-3 h-9 disabled:opacity-50"
        >
          {pending ? "추가 중…" : "추가"}
        </button>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
