"use client";
import { useEffect } from "react";

/** Inside the demo phone frame, hide scrollbars so it looks like a real phone. */
export function FrameMark() {
  useEffect(() => { if (window.self !== window.top) document.documentElement.classList.add("in-frame"); }, []);
  return null;
}
