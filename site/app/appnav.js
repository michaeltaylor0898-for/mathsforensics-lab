/* Maths Forensics app helper: one line in a page's <head> adds the install link, keeps the app
   up to date, and, when the page is open in the installed app, shows a Home button back to the app home. */
(function () {
  var d = document;
  function add(tag, attrs) { var el = d.createElement(tag); for (var k in attrs) el.setAttribute(k, attrs[k]); d.head.appendChild(el); }
  if (!d.querySelector('link[rel="manifest"]')) add("link", { rel: "manifest", href: "/manifest.json" });
  if (!d.querySelector('meta[name="theme-color"]')) add("meta", { name: "theme-color", content: "#0B122C" });
  if (!d.querySelector('link[rel="apple-touch-icon"]')) add("link", { rel: "apple-touch-icon", href: "/app/icons/apple-touch-icon.png" });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(function () {});
  var inApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (!inApp || /^\/app\//.test(location.pathname)) return;
  function home() {
    if (d.getElementById("mf-apphome")) return;
    var a = d.createElement("a");
    a.id = "mf-apphome"; a.href = "/app/"; a.setAttribute("aria-label", "App home");
    a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    a.style.cssText = "position:fixed;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483000;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#0B122C;color:#00FCF1;border:2px solid #00FCF1;font:700 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.45);opacity:.92";
    d.body.appendChild(a);
  }
  if (d.body) home(); else d.addEventListener("DOMContentLoaded", home);
})();
