// The page object the agent runtime's actions call. It wraps the same service
// functions the site's own pages use, so the assistant and the manual UI share
// one set of business rules. Exposed as window.App.page in main.jsx.
//
// Every operation returns {ok: false, reason} when it refuses input, before
// changing anything. It throws only on unexpected failures, which the runtime
// reports as "unknown".
import {
  productApi,
  bookingApi,
  contactApi,
  orderApi,
  getAccessToken,
} from "./services/api.js";
import { CATEGORIES, FINISHES, SERVICE_TYPES } from "./data/taxonomy.js";
import {
  PRICE_TABLE,
  FINISH_MULTIPLIERS,
  priceProductIds,
  priceFinishValues,
} from "./data/pricing.js";

// Facts about the business, as the page's LocalBusiness structured data holds
// them. The agent reads these here; they are not copied into its instructions.
const BUSINESS = {
  name: "The Olan Alum-int Ltd",
  slogan: "Dream, create, live and inspire",
  description:
    "Aluminium, glass and interior solutions in Nairobi, Kenya: windows, doors, curtain walls, partitions, balustrades, shower cubicles, frameless glass and sunroofs, gypsum walls and ceilings, kitchen and wardrobe cabinets, stainless steel railings and floor tiling.",
  phone: "+254 712 916 504",
  email: "info@theolanalumint.co.ke",
  address: "Near Umoja 2 basketball court, Embakasi West, Nairobi, Kenya",
  area_served: "Nairobi",
  founded: "2018",
  hours: [
    "Monday to Friday: 08:00 - 17:00",
    "Saturday: 08:30 - 13:00",
    "Sunday: closed",
  ],
  estimate_note:
    "Estimates come from the site's public sqm price table. The official price is set after a free site visit.",
};

const SERVICE_VALUES = SERVICE_TYPES.map((s) => s.value);
const CATEGORY_VALUES = CATEGORIES.map((c) => c.value);
const PROPERTY_TYPES = ["residential", "commercial", "industrial"];

function labelFor(list, value) {
  const hit = list.find((x) => x.value === value);
  return hit ? hit.label : value;
}

function requireLogin() {
  if (!getAccessToken()) {
    return {
      ok: false,
      reason:
        "You are not logged in on this site. Please log in first (top right), then ask again.",
    };
  }
  return { ok: true };
}

