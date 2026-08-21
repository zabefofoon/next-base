"use server";

import { insertItem, removeItem, type Item } from "@/app/_data/items";

export type CreateItemResult =
  | { ok: true; item: Item }
  | { ok: false; error: string };

/**
 * 검증 실패를 throw 가 아니라 반환값으로 돌려주는 이유:
 * Server Action 에서 throw 하면 프로덕션에서 메시지가 가려진다("An error
 * occurred in the Server Components render"). 사용자에게 보여줄 문구는
 * 데이터로 건너와야 한다. 호출부(useMutation)에서 이걸 보고 throw 한다.
 */
export async function createItem(title: string): Promise<CreateItemResult> {
  const trimmed = title.trim();
  if (!trimmed) return { ok: false, error: "제목을 입력하세요." };
  if (trimmed.length > 40) return { ok: false, error: "제목은 40자까지." };

  return { ok: true, item: await insertItem(trimmed) };
}

export async function deleteItem(id: number): Promise<void> {
  if (!Number.isInteger(id)) throw new Error("잘못된 id");

  await removeItem(id);
}
