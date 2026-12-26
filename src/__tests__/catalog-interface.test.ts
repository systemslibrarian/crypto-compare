import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "@/data/algorithms";
import { withProvenance } from "@/lib/dataset";
import { getAssuranceProfile } from "@/lib/assurance";
import { buildRows, exportToCSV } from "@/lib/comparison";
import { filterAlgorithms } from "@/lib/filterAlgorithms";

const dataset = withProvenance(ALGORITHMS);
function algorithm(id: string) {
  const entry = dataset.find((item) => item.id === id);
  if (!entry) throw new Error(`Missing algorithm: ${id}`);
  return entry;
}

describe("published interfaces and catalog classifications", () => {
  it.each(["camellia256", "aria256", "kuznyechik", "sm4"])(
    "%s is a bare block cipher with mode-dependent nonce requirements",
    (id) => {
      const entry = algorithm(id);
      expect(entry).toMatchObject({ category: "symmetric", tagSize: null, nonceSize: 0 });
      const profile = getAssuranceProfile(entry);
      expect(profile.kind).toBe("cipher");
      expect(profile.metrics).toEqual(expect.arrayContaining([
        { label: "Authentication", value: "Not built in" },
        { label: "Nonce / IV", value: "Mode-dependent; no intrinsic nonce" },
      ]));
      const exported = exportToCSV(buildRows("symmetric"), [entry]);
      expect(exported).toContain("Mode-dependent; no intrinsic nonce");
      expect(exported).not.toContain("0 bits");
    },
  );

  it("does not turn a permutation-based AEAD into a stream cipher in comparisons", () => {
    const row = buildRows("symmetric").find((item) => item.label === "Block");
    expect(row?.exportText(algorithm("ascon_aead128"))).toBe("Not a block cipher");
    expect(getAssuranceProfile(algorithm("ascon_aead128")).kind).toBe("aead");
    expect(getAssuranceProfile(algorithm("aes256gcm")).kind).toBe("aead");
  });

  it("keeps serialization lengths tied to explicit profiles and units", () => {
    expect(algorithm("frodokem")).toMatchObject({
      publicKeySize: 15632, ciphertextSize: 15792, sharedSecretSize: 192,
    });
    expect(algorithm("hqc")).toMatchObject({
      name: "HQC-1 (v5.1)", publicKeySize: 2241, ciphertextSize: 4433, sharedSecretSize: 256,
    });
    expect(algorithm("classic_mceliece")).toMatchObject({
      name: "Classic McEliece (mceliece348864)", publicKeySize: 261120, ciphertextSize: 96,
    });
    expect(algorithm("lms_hss")).toMatchObject({ publicKeySize: null, signatureSize: null });
    expect(algorithm("kupyna")).toMatchObject({ stateSize: 512 });
  });

  it("uses the displayed profile's publication status in filters", () => {
    const options = {
      category: "symmetric" as const, globalSearch: true, showDefaults: false,
      favoritesOnly: false, favorites: [], search: "", pqOnly: false,
      standardOnly: false, nistOnly: false, deployedOnly: false,
      country: "all", sortBy: "name" as const,
    };
    const published = filterAlgorithms(dataset, { ...options, standardOnly: true }).map((entry) => entry.id);
    expect(published).toContain("frodokem");
    expect(published).not.toContain("snow_v");
    expect(published).not.toContain("classic_mceliece");
    expect(published).not.toContain("hqc");
    expect(published).not.toContain("falcon512");
    const deployed = filterAlgorithms(dataset, { ...options, deployedOnly: true }).map((entry) => entry.id);
    expect(deployed).not.toContain("snow_v");
  });
});
