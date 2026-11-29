/* v1.2 демо: вход и саморегистрация без сервера. Пароль никуда не сохраняется. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const DEMO_CODE = "1000-000";
  const panes = { login: $("paneLogin"), reg: $("paneReg"), done: $("paneDone") };
  const tabs = { login: $("tabLogin"), reg: $("tabReg") };

  function show(name) {
    Object.entries(panes).forEach(([k, el]) => { el.hidden = k !== name; });
    Object.entries(tabs).forEach(([k, el]) => {
      const on = k === name;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-selected", String(on));
    });
    document.querySelector(".auth-tabs").hidden = name === "done";
  }
  const err = (id, msg) => { const e = $(id); e.textContent = msg || ""; e.hidden = !msg; };
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const isPhone = (v) => v.replace(/\D/g, "").length >= 10;

  tabs.login.addEventListener("click", () => show("login"));
  tabs.reg.addEventListener("click", () => show("reg"));
  if (location.hash === "#register") show("reg");

  $("forgotBtn").addEventListener("click", () => { $("forgotNote").hidden = false; });

  panes.login.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = $("loginId").value.trim();
    const pass = $("loginPass").value;
    if (!isEmail(id) && !isPhone(id)) return err("loginErr", "Введите телефон или email");
    if (pass.length < 6) return err("loginErr", "Пароль — от 6 символов");
    err("loginErr");
    $("loginPass").value = "";
    LK12.set({ id, code: DEMO_CODE, at: Date.now() });
    location.href = "index.html";
  });

  panes.reg.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("regName").value.trim();
    const phone = $("regPhone").value.trim();
    const email = $("regEmail").value.trim();
    const pass = $("regPass").value;
    if (!name) return err("regErr", "Введите имя");
    if (!isPhone(phone)) return err("regErr", "Проверьте телефон");
    if (!isEmail(email)) return err("regErr", "Проверьте email");
    if (pass.length < 6) return err("regErr", "Пароль — от 6 символов");
    if (!$("regAgree").checked) return err("regErr", "Нужно согласие");
    err("regErr");
    $("regPass").value = "";
    LK12.set({ id: email, name, code: DEMO_CODE, at: Date.now() });
    $("doneCode").textContent = DEMO_CODE;
    show("done");
    LK12.wire && LK12.wire();
  });
})();
