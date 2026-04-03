"use client"

import { Provider } from "react-redux"
import { store } from "@/lib/rtk-queries/store"

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}