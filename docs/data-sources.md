# Data Sources

Where the algorithm data in crypto::compare comes from.

## Source check — December 26, 2026

This refresh checked publication status, exact interface/serialization metadata and official
implementation references for 46 algorithm records. Each affected provenance record has an optional
`sourceReview` with the check date, its scope, and the exact checked URLs. The
September 17 broader `lastReviewed` dates remain separate.

| Reference | Verified publication or implementation update |
|-----------|---------------------------------------------|
| [NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final) | Final transition report, October 27, 2026 |
| [Ascon potential errata](https://csrc.nist.gov/files/pubs/sp/800/232/final/docs/sp800-232-potential-updates.pdf) | December 7, 2026 editorial proposals; algorithm specifications unchanged |
| [SP 800-185 Rev. 1](https://csrc.nist.gov/pubs/sp/800/185/r1/ipd) | October 8, 2026 initial public draft; existing final KMAC publication retained |
| [NIST PQC status](https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization) | HQC final FIPS forthcoming; FN-DSA / FIPS 206 in development |
| [SP 800-224](https://csrc.nist.gov/pubs/sp/800/224/ipd) | HMAC replacement remains a draft; proposed FIPS 198-1 withdrawal is not a completed transition |
| [SP 800-227](https://csrc.nist.gov/pubs/sp/800/227/final) | Final KEM implementation guidance remains September 2025 |
| [SP 800-90C](https://csrc.nist.gov/pubs/sp/800/90/c/final) and [CMVP updates](https://csrc.nist.gov/Projects/cryptographic-module-validation-program/fips-140-3-ig-announcements) | Final RBG construction guidance with November–December 2026 implementation clarifications |
| [libsodium 1.0.23](https://github.com/jedisct1/libsodium/releases/tag/1.0.23-RELEASE) | Native ML-DSA-44 and SLH-DSA-SHA2-128s APIs; binding availability checked separately |

The implementation map also refreshes release references for
[PyCA cryptography 51.0.1](https://cryptography.io/en/stable/changelog/),
[Go 1.27.5](https://go.dev/doc/devel/release?go=1.27),
[Bouncy Castle Java 1.87](https://www.bouncycastle.org/resources/new-release-bouncy-castle-java-1-87/),
and [libsodium-wrappers 0.9.0](https://github.com/jedisct1/libsodium.js/releases/tag/0.9.0).
All 58 mappings were checked against upstream API documentation and pinned source;
their catalog and version-context dates now record that December review. Retained pins
are reproducible baselines, not a claim that every package is the latest release.
No independent implementation-audit claim is inferred from those checks.

The [complete correction record](source-review-2026-12-26.md) covers the parameter-size,
cipher-mode, RFC-stream and guide corrections, with primary sources. Package release
checks, API/catalog reviews, independent audits and module validation are distinct evidence.

## Standards Bodies

| Source | Algorithms Covered |
|--------|-------------------|
| **NIST FIPS 180-4** | SHA-256, SHA-512 |
| **NIST FIPS 198-1** | HMAC |
| **NIST FIPS 202** | SHA-3-256 (Keccak) |
| **NIST FIPS 203** | ML-KEM-512, ML-KEM-768, ML-KEM-1024 (derived from Kyber) |
| **NIST FIPS 204** | ML-DSA-44, ML-DSA-65, ML-DSA-87 (derived from Dilithium) |
| **NIST FIPS 205** | SLH-DSA (SPHINCS+) |
| **NIST SP 800-38B** | CMAC-AES |
| **NIST SP 800-132** | PBKDF2 |
| **NIST SP 800-185** | KMAC256 |
| **NIST SP 800-208** | XMSS and LMS/HSS profiles |
| **IETF RFC 2104** | HMAC |
| **IETF RFC 5869** | HKDF |
| **RFC 7693 (Independent Submission, Informational)** | BLAKE2b |
| **IETF RFC 7914** | scrypt |
| **IRTF RFC 8391 (Informational)** | XMSS |
| **IRTF RFC 8439 (Informational)** | ChaCha20-Poly1305, Poly1305 |
| **IRTF RFC 9106 (Informational)** | Argon2 |

An RFC number alone does not imply IETF Standards Track status. The source stream and
publication category are recorded separately from deployment and implementation evidence.

## National Standards

| Source | Country | Algorithms |
|--------|---------|-----------|
| **CRYPTREC** | Japan | Camellia-256 |
| **KS X 1213** | South Korea | ARIA-256 |
| **GB/T 32907-2016** | China | SM4 |
| **GB/T 32905-2016** | China | SM3 |
| **GOST R 34.12-2015** | Russia | Kuznyechik |
| **GOST R 34.11-2012** | Russia | Streebog |
| **DSTU 7564:2014** | Ukraine | Kupyna-256 |
| **ISO/IEC 18033-3** | International | Camellia, SM4 |
| **ISO/IEC 10118-3** | International | SM3 |

## Competition Submissions

| Source | Algorithms |
|--------|-----------|
| **KPQC Round 2** | SMAUG-T, HAETAE |
| **NIST PQC Round 4** | Classic McEliece, BIKE |
| **NIST PQC Selected** | HQC, FALCON |
| **Password Hashing Competition (2015)** | Argon2 |

## Research Papers

| Topic | Key References |
|-------|---------------|
| Homomorphic Encryption (TFHE) | Chillotti et al., "TFHE: Fast Fully Homomorphic Encryption over the Torus" |
| Homomorphic Encryption (BGV) | Brakerski, Gentry, Vaikuntanathan, 2012 |
| Homomorphic Encryption (BFV) | Brakerski; Fan & Vercauteren |
| Homomorphic Encryption (CKKS) | Cheon, Kim, Kim, Song, 2017 |
| zk-SNARKs (Groth16) | Groth, "On the Size of Pairing-Based Non-Interactive Arguments," Eurocrypt 2016 |
| zk-SNARKs (PLONK) | Gabizon, Williamson, Ciobotaru, 2019 |
| zk-STARKs | Ben-Sasson et al., 2018 |
| Bulletproofs | Bünz, Bootle et al., 2018 |
| MPC (SPDZ) | Damgård, Pastro, Smart, Zakarias, 2012 |
| MPC (ABY) | Demmler, Schneider, Zohner, TU Darmstadt, 2015 |
| MPC (Sharemind) | Bogdanov et al., Cybernetica |
| Garbled Circuits | Yao, 1986 |
| Oblivious Transfer | Rabin, 1981; Ishai, Kilian, Nissim, Petrank (IKNP), 2003 |
| Private Information Retrieval | Chor, Goldreich, Kushilevitz, Sudan, 1995 |
| Balloon Hashing | Boneh, Corrigan-Gibbs, Schechter, Stanford |
| SipHash | Aumasson, Bernstein |
| BLAKE3 | O'Connor, Aumasson, Neves, Wilcox-O'Hearn |
| FrodoKEM | Alkim, Bos et al., Microsoft Research / CWI |

## Security Estimates

Bit-security estimates reflect the best publicly known attacks as of early 2025. These are drawn from:

- NIST Post-Quantum Cryptography standardization reports
- The Lattice Estimator (for lattice-based schemes)
- Published cryptanalysis in IACR ePrint, Eurocrypt, CRYPTO, and Asiacrypt proceedings

Estimates for candidate schemes (SMAUG-T, HAETAE, BIKE, etc.) are preliminary and subject to revision as cryptanalysis continues.

## Trust Notes

Two algorithms carry explicit trust caveats in the tool:

- **Kuznyechik** (Russia) — S-box derivation method was not disclosed by the FSB. Perrin & Udovenko (2016) published a decomposition of the S-box structure. No direct break, but the opaque design process is a transparency concern.
- **Streebog** (Russia) — Same S-box transparency concern as Kuznyechik.

These caveats are noted in each algorithm's description within the tool.

## Citation Policy

Every algorithm in `src/data/provenance.ts` MUST cite at least one
**primary source** — that is, a source entry with
`kind: "standard"` (NIST FIPS/SP, IETF RFC, ISO/IEC, or national
standard like GOST/GB/KS/DSTU) **or** `kind: "analysis"` (a
peer-reviewed paper from IACR ePrint, Eurocrypt, CRYPTO, Asiacrypt,
or equivalent venue).

`kind: "deployment"` (a library or protocol implementation) and
`kind: "benchmark"` are accepted as supplementary citations but are
not, on their own, sufficient grounds for a claim about the
algorithm's design or security.

This rule is enforced at build time by
[`scripts/validate-data.ts`](../scripts/validate-data.ts); the CI
job fails when any algorithm is missing a primary source.

### Source precedence

When sources disagree, we apply this precedence order:

1. **Current standard** — the active version of the relevant FIPS,
   RFC, or ISO publication.
2. **Peer-reviewed cryptanalysis** — IACR papers superseding older
   estimates.
3. **NIST PQC round reports** — the most recent round result.
4. **National standards** — for region-specific algorithms (GOST,
   GB/T, KPQC) we use the national publication as primary.
5. **Library documentation** — only for deployment notes (e.g.,
   nonce sizes used in libsodium), not for security claims.

Every algorithm carries a `lastReviewed` date; the
[data-freshness workflow](../.github/workflows/data-freshness.yml)
opens an issue when entries age past the configured threshold.
