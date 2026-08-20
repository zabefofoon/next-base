import TransitionPage from "@/app/components/TransitionPage";
import Link from "next/link";

export default function Test() {
  return (
    <TransitionPage>
      <Link href="/">test</Link>
    </TransitionPage>
  );
}
