import { Suspense } from "react";
import CreateItemForm from "@/app/_components/CreateItemForm";
import ItemFeed from "@/app/_components/ItemFeed";
import { listItems, PAGE_SIZE } from "@/app/_data/items";

export default function App() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center sticky top-0 bg-white md:hidden">
        main header
      </div>
      <CreateItemForm />
      <Suspense fallback={<ItemListSkeleton />}>
        <FirstPage />
      </Suspense>
    </div>
  );
}

/**
 * 첫 페이지만 서버에서 렌더한다. 초기 페인트가 서버 HTML 로 나가고, 클라이언트
 * 피드는 이걸 시작점으로 받아 이어붙인다 (라이브러리의 initialData 와 같은 역할).
 */
async function FirstPage() {
  const { items, nextCursor } = await listItems();

  return (
    <ItemFeed
      initialItems={items}
      initialCursor={nextCursor}
      pageSize={PAGE_SIZE}
    />
  );
}

function ItemListSkeleton() {
  return (
    <ul className="flex flex-col">
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <li key={index} className="p-3 border-b">
          <div className="h-5 w-32 rounded bg-foreground/10 animate-pulse" />
        </li>
      ))}
    </ul>
  );
}
