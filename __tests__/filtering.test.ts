import { describe, expect, it } from "vitest";
import { filterServices } from "../src/lib/filtering";
import { services } from "../src/data/services";

describe("filterServices", () => {
  it("filters by category", () => {
    const result = filterServices(services, { category: "Compute" }, "");
    expect(result.every((svc) => svc.category === "Compute")).toBe(true);
  });

  it("filters by difficulty and search", () => {
    const result = filterServices(services, { difficulty: "Beginner" }, "storage");
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((svc) => svc.difficulty === "Beginner")).toBe(true);
  });

  it("filters free tier and exam flags", () => {
    const result = filterServices(services, { freeTierFriendly: true, examRelevant: true }, "");
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((svc) => svc.freeTierFriendly && svc.examRelevant)).toBe(true);
  });
});
