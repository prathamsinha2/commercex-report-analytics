# Database Schema — Actual CSV Columns

Data from the actual Increff reports imported into PostgreSQL.

## B2C Outward SKU Wise Report (34,696 rows)

Table: `raw_b2c_outward`

| Column | Notes |
|--------|-------|
| Client Name | e.g. "PIQIT PLATFORMS PRIVATE LIMITED - GAP" |
| Fulfillment Location Name | |
| Fulfillment Location City | |
| Channel Order ID | |
| System Order ID | |
| System Sub Order ID | |
| Channel Parent Order ID | |
| Order QC Status | |
| Order Type | |
| Channel Invoice No | |
| System Invoice No | |
| IRN Number | |
| System Invoice Line Item ID | |
| Channel Invoice Time | timestamp |
| Sales Channel | marketplace name |
| Global SKU ID | |
| Client SKU ID / EAN | |
| Barcode | |
| Child Client SKU IDs / EANs | |
| Bundled SKU | YES/NO |
| SKU Description | |
| Style | |
| Brand | e.g. "Gap" |
| Size | |
| Colour | |
| Category | e.g. "Mens casuals" |
| MRP | numeric |
| SKU Length | numeric |
| SKU Breadth | numeric |
| SKU Height | numeric |
| SKU Weight | numeric |
| SO Quantity | integer |
| Dispatched Quantity | integer |
| Payment Type | |
| Unit Base Price | numeric |
| Unit Tax | numeric |
| Unit Sale Price | numeric |
| Total Base Price | numeric |
| Total Tax | numeric |
| Total Sale Price | numeric |
| IGST Rate | numeric (often null) |
| CGST Rate | numeric (often null) |
| SGST Rate | numeric (often null) |
| Discount | numeric |
| Shipping Charge | numeric |
| HSN Code | |
| Outward AWB No | |
| Transporter | |
| Customer City | |
| Customer State | |
| Customer pin | |
| Customer Billing Pin | |
| Order Status | |
| System Shipment ID | |
| External Shipment ID | |
| System Manifest ID | |
| System Handover ID | |
| System Order Time | timestamp |
| Channel Order Time | timestamp |
| SLA Time | timestamp |
| Packed / Shipment Closed Time | timestamp |
| Manifest Time | timestamp |
| Handover Time | timestamp |
| Manifested within 24 hours | |
| SLA Breach | |
| Shipment Status | |
| Shipment Status Updated Time | timestamp |
| Delivered At | timestamp |
| Order Remarks | |
| Forward Order Code | |
| Payment Method | |

**Key columns for reports:**
- Sales: `Total Sale Price`, `Total Base Price`, `Total Tax`, `Discount`, `Dispatched Quantity`
- Dimensions: `Brand`, `Category`, `Sales Channel`, `Customer State`, `Customer City`
- Time: `Channel Order Time`, `Delivered At`

---

## Return Order Report (9,091 rows)

Table: `raw_return_order`

| Column | Notes |
|--------|-------|
| Client Name | |
| Fulfillment Location Name | |
| Fulfilment Location City | note: typo in source "Fulfilment" |
| Forward Fulfillment Location Name | |
| Channel Order ID | |
| Channel Parent Order ID | |
| Channel Sub Order ID | |
| Channel Return ID | |
| Channel Return Item ID | |
| System Return Order ID | |
| System Return Order Item ID | |
| Return Order Type | |
| Return Order Status | |
| Sales Channel | |
| Channel Return Order Status | |
| Return Order Item Status | |
| Return Processed WITHOUT Expectation (Y/N) | |
| Return Order Item Processed Timestamp | |
| Excess Return (Y/N) | |
| Is Uploaded (Y/N) | |
| Video Capture | |
| Return Gate Entry ID | |
| Return Gate Entry Item ID | |
| Return Gate Entry Item Status | |
| Return Gate Entry AWB | |
| Return Gate Entry Tracking ID | |
| Return Order Tracking ID | |
| QC Reason | |
| Return Order Item QC Status | |
| Global SKU ID | |
| Client SKU ID / EAN | |
| Bundled SKU (Y/N) | |
| Item ID | |
| External Item Code | |
| External Serial Code | |
| Item Current QC Reason | |
| Return Order Created Timestamp | timestamp |
| Return Gate Entry Created Timestamp | timestamp |
| Return Order Delivery Timestamp | timestamp |
| Return Order Updated Timestamp | timestamp |
| Return Order Item Status Updated Timestamp | timestamp |
| Item Inwarded Timestamp | timestamp |
| Putaway Status | |
| Putaway Time | timestamp |
| Table ID | |
| Return Gate Entry Transporter | |
| Return Order Transporter | |
| Uploaded Channel Order ID | |
| Bundled Parent Return Order Item ID | |
| Forward Channel Order Timestamp | timestamp |
| Forward Invoice Creation Timestamp | timestamp |
| Forward Handover Timestamp | timestamp |
| Forward Channel Invoice Number | |
| Forward System Invoice Number | |
| Forward System Invoice Line Item ID | |
| Forward Order ID | |
| Forward Sub Order ID | |
| Forward AWB Number | |
| Forward Transporter | |
| Forward Payment Type | |
| Forward Unit Base Price | numeric |
| Forward Unit Tax | numeric |
| Forward Unit Sale Price | numeric |
| IGST Rate (%) | numeric |
| CGST Rate (%) | numeric |
| SGST Rate (%) | numeric |
| Internal Batch ID | |
| External Batch ID | |
| Manifacturing Date | note: typo in source "Manifacturing" |
| Expiry Date | |
| Customer City | |
| Customer State | |
| Customer Pin Code | |
| Reason for Return | key column for Report 6 |
| Return Order Item Remarks | |
| Final Resolution | |
| Quantity | integer |

**Key columns for reports:**
- Returns: `Forward Unit Sale Price`, `Quantity`, `Return Order Type`
- Dimensions: `Sales Channel`, `Customer State`, `Customer City`, `Reason for Return`, `QC Reason`
- Time: `Return Order Created Timestamp`, `Return Order Delivery Timestamp`

---

## Metadata Columns (added during import)

All raw tables will have these additional columns:

| Column | Type | Purpose |
|--------|------|---------|
| `_brand` | TEXT | Brand identifier (GAP, Reliance Trends, etc.) |
| `_marketplace` | TEXT | Marketplace (where applicable) |
| `_imported_at` | TIMESTAMPTZ | When this data was imported |
| `_source_email_id` | TEXT | Gmail message ID (for traceability) |
