import { notFound } from "next/navigation";
import BackButton from "@/app/_components/BackButton";
import { getItem } from "@/app/_data/items";

export default async function Child({ params }: PageProps<"/app/child/[id]">) {
  const { id } = await params;
  const item = await getItem(Number(id));

  // 목록에서 삭제된 항목으로 직접 들어온 경우.
  if (!item) notFound();

  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center px-3 gap-3">
        <BackButton fallbackHref="/app">back</BackButton>
        <span>child header</span>
      </div>
      <div className="p-3">{item.title}</div>
    </div>
  );
}
