import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { Float, Reveal } from "@/components/motion";
import type { DailyLog } from "@/lib/types";
import { LogButton } from "./LogSheet";

/** The first-run quest: three small steps, any order, no timer, nothing to fail. */
export function FirstSteps({ name, logged, periodLogged, doctorConnected, recent, doctorName, demo }: {
  name: string; logged: boolean; periodLogged: boolean; doctorConnected: boolean; recent: DailyLog[]; doctorName: string | null; demo?: boolean;
}) {
  const steps = [
    { id: "log", title: "Log your first day", whisper: "meet your four pebbles, about ten seconds", done: logged },
    { id: "period", title: "Add your last period", whisper: "it starts your cycle ring", done: periodLogged },
    { id: "doctor", title: "Connect your doctor", whisper: "optional, whenever you're ready", done: doctorConnected },
  ];
  const done = steps.filter((s) => s.done).length;
  const line = done === 0 ? `Hello, ${name}. Let's start gently: three small steps, in any order. No rush.`
    : done === 1 ? "A lovely start. Two small steps to go, whenever suits you."
    : "Nearly there. One last step, and it's optional.";

  return (
    <Reveal as="section" className="pb-card p-6 sm:p-8 bg-gradient-to-br from-accent-soft/70 to-surface">
      <div className="flex items-start gap-4 sm:gap-6">
        <Float className="shrink-0"><Moon size={72} mood={done ? "glad" : "calm"} /></Float>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="first-steps-h" className="text-[22px]">Your first steps</h2>
            <span className="rounded-full bg-surface border border-hairline px-3 py-0.5 text-[14px] font-medium tabular-nums">{done} of {steps.length}</span>
          </div>
          <p className="mt-1.5 text-[17px]">{line}</p>
        </div>
      </div>
      <ol className="mt-6 grid md:grid-cols-3 gap-3" aria-labelledby="first-steps-h">
        {steps.map((s, i) => (
          <li key={s.id} className={`rounded-[20px] p-5 flex flex-col gap-3 ${s.done ? "bg-surface/60" : "bg-surface border border-hairline"}`}>
            <div className="flex items-center gap-3">
              {s.done
                ? <span className="text-energy"><Icon icon={CheckmarkCircle02Icon} size={28} /></span>
                : <span className="grid place-items-center size-7 rounded-full bg-accent text-white text-[14px] font-semibold">{i + 1}</span>}
              <p className={`font-semibold ${s.done ? "text-whisper line-through decoration-1" : ""}`}>{s.title}<span className="sr-only">{s.done ? ", done" : ""}</span></p>
            </div>
            <p className="text-[15px] text-whisper">{s.whisper}</p>
            {!s.done && (
              s.id === "log" ? <LogButton existing={null} recent={recent} label="Start" firstTime logCount={0} doctorName={doctorName} demo={demo} />
              : <a href={s.id === "period" ? "#period" : "#connect"} className="btn btn-quiet w-full sm:w-auto">{s.id === "period" ? "Add a period" : "Enter a code"}</a>
            )}
          </li>
        ))}
      </ol>
    </Reveal>
  );
}
