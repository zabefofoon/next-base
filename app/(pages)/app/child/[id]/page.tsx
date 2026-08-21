import BackButton from "@/app/_components/BackButton";

export default async function Child({ params }: PageProps<"/app/child/[id]">) {
  const { id } = await params;

  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center px-3 gap-3">
        <BackButton fallbackHref="/app">back</BackButton>
        <span>child header</span>
      </div>
      <div className="p-3">child page {id}</div>
    </div>
  );
}
