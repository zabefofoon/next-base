import CreateItemForm from "@/app/_components/CreateItemForm";
import ItemFeed from "@/app/_components/ItemFeed";
import { PAGE_SIZE } from "@/app/_data/items";

/**
 * 목록을 서버에서 읽지 않는다.
 *
 * 목록의 주인이 TanStack 캐시로 넘어갔으므로, 서버가 첫 페이지를 렌더해봤자
 * 캐시가 이미 차 있으면 버려진다. 그런데도 세그먼트를 다시 서버 렌더하느라
 * 탭을 오갈 때마다 그 시간만큼 스켈레톤이 보였다.
 *
 * 데이터를 걷어내면 이 페이지는 순수한 셸이라 서버 왕복이 필요 없고, 돌아왔을 때
 * 캐시에서 즉시 그려진다. 대가는 첫 방문 시 목록이 HTML 에 실려 오지 않는 것.
 */
export default function App() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center sticky top-0 bg-white md:hidden">
        main header
      </div>
      <CreateItemForm />
      <ItemFeed pageSize={PAGE_SIZE} />
    </div>
  );
}
