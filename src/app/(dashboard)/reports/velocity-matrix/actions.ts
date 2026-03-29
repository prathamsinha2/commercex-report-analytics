"use server";

import {
  getVelocityMatrix,
  getSalesTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchVelocityMatrix(filters: ReportFilters = {}) {
  const [velocityData, totals, filterOptions] = await Promise.all([
    getVelocityMatrix(filters),
    getSalesTotals(filters),
    getFilterOptions(),
  ]);

  return {
    data: velocityData,
    totals,
    filterOptions,
  };
}
