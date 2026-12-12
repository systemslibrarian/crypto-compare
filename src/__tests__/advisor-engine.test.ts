import { describe, expect, it } from "vitest";
import { DECISION_TREE } from "@/components/DecisionFlowchart";
import { ALGORITHMS } from "@/data/algorithms";
import {
  ADVISOR_RULESET_VERSION,
  enumerateAdvisorLeafPaths,
  resolveAdvisorChoicePath,
  type AdvisorRuleTree,
  validateAdvisorRules,
} from "@/lib/advisorEngine";

describe("advisor rule engine", () => {
  const algorithmIds = new Set(ALGORITHMS.map((algorithm) => algorithm.id));

  it("has a versioned, valid, acyclic ruleset", () => {
    expect(ADVISOR_RULESET_VERSION).toBe("2026.12.1");
    expect(validateAdvisorRules(DECISION_TREE, algorithmIds)).toEqual([]);
  });

  it("enumerates every recommendation leaf with a deterministic choice path", () => {
    const leaves = enumerateAdvisorLeafPaths(DECISION_TREE);
    const pathKeys = leaves.map((leaf) => leaf.choiceIds.join("/"));

    expect(leaves.length).toBeGreaterThan(30);
    expect(new Set(pathKeys).size).toBe(pathKeys.length);
    expect(leaves.every((leaf) => leaf.result.id === null || algorithmIds.has(leaf.result.id))).toBe(true);
    expect(leaves.every((leaf) => leaf.choiceIds.length >= 2)).toBe(true);
  });

  it("reaches every answer without placeholder decision labels", () => {
    const leaves = enumerateAdvisorLeafPaths(DECISION_TREE);

    for (const leaf of leaves) {
      expect(leaf.steps.every((step) => step.optionLabel !== "—")).toBe(true);
      expect(leaf.result.reason.trim().length).toBeGreaterThan(20);
    }
  });

  it("offers explicit classical, post-quantum, and review paths", () => {
    const leaves = enumerateAdvisorLeafPaths(DECISION_TREE);

    expect(leaves).toEqual(expect.arrayContaining([
      expect.objectContaining({ choiceIds: ["start.2", "kem.1"], result: expect.objectContaining({ id: "curve25519" }) }),
      expect.objectContaining({ choiceIds: ["start.2", "kem.2", "kem_pq.1"], result: expect.objectContaining({ id: "mlkem768" }) }),
      expect.objectContaining({ choiceIds: ["start.2", "kem.3"], result: expect.objectContaining({ kind: "review", id: null }) }),
      expect.objectContaining({ choiceIds: ["start.3", "sig.1"], result: expect.objectContaining({ id: "ed25519" }) }),
      expect.objectContaining({ choiceIds: ["start.3", "sig.2", "sig_pq.1"], result: expect.objectContaining({ id: "mldsa65" }) }),
      expect.objectContaining({ choiceIds: ["start.3", "sig.4"], result: expect.objectContaining({ kind: "review", id: null }) }),
    ]));
  });

  it("supports a review-required outcome without inventing an algorithm", () => {
    const tree: AdvisorRuleTree = {
      start: {
        question: "Is the design within the catalog's scope?",
        options: [
          {
            label: "No",
            answer: {
              kind: "review",
              algo: "Security review required",
              id: null,
              reason: "The constraints require a construction-level review.",
              category: "symmetric",
              nextSteps: ["Document the threat model."],
            },
          },
          {
            label: "Yes",
            answer: {
              algo: "AES-256-GCM",
              id: "aes256gcm",
              reason: "The documented deployment constraints fit this profile.",
              category: "symmetric",
            },
          },
        ],
      },
    };

    expect(validateAdvisorRules(tree, algorithmIds)).toEqual([]);
    expect(enumerateAdvisorLeafPaths(tree)[0].result.id).toBeNull();
  });

  it("replays stable choice IDs into the same result", () => {
    const resolved = resolveAdvisorChoicePath(DECISION_TREE, ["start.2", "kem.2", "kem_pq.1"]);

    expect(resolved.result?.id).toBe("mlkem768");
    expect(resolved.history.map((step) => step.optionId)).toEqual(["start.2", "kem.2"]);
    expect(() => resolveAdvisorChoicePath(DECISION_TREE, ["start.2", "sig.1"])).toThrow(/does not belong/);
  });

  it("keeps compatibility outcomes conditional on current migration evidence", () => {
    const exchange = resolveAdvisorChoicePath(DECISION_TREE, ["start.2", "kem.1"]).result!;
    const signing = resolveAdvisorChoicePath(DECISION_TREE, ["start.3", "sig.1"]).result!;

    for (const outcome of [exchange, signing]) {
      expect(outcome.reason).toContain("December 2026");
      expect(outcome.reason).toMatch(/migration/);
      expect(outcome.reason).toMatch(/do not establish a new attack cost/);
      expect(outcome.reason).toMatch(/not post-quantum|standalone X25519/);
    }
  });

  it("does not promise a date of safety or equivalent security for classical encryption", () => {
    const reasons = [
      DECISION_TREE.asymmetric.question,
      ...DECISION_TREE.asymmetric.options.map((option) => option.label),
      ...DECISION_TREE.asymmetric_rsa.options.flatMap((option) => [option.label, option.answer!.reason]),
      ...DECISION_TREE.asymmetric_ec.options.flatMap((option) => [option.label, option.answer!.reason]),
    ].join("\n");

    expect(reasons).not.toMatch(/acceptable until 2030|smaller keys, same security|Equivalent security to P-256/);
    expect(DECISION_TREE.asymmetric_ec.options[0].answer!.reason).toMatch(/published baseline/);
    expect(DECISION_TREE.asymmetric_ec.options[1].answer!.reason).toMatch(/nominal baseline/);
  });

  it("requires a complete recipient-encryption profile for new or uncertain deployments", () => {
    const outcome = resolveAdvisorChoicePath(DECISION_TREE, ["start.13", "asymmetric.3"]).result!;
    expect(outcome.kind).toBe("review");
    expect(outcome.id).toBeNull();
    if (outcome.kind !== "review") throw new Error("Expected recipient-encryption design review");
    expect(outcome.nextSteps.join(" ")).toMatch(/confidentiality horizon/);
    expect(outcome.nextSteps.join(" ")).toMatch(/recipient authentication/);
    expect(outcome.nextSteps.join(" ")).toMatch(/raw KEM/);
    expect(outcome.nextSteps.join(" ")).toMatch(/downgrade/);
  });

  it("preserves authentication and downgrade checks when recommending a PQ KEM", () => {
    const outcome = resolveAdvisorChoicePath(DECISION_TREE, ["start.2", "kem.2", "kem_pq.1"]).result!;
    expect(outcome.id).toBe("mlkem768");
    expect(outcome.reason).toMatch(/does not by itself authenticate/);
    expect(outcome.reason).toMatch(/downgrade handling/);

    const review = resolveAdvisorChoicePath(DECISION_TREE, ["start.2", "kem.3"]).result!;
    if (review.kind !== "review") throw new Error("Expected handshake design review");
    expect(review.nextSteps.join(" ")).toMatch(/combiner, transcript binding, downgrade resistance/);
  });

  it("requires actual curve and implementation review for every threshold-signature outcome", () => {
    const leaves = enumerateAdvisorLeafPaths(DECISION_TREE).filter((leaf) => leaf.result.category === "threshold_sig");
    expect(leaves.length).toBe(4);
    for (const { result } of leaves) {
      expect(result.reason).toMatch(/curve/);
      expect(result.reason).toMatch(/December 2026/);
      expect(result.reason).toMatch(/post-quantum/);
    }
  });
});
