# BCBR Process — Brand-Channel Buying Report

Source: `BCBR_Process.docx`

## Inputs

### 1. Order Status Report (raw_order_status)
| Column | Field | Description |
|--------|-------|-------------|
| L | Sales Channel | Platform (Myntra, Nykaa, Amazon, etc.) |
| AY | Order Quantity | Quantity ordered |
| BV | Order MRP Amount | Total MRP value |
| BW | Order Amount | Actual order value after discount |
| BX | Discount | Discount applied |

Filter: `Brand = "XXX"` (if brand column exists)

### 2. Open Inventory Exposure Report (raw_channel_inventory)
| Column | Field | Description |
|--------|-------|-------------|
| V | Brand | Brand name |
| D | Exposed Inventory | Total inventory exposed for sale |

## Channel Normalisation

Apply before any grouping/aggregation:

| Raw Channel Name | Normalised To |
|-----------------|---------------|
| Nykaa Man | Nykaa |
| Nykaa Piqit | Nykaa |

Applies to BOTH Order Status Report (Sales Channel) AND Open Inventory Exposure Report.

## Calculations (per Normalised Sales Channel)

### BR Quantity
```
BR Qty = SUM(Order Quantity) grouped by normalised Sales Channel
```

### BR Revenue (in Lakhs)
```
BR Revenue = SUM(Order Amount) / 100,000
```

### Markdown Percentage (MD%)
```
MD% = 1 - (SUM(Order Amount) / SUM(Order MRP Amount))
```

### Open Inventory Exposed
```
Open Inventory Exposed = Exposed Inventory for Brand XXX on that normalised channel
```

### ROS/Day (Rate of Sale)
```
ROS/Day = BR Qty / Open Inventory Exposed
```
If Open Inventory Exposed = 0, display "N/A".

## Output

### Channel-Level Table
One row per normalised channel (dynamic from data):

| Channel | Open Inventory Exposed | BR Qty | BR Revenue (Rs. Lakhs) | MD% | ROS/Day |
|---------|----------------------|--------|----------------------|-----|---------|
| Myntra | — | — | — | — | — |
| Nykaa | — | — | — | — | — |
| Amazon | — | — | — | — | — |
| Ajio | — | — | — | — | — |
| Flipkart | — | — | — | — | — |
| ... | — | — | — | — | — |
| **Brand Total** | — | SUM | SUM/100,000 | Weighted | — |

### Brand Total Summary
| Metric | Formula |
|--------|---------|
| Total BR Quantity | SUM(BR Qty) across all channels |
| Total BR Revenue | SUM(Order Amount) across all channels / 100,000 |
| Total MD% | 1 - (Total Order Amount / Total MRP Amount) |
| ASP | Total Order Amount / Total Order Quantity |
