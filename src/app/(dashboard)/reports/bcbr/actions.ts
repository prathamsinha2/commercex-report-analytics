"use server";

import { pool } from "@/lib/db";

// Channel normalisation mapping
const CHANNEL_NORMALISATION: Record<string, string> = {
  "NYKAA MAN": "NYKAA",
  "NYKAA_PIQIT_STREAMOID": "NYKAA",
  "NYKAA PIQIT": "NYKAA",
  "GAP_GOFYND_GAPIN": "GOFYND",
};

function normaliseChannel(raw: string): string {
  const upper = (raw || "").toUpperCase().trim();
  return CHANNEL_NORMALISATION[upper] || upper;
}

// ── Types ──────────────────────────────────────────────

export interface ChannelMetrics {
  openInventory: number;
  brQty: number;
  brRevenue: number;
  mdPct: number;
  rosPerDay: number | null;
}

export interface DailyRow {
  date: string;
  channels: Record<string, ChannelMetrics>;
  total: {
    brQty: number;
    brRevenue: number;
    mdPct: number;
    asp: number;
  };
}

export interface ChannelTotals {
  channel: string;
  openInventory: number;
  brQty: number;
  brRevenue: number;
  mdPct: number;
  rosPerDay: number | null;
  asp: number;
}

export interface BCBRData {
  dailyRows: DailyRow[];
  channelTotals: ChannelTotals[];
  channels: string[];
  grandTotal: {
    brQty: number;
    brRevenue: number;
    mdPct: number;
    asp: number;
  };
  brands: string[];
}

// ── Main query ─────────────────────────────────────────

