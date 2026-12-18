import { InAppShop } from "@/components/InAppShop";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../../DemoShell";

export default function DemoShop() {
  return <DemoShell role="patient" name={demoPatient("active").name}><InAppShop base="/demo" /></DemoShell>;
}
