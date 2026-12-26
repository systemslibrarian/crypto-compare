# Source and interface review — December 26, 2026

## Scope and date semantics

Dataset v1.4.0 contains 100 algorithm records. This update records scoped checks for
48 records and an upstream API/documentation review of all 58 implementation mappings.
The scope of each algorithm check and its exact source URLs travel with that record
in `sourceReview`. The broader September 17, 2026 `lastReviewed` baseline is retained.

This was a standards, documentation, serialization and interface review. External
libraries were not all executed or independently audited. Existing mathematical
strength estimates are outside this update. Package pins describe reproducible
review baselines; they do not assert that every pinned package is the latest release.

## Changes that affect comparisons

| Record | Correction | Primary reference |
|---|---|---|
| Camellia-256, ARIA-256, Kuznyechik | Bare block ciphers have no built-in authentication tag. | [RFC 3713](https://www.rfc-editor.org/rfc/rfc3713), [RFC 5794](https://www.rfc-editor.org/rfc/rfc5794), [RFC 7801](https://www.rfc-editor.org/rfc/rfc7801) |
| Those ciphers and SM4 | No intrinsic nonce length: the selected mode defines its IV/nonce. The numeric API sentinel is 0; UI/export text says mode-dependent. | [RFC 8998](https://www.rfc-editor.org/rfc/rfc8998) |
| Ascon | A null block-size field no longer labels the permutation-based AEAD a stream cipher. | [SP 800-232](https://csrc.nist.gov/pubs/sp/800/232/final) |
| SNOW-V | Research design, not a published 3GPP standard; corrected authors/year and 256-bit-key/128-bit-IV wording. | [Lund publication record](https://portal.research.lu.se/en/publications/a-new-snow-stream-cipher-called-snow-v/) |
| FrodoKEM-976 | Salted profile: public key 15,632 bytes, ciphertext 15,792 bytes, shared secret 24 bytes / 192 bits. The old ciphertext length belongs to eFrodoKEM-976. | [Draft 04, Table 6](https://datatracker.ietf.org/doc/html/draft-longa-cfrg-frodokem-04) |
| HQC-1 | Specification v5.1: public key 2,241 bytes, ciphertext 4,433 bytes, shared secret 32 bytes. These are not final FIPS encodings. | [HQC v5.1, Table 9](https://pqc-hqc.org/doc/hqc_specifications_v5.1.pdf) |
| Classic McEliece | Explicit mceliece348864 profile: 261,120-byte public key and 96-byte ciphertext. The pc variant uses 128 bytes. | [Designer implementation table](https://classic.mceliece.org/impl.html) |
| Falcon-512 | The 666-byte value is the padded signature encoding, not every Falcon encoding or a finalized FN-DSA encoding. | [Falcon API formats](https://falcon-sign.info/impl/falcon.h.html) |
| SLH-DSA | Displayed sizes identify SHA2-128s: 32-byte public key and 7,856-byte signature. | [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) |
| XMSS | Displayed profile is XMSS-SHA2_10_256; the 68-byte public key includes a four-byte identifier. Signature: 2,500 bytes. | [RFC 8391](https://www.rfc-editor.org/rfc/rfc8391) |
| LMS/HSS | No selected profile supports a single generic size. Public-key and signature sizes are now null; LMS uses LM-OTS, not W-OTS+. | [RFC 8554](https://www.rfc-editor.org/rfc/rfc8554) |
| BIKE | Identified the existing lengths as BIKE-L1. | [OQS profile](https://openquantumsafe.org/liboqs/algorithms/kem/bike.html) |
| Kupyna-256 | Internal state is 512 bits. Corrected the designers' specification from the misattributed ePrint 2015/956 to 2015/885. | [Designer announcement](https://okazymyrov.github.io/2015/08/29/A-New-Standard-of-Ukraine-The-Kupyna-Hash-Function-article/), [reference implementation](https://github.com/Roman-Oliynykov/Kupyna-reference/blob/master/kupyna.c) |

The three ML-KEM and three ML-DSA records match their final FIPS serialization tables.
Public-key/ciphertext/signature lengths are bytes; shared-secret lengths are bits.

## Publication status

- [ISO/IEC 18033-2:2006/Amd 2:2026](https://www.iso.org/standard/86890.html) was published in June 2026. FrodoKEM's status now reflects that publication. This corrects an already-published standard, not a new December standard.
- [Classic McEliece's ISO subset](https://classic.mceliece.org/iso.html) excludes the displayed 348864 profile. Its record is not marked as a formal ISO publication. [OQS](https://openquantumsafe.org/liboqs/algorithms/kem/classic_mceliece.html) separately documents its maintenance/default-enable status.
- [HQC and Falcon](https://csrc.nist.gov/Projects/post-quantum-cryptography/post-quantum-cryptography-standardization) remain selected, with HQC final FIPS forthcoming and FN-DSA/FIPS 206 in development.
- [KpqC final competition specifications](https://www.kpqc.or.kr/contents/03_exhibit/sub_03.html) are distinguished from final Korean national standards. Speculative publication dates were removed.
- [SP 800-186](https://csrc.nist.gov/pubs/sp/800/186/final) remains the February 2023 final publication; its December 18, 2026 planning note announces potential updates.
- The [pairing-friendly-curves document](https://datatracker.ietf.org/doc/draft-irtf-cfrg-pairing-friendly-curves/16/) remains an IRTF/CFRG draft. RFC 9380's final hash-to-curve suites do not finalize a BLS signature standard.
- RFC stream attribution is corrected: HKDF RFC 5869 is IETF Informational; BLAKE2 RFC 7693 is Independent Submission Informational; ChaCha/Poly1305, AES-GCM-SIV, X25519, Ed25519, XMSS and FROST references identify their IRTF stream where applicable.

Additional NIST transition, Ascon errata, KMAC/HMAC draft and random-bit-generator
implementation updates are listed in [data-sources.md](data-sources.md).

## Implementation catalog: 58 of 58 mappings

| Ecosystem | Entries checked | Evidence used |
|---|---:|---|
| Rust | 10 | Pinned docs.rs API documentation and maintainer source |
| Python | 10 | PyCA/PyNaCl/argon2-cffi documentation, tagged source, PyPI metadata and CPython source |
| TypeScript | 11 | Pinned maintainer package exports, tagged source, wrapper declarations and W3C specification |
| Go | 9 | Versioned standard-library, x/crypto and CIRCL documentation |
| .NET | 9 | Microsoft API/platform documentation and pinned Sodium.Core/NSec/Konscious sources |
| Java | 9 | JDK 25 documentation and Bouncy Castle 1.87 Javadoc |

Material corrections:

- **Sodium.Core:** use `SecretAeadXChaCha20Poly1305.Encrypt/Decrypt`. The obsolete `SecretAead` facade selects another construction. [Pinned XChaCha source](https://github.com/ektrah/libsodium-core/blob/v1.4.1/src/Sodium.Core/SecretAeadXChaCha20Poly1305.cs).
- **Rust HKDF:** `new(...)` performs extraction; `from_prk(...)` accepts an already extracted PRK. The previously listed `new_from_prk` does not exist. [Pinned API](https://docs.rs/hkdf/0.13.0/hkdf/).
- **PyNaCl X25519:** raw agreement maps to `nacl.bindings.crypto_scalarmult`; `Box` is a separate authenticated-encryption construction. [Pinned binding](https://github.com/pyca/pynacl/blob/1.6.2/src/nacl/bindings/crypto_scalarmult.py).
- **Noble:** corrected the zero-dependencies claim and documented the v2 Ed25519 import path. [Pinned package](https://github.com/paulmillr/noble-curves/blob/2.4.0/package.json).
- **Other qualifications:** explicit BC Argon2id selection, Java Ed25519 provider wording, Web Crypto hash/key configuration and secure context, package-specific browser restrictions, and processor-specific implementation behavior.

Updated release references are PyCA 51.0.1, Go 1.27.5, Bouncy Castle Java 1.87 and
[libsodium-wrappers 0.9.0](https://github.com/jedisct1/libsodium.js/releases/tag/0.9.0).
Native [libsodium 1.0.23](https://github.com/jedisct1/libsodium/releases/tag/1.0.23-RELEASE)
is separate: its new signatures are ML-DSA-44 and SLH-DSA-SHA2-128s. Do not infer
binding support for other parameter sets from that native release.

## Guides and deployment examples

The guides now link primary evidence beside corrected examples:

- 1Password documents PBKDF2-HMAC-SHA256; Bitwarden supports both PBKDF2 and Argon2id. Removed the unsupported Linux/libcrypt2 Argon2 example.
- Rclone crypt uses XSalsa20 plus Poly1305. BitLocker and FileVault examples are identified as XTS volume encryption, distinct from authenticated file formats.
- Go AES-GCM and ChaCha APIs belong to different packages; Go RNG descriptions no longer hardcode stale OS backends.
- FIPS validation depends on the applicable module/version/configuration. Removed bcrypt as a purported FIPS substitute and “FIPS mode” as a sufficient validation claim.
- Removed unsupported universal throughput ratios, zero-collision language and algorithm-wide constant-time assurances.
- Corrected Tink's AES-GCM-SIV “default” claim, PLONK's transparent-setup label, and the distinction between HMAC request authentication and public-key signatures.

## Validation

The repository release gate checks type correctness, schema/data consistency,
dependency audit, unit/component tests, lint, production build, end-to-end behavior
and Lighthouse. New regressions cover bare-cipher authentication/nonce presentation,
Ascon's comparison label, exact profile lengths, publication/deployment filtering,
source URL membership and invalid source-review metadata.

The CI run and merged commit provide the execution record. These checks validate
the application and its metadata behavior; they do not execute or certify every
external cryptographic implementation.
