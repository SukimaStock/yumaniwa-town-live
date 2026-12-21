/* ==========================================
   湯間庭町 / 作品別ホーム画面メタデータ

   ?work=<id> で開かれたとき、作品ごとの
   apple-touch-icon と Web App Manifest を head に追加する。

   画像は後から以下へ置くだけでよい:
   ./assets/works/<id>/icon.png
   ========================================== */
(function () {
    "use strict";

    var params = new URLSearchParams(window.location.search);
    var initial = (params.get("work") || params.get("spot") || "").trim();
    var owned = [];
    var current;
    function addLink(rel, href) {
        var link = document.createElement("link");
        link.rel = rel;
        link.href = href;
        document.head.appendChild(link);
        owned.push(link);
    }
    function show(work) {
        var id = work?.id || "";
        if (!/^[a-z0-9-]+$/.test(id)) id = "";
        if (current === id) return;
        current = id;
        while (owned.length) owned.pop().remove();
        var rev = id === "steamclock" ? "?v=20261003-steamclock-icon" : "";
        addLink("apple-touch-icon", id ? "./assets/works/" + id + "/icon.png" + rev : "./apple-touch-icon.png");
        addLink("manifest", id ? "./w/" + id + "/manifest.webmanifest" : "./manifest.webmanifest");
    }
    window.TownInstall = Object.freeze({show: show});
    show({id: initial});
})();
