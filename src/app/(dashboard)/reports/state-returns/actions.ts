"use server";

import {
  getReturnsByState,
  getReturnsTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchStateReturns(filters: ReportFilters = {}) {
  const [data, totals, filterOptions] = await Promise.all([
    getReturnsByState(filters),
    getReturnsTotals(filters),
    getFilterOptions(),
  ]);

  const topState = data.length > 0 ? data[0].state : "—";
  const avgValue =
    totals.total_returns > 0
      ? totals.total_value / totals.total_returns
      : 0;

  return {
    data,
    kpis: {
      totalReturns: totals.total_returns,
      totalValue: totals.total_value,
      uniqueStates: totals.unique_states,
      topState,
      avgValue,
    },
    filterOptions,
  };
}
