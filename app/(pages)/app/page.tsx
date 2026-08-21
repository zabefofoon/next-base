import Link from "next/link";

const CHILD_COUNT = 20;

export default function App() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-13 border-b flex items-center sticky top-0 bg-white md:hidden">
        main header
      </div>
      {Array.from({ length: CHILD_COUNT }, (_, index) => index + 1).map(
        (id) => (
          <Link key={id} href={`/app/child/${id}`} className="p-3 border-b">
            child {id} page
          </Link>
        ),
      )}
    </div>
  );
}
