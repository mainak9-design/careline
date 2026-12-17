import { AppHeader } from "@/components/AppHeader";
import { FrameMark } from "./FrameMark";

/** Header + main for demo screens: same app chrome, links stay inside /demo, no sign-out. */
export function DemoShell({ role, name, children }: { role: "patient" | "doctor"; name: string; children: React.ReactNode }) {
  return (
    <>
      <FrameMark />
      <AppHeader role={role} name={name} base="/demo" demo />
      <main id="main" className="mx-auto max-w-5xl px-5 sm:px-8 pt-6 sm:pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pb-16">{children}</main>
    </>
  );
}
