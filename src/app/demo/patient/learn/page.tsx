import { LearnView } from "@/app/patient/learn/LearnView";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../DemoShell";

export default function DemoLearn() {
  return <DemoShell role="patient" name={demoPatient("active").name}><LearnView base="/demo" /></DemoShell>;
}
