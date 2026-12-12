/** Current deployment advice is separate from algorithm specifications and attack estimates. */
export const ADVISORY_REVIEWED_AT = "2026-12-12";
export const TRANSITION_ADVISORY_ID = "pqc-transition-2026-12";
export const CHROME_CA_ADVISORY_ID = "chrome-p256-ca-2027-03";

export type SecurityAdvisory = {
  id: string;
  title: string;
  publishedAt: string;
  reviewedAt: string;
  evidence: "official-guidance" | "deployment-policy";
  summary: string;
  scope: string;
  action: string;
  limitations: string;
  effectiveAt?: string;
  sources: { label: string; url: string }[];
};

export type AlgorithmAdvisoryContext = {
  advisoryIds: string[];
  classification: "migration-priority" | "parameter-review" | "interim-classical" | "hybrid-review";
  note: string;
};

export const SECURITY_ADVISORIES: SecurityAdvisory[] = [
  {
    id: TRANSITION_ADVISORY_ID,
    title: "December 2026 cryptography advisory",
    publishedAt: "2026-12-02",
    reviewedAt: ADVISORY_REVIEWED_AT,
    evidence: "official-guidance",
    summary: "Government, standards, and browser guidance calls for accelerated post-quantum migration following disclosures of previously unknown mathematical weaknesses in some deployed cryptography.",
    scope: "Review public-key dependencies, the exact parameters, data and signature lifetimes, protocol support, and applicable deployment requirements. The algorithm associations here are precautionary editorial review decisions, not a confirmed list of broken algorithms.",
    action: "Prefer supported, reviewed post-quantum or hybrid profiles for new deployments. Document any interim classical compatibility requirement and a migration plan. Prioritize high-value keys and long-lived information.",
    limitations: "The public disclosures reviewed do not name the affected algorithms or establish revised attack costs. Existing numerical values remain published baselines, not a guarantee about undisclosed attacks. The companies state that these findings do not affect NIST's post-quantum standards and are unrelated to the separate lattice papers. Hybrid key agreement does not itself provide post-quantum authentication.",
    sources: [
      { label: "OpenAI–Anthropic statement, December 5", url: "https://openai.com/index/joint-statement-recent-advances-cryptography/" },
      { label: "NIST migration statement, December 3", url: "https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security" },
      { label: "NSA transition guidance for National Security Systems, December 2", url: "https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/" },
      { label: "NSA Immediate Actions advisory, PP-26-4956, December 2026 (PDF)", url: "https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF" },
      { label: "Mozilla transition guidance, December 3", url: "https://blog.mozilla.org/en/mozilla/post-quantum-transition/" },
      { label: "RFC 10024: TLS hybrid key agreement", url: "https://www.rfc-editor.org/rfc/rfc10024.html" },
    ],
  },
  {
    id: CHROME_CA_ADVISORY_ID,
    title: "Chrome public trust chains with P-256 CA keys",
    publishedAt: "2026-12-03",
    reviewedAt: ADVISORY_REVIEWED_AT,
    evidence: "deployment-policy",
    effectiveAt: "2027-03-15T00:00:00Z",
    summary: "Chrome plans to reject TLS server certificate chains leading to the Chrome Root Store when any CA certificate in the chain uses an ECDSA P-256 key, starting March 15, 2027.",
    scope: "The announced rule covers root and subordinate CA keys, including cross-certificates. Locally trusted private PKIs are excluded. P-256 leaf keys remain accepted under this rule when no CA in their chain uses P-256; Google separately encourages their migration.",
    action: "Inspect the entire issuing chain and arrange replacement through the CA or hosting provider. The Chrome Root Program recommends P-384 or RSA of at least 3072 bits for replacement CAs as an interim step. Continue preparing for supported post-quantum authentication.",
    limitations: "This is a scoped browser policy, not a prohibition on every P-256 operation or evidence of a published attack. Larger ECC and RSA are not post-quantum cryptography. Chrome may revise the date or scope as evidence changes.",
    sources: [
      { label: "Chrome Root Program announcement", url: "https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o" },
      { label: "Chrome guidance, clarified December 11", url: "https://blog.google/security/keeping-https-connections-safe-in-chrome/" },
    ],
  },
];

