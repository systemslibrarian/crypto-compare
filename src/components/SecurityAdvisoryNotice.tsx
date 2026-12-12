import {
  ADVISORY_REVIEWED_AT,
  SECURITY_ADVISORIES,
  advisoryClassificationLabel,
  getAlgorithmAdvisories,
  getAlgorithmAdvisoryContext,
} from "@/data/securityAdvisories";

type SecurityAdvisoryNoticeProps = { algorithmId?: string; compact?: boolean; expanded?: boolean };

export default function SecurityAdvisoryNotice({ algorithmId, compact = false, expanded = false }: SecurityAdvisoryNoticeProps) {
  const context = algorithmId ? getAlgorithmAdvisoryContext(algorithmId) : undefined;
  const advisories = algorithmId ? getAlgorithmAdvisories(algorithmId) : SECURITY_ADVISORIES;
  if (advisories.length === 0) return null;

  if (compact && context) {
    return (
      <aside className="securityAdvisory securityAdvisoryCompact" aria-label="Current cryptography advisory">
        <strong>{advisoryClassificationLabel(context.classification)}</strong>
        <p>{context.note}</p>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/advisories/`}>Advisory reviewed {ADVISORY_REVIEWED_AT}</a>
      </aside>
    );
  }

  return (
    <aside className="securityAdvisory" aria-label="Current cryptography advisory">
      <strong>{context ? advisoryClassificationLabel(context.classification) : "December 2026 cryptography advisory"}</strong>
      <p className="securityAdvisoryDate">Reviewed {ADVISORY_REVIEWED_AT}. Published estimates, deployment policy, and precautionary recommendations are distinct.</p>
      {context && <p>{context.note}</p>}
      <p>{advisories[0].summary}</p>
      <p>The public disclosures reviewed do not establish a complete affected-algorithm list or revised attack costs.</p>
      <details open={expanded}>
        <summary className="focusRing">Read scope, actions, and primary sources</summary>
        {advisories.map((advisory) => (
          <section key={advisory.id} className="securityAdvisoryDetail">
            <h3>{advisory.title}</h3>
            <p><strong>Scope:</strong> {advisory.scope}</p>
            <p><strong>Action:</strong> {advisory.action}</p>
            <p>{advisory.limitations}</p>
            {advisory.effectiveAt && <p>Planned enforcement: March 15, 2027, 00:00 UTC.</p>}
            <ul>
              {advisory.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}
            </ul>
          </section>
        ))}
      </details>
    </aside>
  );
}
