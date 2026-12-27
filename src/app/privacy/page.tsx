import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { owner } from "@/config/site";

export const metadata: Metadata = { title: "Privacy policy — CollabHub" };

export default function PrivacyPage() {
  const mail = <a href={`mailto:${owner.email}`} target="_blank" rel="noopener noreferrer">{owner.email}</a>;
  return (
    <LegalPage title="Privacy policy">
      <p>Last updated: December 2026</p>

      <h2>Who is responsible</h2>
      <p>
        {owner.name}, {owner.street}, {owner.postalCity}, {owner.country}. Contact: {mail}
      </p>

      <h2>Visiting the website</h2>
      <p>
        The website is hosted by Cloudflare. To deliver pages and protect the site, Cloudflare processes technical data
        such as your IP address, browser type, the page requested and the time. The legal basis is my legitimate
        interest in running a secure website (Art. 6(1)(f) GDPR). I don&apos;t use analytics or advertising trackers,
        and fonts are served from this website itself.
      </p>

      <h2>Waitlist</h2>
      <p>
        If you join, I store your email address, a confirmation code and the times of the last confirmation email, your
        signup and your confirmation. I use this to confirm that the address is yours and to tell you once when
        CollabHub launches. The legal basis is your consent (Art. 6(1)(a) GDPR and § 174 TKG 2021). Giving your address
        is voluntary.
      </p>
      <ul>
        <li>Unconfirmed signups are deleted after 7 days.</li>
        <li>Confirmed addresses are deleted within 30 days after the launch email, or earlier if you unsubscribe.</li>
      </ul>
      <p>
        You can withdraw your consent at any time with the unsubscribe link in the confirmation email or by writing to{" "}
        {mail}. This does not affect processing that already happened.
      </p>

      <h2>Storage on your device</h2>
      <p>
        Only if you tick “Remember on this device”, your browser stores a note that you signed up (§ 165(3) TKG 2021).
        It contains no email address. You can remove it by clearing your browser data.
      </p>

      <h2>Contacting me</h2>
      <p>
        If you email me, your message is forwarded by Cloudflare to my Gmail inbox. I use it to answer you (Art.
        6(1)(f) GDPR) and delete it when it is no longer needed, unless the law requires me to keep it.
      </p>

      <h2>Who receives data</h2>
      <ul>
        <li>Supabase: database for the waitlist</li>
        <li>Resend: sending the emails</li>
        <li>Cloudflare: hosting, DNS and email forwarding</li>
        <li>Google (Gmail): my email inbox</li>
      </ul>
      <p>
        Some of these providers are based in, or may process data in, countries outside the EU such as the USA. Such
        transfers rely on an EU adequacy decision (for the USA, the EU-US Data Privacy Framework) or on the EU Standard
        Contractual Clauses. I never sell your data.
      </p>

      <h2>Instagram</h2>
      <p>
        This website only links to Instagram. Data is sent to Instagram only when you follow the link, and its own
        privacy policy then applies.
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right to access, correct, delete and receive your data, to restrict or object to its processing,
        and to withdraw consent. Just write to {mail}. You can also complain to the Austrian Data Protection Authority
        (Datenschutzbehörde), Barichgasse 40–42, 1030 Vienna, dsb@dsb.gv.at.
      </p>
    </LegalPage>
  );
}
