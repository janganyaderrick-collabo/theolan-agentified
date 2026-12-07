// The actions this site shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
//
// The hidden frame has no page, so these reads call the site's public API directly and
// compute the estimate from the same public price table the page's QuotePage uses.
// NOTE: the price table and taxonomy values below mirror frontend/src/data/pricing.js
// and frontend/src/data/taxonomy.js — keep them in step (a later build step can
// generate this file from those sources).

const API_BASE = "https://olan-backend-alsj.onrender.com/api/v1";

const SERVICE_TYPES = [
  { value: "windows", label: "Windows" },
  { value: "doors", label: "Doors" },
  { value: "curtain_wall", label: "Curtain Walls" },
  { value: "partitions", label: "Partitions" },
  { value: "balustrades", label: "Balustrades" },
  { value: "glazing", label: "Glazing" },
  { value: "shower_cubicles", label: "Shower Cubicles" },
  { value: "aluminium_fabrications", label: "Aluminium Fabrications" },
  { value: "stainless_steel_railings", label: "Stainless Steel Railings" },
  { value: "frameless_glass", label: "Frameless Glass & Sunroofs" },
  { value: "gypsum_ceilings", label: "Gypsum Walls & Ceilings" },
  { value: "kitchen_cabinets", label: "Kitchen & Wardrobe Cabinets" },
  { value: "floor_tiling", label: "Floor Tiling" },
];

const CATEGORIES = [
  { value: "windows", label: "Windows" },
  { value: "doors", label: "Doors" },
  { value: "curtain_walls", label: "Curtain Walls" },
  { value: "partitions", label: "Partitions" },
  { value: "balustrades", label: "Balustrades" },
  { value: "shower_cubicles", label: "Shower Cubicles" },
  { value: "stainless_steel_railings", label: "Stainless Steel Railings & Balusters" },
  { value: "frameless_glass", label: "Frameless Glass & Sunroofs" },
  { value: "gypsum_ceilings", label: "Gypsum Walls & Ceilings" },
  { value: "kitchen_cabinets", label: "Kitchen & Wardrobe Cabinets" },
  { value: "floor_tiling", label: "Floor Tiling" },
];

const FINISHES = [
  { value: "mill", label: "Mill Finish" },
  { value: "silver", label: "Silver Anodized" },
  { value: "black", label: "Black Anodized" },
  { value: "champagne", label: "Champagne" },
  { value: "bronze", label: "Bronze" },
  { value: "clear", label: "Clear/Transparent" },
  { value: "brushed", label: "Brushed" },
  { value: "white", label: "White" },
  { value: "wood_effect", label: "Wood Effect" },
  { value: "natural", label: "Natural Finish" },
];

const FINISH_MULTIPLIERS = {
  mill: 1.0,
  silver: 1.05,
  black: 1.15,
  champagne: 1.1,
  bronze: 1.12,
  clear: 1.0,
  brushed: 1.05,
  white: 1.02,
  wood_effect: 1.1,
  natural: 1.0,
};

const PRICE_TABLE = [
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

const BUSINESS = {
  name: "The Olan Alum-int Ltd",
  phone: "+254 712 916 504",
  email: "info@theolanalumint.co.ke",
  address: "Near Umoja 2 basketball court, Embakasi West, Nairobi, Kenya",
  hours: [
    "Monday to Friday: 08:00 - 17:00",
    "Saturday: 08:30 - 13:00",
    "Sunday: closed",
  ],
  estimate_note:
    "Estimates come from the site's public sqm price table. The official price is set after a free site visit.",
};

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`The site's API answered ${response.status}.`);
  }
  return response.json();
}

/**
 * Shares this site's public reads with other agent sites. Only reads are shared;
 * a write, such as a booking, runs in a window on this site, so it is not here.
 */
