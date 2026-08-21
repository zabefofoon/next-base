"use server";

import { revalidatePath } from "next/cache";
import { insertItem, removeItem } from "@/app/_data/items";

export interface CreateItemState {
  error?: string;
}

/**
 * Server Action 은 UI 를 거치지 않고 POST 로 직접 호출될 수 있다.
 * 그래서 인증·권한·검증은 반드시 이 안에서 한다 (여기선 검증만).
 */
export async function createItem(
  _prevState: CreateItemState,
  formData: FormData,
): Promise<CreateItemState> {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "제목을 입력하세요." };
  if (title.length > 40) return { error: "제목은 40자까지." };

  await insertItem(title);

  // 서버가 렌더하는 첫 페이지를 갱신한다. 클라이언트가 그 뒤로 쌓아둔 페이지는
  // 이걸로 갱신되지 않는다 — 그건 ItemFeed 가 직접 처리한다.
  revalidatePath("/app");
  return {};
}

export async function deleteItem(id: number): Promise<void> {
  if (!Number.isInteger(id)) return;

  await removeItem(id);
  revalidatePath("/app");
}