const migration = (note: string): AlgorithmAdvisoryContext => ({ advisoryIds: [TRANSITION_ADVISORY_ID], classification: "migration-priority", note });
const parameters = (note: string): AlgorithmAdvisoryContext => ({ advisoryIds: [TRANSITION_ADVISORY_ID], classification: "parameter-review", note });
const interim = (note: string): AlgorithmAdvisoryContext => ({ advisoryIds: [TRANSITION_ADVISORY_ID], classification: "interim-classical", note });

/** Explicit applicability avoids spreading a curve warning to hashes or information-theoretic sharing. */
export const ALGORITHM_ADVISORY_CONTEXT: Record<string, AlgorithmAdvisoryContext> = {
  curve25519: migration("Standalone X25519 is a compatibility choice with a migration plan. For TLS, prefer a supported X25519MLKEM768 profile; Mozilla recommends P-384 where hybrid deployment is unavailable. This does not classify the complete hybrid as broken."),
  ed25519: migration("Review standalone Ed25519 signing dependencies and verifier lifetimes. Prefer a supported reviewed PQ signing profile for new systems; retain classical compatibility only with explicit conditions."),
  p256: { ...migration("Review P-256 ECDH and ECDSA deployments. The additional Chrome advisory applies to CA keys in the specified public certificate chains, not every use of this curve."), advisoryIds: [TRANSITION_ADVISORY_ID, CHROME_CA_ADVISORY_ID] },
  secp256k1: migration("Review secp256k1 signatures and custody dependencies. Applicability of the undisclosed findings is unconfirmed; blockchain compatibility and protocol or consensus rules constrain migration."),
  brainpool_p256r1: migration("Review this specific Brainpool parameter set and its required policy profile. Broader ECC concern is a precautionary inference, not a disclosed attack on Brainpool."),
  ecies_p256: migration("ECIES inherits its P-256 group assumption. Review the complete encryption and authentication profile and a supported PQ recipient-encryption migration; a KEM alone is not a complete replacement."),
  sm2_enc: migration("SM2 uses its own standardized curve, not NIST P-256. Review its group assumption and mandated interoperability; no disclosed method establishes a new SM2 attack cost."),
  p384: interim("P-384 is documented as an interim classical option in current browser guidance. Its published baseline is not a guarantee against undisclosed attacks and it is not quantum resistant."),
  p521: interim("P-521 has a larger published classical baseline but remains quantum vulnerable. Its mention in an inventory exception does not establish CNSA 1.0 approval or immunity to the undisclosed findings."),
  curve448_ed448: interim("Review the exact X448 or Ed448 operation and ecosystem support. A larger published classical baseline is not proof of immunity and does not provide post-quantum security."),
  bn254: parameters("Review both the curve group and pairing target field. Preserve the separate published exTNFS-era estimate near 100 bits; the new disclosures do not justify a replacement numeric estimate."),
  bls12_381_curve: parameters("Review both elliptic-curve and pairing target-group assumptions. Its approximate 128-bit target does not make BLS12-381 an ordinary 256-bit curve or establish the same attack applicability."),
  frost: parameters("FROST inherits the group assumption of its selected ciphersuite. Threshold key custody does not repair a weakness in that group; identify the actual parameters before choosing a migration."),
  gg20: parameters("Threshold ECDSA inherits the selected curve assumption in addition to its protocol and auxiliary assumptions. Review the exact curve and implementation; distributing a signing key does not remove its public-key assumption."),
  dkls23: parameters("Review the selected ECDSA curve and OT dependencies. Threshold operation does not provide post-quantum security or establish resistance to an undisclosed curve attack."),
  shamir_schnorr: parameters("The Schnorr signing group remains a computational dependency even though the underlying Shamir sharing can provide information-theoretic privacy."),
  bls_threshold: parameters("Review the concrete pairing-friendly curve and both source and target groups. Threshold aggregation does not remove the pairing-based signature assumptions."),
  feldman_vss: parameters("Review the group used for public commitments. The commitments add a discrete-log dependency; do not transfer the same warning to plain Shamir sharing."),
  pedersen_vss: parameters("Review the commitment group's binding assumption. Pedersen hiding and underlying sharing privacy are distinct from computational binding and verification."),
  groth16: parameters("Identify the curve, pairing target field, trusted setup, and verifier deployment. Review soundness and other properties under their actual assumptions; no blanket break of every Groth16 instance is established."),
  plonk: parameters("Identify the concrete polynomial commitment scheme and parameters. KZG and other group-based instantiations require their own review; the PLONK name alone does not identify one curve."),
  bulletproofs: parameters("Review the selected discrete-log group and commitment parameters. Separate proof soundness from hiding and avoid assigning an undisclosed attack to every instantiation."),
  ot_base: parameters("Identify the actual base-OT construction, group, and parameters. Classical group-based choices require migration review; other instantiations can have different assumptions."),
  ot_extension: parameters("Review the base-OT setup and authentication dependencies. Symmetric extension does not erase the assumptions inherited from its setup."),
  aby: parameters("Inspect the concrete base-OT, conversion, and transport dependencies of the deployed ABY protocol. This is a dependency review, not a claim that every MPC variant is broken."),
  garbled_circuits: parameters("Review base OT and authentication separately from the symmetric garbling construction. An ECC dependency in setup does not establish a break of the symmetric primitive itself."),
  spdz: parameters("Inspect the actual preprocessing and transport profile, which may use OT or homomorphic encryption. The SPDZ family does not prescribe one vulnerable curve; apply the advisory only to identified dependencies."),
  rsa_oaep_2048: migration("Accelerate a reviewed recipient-encryption migration and document compatibility needs. Older timelines are not a promise of safety; the disclosures do not establish that RSA-2048 is the affected algorithm."),
  rsa_oaep_4096: interim("Larger RSA remains a classical compatibility option under a suitable profile, not a PQ destination. Do not confuse this OAEP encryption record with RSA-PSS signatures or CA-key policy."),
  elgamal: parameters("Review the concrete finite-field or elliptic-curve group and authenticated encryption profile. The undisclosed findings do not identify every discrete-log construction as broken."),
};

