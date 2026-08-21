import Link from "next/link";

export default function Home() {
  return (
    <div>
      <header className="h-13 border p-3">header</header>
      <Link href="/app">home → /app</Link>
    </div>
  );
}
