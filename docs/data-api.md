# Dataset JSON API

The crypto::compare dataset is also published as static JSON under
`public/data/`, regenerated on every build by
[`scripts/export-dataset.ts`](../scripts/export-dataset.ts). This lets
other apps, scripts, and the Counsel AI consume the same data the UI
uses without scraping the TypeScript modules.

Live URLs (replace with the deployed origin):

- `https://crypto-compare.systemslibrarian.dev/data/index.json`
- `https://crypto-compare.systemslibrarian.dev/data/algorithms.json`
- `https://crypto-compare.systemslibrarian.dev/data/security-advisories.json`
- `https://crypto-compare.systemslibrarian.dev/data/provenance.json`
- `https://crypto-compare.systemslibrarian.dev/data/demo-resources.json`
- `https://crypto-compare.systemslibrarian.dev/data/hybrid-patterns.json`
- `https://crypto-compare.systemslibrarian.dev/data/categories.json`
- `https://crypto-compare.systemslibrarian.dev/data/migrations.json`
- `https://crypto-compare.systemslibrarian.dev/data/stacks.json`
- `https://crypto-compare.systemslibrarian.dev/data/implementations.json`
- `https://crypto-compare.systemslibrarian.dev/data/resources.json`

## Envelope

Every file uses the same wrapper:

```jsonc
{
  "$schema": "https://crypto-compare.systemslibrarian.dev/data/schema/<name>.json",
  "version": "1.4.0",          // semver of the dataset (package.json version)
  "generatedAt": "2026-12-26T18:00:00.000Z",
  "advisoryIndex": "security-advisories.json",
  "data": /* type-specific payload */
}
```

The TypeScript shapes inside `data` are the source of truth — see
[`src/types/crypto.ts`](../src/types/crypto.ts) and the per-file
exports in [`src/data/`](../src/data/). Treat them as a stable contract
within a major version.

## Versioning

The dataset is versioned with [Semantic Versioning](https://semver.org/):

- **MAJOR** — breaking schema change (renamed/removed required fields, type
  changes that break existing consumers).
- **MINOR** — additive schema change (new optional fields, new entries,
  new files).
- **PATCH** — content updates only (new sources, refreshed `lastReviewed`
  dates, corrected typos).

Consumers SHOULD pin to a major version and watch the
[CHANGELOG](../CHANGELOG.md) for breaking releases.

## Index

`index.json` lists the available files and high-level counts. Use it as
a manifest:

```jsonc
{
  "data": {
    "files": ["algorithms.json", "provenance.json", "..."],
    "counts": {
      "algorithms": 97,
      "provenanceEntries": 97,
      "hybridPatterns": 8,
      "categories": 17
    }
  }
}
```

## Local regeneration

```sh
npm run export:dataset
```

The script is also wired as a `prebuild` step, so any `next build` (or
deploy) produces fresh files.

## Citation policy

Every algorithm in `provenance.json` should have at least one primary
source (NIST FIPS/SP, IETF RFC, ISO/IEC standard, or IACR ePrint paper).
See [data-sources.md](data-sources.md) for the list of upstream sources
we track and the source-of-truth precedence we apply when they disagree.

## Current advisories (v1.3.0)

`security-advisories.json` contains `advisories` (dated primary-source guidance and
scoped deployment policies) and `algorithmContexts` (explicit editorial review
associations). Each advisory carries its evidence classification, publication and
review dates, scope, action, limitations, source URLs, and any effective date.
An association means review or migration guidance applies; it is not proof that
an undisclosed attack breaks that algorithm.

The algorithms export now uses the same enriched records as the application.
Optional `advisoryContext` and `advisoryReviewedAt` fields travel with the existing
source, `lastReviewed`, catalog-evidence, and country fields. The original
`lastReviewed` remains the broader source-verification date; a targeted advisory
does not reset it. Numeric strengths and formal standards status remain separate.

Every envelope links to the advisory index. Consumers of migration, stack, and
hybrid guidance should load this index alongside that guidance and retain the
advisory context when copying or generating recommendations. Do not infer that a
hybrid is broken from a review association on one component: evaluate the named
protocol, combiner, authentication, and downgrade policy. Absence of an association
is not a blanket assurance of safety.

## Scoped source checks (v1.4.0)

Algorithm and provenance records may include:

```json
{
  "sourceReview": {
    "checkedAt": "2026-12-26",
    "scope": "Standards publication status and official implementation documentation.",
    "sourceUrls": ["https://csrc.nist.gov/pubs/fips/203/final"]
  }
}
```

The date applies only to the stated scope and listed sources. It does not replace
`lastReviewed`, re-date the original publications, or imply a new review of every
claim in the record. Each listed URL must also appear in that record's citations.
An absent `sourceReview` means no separate scoped check is recorded. Comparison
exports and copied recommendations retain both dates and the scoped source list.

Implementation `versionContext.checked` is independently maintained: checking a
new upstream release does not silently reset the API/catalog `lastChecked` date
or assert that the release was independently audited.

### Interface metadata corrections

For a bare block cipher, `nonceSize: 0` means that the primitive defines no intrinsic
nonce; the selected mode supplies IV/nonce requirements. The UI and comparison
exports render this as mode-dependent, not as a recommendation to use a zero-bit nonce.
A null `tagSize` means the primitive supplies no authentication tag.

Public-key, ciphertext and signature sizes are bytes; `sharedSecretSize` is bits.
Lengths are tied to the named parameter set and encoding. Family-level nullable sizes
(such as LMS/HSS) remain null until a concrete profile is selected.

All 58 implementation mappings received an API/documentation review on December 26,
2026, so both their catalog and version-context checks carry that date. This records
source verification, not execution of each external library or an independent audit.

Use `catalogEvidence.standardization.bodies`, `.stage` and `.formalPublication`
for publication attribution. The optional legacy `standardization` shorthand is
omitted where its old `ietf` value incorrectly described an IRTF or Independent
Submission RFC; publication of an Informational RFC is not IETF Standards Track status.
