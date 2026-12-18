/**
 * Clinical review of Careline's health text (pebble guide, pattern reasons, daily tips).
 * When a gynaecologist has reviewed it, set `by` (e.g. "Dr A. Sharma, MD (OBG)") and `date` ("2027-01-10"),
 * and every "review pending" tag turns into "Reviewed by …" across the app.
 */
export const CLINICAL_REVIEW: { by: string | null; date: string | null } = { by: null, date: null };

export const reviewLabel = () =>
  CLINICAL_REVIEW.by
    ? `Reviewed by ${CLINICAL_REVIEW.by}${CLINICAL_REVIEW.date ? ` · ${new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(CLINICAL_REVIEW.date))}` : ""}`
    : "Clinician review pending";
