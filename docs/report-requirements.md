# Report Requirements — Raw Data from Excel

Source: `Report Requirements.xlsx`

## Report Matrix

| S.No | Report Type | Brand | Data Source | Input Files | Date Range | Hosting | Surface | Data Source Type | Access | Trigger | Update Mode | Frequency | Complexity |
|------|------------|-------|-------------|-------------|------------|---------|---------|-----------------|--------|---------|-------------|-----------|------------|
| 1 | BCBR | — | Increff | Channel Inventory Exposure Summary (CIMS), Order Status Report Detail (OMS) | - / 1 day | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Daily | Low |
| 2 | Sales MIS + Brand Overview | — | Increff + Internal | B2C Outward SKU Wise Report (OMS), Return Order Report (OMS), Category Master | MTD | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Weekly | Low |
| 3 | Sales/Returns | — | Increff + Internal | B2C Outward SKU Wise Report (OMS), Return Order Report (OMS), Category Master | 7 Days | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Weekly | Medium |
| 4 | Returns Type/City | — | Increff | Return Order Report (OMS) | MTD | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Monthly | Low |
| 5 | State-wise Return Summary | — | Increff | Return Order Report (OMS) | MTD | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Monthly | Low |
| 6 | Return Reasons | — | Increff | Return Order Report (OMS) | MTD | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Monthly | Low |
| 7 | Net Sales Summary | — | Increff | B2C Outward SKU Wise Report (OMS), Return Order Report (OMS) | MTD + YTD | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Weekly | Low |
| 8 | Catalog Status | All brands | Increff + Myntra + Flipkart + Amazon + Nykaa + Tatacliq + Ajio | VMS Vendor Inventory (OMS), marketplace exports | - | User Login / Seller Portal Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Weekly | Low |
| 9 | Discount/Pricing Files | All brands | Internal + all marketplaces | Internal Format, marketplace exports | - | Email / Seller Portal Login | Dashboard | Flexible | Private | Manual | Wipe & Replace | Irregular | High |
| 10 | Buy Plans | — | Email/Internal | Internal Format, Category Master | - | Email | Chatbot/Dashboard | Flexible | Private | Manual | Wipe & Replace | Irregular | High |
| 11 | Velocity Matrix | — | Increff | B2C Outward SKU Wise Report (OMS), Return Order Report (OMS) | 3 Months | User Login | Dashboard | Rigid | Private | Manual | Wipe & Replace | Weekly | Low |

## Catalog Status — Brand × Marketplace Breakdown

| Brand | Marketplace | Source |
|-------|------------|--------|
| GAP | Myntra | Seller Portal Login |
| GAP | Flipkart | Seller Portal Login |
| GAP | Amazon | Seller Portal Login |
| GAP | Nykaa | Seller Portal Login |
| GAP | Tatacliq | Seller Portal Login |
| GAP | Ajio | Seller Portal Login |
| Reliance Trends | Flipkart | Seller Portal Login |
| John Players | Myntra | Seller Portal Login |
| Lee Cooper | Myntra | Seller Portal Login |
| Performax | Myntra | Seller Portal Login |

## Discount/Pricing — Same brand × marketplace matrix as Catalog Status

## Common Properties Across All Reports

- **Access:** Private (invite-only)
- **Trigger:** Manual (no automated jobs)
- **Update Mode:** Wipe & Replace (no incremental)
- **All data delivered via email as ZIP/CSV attachments**

## Input File → Report Mapping

| Input File | Reports Using It |
|-----------|-----------------|
| B2C Outward SKU Wise Report (OMS) | 2, 3, 7, 11 |
| Return Order Report (OMS) | 2, 3, 4, 5, 6, 7, 11 |
| Channel Inventory Exposure Summary (CIMS) | 1 |
| Order Status Report Detail (OMS) | 1 |
| VMS Vendor Inventory (OMS) | 8 |
| Category Master (Internal) | 2, 3, 10 |
| Discount/Pricing Internal Format | 9 |
| Buy Plans Internal Format | 10 |
| Marketplace Catalog/Pricing exports | 8, 9 |
