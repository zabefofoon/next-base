"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

/**
 * QueryClient 를 useState 초기화 함수로 만든다.
 *
 * 모듈 최상단에서 만들면 서버에서는 모든 요청이 하나의 캐시를 공유하게 되고,
 * 클라이언트에서는 리렌더마다 새로 만들어진다. useState 는 컴포넌트 인스턴스마다
 * 한 번만 만들고 유지한다.
 */
export default function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 서버에서 이미 받아온 데이터를 마운트 직후 다시 받지 않게 한다.
            staleTime: 30_000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
