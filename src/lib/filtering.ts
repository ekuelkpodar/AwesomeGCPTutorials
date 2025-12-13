import Fuse from "fuse.js";
import { ServiceDoc, ServiceCategory, Difficulty } from "../data/services";

export type FilterState = {
  category?: ServiceCategory | "All";
  difficulty?: Difficulty | "All";
  freeTierFriendly?: boolean;
  examRelevant?: boolean;
};

export const filterServices = (
  services: ServiceDoc[],
  filters: FilterState,
  search: string,
): ServiceDoc[] => {
  let result = [...services];

  if (filters.category && filters.category !== "All") {
    result = result.filter((svc) => svc.category === filters.category);
  }

  if (filters.difficulty && filters.difficulty !== "All") {
    result = result.filter((svc) => svc.difficulty === filters.difficulty);
  }

  if (filters.freeTierFriendly) {
    result = result.filter((svc) => Boolean(svc.freeTierFriendly));
  }

  if (filters.examRelevant) {
    result = result.filter((svc) => Boolean(svc.examRelevant));
  }

  if (search.trim()) {
    const fuse = new Fuse(result, {
      keys: ["name", "tags", "shortSummary", "category"],
      threshold: 0.35,
    });
    result = fuse.search(search.trim()).map((hit) => hit.item);
  }

  return result;
};
