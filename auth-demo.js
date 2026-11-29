/* v1.2 демо-вход: только localStorage, пароль не сохраняется */
(() => {
  "use strict";
  const KEY = "lk12_session";
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };
  window.LK12 = {
    get,
    set: (s) => localStorage.setItem(KEY, JSON.stringify(s)),
    clear: () => localStorage.removeItem(KEY),
  };
  window.LK12.wire = () => wire();
  function wire() {
    const btn = document.getElementById("sidebarLoginBtn");
    const txt = document.getElementById("sidebarLoginText");
    if (!btn || !txt) return;
    const s = get();
    if (s) {
      txt.textContent = "Выйти";
      btn.setAttribute("href", "#logout");
      btn.onclick = (e) => { e.preventDefault(); window.LK12.clear(); location.href = "login.html"; };
    } else {
      txt.textContent = "Войти";
      btn.setAttribute("href", "login.html");
      btn.onclick = null;
    }
    btn.setAttribute("aria-label", txt.textContent);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", wire) : wire();
})();
