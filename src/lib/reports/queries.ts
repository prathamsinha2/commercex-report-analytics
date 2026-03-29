import { pool } from "@/lib/db";

export interface ReportFilters {
  brand?: string;
  dateFrom?: string;
  dateTo?: string;
  channel?: string;
  state?: string;
  city?: string;
}

export async function queryReturnOrders(filters: ReportFilters = {}) {
  const conditions: string[] = [];
  const params: string[] = [];
  let paramIdx = 1;

  if (filters.brand) {
    conditions.push(`_brand = $${paramIdx}`);
    params.push(filters.brand);
    paramIdx++;
  }

  if (filters.dateFrom) {
    conditions.push(`(data->>'Return Order Created Timestamp')::timestamp >= $${paramIdx}::timestamp`);
    params.push(filters.dateFrom);
    paramIdx++;
  }

  if (filters.dateTo) {
    conditions.push(`(data->>'Return Order Created Timestamp')::timestamp <= $${paramIdx}::timestamp`);
    params.push(filters.dateTo);
    paramIdx++;
  }

  if (filters.channel) {
    conditions.push(`data->>'Sales Channel' = $${paramIdx}`);
    params.push(filters.channel);
    paramIdx++;
  }

  if (filters.state) {
    conditions.push(`data->>'Customer State' = $${paramIdx}`);
    params.push(filters.state);
    paramIdx++;
  }

  if (filters.city) {
    conditions.push(`data->>'Customer City' = $${paramIdx}`);
    params.push(filters.city);
    paramIdx++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  return { where, params };
}

export async function getReturnsByState(filters: ReportFilters = {}) {
  const { where, params } = await queryReturnOrders(filters);

  const result = await pool.query(
    `SELECT
      data->>'Customer State' as state,
      COUNT(*)::int as count,
      COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as total_value
    FROM raw_return_order
    ${where}
    GROUP BY data->>'Customer State'
    ORDER BY count DESC`,
    params
  );

  return result.rows as { state: string; count: number; total_value: number }[];
}

export async function getReturnsByTypeCity(filters: ReportFilters = {}) {
  const { where, params } = await queryReturnOrders(filters);

  const result = await pool.query(
    `SELECT
      data->>'Return Order Type' as type,
      data->>'Customer City' as city,
      COUNT(*)::int as count,
      COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as total_value
    FROM raw_return_order
    ${where}
    GROUP BY data->>'Return Order Type', data->>'Customer City'
    ORDER BY count DESC`,
    params
  );

  return result.rows as { type: string; city: string; count: number; total_value: number }[];
}

export async function getReturnsByReason(filters: ReportFilters = {}) {
  const { where, params } = await queryReturnOrders(filters);

  const result = await pool.query(
    `SELECT
      data->>'Reason for Return' as reason,
      data->>'QC Reason' as qc_reason,
      COUNT(*)::int as count,
      COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as total_value
    FROM raw_return_order
    ${where}
    GROUP BY data->>'Reason for Return', data->>'QC Reason'
    ORDER BY count DESC`,
    params
  );

  return result.rows as { reason: string; qc_reason: string; count: number; total_value: number }[];
}

export async function getReturnsTotals(filters: ReportFilters = {}) {
  const { where, params } = await queryReturnOrders(filters);

  const result = await pool.query(
    `SELECT
      COUNT(*)::int as total_returns,
      COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as total_value,
      COUNT(DISTINCT data->>'Customer State')::int as unique_states,
      COUNT(DISTINCT data->>'Reason for Return')::int as unique_reasons
    FROM raw_return_order
    ${where}`,
    params
  );

  return result.rows[0] as {
    total_returns: number;
    total_value: number;
    unique_states: number;
    unique_reasons: number;
  };
}

export async function getFilterOptions() {
  const [brands, channels, categories] = await Promise.all([
    pool.query(`
      SELECT DISTINCT val as value FROM (
        SELECT _brand as val FROM raw_return_order WHERE _brand IS NOT NULL
        UNION SELECT data->>'Brand' as val FROM raw_b2c_outward WHERE data->>'Brand' IS NOT NULL
      ) t ORDER BY value
    `),
    pool.query(`
      SELECT DISTINCT val as value FROM (
        SELECT data->>'Sales Channel' as val FROM raw_return_order WHERE data->>'Sales Channel' IS NOT NULL
        UNION SELECT data->>'Sales Channel' as val FROM raw_b2c_outward WHERE data->>'Sales Channel' IS NOT NULL
      ) t ORDER BY value
    `),
    pool.query(`SELECT DISTINCT data->>'Category' as value FROM raw_b2c_outward WHERE data->>'Category' IS NOT NULL ORDER BY 1`),
  ]);

  return {
    brands: brands.rows.map((r) => r.value as string),
    channels: channels.rows.map((r) => r.value as string),
    categories: categories.rows.map((r) => r.value as string),
  };
}

// ── B2C Outward queries ────────────────────────────────

export interface SalesFilters extends ReportFilters {
  category?: string;
}

function buildB2cWhere(filters: SalesFilters) {
  const conditions: string[] = [];
  const params: string[] = [];
  let idx = 1;

  if (filters.brand) {
    conditions.push(`data->>'Brand' = $${idx}`);
    params.push(filters.brand);
    idx++;
  }
  if (filters.dateFrom) {
    conditions.push(`(data->>'Channel Order Time')::timestamp >= $${idx}::timestamp`);
    params.push(filters.dateFrom);
    idx++;
  }
  if (filters.dateTo) {
    conditions.push(`(data->>'Channel Order Time')::timestamp <= $${idx}::timestamp`);
    params.push(filters.dateTo);
    idx++;
  }
  if (filters.channel) {
    conditions.push(`data->>'Sales Channel' = $${idx}`);
    params.push(filters.channel);
    idx++;
  }
  if (filters.category) {
    conditions.push(`data->>'Category' = $${idx}`);
    params.push(filters.category);
    idx++;
  }

  return {
    where: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

function buildReturnWhere(filters: SalesFilters) {
  const conditions: string[] = [];
  const params: string[] = [];
  let idx = 1;

  if (filters.brand) {
    conditions.push(`_brand = $${idx}`);
    params.push(filters.brand);
    idx++;
  }
  if (filters.dateFrom) {
    conditions.push(`(data->>'Return Order Created Timestamp')::timestamp >= $${idx}::timestamp`);
    params.push(filters.dateFrom);
    idx++;
  }
  if (filters.dateTo) {
    conditions.push(`(data->>'Return Order Created Timestamp')::timestamp <= $${idx}::timestamp`);
    params.push(filters.dateTo);
    idx++;
  }
  if (filters.channel) {
    conditions.push(`data->>'Sales Channel' = $${idx}`);
    params.push(filters.channel);
    idx++;
  }

  return {
    where: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

// Report 2: Sales MIS — by brand + category
export async function getSalesMIS(filters: SalesFilters = {}) {
  const b = buildB2cWhere(filters);
  const r = buildReturnWhere(filters);

  const [sales, returns] = await Promise.all([
    pool.query(
      `SELECT
        data->>'Brand' as brand,
        data->>'Category' as category,
        COUNT(*)::int as orders,
        COALESCE(SUM((data->>'Dispatched Quantity')::numeric), 0)::int as units,
        COALESCE(SUM((data->>'Total Sale Price')::numeric), 0)::float as gross_sales,
        COALESCE(SUM((data->>'Discount')::numeric), 0)::float as discount
      FROM raw_b2c_outward ${b.where}
      GROUP BY data->>'Brand', data->>'Category'
      ORDER BY gross_sales DESC`,
      b.params
    ),
    pool.query(
      `SELECT
        COUNT(*)::int as total_returns,
        COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as return_value
      FROM raw_return_order ${r.where}`,
      r.params
    ),
  ]);

  return {
    salesByCategory: sales.rows as { brand: string; category: string; orders: number; units: number; gross_sales: number; discount: number }[],
    returnsTotals: returns.rows[0] as { total_returns: number; return_value: number },
  };
}

// Report 3: Sales/Returns — daily trend (7-day view)
export async function getSalesReturnsTrend(filters: SalesFilters = {}) {
  const b = buildB2cWhere(filters);
  const r = buildReturnWhere(filters);

  const bExtra = b.where
    ? `${b.where} AND NULLIF(data->>'Channel Order Time', '') IS NOT NULL`
    : `WHERE NULLIF(data->>'Channel Order Time', '') IS NOT NULL`;
  const rExtra = r.where
    ? `${r.where} AND NULLIF(data->>'Return Order Created Timestamp', '') IS NOT NULL`
    : `WHERE NULLIF(data->>'Return Order Created Timestamp', '') IS NOT NULL`;

  const [sales, returns] = await Promise.all([
    pool.query(
      `SELECT
        (data->>'Channel Order Time')::date as date,
        COUNT(*)::int as orders,
        COALESCE(SUM((data->>'Total Sale Price')::numeric), 0)::float as sales
      FROM raw_b2c_outward ${bExtra}
      GROUP BY (data->>'Channel Order Time')::date
      ORDER BY date`,
      b.params
    ),
    pool.query(
      `SELECT
        (data->>'Return Order Created Timestamp')::date as date,
        COUNT(*)::int as returns,
        COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as return_value
      FROM raw_return_order ${rExtra}
      GROUP BY (data->>'Return Order Created Timestamp')::date
      ORDER BY date`,
      r.params
    ),
  ]);

  // Merge sales + returns by date
  const dateMap = new Map<string, { date: string; orders: number; sales: number; returns: number; return_value: number }>();
  for (const row of sales.rows) {
    const d = String(row.date);
    dateMap.set(d, { date: d, orders: row.orders, sales: row.sales, returns: 0, return_value: 0 });
  }
  for (const row of returns.rows) {
    const d = String(row.date);
    const existing = dateMap.get(d) || { date: d, orders: 0, sales: 0, returns: 0, return_value: 0 };
    existing.returns = row.returns;
    existing.return_value = row.return_value;
    dateMap.set(d, existing);
  }

  return [...dateMap.values()].sort((a, b) => a.date.localeCompare(b.date));
}

// Report 7: Net Sales Summary
export async function getNetSalesSummary(filters: SalesFilters = {}) {
  const b = buildB2cWhere(filters);
  const r = buildReturnWhere(filters);

  const [sales, returns] = await Promise.all([
    pool.query(
      `SELECT
        data->>'Sales Channel' as channel,
        COUNT(*)::int as orders,
        COALESCE(SUM((data->>'Dispatched Quantity')::numeric), 0)::int as units,
        COALESCE(SUM((data->>'Total Sale Price')::numeric), 0)::float as gross_sales,
        COALESCE(SUM((data->>'Discount')::numeric), 0)::float as discount,
        COALESCE(SUM((data->>'Total Tax')::numeric), 0)::float as tax
      FROM raw_b2c_outward ${b.where}
      GROUP BY data->>'Sales Channel'
      ORDER BY gross_sales DESC`,
      b.params
    ),
    pool.query(
      `SELECT
        data->>'Sales Channel' as channel,
        COUNT(*)::int as returns,
        COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as return_value
      FROM raw_return_order ${r.where}
      GROUP BY data->>'Sales Channel'
      ORDER BY return_value DESC`,
      r.params
    ),
  ]);

  // Merge by channel
  const channelMap = new Map<string, { channel: string; orders: number; units: number; gross_sales: number; discount: number; tax: number; returns: number; return_value: number; net_sales: number }>();
  for (const row of sales.rows) {
    channelMap.set(row.channel, { ...row, returns: 0, return_value: 0, net_sales: row.gross_sales });
  }
  for (const row of returns.rows) {
    const existing = channelMap.get(row.channel);
    if (existing) {
      existing.returns = row.returns;
      existing.return_value = row.return_value;
      existing.net_sales = existing.gross_sales - row.return_value;
    }
  }

  return [...channelMap.values()].sort((a, b) => b.net_sales - a.net_sales);
}

// Report 11: Velocity Matrix — sell-through by SKU
export async function getVelocityMatrix(filters: SalesFilters = {}) {
  const b = buildB2cWhere(filters);
  const r = buildReturnWhere(filters);

  const [sales, returns] = await Promise.all([
    pool.query(
      `SELECT
        data->>'Style' as style,
        data->>'SKU Description' as description,
        data->>'Brand' as brand,
        data->>'Category' as category,
        COALESCE(SUM((data->>'Dispatched Quantity')::numeric), 0)::int as units_sold,
        COALESCE(SUM((data->>'Total Sale Price')::numeric), 0)::float as gross_sales
      FROM raw_b2c_outward ${b.where}
      GROUP BY data->>'Style', data->>'SKU Description', data->>'Brand', data->>'Category'
      ORDER BY units_sold DESC
      LIMIT 200`,
      b.params
    ),
    pool.query(
      `SELECT
        data->>'Client SKU ID / EAN' as sku,
        COALESCE(SUM((data->>'Quantity')::numeric), 0)::int as units_returned
      FROM raw_return_order ${r.where}
      GROUP BY data->>'Client SKU ID / EAN'`,
      r.params
    ),
  ]);

  const returnMap = new Map<string, number>();
  for (const row of returns.rows) {
    returnMap.set(row.sku, row.units_returned);
  }

  return sales.rows.map((row) => {
    const returned = returnMap.get(row.style) || 0;
    const returnPct = row.units_sold > 0 ? (returned / row.units_sold) * 100 : 0;
    let velocity: string;
    if (row.units_sold >= 50) velocity = "Fast";
    else if (row.units_sold >= 10) velocity = "Medium";
    else velocity = "Slow";
    if (returnPct > 30) velocity = "Dead";

    return { ...row, units_returned: returned, return_pct: returnPct, velocity };
  }) as { style: string; description: string; brand: string; category: string; units_sold: number; gross_sales: number; units_returned: number; return_pct: number; velocity: string }[];
}

// Shared sales totals
export async function getSalesTotals(filters: SalesFilters = {}) {
  const b = buildB2cWhere(filters);
  const r = buildReturnWhere(filters);

  const [sales, returns] = await Promise.all([
    pool.query(
      `SELECT
        COUNT(*)::int as total_orders,
        COALESCE(SUM((data->>'Dispatched Quantity')::numeric), 0)::int as total_units,
        COALESCE(SUM((data->>'Total Sale Price')::numeric), 0)::float as gross_sales,
        COALESCE(SUM((data->>'Discount')::numeric), 0)::float as total_discount
      FROM raw_b2c_outward ${b.where}`,
      b.params
    ),
    pool.query(
      `SELECT
        COUNT(*)::int as total_returns,
        COALESCE(SUM((data->>'Forward Unit Sale Price')::numeric * GREATEST((data->>'Quantity')::numeric, 1)), 0)::float as return_value
      FROM raw_return_order ${r.where}`,
      r.params
    ),
  ]);

  const s = sales.rows[0];
  const ret = returns.rows[0];

  return {
    totalOrders: s.total_orders as number,
    totalUnits: s.total_units as number,
    grossSales: s.gross_sales as number,
    totalDiscount: s.total_discount as number,
    totalReturns: ret.total_returns as number,
    returnValue: ret.return_value as number,
    netSales: (s.gross_sales as number) - (ret.return_value as number),
    returnPct: s.total_orders > 0 ? ((ret.total_returns as number) / (s.total_orders as number)) * 100 : 0,
  };
}
