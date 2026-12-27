import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { owner } from "@/config/site";

export const metadata: Metadata = { title: "Legal notice — CollabHub" };

export default function ImpressumPage() {
  return (
    <LegalPage title="Legal notice">
      <p>Information according to § 5 of the Austrian E-Commerce Act (ECG) and § 25 of the Media Act (MedienG).</p>
      <h2>Owner and publisher</h2>
      <p className="text-foreground">
        {owner.name}
        <br />
        {owner.street}
        <br />
        {owner.postalCity}
        <br />
        {owner.country}
      </p>
      <p>
        Email: <a href={`mailto:${owner.email}`} target="_blank" rel="noopener noreferrer">{owner.email}</a>
      </p>
      <h2>Purpose of this website</h2>
      <p>
        Information about CollabHub, a collaboration app for small teams that is currently in development, and a
        waitlist for its launch.
      </p>
    </LegalPage>
  );
}
