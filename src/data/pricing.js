// Pricing data for the instant estimate. Mirrors the LOCAL_PRODUCTS table and
// the FINISHES multipliers in src/pages/QuotePage.jsx (kept in step with them).
// The agent's estimate_price action uses this table; the official price is set
// by the team after a site visit.

export const PRICE_TABLE = [
  { id: "balustrade-horizontal-bars", name: "Horizontal Bar Balustrade", category: "balustrades", base_price_per_sqm_kes: 8500, default_finish: "bronze" },
  { id: "balustrade-frameless", name: "Frameless Glass Balustrade", category: "balustrades", base_price_per_sqm_kes: 12000, default_finish: "clear" },
  { id: "balustrade-post-system", name: "Post-System Balustrade", category: "balustrades", base_price_per_sqm_kes: 6500, default_finish: "silver" },
  { id: "balustrade-juliet", name: "Juliet Balcony Gate", category: "balustrades", base_price_per_sqm_kes: 9500, default_finish: "black" },
  { id: "curtain-wall-spider", name: "Spider Curtain Wall System", category: "curtain_walls", base_price_per_sqm_kes: 14500, default_finish: "silver" },
  { id: "curtain-wall-stick", name: "Stick Curtain Wall System", category: "curtain_walls", base_price_per_sqm_kes: 11000, default_finish: "white" },
  { id: "curtain-wall-structural", name: "Structural Glazing Facade", category: "curtain_walls", base_price_per_sqm_kes: 18000, default_finish: "silver" },
  { id: "door-french-double", name: "French Double Door", category: "doors", base_price_per_sqm_kes: 14000, default_finish: "champagne" },
  { id: "door-hinged-single", name: "Hinged Aluminium Door", category: "doors", base_price_per_sqm_kes: 7500, default_finish: "black" },
  { id: "door-sliding-2panel", name: "Sliding 2-Panel Door", category: "doors", base_price_per_sqm_kes: 9000, default_finish: "silver" },
  { id: "door-sliding-3panel", name: "Sliding 3-Panel Door", category: "doors", base_price_per_sqm_kes: 11000, default_finish: "bronze" },
  { id: "partition-glass-frameless", name: "Frameless Glass Partition", category: "partitions", base_price_per_sqm_kes: 10500, default_finish: "clear" },
  { id: "railings-stainless-steel", name: "Stainless Steel Railings", category: "stainless_steel_railings", base_price_per_sqm_kes: 13500, default_finish: "brushed" },
  { id: "glass-sunroof-pergola", name: "Frameless Glass Sunroof", category: "frameless_glass", base_price_per_sqm_kes: 16500, default_finish: "clear" },
  { id: "gypsum-ceiling-led", name: "Gypsum Ceiling with LED", category: "gypsum_ceilings", base_price_per_sqm_kes: 6800, default_finish: "white" },
  { id: "gypsum-wall-partition", name: "Gypsum Wall Partition", category: "gypsum_ceilings", base_price_per_sqm_kes: 5500, default_finish: "white" },
  { id: "cabinetry-kitchen-wardrobe", name: "Kitchen & Wardrobe Cabinets", category: "kitchen_cabinets", base_price_per_sqm_kes: 22000, default_finish: "wood_effect" },
  { id: "floor-tiling-porcelain", name: "Floor Tiling Installation", category: "floor_tiling", base_price_per_sqm_kes: 9500, default_finish: "natural" },
];

export const FINISH_MULTIPLIERS = [
  { value: "mill", label: "Mill Finish", multiplier: 1.0 },
  { value: "silver", label: "Silver Anodized", multiplier: 1.05 },
  { value: "black", label: "Black Anodized", multiplier: 1.15 },
  { value: "champagne", label: "Champagne", multiplier: 1.1 },
  { value: "bronze", label: "Bronze", multiplier: 1.12 },
  { value: "clear", label: "Clear/Transparent", multiplier: 1.0 },
  { value: "brushed", label: "Brushed", multiplier: 1.05 },
  { value: "white", label: "White", multiplier: 1.02 },
  { value: "wood_effect", label: "Wood Effect", multiplier: 1.1 },
  { value: "natural", label: "Natural Finish", multiplier: 1.0 },
];

export const priceProductIds = () => PRICE_TABLE.map((p) => p.id);

export const priceFinishValues = () => FINISH_MULTIPLIERS.map((f) => f.value);
