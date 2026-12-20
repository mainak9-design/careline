import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Privacy · Careline", description: "How Careline collects, uses and protects your health logs." };

const CONTACT = "privacy@careline.example";

export default function Privacy() {
  return (
    <LegalPage
      title="Your privacy"
      updated="20 Dec 2026"
      intro="Careline keeps a diary of how your body feels. That is personal health information, so here is exactly what we keep, who can see it, and how you stay in control."
      summary={[
        "Your logs are yours. Your doctor sees nothing until you switch sharing on, and you can pause or stop it any time.",
        "No health details ever go into analytics or notifications.",
        "We don't sell your data, show ads, or use your logs to sell you products.",
        "You can download everything or delete everything from Sharing & data, in one tap.",
        "Careline is for adults (18 and over) for now.",
      ]}
      sections={[
        { id: "who", title: "Who we are", body: <>
          <p>Careline is a symptom diary for periods and related conditions, with a summary you can share with your gynaecologist. It is currently a case-study product. For anything in this policy, write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
        </> },
        { id: "collect", title: "What we collect", body: <>
          <ul>
            <li><strong>Account:</strong> your name and email from Google or Facebook sign-in, whether you are a patient or a doctor, and your confirmation that you are 18 or over. Doctors also give their clinic and registration number.</li>
            <li><strong>Health logs:</strong> pain, flow, mood and energy (0 to 10), any warning signs you tick, your notes, and the dates your periods start and end.</li>
            <li><strong>Follow-up plans:</strong> the plan your doctor creates, your follow-up date, and any review note your doctor leaves.</li>
            <li><strong>Community:</strong> an anonymous handle, your posts, replies, reactions and any reports you make. Your real name is never shown there.</li>
            <li><strong>Reminders:</strong> if you turn them on, your browser&apos;s notification address and the time you chose. Reminder text never mentions health details.</li>
            <li><strong>Seller enquiries:</strong> the business details a seller sends through &ldquo;Sell with Careline&rdquo;.</li>
            <li><strong>Feedback:</strong> if you rate Careline, your stars, the reasons you tap, any note you add and the page you were on, linked to your account so we can follow up.</li>
            <li><strong>Doctor approval:</strong> doctors are approved by the Careline team. We keep their sign-in email, registration number, hospital and, if given, a work phone number. A doctor who asks for access also gives their clinic and city.</li>
            <li><strong>Product analytics:</strong> an anonymous id, your role, and which screens and buttons are used, through PostHog and Google Analytics. Never symptoms, scores, warning signs, notes or period dates.</li>
          </ul>
        </> },
        { id: "use", title: "How we use it", body: <>
          <ul>
            <li>To show your diary, patterns, summaries and PDF.</li>
            <li>To share your logs with the doctor you choose, only while sharing is on.</li>
            <li>To send the reminders you asked for.</li>
            <li>To keep the community safe: filtering links and contact details, and hiding reported posts.</li>
            <li>To understand which parts of Careline help, using anonymous analytics.</li>
          </ul>
          <p>We do not sell your data, run ads, or use your health logs to choose what you see in the shop.</p>
        </> },
        { id: "see", title: "Who can see it", body: <>
          <ul>
            <li><strong>You.</strong></li>
            <li><strong>Your doctor,</strong> only for the plan you joined and only while sharing is on. Stopping sharing does not remove what your doctor has already written in their own records.</li>
            <li><strong>Other community members</strong> see your handle and what you post, never your name or logs.</li>
            <li><strong>Careline administrators</strong> see account details (name, email, role, sign-in dates), how much you use Careline (for example how many days you logged, and whether sharing is on) and your feedback. They do not see what you logged: no symptoms, scores, warning signs, notes, period dates or lab values, and they can&apos;t link your community handle to your account.</li>
            <li><strong>Service providers</strong> that run Careline for us: Supabase (database and sign-in), Vercel (hosting), Google (sign-in) and PostHog (anonymous analytics, stored in the United States). They process data only to provide their service.</li>
            <li><strong>Authorities,</strong> only if Indian law requires it.</li>
          </ul>
        </> },
        { id: "rights", title: "Your choices and rights", body: <>
          <p>Under India&apos;s Digital Personal Data Protection Act, 2023, you can:</p>
          <ul>
            <li><strong>See and download</strong> your data: Sharing &amp; data → Download all my data (a full JSON file), or the PDF summary on your timeline.</li>
            <li><strong>Correct</strong> it: edit any day&apos;s log or period dates.</li>
            <li><strong>Delete</strong> it: Sharing &amp; data → Delete my data removes your logs, periods, plans, community posts and reminders, and signs you out.</li>
            <li><strong>Withdraw consent:</strong> pause or stop sharing, or turn reminders off, at any time.</li>
            <li><strong>Raise a concern</strong> with us at <a href={`mailto:${CONTACT}`}>{CONTACT}</a>, and if you are not satisfied, with the Data Protection Board of India.</li>
          </ul>
        </> },
        { id: "keep", title: "How long we keep it", body: <>
          <p>We keep your data while your account is active. When you delete it, it is removed from our live database straight away. Copies in our providers&apos; routine backups are replaced on their normal cycle.</p>
        </> },
        { id: "safe", title: "How we protect it", body: <>
          <ul>
            <li>All connections are encrypted (HTTPS).</li>
            <li>Database rules make sure each account can read only its own logs, and a doctor only the plans shared with them.</li>
            <li>Community actions run through checked server functions, so nobody can read another member&apos;s account details.</li>
          </ul>
        </> },
        { id: "children", title: "Children", body: <>
          <p>Careline is for people aged 18 and over. We plan a version for teenagers that needs a parent&apos;s or guardian&apos;s verified consent before it opens.</p>
        </> },
        { id: "cookies", title: "Cookies and storage", body: <>
          <p>We use cookies that keep you signed in. Analytics keeps an anonymous id in your browser. The app also remembers small choices on your device, like whether you have seen the intro.</p>
        </> },
        { id: "changes", title: "Changes and contact", body: <>
          <p>If we change this policy in a way that matters, we will tell you in the app first. Questions or complaints: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. A named Grievance Officer will be listed here before public launch.</p>
          <p>See also our <Link href="/terms">Terms of use</Link>.</p>
        </> },
      ]}
    />
  );
}
