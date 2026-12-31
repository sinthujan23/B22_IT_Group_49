// Data shared between the steps of one scenario (reset before every scenario).
// Kept on the browser window so the support file and the step-definition files (bundled separately) share ONE object.
export const ctx = (globalThis.__qaCtx = globalThis.__qaCtx || {
  adminToken: null,   // Admin JWT (obtained through the API - a precondition, not a login test)
  adminSession: null, // what the Admin App keeps in localStorage after login
  clientToken: null,  // Client JWT
  clientSession: null, // what the Client App keeps in localStorage after login
  ids: {},            // category / plant name -> id, used for {Name} placeholders
  response: null,     // last API response
});

export function resetContext() {
  ctx.adminToken = null;
  ctx.adminSession = null;
  ctx.clientToken = null;
  ctx.clientSession = null;
  ctx.ids = {};
  ctx.response = null;
}

/** Replaces {Name} placeholders with the stored ids: "/api/admin/categories/{Tropical}" -> ".../12". */
export function resolve(text) {
  return text
    .replace(/"\{([^}"]+)\}"/g, (m, name) => (name in ctx.ids ? String(ctx.ids[name]) : m))
    .replace(/\{([^}"]+)\}/g, (m, name) => (name in ctx.ids ? String(ctx.ids[name]) : m));
}
