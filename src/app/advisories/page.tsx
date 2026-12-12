import type { Metadata } from "next";
import Link from "next/link";
import SecurityAdvisoryNotice from "@/components/SecurityAdvisoryNotice";
import { ALGORITHMS } from "@/data/algorithms";
import { ALGORITHM_ADVISORY_CONTEXT, advisoryClassificationLabel } from "@/data/securityAdvisories";

export const metadata: Metadata = {
  title: "Current Cryptography Advisories — crypto::compare",
  description: "Dated deployment guidance, primary sources, and parameter-specific review notes for the December 2026 cryptography disclosures.",
  alternates: { canonical: "/advisories" },
};

export default function AdvisoriesPage() {
  return (
    <main className="advisoryPage">
      <header>
        <Link className="focusRing" href="/">← Algorithm Reference</Link>
        <h1>Current cryptography advisories</h1>
        <p>Use dated deployment guidance alongside the published baseline and the requirements of your actual protocol.</p>
      </header>
      <SecurityAdvisoryNotice expanded />
      <section>
        <h2>How to read these recommendations</h2>
        <p>Recommendations can change before an attack is publicly demonstrated. We retain the published numerical baselines and formal standards status, while recording current migration advice separately. A listed dependency is a review target, not a claim that the new discovery breaks that construction.</p>
        <p>For TLS, distinguish CA-chain keys, endpoint authentication, negotiated key agreement, and symmetric record protection. A correctly implemented hybrid key-agreement profile can retain protection when one component remains secure; that property depends on the specified combiner and does not upgrade authentication by itself.</p>
        <p>Source-review dates and advisory-review dates have different meanings. This targeted advisory is not a new full audit of every catalog entry. <Link href="/about">Read the methodology</Link>.</p>
      </section>
      <section>
        <h2>Algorithm and dependency review</h2>
        <p>These associations are editorial assessments of the disclosed guidance. Exact parameters, supported profiles, compatibility, and threat models determine the next step.</p>
        <div className="advisoryReviewList">
          {Object.entries(ALGORITHM_ADVISORY_CONTEXT).map(([id, context]) => (
            <article key={id} id={id}>
              <h3>{ALGORITHMS.find((algorithm) => algorithm.id === id)?.name ?? id}</h3>
              <p><strong>{advisoryClassificationLabel(context.classification)}</strong></p>
              <p>{context.note}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
