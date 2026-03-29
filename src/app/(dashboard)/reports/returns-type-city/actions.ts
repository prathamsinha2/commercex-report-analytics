"use server";

import {
  getReturnsByTypeCity,
  getReturnsTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchTypeCityReturns(filters: ReportFilters = {}) {
  const [data, totals, filterOptions] = await Promise.all([
    getReturnsByTypeCity(filters),
    getReturnsTotals(filters),
    getFilterOptions(),
  ]);

  // Aggregate by city for chart
  const cityMap = new Map<string, number>();
  for (const row of data) {
    cityMap.set(row.city, (cityMap.get(row.city) || 0) + row.count);
  }
  const topCities = [...cityMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([city, count]) => ({ city, count }));

  // Aggregate by type
  const typeMap = new Map<string, number>();
  for (const row of data) {
    typeMap.set(row.type, (typeMap.get(row.type) || 0) + row.count);
  }
  const topType = [...typeMap.entries()].sort((a, b) => b[1] - a[1])[0];

  return {
    data,
    topCities,
    kpis: {
      totalReturns: totals.total_returns,
      totalValue: totals.total_value,
      topCity: topCities.length > 0 ? topCities[0].city : "—",
      topType: topType ? topType[0] : "—",
    },
    filterOptions,
  };
}
