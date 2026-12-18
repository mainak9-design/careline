import type { Metadata } from "next";
import { LearnView } from "./LearnView";

export const metadata: Metadata = { title: "Learn · Careline" };
export default function LearnPage() { return <LearnView />; }
