(function () {
    "use strict";

    if (window.__ODEN_TEST__ || window.__ODEN_TEST_MANUAL__) return;

    const gamePage = /\/works\/oden(?:\/|$)/.test(location.pathname);
    const production = location.origin === "https://yumaniwa.town" && /^\/(?:en\/)?(?:works|w)\/oden\/(?:index\.html)?$/.test(location.pathname);
    let started = false;

    if (gamePage) {
        window.trackOdenStart = function () {
            if (started) return;
            started = true;
            const event = "Game Start: oden";
            try {
                if (!production) {
                    console.info("[ODEN Analytics]", event);
                } else if (window.parent !== window) {
                    window.parent.trackYumaniwaEvent(event, { work: "oden" });
                } else {
                    window.plausible(event);
                }
            } catch (_) {
                // Analytics must never interrupt play.
            }
        };
    }

    if (!production || window.parent !== window) return;
    window.plausible = window.plausible || function () {
        (window.plausible.q = window.plausible.q || []).push(arguments);
    };
    window.plausible.init = window.plausible.init || function (options) {
        window.plausible.o = options || {};
    };
    window.plausible.init();

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://plausible.io/js/pa-sYe-y0PqpZapFe6FJVlK2.js";
    document.head.appendChild(script);
})();