class BridgeActions {
  /**
   * Every site on the web, for reads that return only what the public site shows:
   * the service list, the public catalogue, the public price table and the open
   * booking calendar. No private or session data is shared.
   */
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.getServicesAction());
    actions.register(BridgeActions.searchProductsAction());
    actions.register(BridgeActions.estimatePriceAction());
    actions.register(BridgeActions.getAvailableSlotsAction());
  }

  static getServicesAction() {
    return {
      name: "get_services",
      description:
        "Read The Olan's booking service types, product categories and finishes with their labels, plus contact details and opening hours. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({
        ok: true,
        services: SERVICE_TYPES,
        categories: CATEGORIES,
        finishes: FINISHES,
        contact: { phone: BUSINESS.phone, email: BUSINESS.email, address: BUSINESS.address, hours: BUSINESS.hours },
      }),
    };
  }

  static searchProductsAction() {
    return {
      name: "search_products",
      description:
        "Search The Olan's public product catalogue by category or finish, and read names, categories, finishes and prices per sqm. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: {
            type: "string",
            enum: CATEGORIES.map((c) => c.value),
            description: "Optional product category to filter by.",
          },
          finish: {
            type: "string",
            enum: FINISHES.map((f) => f.value),
            description: "Optional finish to filter by.",
          },
          page: { type: "integer", minimum: 1, description: "Optional page number." },
        },
      },
      execute: async (args) => {
        const params = new URLSearchParams();
        if (args.category) params.set("category", args.category);
        if (args.finish) params.set("finish", args.finish);
        if (args.page) params.set("page", String(args.page));
        const qs = params.toString();
        const data = await getJson(`${API_BASE}/products${qs ? `?${qs}` : ""}`);
        return { ok: true, ...data };
      },
    };
  }

  static estimatePriceAction() {
    return {
      name: "estimate_price",
      description:
        "Estimate a project price in KES from The Olan's public sqm price table: a product id, width and height in metres, and a finish. An estimate only, never a final price; the official price is set after a free site visit on The Olan's own site. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["product_id", "width_m", "height_m"],
        properties: {
          product_id: {
            type: "string",
            enum: PRICE_TABLE.map((p) => p.id),
            description: "A product id from website_get_services or website_search_products.",
          },
          width_m: { type: "number", minimum: 0.01, maximum: 50, description: "Width in metres." },
          height_m: { type: "number", minimum: 0.01, maximum: 50, description: "Height in metres." },
          finish: {
            type: "string",
            enum: FINISHES.map((f) => f.value),
            description: "Optional finish; the product's default finish is used when left out.",
          },
        },
      },
      execute: async (args) => {
        const product = PRICE_TABLE.find((p) => p.id === args.product_id);
        if (!product) {
          return { ok: false, reason: `Unknown product "${args.product_id}".` };
        }
        const width = Number(args.width_m);
        const height = Number(args.height_m);
        if (!Number.isFinite(width) || width <= 0 || width > 50) {
          return { ok: false, reason: "Width must be a number of metres between 0 and 50." };
        }
        if (!Number.isFinite(height) || height <= 0 || height > 50) {
          return { ok: false, reason: "Height must be a number of metres between 0 and 50." };
        }
        const finish = args.finish || product.default_finish;
        const multiplier = FINISH_MULTIPLIERS[finish];
        if (!multiplier) {
          return { ok: false, reason: `Unknown finish "${finish}".` };
        }
        const area = width * height;
        return {
          ok: true,
          product: product.name,
          area_sqm: Math.round(area * 100) / 100,
          finish: FINISHES.find((f) => f.value === finish)?.label || finish,
          estimate_kes: Math.round(product.base_price_per_sqm_kes * area * multiplier),
          note: BUSINESS.estimate_note,
        };
      },
    };
  }

  static getAvailableSlotsAction() {
    return {
      name: "get_available_slots",
      description:
        "Read The Olan's site-visit booking calendar: which dates and times are still open over a date range (defaults to the next 30 days). Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          start_date: { type: "string", format: "date", description: "Optional first day, YYYY-MM-DD." },
          end_date: { type: "string", format: "date", description: "Optional last day, YYYY-MM-DD." },
        },
      },
      execute: async (args = {}) => {
        const start = args.start_date || new Date().toISOString().split("T")[0];
        let end = args.end_date;
        if (!end) {
          const d = new Date(start);
          d.setDate(d.getDate() + 30);
          end = d.toISOString().split("T")[0];
        }
        const data = await getJson(
          `${API_BASE}/bookings/available-slots?start_date=${encodeURIComponent(start)}&end_date=${encodeURIComponent(end)}`,
        );
        return { ok: true, ...data };
      },
    };
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
