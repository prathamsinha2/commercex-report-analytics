import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ── System Tables ──────────────────────────────────────

export const gmailCredentials = pgTable("gmail_credentials", {
  id: serial("id").primaryKey(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedBy: text("updated_by"),
});

export const processedEmails = pgTable("processed_emails", {
  id: serial("id").primaryKey(),
  msgId: text("msg_id").notNull().unique(),
  subject: text("subject"),
  sender: text("sender"),
  fileType: text("file_type"),
  processedAt: timestamp("processed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  filesExtracted: integer("files_extracted").default(0),
  rowsImported: integer("rows_imported").default(0),
  importedBy: text("imported_by"),
});

export const importLog = pgTable("import_log", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // "email" | "upload"
  fileType: text("file_type").notNull(),
  fileName: text("file_name"),
  brand: text("brand"),
  marketplace: text("marketplace"),
  rowsImported: integer("rows_imported").default(0),
  importedBy: text("imported_by"),
  importedAt: timestamp("imported_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  emailMsgId: text("email_msg_id"),
});

// ── Raw Data Tables ────────────────────────────────────
// Each row's CSV data is stored as JSONB for flexibility.
// Report views query with data->>'Column Name'.

function rawTable(name: string, hasMarketplace = false) {
  const cols = {
    id: serial("id").primaryKey(),
    data: jsonb("data").notNull(),
    _brand: text("_brand"),
    _contentHash: text("_content_hash"),
    _importedAt: timestamp("_imported_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    _sourceEmailId: text("_source_email_id"),
    ...(hasMarketplace ? { _marketplace: text("_marketplace") } : {}),
  };
  return pgTable(name, cols, (table) => [
    uniqueIndex(`${name}_content_hash_idx`).on(table._contentHash),
  ]);
}

export const rawB2cOutward = rawTable("raw_b2c_outward");
export const rawReturnOrder = rawTable("raw_return_order");
export const rawChannelInventory = rawTable("raw_channel_inventory");
export const rawOrderStatus = rawTable("raw_order_status");
export const rawVmsVendorInventory = rawTable("raw_vms_vendor_inventory");
export const rawCategoryMaster = rawTable("raw_category_master");
export const rawDiscountPricing = rawTable("raw_discount_pricing", true);
export const rawBuyPlans = rawTable("raw_buy_plans");
export const rawMarketplaceCatalog = rawTable("raw_marketplace_catalog", true);

// ── File type → table mapping ──────────────────────────

export const FILE_TYPE_CONFIG = {
  "b2c_outward": {
    label: "B2C Outward SKU Wise Report",
    table: "raw_b2c_outward",
    subjectPattern: /b2c[\s_-]*outward/i,
    importMode: "replace" as const,
  },
  "return_order": {
    label: "Return Order Report",
    table: "raw_return_order",
    subjectPattern: /return[\s_-]*order/i,
    importMode: "replace" as const,
  },
  "channel_inventory": {
    label: "Channel Inventory Exposure Summary",
    table: "raw_channel_inventory",
    subjectPattern: /channel[\s_-]*inventory/i,
    importMode: "replace" as const,
  },
  "order_status": {
    label: "Order Status Report Detail",
    table: "raw_order_status",
    subjectPattern: /order[\s_-]*status/i,
    importMode: "append" as const,
  },
  "vms_vendor_inventory": {
    label: "VMS Vendor Inventory",
    table: "raw_vms_vendor_inventory",
    subjectPattern: /v(ms|endor)[\s_-]*inventory/i,
    importMode: "replace" as const,
  },
  "category_master": {
    label: "Category Master",
    table: "raw_category_master",
    subjectPattern: /category[\s_-]*master/i,
    importMode: "replace" as const,
  },
  "discount_pricing": {
    label: "Discount/Pricing",
    table: "raw_discount_pricing",
    subjectPattern: /discount|pricing/i,
    importMode: "replace" as const,
  },
  "buy_plans": {
    label: "Buy Plans",
    table: "raw_buy_plans",
    subjectPattern: /buy[\s_-]*plan/i,
    importMode: "replace" as const,
  },
  "marketplace_catalog": {
    label: "Marketplace Catalog",
    table: "raw_marketplace_catalog",
    subjectPattern: /catalog/i,
    importMode: "replace" as const,
  },
} as const;

export type FileType = keyof typeof FILE_TYPE_CONFIG;
