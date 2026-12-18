// Demo data is dated relative to today, so render per request.
export const dynamic = "force-dynamic";
export const metadata = { title: "Careline demo · fictional patients", robots: { index: false, follow: false } };

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
