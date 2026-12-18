import type { Metric } from "./types";

/**
 * What each pebble means, why it changes, what may help and when to talk to a doctor.
 * General information drawn from NHS pages (listed per metric). Not a diagnosis.
 * To be reviewed by a clinician before real use.
 */
export type MetricGuide = {
  tracks: string;
  why: string[];
  helps: string[];
  doctor: string[];
  sources: { name: string; url: string }[];
};

export const METRIC_GUIDE: Record<Metric, MetricGuide> = {
  pain: {
    tracks: "Cramps in your lower belly, and the back ache, leg ache or headaches that can come with them.",
    why: [
      "During a period the womb muscle tightens to shed its lining. Chemicals called prostaglandins drive this, so cramps are usually strongest in the first 1–3 days.",
      "Pain that is severe, gets worse over time, or lasts beyond your period can come from another condition, such as endometriosis, fibroids or a pelvic infection.",
      "A copper coil (IUD) can make periods more painful, especially in the first few months.",
    ],
    helps: [
      "A hot water bottle or warm compress on your belly or back.",
      "Gentle movement: walking, stretching, yoga.",
      "Pain relief that suits you. Anti-inflammatories work best started early; ask a pharmacist or doctor.",
    ],
    doctor: [
      "Pain stops you working, studying or sleeping.",
      "Your periods are getting more painful.",
      "There is pain during sex, or when you pee or poo.",
      "Sudden, severe pain: get urgent care (112).",
    ],
    sources: [
      { name: "NHS: Period pain", url: "https://www.nhs.uk/conditions/period-pain/" },
      { name: "NHS: Endometriosis", url: "https://www.nhs.uk/conditions/endometriosis/" },
    ],
  },
  flow: {
    tracks: "How much you bleed, from none (0) to very heavy (10).",
    why: [
      "Flow is usually heaviest on the first 1–2 days, then gets lighter. Most periods last 2–7 days.",
      "Cycles without ovulation, common with PCOS and in the years before menopause, can make bleeding heavier or less predictable.",
      "Fibroids, endometriosis, adenomyosis, an underactive thyroid and some medicines can cause heavy periods. In about half of people with heavy periods no cause is found.",
    ],
    helps: [
      "Iron-rich food on heavy days: lentils, leafy greens, jaggery, eggs, meat if you eat it.",
      "Keep a note of how often you change a pad or tampon. It tells your doctor more than a number.",
      "Treatments exist, from tablets to a hormone coil. A doctor can help you choose.",
    ],
    doctor: [
      "You change a pad or tampon every 1–2 hours, or need two at once.",
      "You pass clots bigger than about 2.5 cm, or bleed through clothes at night.",
      "Bleeding lasts more than 7 days, or happens between periods or after sex.",
      "Any bleeding a year or more after your periods have stopped.",
    ],
    sources: [
      { name: "NHS: Heavy periods", url: "https://www.nhs.uk/conditions/heavy-periods/" },
      { name: "NHS: Stopped or missed periods", url: "https://www.nhs.uk/conditions/stopped-or-missed-periods/" },
    ],
  },
  mood: {
    tracks: "How you feel in yourself, from very low (0) to great (10).",
    why: [
      "In the week or two before a period, rising and falling hormones can bring mood swings, irritability, anxiety or tearfulness. This is part of premenstrual syndrome (PMS).",
      "Some people are more sensitive to these hormone changes. A severe form, PMDD, can bring very low mood, anger or hopelessness every month.",
      "Pain, poor sleep, stress and heavy bleeding all pull mood down too, at any point in the cycle.",
    ],
    helps: [
      "Regular sleep, daylight and gentle exercise.",
      "Fewer heavy meals, less caffeine and alcohol in the week before your period.",
      "Telling someone you trust. Logging it shows whether it repeats each month.",
    ],
    doctor: [
      "Low mood affects work, study or relationships most months.",
      "It comes back every cycle, 1–2 weeks before your period.",
      "Thoughts of harming yourself: call Tele-MANAS 14416 (free, 24×7) or 112 now.",
    ],
    sources: [
      { name: "NHS: Premenstrual syndrome", url: "https://www.nhs.uk/conditions/pre-menstrual-syndrome/" },
      { name: "NHS: PMDD", url: "https://www.nhs.uk/conditions/pmdd-premenstrual-dysphoric-disorder/" },
    ],
  },
  energy: {
    tracks: "How much energy you have, from drained (0) to full (10).",
    why: [
      "Tiredness and poor sleep are common in the days before a period, as part of PMS.",
      "Heavy periods can lower your iron. Iron deficiency anaemia makes you tired and breathless and can bring headaches and pale skin.",
      "An underactive thyroid, PCOS and the years before menopause can all leave you drained, alongside changes in your periods.",
    ],
    helps: [
      "Iron-rich food, with vitamin C (lemon, amla, guava) to help it absorb.",
      "Short walks and regular meals rather than pushing through.",
      "Rest on hard days. It is care, not weakness.",
    ],
    doctor: [
      "You feel tired most days, even after rest.",
      "You get breathless, dizzy or notice your heart racing.",
      "Your periods are heavy and you feel worn out. A simple blood test can check iron.",
    ],
    sources: [
      { name: "NHS: Iron deficiency anaemia", url: "https://www.nhs.uk/conditions/iron-deficiency-anaemia/" },
      { name: "NHS: Premenstrual syndrome", url: "https://www.nhs.uk/conditions/pre-menstrual-syndrome/" },
    ],
  },
};
