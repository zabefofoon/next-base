"use client";

import { ReactNode, useState, useSyncExternalStore } from "react";

interface Props {
  children: ReactNode;
}

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function TransitionPage({ children }: Props) {
  const [isCheckedMounted, setIsCheckedMounted] = useState(false);

  const mounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (mounted) {
    // 개발에서는 2번 마운트 찍히므로, 한번만 하도록 명시
    if (!isCheckedMounted) {
      setIsCheckedMounted(true);

      // 여기에 추가해야함
    }
  }

  return <>{children}</>;
}
