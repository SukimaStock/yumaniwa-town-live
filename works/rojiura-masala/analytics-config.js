// ROJIURA MASALA — Plausible configuration
(function (root) {
  "use strict";
  root.ROJIURA_ANALYTICS_CONFIG = Object.freeze({
    enabled: root.location.origin === "https://yumaniwa.town",
    domain: "sukimastock.github.io",
    endpoint: "https://plausible.io/api/event",
    build: "update105",
    captureOnLocalhost: false,
    standalonePageview: true,
  });
})(window);
