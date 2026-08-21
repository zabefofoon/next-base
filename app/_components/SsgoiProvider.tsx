"use client";

import type { ReactNode } from "react";
import { Ssgoi } from "@ssgoi/react";
import { ssgoiConfig } from "../ssgoi.config";

// config 에 함수(transitions 리졸버, 전환 프리셋)가 들어 있어 Server Component
// 에서 prop 으로 넘길 수 없다. 클라이언트 쪽에서 import 해 <Ssgoi> 에 준다.
// 프로바이더는 앱 전체에 하나만 둔다.
export function SsgoiProvider({ children }: { children: ReactNode }) {
  return <Ssgoi config={ssgoiConfig}>{children}</Ssgoi>;
}
