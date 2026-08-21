import "server-only";

export interface Item {
  id: number;
  title: string;
}

// 더 보기를 눌러볼 수 있을 만큼은 있어야 한다.
const SEED_COUNT = 100;

interface Store {
  items: Item[];
  nextId: number;
}

// 학습용 인메모리 스토어. DB 자리를 대신할 뿐이라 프로세스가 죽으면 사라진다.
//
// globalThis 에 못 박는 이유: dev 의 HMR 은 이 모듈을 다시 평가하므로,
// 모듈 지역 변수에 두면 파일을 저장할 때마다 목록이 시드로 되돌아간다.
const store: Store = ((globalThis as typeof globalThis & {
  __itemStore?: Store;
}).__itemStore ??= {
  items: Array.from({ length: SEED_COUNT }, (_, index) => ({
    id: index + 1,
    title: `child ${index + 1} page`,
  })),
  nextId: SEED_COUNT + 1,
});

// 서버 컴포넌트가 Suspense 로 스트리밍되는 걸 눈으로 보려고 넣은 지연.
// 실제 I/O 자리라고 생각하면 된다.
const LATENCY_MS = 400;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface ItemPage {
  items: Item[];
  /** 다음 페이지 요청에 쓸 커서. null 이면 더 없다. */
  nextCursor: number | null;
}

/** 한 페이지 크기. 첫 페이지(서버 렌더)와 이후 페이지(클라이언트)가 같은 값을 쓴다. */
export const PAGE_SIZE = 20;

/**
 * 커서 페이지네이션. 최신순(id 내림차순)으로 커서 "다음" 것부터 limit 개.
 *
 * offset 이 아니라 커서를 쓰는 이유: 목록 앞쪽에 항목이 추가·삭제되면 offset 은
 * 경계가 밀려 같은 항목을 두 번 주거나 건너뛴다. 커서는 "이 id 보다 오래된 것"
 * 이라 앞쪽이 바뀌어도 경계가 흔들리지 않는다.
 */
export async function listItems({
  cursor,
  limit = PAGE_SIZE,
}: {
  cursor?: number;
  limit?: number;
} = {}): Promise<ItemPage> {
  await delay(LATENCY_MS);

  const newestFirst = [...store.items].reverse();

  // id 비교로 자른다. 인덱스로 찾으면 커서가 가리키던 항목이 그 사이 삭제됐을 때
  // 위치를 잃는다.
  const pool =
    cursor === undefined
      ? newestFirst
      : newestFirst.filter((item) => item.id < cursor);

  const items = pool.slice(0, limit);
  const nextCursor =
    pool.length > limit ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function getItem(id: number): Promise<Item | undefined> {
  await delay(LATENCY_MS);
  return store.items.find((item) => item.id === id);
}

export async function insertItem(title: string): Promise<Item> {
  await delay(LATENCY_MS);
  const item: Item = { id: store.nextId++, title };
  store.items = [...store.items, item];
  return item;
}

export async function removeItem(id: number): Promise<void> {
  await delay(LATENCY_MS);
  store.items = store.items.filter((item) => item.id !== id);
}
