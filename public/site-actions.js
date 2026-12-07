// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// The page object is window.App.page, set by the React app in main.jsx. It is
// read lazily inside each call, so ordering between the app bundle and this
// module never matters. Operations return {ok: false, reason} when they refuse
// input, before changing anything.
function page() {
  const p = window.App && window.App.page;
  if (!p) throw new Error("The page is still loading. Try again in a moment.");
  return p;
}

const FINISH_ENUM = page().priceFinishValues();
const PRODUCT_ENUM = page().priceProductIds();

/**
 * Describes the site's operations as actions the agents can call.
 *
 * Each action wraps a function the page already uses, so the assistant and the
 * manual UI share one set of rules. The runtime validates arguments against
 * inputSchema before execute runs, and asks the visitor to confirm
 * "irreversible" actions first.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getStateAction());
    actions.register(SiteActions.getServicesAction());
    actions.register(SiteActions.searchProductsAction());
    actions.register(SiteActions.getGalleryAction());
    actions.register(SiteActions.estimatePriceAction());
    actions.register(SiteActions.getAvailableSlotsAction());
    actions.register(SiteActions.getMyBookingsAction());
    actions.register(SiteActions.getMyOrdersAction());
    actions.register(SiteActions.bookSiteVisitAction());
    actions.register(SiteActions.sendContactMessageAction());
  }

  static getStateAction() {
    return {
      name: "get_site_state",
      description:
        "Read the business facts (services offered, location, hours, phone, email), the product categories, finishes, the current page and whether the visitor is logged in, and what this site cannot do. Call it before answering anything about the business, and again when a new turn needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page().getState(),
    };
  }

  static getServicesAction() {
    return {
      name: "get_services",
      description:
        "Read the list of booking service types and product categories with their labels. Call it when the visitor asks what The Olan offers or installs.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page().getServices(),
    };
  }

  static searchProductsAction() {
    return {
      name: "search_products",
      description:
        "Search the public product catalogue, optionally by category or finish, and read names, categories, finishes and prices per sqm. Call it when the visitor asks about products, options or what is available. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: {
            type: "string",
            enum: [
              "windows", "doors", "curtain_walls", "partitions", "balustrades",
              "shower_cubicles", "stainless_steel_railings", "frameless_glass",
              "gypsum_ceilings", "kitchen_cabinets", "floor_tiling",
            ],
            description: "Optional product category to filter by.",
          },
          finish: {
            type: "string",
            enum: FINISH_ENUM,
            description: "Optional finish to filter by.",
          },
          page: {
            type: "integer",
            minimum: 1,
            description: "Optional page number when there are many results.",
          },
        },
      },
      execute: (args) => page().searchProducts(args),
    };
  }

  static getGalleryAction() {
    return {
      name: "get_gallery",
      description:
        "Read published project photos from the gallery, optionally by category, with their names and image links. Call it when the visitor asks to see past work. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          category: {
            type: "string",
            enum: [
              "windows", "doors", "curtain_walls", "partitions", "balustrades",
              "shower_cubicles", "stainless_steel_railings", "frameless_glass",
              "gypsum_ceilings", "kitchen_cabinets", "floor_tiling",
            ],
            description: "Optional category to filter gallery items by.",
          },
        },
      },
      execute: (args) => page().getGallery(args),
    };
  }

  static estimatePriceAction() {
    return {
      name: "estimate_price",
      description:
        "Estimate a project price in KES from the site's public sqm price table: pick a product id, give width and height in metres and a finish. The result is an estimate only, never a final price; the official price is set after a free site visit. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["product_id", "width_m", "height_m"],
        properties: {
          product_id: {
            type: "string",
            enum: PRODUCT_ENUM,
            description: "A product id from website_get_site_state or website_search_products.",
          },
          width_m: {
            type: "number",
            minimum: 0.01,
            maximum: 50,
            description: "Width in metres.",
          },
          height_m: {
            type: "number",
            minimum: 0.01,
            maximum: 50,
            description: "Height in metres.",
          },
          finish: {
            type: "string",
            enum: FINISH_ENUM,
            description: "Optional finish; the product's default finish is used when left out.",
          },
        },
      },
      execute: (args) => page().estimatePrice(args),
    };
  }

  static getAvailableSlotsAction() {
    return {
      name: "get_available_slots",
      description:
        "Read the site-visit booking calendar: which dates and times are still open, over a date range (defaults to the next 30 days). Call it before booking a site visit, and offer the visitor open times from it. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          start_date: {
            type: "string",
            format: "date",
            description: "Optional first day, YYYY-MM-DD. Defaults to today.",
          },
          end_date: {
            type: "string",
            format: "date",
            description: "Optional last day, YYYY-MM-DD. Defaults to 30 days after start.",
          },
        },
      },
      execute: (args) => page().getAvailableSlots(args),
    };
  }

  static getMyBookingsAction() {
    return {
      name: "get_my_bookings",
      description:
        "Read the logged-in visitor's own site-visit bookings: references, services, times and statuses. Only works when the visitor is logged in on this site; if they are not, tell them to log in first. Never share these details with another site.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page().getMyBookings(),
    };
  }

  static getMyOrdersAction() {
    return {
      name: "get_my_orders",
      description:
        "Read the logged-in visitor's own orders: numbers, statuses and payment states. Only works when the visitor is logged in on this site; if they are not, tell them to log in first. Never share these details with another site.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => page().getMyOrders(),
    };
  }

  static bookSiteVisitAction() {
    return {
      name: "book_site_visit",
      description:
        "Request a free site visit for the visitor. First call website_get_available_slots and let the visitor pick an open date and time, and collect their location and preferred contact method. The visitor must be logged in on this site; if they are not, tell them to log in first. In the turn you call it, first call website_get_available_slots and wait for its result. The browser asks the visitor to confirm before anything is sent. Returns the booking reference.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["service_type", "scheduled_at", "location"],
        properties: {
          service_type: {
            type: "string",
            enum: [
              "windows", "doors", "curtain_wall", "partitions", "balustrades",
              "glazing", "shower_cubicles", "aluminium_fabrications",
              "stainless_steel_railings", "frameless_glass", "gypsum_ceilings",
              "kitchen_cabinets", "floor_tiling",
            ],
            description: "What the visit is about, from website_get_services.",
          },
          scheduled_at: {
            type: "string",
            description:
              "The exact slot value from website_get_available_slots, unchanged.",
          },
          location: {
            type: "string",
            minLength: 3,
            maxLength: 255,
            description: "Where the property is, e.g. the estate or street in Nairobi.",
          },
          property_type: {
            type: "string",
            enum: ["residential", "commercial", "industrial"],
            description: "Optional. Defaults to residential.",
          },
          contact_method: {
            type: "string",
            enum: ["email", "sms"],
            description: "Optional. Defaults to email.",
          },
          notes: {
            type: "string",
            maxLength: 1000,
            description: "Optional extra details, e.g. gate access or floor.",
          },
        },
      },
      execute: (args) => page().bookSiteVisit(args),
    };
  }

  static sendContactMessageAction() {
    return {
      name: "send_contact_message",
      description:
        "Send a message from the visitor to The Olan's team by email. Collect the visitor's name, email address, a short subject and their message first. The browser asks the visitor to confirm before anything is sent. Never send another person's details.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["name", "email", "subject", "message"],
        properties: {
          name: { type: "string", minLength: 2, maxLength: 255, description: "The visitor's name." },
          email: { type: "string", maxLength: 255, description: "The visitor's email address, for the reply." },
          phone: { type: "string", maxLength: 20, description: "Optional phone number." },
          subject: { type: "string", minLength: 3, maxLength: 255, description: "A short subject for the message." },
          message: { type: "string", minLength: 10, maxLength: 5000, description: "The message text." },
        },
      },
      execute: (args) => page().sendContactMessage(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
