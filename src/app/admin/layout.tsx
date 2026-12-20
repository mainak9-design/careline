import type { Metadata } from "next";
import { Wordmark } from "@/components/Brand";
import { requireAdmin } from "@/lib/admin";
import { AdminNav } from "./AdminNav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Careline", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-30 bg-canvas/85 backdrop-blur-md border-b border-hairline/70 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 min-h-14 sm:min-h-16 flex flex-wrap items-center justify-between gap-x-4 py-1">
          <div className="flex items-center gap-3"><Wordmark href="/admin" /><span className="rounded-full bg-ink text-white text-[12px] font-semibold px-2.5 py-1">Admin</span></div>
          <AdminNav />
          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-[14px] text-whisper">{user.email}</span>
            <form action="/auth/signout" method="post"><button className="btn btn-quiet !min-h-11 !px-4 text-[15px]">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 py-8 sm:py-10">{children}</main>
    </>
  );
}