export const pageApi = {
  // ---------- reads ----------

  priceProductIds,
  priceFinishValues,

  getState() {
    return {
      business: BUSINESS,
      services: SERVICE_TYPES,
      product_categories: CATEGORIES,
      finishes: FINISHES,
      logged_in: !!getAccessToken(),
      page: typeof location !== "undefined" ? location.pathname : "/",
      cannot_do: [
        "take payments or deposits",
        "place orders",
        "change or cancel bookings",
        "give discounts or guaranteed final prices",
        "change account details",
      ],
    };
  },

  getServices() {
    return { ok: true, services: SERVICE_TYPES, categories: CATEGORIES };
  },

  async searchProducts(args = {}) {
    const params = {};
    if (args.category) {
      if (!CATEGORY_VALUES.includes(args.category)) {
        return { ok: false, reason: `Unknown category "${args.category}".` };
      }
      params.category = args.category;
    }
    if (args.finish) {
      if (!priceFinishValues().includes(args.finish)) {
        return { ok: false, reason: `Unknown finish "${args.finish}".` };
      }
      params.finish = args.finish;
    }
    if (args.page) params.page = args.page;
    try {
      const res = await productApi.list(params);
      return { ok: true, ...res.data };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.message ||
          "The products list could not be reached right now.",
      };
    }
  },

  async getGallery(args = {}) {
    const params = {};
    if (args.category) {
      if (!CATEGORY_VALUES.includes(args.category)) {
        return { ok: false, reason: `Unknown category "${args.category}".` };
      }
      params.category = args.category;
    }
    try {
      const res = await productApi.getGallery(params);
      return { ok: true, ...res.data };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.message ||
          "The gallery could not be reached right now.",
      };
    }
  },

  estimatePrice(args = {}) {
    const product = PRICE_TABLE.find((p) => p.id === args.product_id);
    if (!product) {
      return {
        ok: false,
        reason: `Unknown product "${args.product_id}". Pick one of: ${priceProductIds().join(", ")}.`,
      };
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
    const finishRow = FINISH_MULTIPLIERS.find((f) => f.value === finish);
    if (!finishRow) {
      return { ok: false, reason: `Unknown finish "${finish}".` };
    }
    const area = width * height;
    const estimate = Math.round(
      product.base_price_per_sqm_kes * area * finishRow.multiplier,
    );
    return {
      ok: true,
      product: product.name,
      category: product.category,
      width_m: width,
      height_m: height,
      area_sqm: Math.round(area * 100) / 100,
      finish: finishRow.label,
      estimate_kes: estimate,
      note: BUSINESS.estimate_note,
    };
  },

  async getAvailableSlots(args = {}) {
    const start = args.start_date || new Date().toISOString().split("T")[0];
    let end = args.end_date;
    if (!end) {
      const d = new Date(start);
      d.setDate(d.getDate() + 30);
      end = d.toISOString().split("T")[0];
    }
    try {
      const res = await bookingApi.getAvailableSlots({
        start_date: start,
        end_date: end,
      });
      return { ok: true, ...res.data };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.message ||
          "The booking calendar could not be reached right now.",
      };
    }
  },

  // ---------- own bookings and orders (session-scoped) ----------

  async getMyBookings() {
    const auth = requireLogin();
    if (!auth.ok) return auth;
    try {
      const res = await bookingApi.list();
      return { ok: true, ...res.data };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.message ||
          "Your bookings could not be read right now.",
      };
    }
  },

  async getMyOrders() {
    const auth = requireLogin();
    if (!auth.ok) return auth;
    try {
      const res = await orderApi.list();
      return { ok: true, ...res.data };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.message ||
          "Your orders could not be read right now.",
      };
    }
  },

  // ---------- writes and irreversible operations ----------

  // Read-only pre-check for a site-visit booking. The confirmation dialog and
  // bookSiteVisit both use it.
  async checkBooking(args = {}) {
    const auth = requireLogin();
    if (!auth.ok) return auth;
    if (!SERVICE_VALUES.includes(args.service_type)) {
      return {
        ok: false,
        reason: `Service type must be one of: ${SERVICE_VALUES.join(", ")}.`,
      };
    }
    const location = String(args.location || "").trim();
    if (location.length < 3) {
      return { ok: false, reason: "Location is required (min 3 characters)." };
    }
    const when = new Date(args.scheduled_at);
    if (Number.isNaN(when.getTime())) {
      return { ok: false, reason: "scheduled_at must be a valid date and time." };
    }
    if (when.getTime() <= Date.now()) {
      return { ok: false, reason: "The visit must be in the future." };
    }
    // Confirm the slot still exists on the site's own calendar. The API returns
    // groups of {date, slots:[{start_time, end_time}]}, so compare on start_time;
    // plain strings are also accepted for robustness.
    const day = String(args.scheduled_at).slice(0, 10);
    const slots = await this.getAvailableSlots({ start_date: day, end_date: day });
    let slotOk = false;
    if (slots.ok && Array.isArray(slots.data)) {
      for (const group of slots.data) {
        if (group?.date === day && Array.isArray(group?.slots)) {
          slotOk = group.slots.some((s) => {
            const slotStr =
              typeof s === "string" ? s : s?.start_time ?? s?.time ?? s?.slot;
            return (
              String(slotStr) === String(args.scheduled_at) ||
              String(args.scheduled_at).includes(String(slotStr))
            );
          });
        }
      }
    }
    if (slots.ok && !slotOk) {
      return {
        ok: false,
        reason: "That time is no longer on the booking calendar. Pick another slot.",
      };
    }
    return {
      ok: true,
      service: labelFor(SERVICE_TYPES, args.service_type),
      when: args.scheduled_at,
      location,
      contact_via: labelFor(
        [{ value: "sms", label: "SMS" }, { value: "email", label: "Email" }],
        args.contact_method || "email",
      ),
      logged_in_as: "the account on this site",
    };
  },

  async bookSiteVisit(args = {}) {
    const check = await this.checkBooking(args);
    if (!check.ok) return check;
    try {
      const res = await bookingApi.create({
        service_type: args.service_type,
        property_type: PROPERTY_TYPES.includes(args.property_type)
          ? args.property_type
          : "residential",
        location: String(args.location).trim(),
        scheduled_at: args.scheduled_at,
        contact_method: ["sms", "email"].includes(args.contact_method)
          ? args.contact_method
          : "email",
        notes: args.notes || undefined,
      });
      return {
        ok: true,
        reference_number:
          res?.data?.data?.reference_number || res?.data?.reference_number || "",
        message:
          res?.data?.message ||
          "Site visit requested. The team will confirm by your chosen contact method.",
        summary: {
          service: check.service,
          when: check.when,
          location: check.location,
        },
      };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "The booking could not be placed right now. Nothing was booked.",
      };
    }
  },

  async sendContactMessage(args = {}) {
    const name = String(args.name || "").trim();
    const email = String(args.email || "").trim();
    const subject = String(args.subject || "").trim();
    const message = String(args.message || "").trim();
    if (name.length < 2) {
      return { ok: false, reason: "Name must be at least 2 characters." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, reason: "A valid email address is required." };
    }
    if (subject.length < 3) {
      return { ok: false, reason: "Subject must be at least 3 characters." };
    }
    if (message.length < 10) {
      return { ok: false, reason: "Message must be at least 10 characters." };
    }
    try {
      const res = await contactApi.create({
        name,
        email,
        phone: args.phone || undefined,
        subject,
        message,
      });
      return {
        ok: true,
        reply: res?.data?.message || "Message received. The team will contact you soon.",
      };
    } catch (err) {
      return {
        ok: false,
        reason:
          err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "The message could not be sent right now. Nothing was sent.",
      };
    }
  },
};

export default pageApi;
