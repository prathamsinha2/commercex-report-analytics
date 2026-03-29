"use server";

import {
  getReturnsByReason,
  getReturnsTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchReturnReasons(filters: ReportFilters = {}) {
  const [data, totals, filterOptions] = await Promise.all([
    getReturnsByReason(filters),
    getReturnsTotals(filters),
    getFilterOptions(),
  ]);

  // Aggregate by reason for pie chart
  const reasonMap = new Map<string, number>();
  for (const row of data) {
    const reason = row.reason || "Unknown";
    reasonMap.set(reason, (reasonMap.get(reason) || 0) + row.count);
  }
  const reasonChart = [...reasonMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([reason, count]) => ({ reason, count }));

  // Aggregate by QC reason
  const qcMap = new Map<string, number>();
  for (const row of data) {
    const qc = row.qc_reason || "N/A";
    qcMap.set(qc, (qcMap.get(qc) || 0) + row.count);
  }
  const qcChart = [...qcMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([qc_reason, count]) => ({ qc_reason, count }));

  const topReason = reasonChart.length > 0 ? reasonChart[0].reason : "—";
  const topQC = qcChart.length > 0 ? qcChart[0].qc_reason : "—";

  return {
    data,
    reasonChart,
    qcChart,
    kpis: {
      totalReturns: totals.total_returns,
      totalValue: totals.total_value,
      uniqueReasons: totals.unique_reasons,
      topReason,
      topQC,
    },
    filterOptions,
  };
}
