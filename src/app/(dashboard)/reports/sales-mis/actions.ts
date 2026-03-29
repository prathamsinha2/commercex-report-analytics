"use server";

import {
  getSalesMIS,
  getSalesTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchSalesMIS(filters: ReportFilters = {}) {
  const [salesByCategory, totals, filterOptions] = await Promise.all([
    getSalesMIS(filters),
    getSalesTotals(filters),
    getFilterOptions(),
  ]);

  return {
    data: salesByCategory.salesByCategory,
    totals,
    filterOptions,
  };
}
