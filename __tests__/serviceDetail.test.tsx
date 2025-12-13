import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

vi.mock("../src/store/useProgressStore", () => {
  const mockState = {
    completedServices: {},
    completedSections: {},
    quizScores: {},
    labState: {},
    markSection: vi.fn(),
    setQuizScore: vi.fn(),
    toggleLabItem: vi.fn(),
    markServiceComplete: vi.fn(),
    resetAll: vi.fn(),
    importState: vi.fn(),
  };
  return {
    useProgressStore: <T,>(selector?: (state: typeof mockState) => T) =>
      selector ? selector(mockState) : (mockState as unknown as T),
  };
});

import ServiceDetailTabs from "../src/components/ServiceDetailTabs";
import { services } from "../src/data/services";

describe("ServiceDetailTabs", () => {
  it("renders detail view snapshot", () => {
    const { container } = render(<ServiceDetailTabs service={services[0]} />);
    expect(container).toMatchSnapshot();
  });
});
