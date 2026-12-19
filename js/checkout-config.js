// PUBLIC CONFIGURATION ONLY. Do not put secrets or merchant passwords here.
window.BWS_CHECKOUT_CONFIG = Object.freeze({
  mode: "simulation",
  paypalSandboxClientId: "",
  paypalSandboxCheckoutEndpoint: "",
  cashAppSandboxCheckoutEndpoint: ""
});
// Fields are reserved for a future server-backed sandbox integration.
// This preview never invokes a payment provider, even if these fields are edited.