export function getAlgorithmAdvisoryContext(id: string): AlgorithmAdvisoryContext | undefined {
  return ALGORITHM_ADVISORY_CONTEXT[id];
}

export function getAlgorithmAdvisories(id: string): SecurityAdvisory[] {
  const ids = getAlgorithmAdvisoryContext(id)?.advisoryIds ?? [];
  return SECURITY_ADVISORIES.filter((advisory) => ids.includes(advisory.id));
}

export function advisoryClassificationLabel(classification: AlgorithmAdvisoryContext["classification"]): string {
  return {
    "migration-priority": "Prioritize migration",
    "parameter-review": "Review parameters and dependencies",
    "interim-classical": "Interim classical option",
    "hybrid-review": "Review the complete hybrid profile",
  }[classification];
}

export function getAlgorithmAdvisoryText(id: string): string {
  const context = getAlgorithmAdvisoryContext(id);
  if (!context) return "";
  return [
    `${advisoryClassificationLabel(context.classification)} — advisory reviewed ${ADVISORY_REVIEWED_AT}`,
    context.note,
    ...getAlgorithmAdvisories(id).flatMap((advisory) => [
      `${advisory.title} [${advisory.id}; ${advisory.evidence}]`,
      `Published: ${advisory.publishedAt}; reviewed: ${advisory.reviewedAt}`,
      advisory.summary,
      `Scope: ${advisory.scope}`,
      `Action: ${advisory.action}`,
      `Limits: ${advisory.limitations}`,
      ...(advisory.effectiveAt ? [`Planned effective date: ${advisory.effectiveAt}`] : []),
      ...advisory.sources.map((source) => `${source.label}: ${source.url}`),
    ]),
  ].join("\n");
}
