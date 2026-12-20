import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Terms · Careline", description: "The terms for using Careline, its community and its shop." };

const CONTACT = "hello@careline.example";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of use"
      updated="18 Dec 2026"
      intro="The rules for using Careline, written plainly. By signing in, you agree to them."
      summary={[
        "Careline is a symptom diary and information, not medical advice, diagnosis or treatment.",
        "In an emergency, call 112. If you feel hopeless or think about harming yourself, call Tele-MANAS on 14416.",
        "You must be 18 or over.",
        "Be kind in the community. We may hide or remove posts that break the rules.",
        "Example products in the shop are sold by other sites, under their terms.",
      ]}
      sections={[
        { id: "what", title: "What Careline is", body: <>
          <p>Careline helps you record symptoms and periods, see patterns, learn, talk with others, and share a summary with your doctor. Patterns, tips and videos are general information. They don&apos;t replace a doctor, and Careline never tells you a symptom is &ldquo;nothing&rdquo;.</p>
          <p>If something feels wrong, contact your doctor. In an emergency, call 112 or go to the nearest emergency department.</p>
        </> },
        { id: "who", title: "Who can use it", body: <>
          <ul>
            <li>You must be 18 or over.</li>
            <li>Doctors must be registered medical practitioners, and invite only patients who have agreed to be followed up.</li>
          </ul>
        </> },
        { id: "account", title: "Your account", body: <>
          <p>You sign in with Google or Facebook. Keep that account secure, and give accurate details. You can delete your Careline account and data at any time from Sharing &amp; data.</p>
        </> },
        { id: "content", title: "Your content", body: <>
          <p>Your logs and posts belong to you. You allow us to store them, show them to you, and show them to the people you choose: your doctor while sharing is on, and community members for what you post.</p>
        </> },
        { id: "community", title: "Community rules", body: <>
          <ul>
            <li>Be kind. Share your experience, not diagnoses or prescriptions for others.</li>
            <li>No links, phone numbers or email addresses, no selling, and no hate or harassment.</li>
            <li>Posts can be reported. Three reports hide a post while it is reviewed, and we may remove content or accounts that break these rules.</li>
            <li>If a post mentions a warning sign, Careline shows where to get urgent help.</li>
          </ul>
        </> },
        { id: "doctors", title: "For doctors", body: <>
          <p>Summaries are patient-reported and built by fixed rules. Clinical decisions remain yours. Use shared data only for the patient&apos;s care, and keep it confidential.</p>
        </> },
        { id: "shop", title: "The shop", body: <>
          <ul>
            <li>While the shop opens, cards link to example products on other websites. Careline doesn&apos;t sell them, isn&apos;t paid for the links, and hasn&apos;t checked them. Purchases there follow that site&apos;s terms.</li>
            <li>Products sold through Careline in future will come only from verified sellers, after testing.</li>
            <li>No product replaces medical care.</li>
          </ul>
        </> },
        { id: "sellers", title: "For sellers", body: <>
          <p>Sending an enquiry does not guarantee a listing. We may ask for documents, licences and samples, and we may decline any product. Separate seller terms will apply before anything is listed.</p>
        </> },
        { id: "service", title: "The service", body: <>
          <p>Careline is free and currently a case-study product. Features may change or pause. We work to keep it available and accurate, but can&apos;t promise it will always be error-free. To the extent the law allows, we are not responsible for decisions made only on the basis of information in Careline.</p>
        </> },
        { id: "law", title: "Law and contact", body: <>
          <p>These terms are governed by the laws of India. Questions: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. See also our <Link href="/privacy">Privacy policy</Link>.</p>
        </> },
      ]}
    />
  );
}