export async function fetchBCBR(
  brand?: string,
  dateFrom?: string,
  dateTo?: string
): Promise<BCBRData> {
  // Get available brands
  const brandsResult = await pool.query(
    `SELECT DISTINCT data->>'Brand' as brand FROM raw_order_status WHERE data->>'Brand' IS NOT NULL ORDER BY 1`
  );
  const brands = brandsResult.rows.map((r) => r.brand as string);

  // Build dynamic conditions and params
  const conditions: string[] = [
    `NULLIF(data->>'Channel Order Time', '') IS NOT NULL`,
  ];
  const params: string[] = [];
  let paramIdx = 1;

  if (brand) {
    conditions.push(`data->>'Brand' = $${paramIdx++}`);
    params.push(brand);
  }
  if (dateFrom) {
    conditions.push(`(data->>'Channel Order Time')::date >= $${paramIdx++}::date`);
    params.push(dateFrom);
  }
  if (dateTo) {
    conditions.push(`(data->>'Channel Order Time')::date <= $${paramIdx++}::date`);
    params.push(dateTo);
  }

  const whereClause = conditions.join(" AND ");

  // Daily orders by channel
  const ordersResult = await pool.query(
    `SELECT
      (data->>'Channel Order Time')::date as order_date,
      data->>'Sales Channel' as channel,
      COALESCE(SUM((data->>'Order Qty')::numeric), 0)::float as order_qty,
      COALESCE(SUM((data->>'Order MRP Amount')::numeric), 0)::float as order_mrp,
      COALESCE(SUM((data->>'Order Amount')::numeric), 0)::float as order_amount
    FROM raw_order_status
    WHERE ${whereClause}
    GROUP BY 1, 2
    ORDER BY 1`,
    params
  );

  // Channel inventory (latest snapshot — not date-based), filtered by brand
  const inventoryBrandCondition = brand
    ? `WHERE data->>'Brand' = $1`
    : "";
  const inventoryResult = await pool.query(
    `SELECT
      data->>'Sales Channel' as channel,
      COALESCE(SUM((data->>'Total Exposed Qty')::numeric), 0)::float as exposed_qty
    FROM raw_channel_inventory
    ${inventoryBrandCondition}
    GROUP BY data->>'Sales Channel'`,
    brand ? [brand] : []
  );

  // Normalise inventory
  const inventoryMap = new Map<string, number>();
  for (const row of inventoryResult.rows) {
    const norm = normaliseChannel(row.channel);
    inventoryMap.set(norm, (inventoryMap.get(norm) || 0) + row.exposed_qty);
  }

  // Build daily rows
  const dateChannelMap = new Map<
    string,
    Map<string, { qty: number; mrp: number; amt: number }>
  >();
  const allChannels = new Set<string>();

  for (const row of ordersResult.rows) {
    const date = String(row.order_date);
    const channel = normaliseChannel(row.channel);
    allChannels.add(channel);

    if (!dateChannelMap.has(date)) dateChannelMap.set(date, new Map());
    const dayMap = dateChannelMap.get(date)!;
    const existing = dayMap.get(channel) || { qty: 0, mrp: 0, amt: 0 };
    existing.qty += row.order_qty;
    existing.mrp += row.order_mrp;
    existing.amt += row.order_amount;
    dayMap.set(channel, existing);
  }

  const channels = [...allChannels].sort();

  // Build daily rows
  const dailyRows: DailyRow[] = [];
  // Accumulators for channel totals
  const channelAccum = new Map<
    string,
    { qty: number; mrp: number; amt: number }
  >();

  for (const [date, dayMap] of [...dateChannelMap.entries()].sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())) {
    const channelMetrics: Record<string, ChannelMetrics> = {};
    let dayQty = 0;
    let dayMrp = 0;
    let dayAmt = 0;

    for (const ch of channels) {
      const d = dayMap.get(ch) || { qty: 0, mrp: 0, amt: 0 };
      const inv = inventoryMap.get(ch) || 0;

      channelMetrics[ch] = {
        openInventory: inv,
        brQty: d.qty,
        brRevenue: d.amt / 100000,
        mdPct: d.mrp > 0 ? 1 - d.amt / d.mrp : 0,
        rosPerDay: inv > 0 ? d.qty / inv : null,
      };

      dayQty += d.qty;
      dayMrp += d.mrp;
      dayAmt += d.amt;

      // Accumulate for channel totals
      const acc = channelAccum.get(ch) || { qty: 0, mrp: 0, amt: 0 };
      acc.qty += d.qty;
      acc.mrp += d.mrp;
      acc.amt += d.amt;
      channelAccum.set(ch, acc);
    }

    dailyRows.push({
      date,
      channels: channelMetrics,
      total: {
        brQty: dayQty,
        brRevenue: dayAmt / 100000,
        mdPct: dayMrp > 0 ? 1 - dayAmt / dayMrp : 0,
        asp: dayQty > 0 ? dayAmt / dayQty : 0,
      },
    });
  }

  // Channel totals
  const channelTotals: ChannelTotals[] = channels.map((ch) => {
    const acc = channelAccum.get(ch) || { qty: 0, mrp: 0, amt: 0 };
    const inv = inventoryMap.get(ch) || 0;
    return {
      channel: ch,
      openInventory: inv,
      brQty: acc.qty,
      brRevenue: acc.amt / 100000,
      mdPct: acc.mrp > 0 ? 1 - acc.amt / acc.mrp : 0,
      rosPerDay: inv > 0 ? acc.qty / inv : null,
      asp: acc.qty > 0 ? acc.amt / acc.qty : 0,
    };
  });

  // Grand total
  let gQty = 0,
    gMrp = 0,
    gAmt = 0;
  for (const acc of channelAccum.values()) {
    gQty += acc.qty;
    gMrp += acc.mrp;
    gAmt += acc.amt;
  }

  return {
    dailyRows,
    channelTotals,
    channels,
    grandTotal: {
      brQty: gQty,
      brRevenue: gAmt / 100000,
      mdPct: gMrp > 0 ? 1 - gAmt / gMrp : 0,
      asp: gQty > 0 ? gAmt / gQty : 0,
    },
    brands,
  };
}
