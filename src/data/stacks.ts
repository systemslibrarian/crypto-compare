export type CryptoStack = {
  id: string;
  name: string;
  icon: string;
  description: string;
  primitives: {
    algorithmId: string;
    name: string;
    role: string;
    protectsAgainst: string;
  }[];
  tradeoffs: string;
  alternativeWhen: string;
  hybridPatternIds?: string[];
};

export const CRYPTO_STACKS: CryptoStack[] = [
  {
    id: "secure-messaging",
    name: "Secure Messaging — Protocol Review Required",
    icon: "💬",
    description: "Illustrative roles in a hybrid messaging design. Choose a maintained, reviewed messaging protocol with a published migration profile; these primitives are not a complete protocol or an exact specification of Signal.",
    primitives: [
      {
        algorithmId: "curve25519",
        name: "X25519",
        role: "Classical component where the reviewed protocol requires it",
        protectsAgainst: "Contributes a discrete-log assumption to the specified key exchange or ratchet. It carries the December 2026 advisory and is not a standalone PQ guarantee."
      },
      {
        algorithmId: "mlkem768",
        name: "ML-KEM-768",
        role: "PQ key encapsulation within the supported protocol",
        protectsAgainst: "Adds a PQ key-establishment assumption when correctly integrated. It does not authenticate an identity or guarantee recovery after compromise by itself."
      },
      {
        algorithmId: "xchacha20poly",
        name: "XChaCha20-Poly1305",
        role: "Example message AEAD where the protocol specifies it",
        protectsAgainst: "Protects message content under secret keys and valid nonce use. A 192-bit nonce makes random collisions negligible within appropriate usage limits, not impossible."
      },
      {
        algorithmId: "hkdf",
        name: "HKDF",
        role: "Protocol-defined key derivation and ratcheting",
        protectsAgainst: "Separates keys and contexts. Forward secrecy also depends on the protocol, fresh inputs, and secure erasure; a KDF alone does not establish it."
      }
    ],
    tradeoffs: "Review identity authentication, initial key agreement, continuing ratchet updates, replay protection, rollback-resistant state, and compromise recovery separately. A PQ initial handshake does not automatically upgrade every later DH ratchet step.",
    alternativeWhen: "Use the actual published migration profile for the chosen messaging protocol and its supported library. Do not import a TLS combiner, change a curve, or add a KEM to a custom ratchet without protocol review."
  },
  {
    id: "password-storage",
    name: "Password Storage",
    icon: "🔒",
    description:
      "Memory-hard password hashing with tunable cost and key stretching for derived encryption keys. Designed to maximize attacker cost after database breach.",
    primitives: [
      {
        algorithmId: "argon2id",
        name: "Argon2id",
        role: "Password hashing",
        protectsAgainst:
          "Brute-force attacks after database compromise. Memory hardness defeats GPU and ASIC acceleration.",
      },
      {
        algorithmId: "hkdf",
        name: "HKDF",
        role: "Key stretching from password-derived material",
        protectsAgainst:
          "Key reuse across contexts. Derives separate encryption and authentication keys from the Argon2id output.",
      },
    ],
    tradeoffs:
      "Argon2id requires significant server memory per concurrent authentication. High memory cost settings can become a DoS vector if not rate-limited. Tuning parameters must balance security against user-facing latency.",
    alternativeWhen:
      "Use bcrypt when Argon2 library support is unavailable and the platform is memory-constrained. Use PBKDF2 only when FIPS 140-2/3 compliance mandates it and Argon2 is not yet in the approved list.",
  },
  {
    id: "file-encryption",
    name: "File Encryption",
    icon: "📁",
    description: "Authenticated encryption at rest with key management and optional manifest signing. Evaluate content confidentiality, recipient key wrapping, and signature authenticity as separate guarantees.",
    primitives: [
      {
        algorithmId: "aes256gcm",
        name: "AES-256-GCM",
        role: "File content encryption (AEAD)",
        protectsAgainst: "Unauthorized content access and tampering, subject to key secrecy, unique nonces, and usage limits."
      },
      {
        algorithmId: "xchacha20poly",
        name: "XChaCha20-Poly1305",
        role: "Alternative AEAD in supported formats",
        protectsAgainst: "Content confidentiality and integrity with an extended nonce space suitable for randomized nonces under the format's limits."
      },
      {
        algorithmId: "mldsa65",
        name: "ML-DSA-65",
        role: "Manifest signing where the format and verifiers support it",
        protectsAgainst: "Forgery of authenticated manifests under the signature assumptions and a correctly managed verifier trust policy."
      }
    ],
    tradeoffs: "Protect content keys and their wrapping separately. AES-256 does not require an ML-KEM layer merely to have a PQ key-search margin; any RSA/ECC recipient wrapping can remain the vulnerable dependency. Ed25519-only legacy manifests require their own advisory and verifier migration review.",
    alternativeWhen: "Use a published hybrid recipient-wrapping profile when public-key encryption is required and supported. Select ML-DSA or SLH-DSA manifest profiles according to verifier support; retain classical signatures only for a documented compatibility transition."
  },
  {
    id: "code-signing",
    name: "Code Signing / Software Supply Chain",
    icon: "📦",
    description: "Signing and verifier migration for software artifacts, firmware, manifests, and update roots. Inventory the complete trust path and required verification lifetime before choosing a replacement.",
    primitives: [
      {
        algorithmId: "mldsa65",
        name: "ML-DSA-65",
        role: "PQ signature where the signing profile is supported",
        protectsAgainst: "Artifact-signature forgery under the standardized assumptions and correct verification. Check the required parameter set and platform policy."
      },
      {
        algorithmId: "ed25519",
        name: "Ed25519",
        role: "Classical compatibility component during a planned transition",
        protectsAgainst: "Provides existing-verifier compatibility, subject to the December 2026 curve advisory. It does not provide the PQ assurance of the new signing profile."
      },
      {
        algorithmId: "sha256",
        name: "SHA-256",
        role: "Manifest hashing under the format's policy",
        protectsAgainst: "Cryptographic binding of artifact contents to signed digests within the hash's relevant collision and preimage bounds."
      }
    ],
    tradeoffs: "A new signature is useful only if verifiers trust its key and enforce the intended policy. A reviewed dual-signature profile that requires both components has different assurance from accepting either one. Update signing keys, trust roots, formats, rollback policy, and verification code together.",
    alternativeWhen: "Use SLH-DSA for a supported hash-based PQ profile when its size and performance fit. Where PQ signing is unavailable, follow the actual platform's interim profile and migration timeline; switching automatically to P-256 or Ed25519 is not a PQ migration.",
    hybridPatternIds: [
      "ed25519-slhdsa"
    ]
  },
  {
    id: "tls-transport",
    name: "TLS / Web Transport",
    icon: "🌐",
    description: "TLS 1.3 with a supported RFC 10024 hybrid key-agreement profile, authenticated endpoints, and AEAD records. Key establishment and certificate authentication need separate migration decisions.",
    primitives: [
      {
        algorithmId: "curve25519",
        name: "X25519",
        role: "Classical component of X25519MLKEM768",
        protectsAgainst: "Contributes one assumption inside the reviewed TLS hybrid. Current advisory uncertainty about standalone X25519 must remain visible."
      },
      {
        algorithmId: "mlkem768",
        name: "ML-KEM-768",
        role: "PQ component of X25519MLKEM768",
        protectsAgainst: "Adds a PQ key-establishment assumption to the RFC 10024 profile; its one-secure-component objective depends on the full TLS construction and implementation."
      },
      {
        algorithmId: "aes256gcm",
        name: "AES-256-GCM",
        role: "Record-layer encryption (AEAD)",
        protectsAgainst: "Record confidentiality and integrity after authenticated key establishment, subject to traffic-key secrecy and TLS usage limits."
      }
    ],
    tradeoffs: "Verify the actual negotiated group and downgrade policy. Larger handshakes can affect middleboxes. Hybrid key agreement does not make certificate signatures PQ-safe. Chrome's March 15, 2027 P-256 rule concerns CA keys in chains to its Root Store, with a private-PKI exception; assess endpoint keys separately.",
    alternativeWhen: "Where hybrid support is unavailable, current browser guidance prefers supported P-384 ECDHE as an interim classical fallback. Where a larger supported hybrid is required, evaluate RFC 10024 SecP384r1MLKEM1024 and applicable policy. Neither choice alone upgrades certificate authentication.",
    hybridPatternIds: [
      "x25519-mlkem768",
      "hybrid-tls13"
    ]
  },
  {
    id: "pq-migration",
    name: "Post-Quantum Migration",
    icon: "🛡️",
    description: "Migrate key establishment and signatures through published, supported protocol profiles. Current official guidance calls for accelerated action without supplying a public affected-algorithm list or revised attack costs.",
    primitives: [
      {
        algorithmId: "mlkem768",
        name: "ML-KEM-768",
        role: "PQ key establishment in a reviewed protocol",
        protectsAgainst: "Provides the FIPS 203 category-3 KEM component. A NIST category is a comparison target rather than an exact measured quantum bit strength."
      },
      {
        algorithmId: "curve25519",
        name: "X25519",
        role: "Classical hybrid component when specified by the profile",
        protectsAgainst: "Can provide an independent assumption if it remains secure. The December 2026 uncertainty prevents treating it as a guaranteed 128-bit safety net."
      },
      {
        algorithmId: "mldsa65",
        name: "ML-DSA-65",
        role: "PQ digital signatures in a supported signing profile",
        protectsAgainst: "Provides FIPS 204 category-3 signing assurance subject to implementation, key management, message binding, and the verifier trust policy."
      }
    ],
    tradeoffs: "A robust hybrid can preserve key-establishment security if at least one component remains secure, under its proven composition conditions. Signature migration requires a separate profile and verification policy. NIST PQ standards remain supported by current official statements; that is not a guarantee for every PQ candidate or custom combination.",
    alternativeWhen: "Select supported profiles for the actual system, including RFC 10024 SecP384r1MLKEM1024 where appropriate or supported SLH-DSA signing when hash-based assumptions are desired. Follow the vendor and protocol migration plan before removing components; check CNSA requirements independently.",
    hybridPatternIds: [
      "x25519-mlkem768",
      "ecdsa-mldsa44",
      "hybrid-tls13",
      "ed25519-slhdsa"
    ]
  },
];
