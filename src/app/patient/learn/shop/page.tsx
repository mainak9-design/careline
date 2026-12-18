import type { Metadata } from "next";
import { InAppShop } from "@/components/InAppShop";

export const metadata: Metadata = { title: "Shop · Careline" };
export default function PatientShop() { return <InAppShop />; }
