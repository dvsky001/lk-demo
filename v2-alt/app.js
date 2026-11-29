(function () {
  "use strict";
  var D = window.DEMO, $ = function (s) { return document.querySelector(s); };
  var view = $("#view"), title = $("#title"), back = $("#back");
  if (/[?&]auto=1/.test(location.search)) sessionStorage.setItem("lk2.in", "1");
  var S = { logged: sessionStorage.getItem("lk2.in") === "1", draft: freshDraft() };
  function freshDraft() { return { what: "", track: "", supplier: "", places: "", kg: "", m3: "", files: [], method: "sb-bn" }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(n) { return Math.round(n).toLocaleString("ru-RU"); }
  function num(v) { return parseFloat(String(v).replace(",", ".")) || 0; }

  function scale(stage) {
    var bars = D.stages.map(function (_, i) { return '<span class="' + (i < stage ? "on" : i === stage ? "cur" : "") + '"></span>'; }).join("");
    return '<div class="scale">' + bars + '</div><div class="scale-labels"><span>Китай</span><b>' + esc(D.stages[stage]) + '</b><span>Выдача</span></div>';
  }
  function pill(stage) { return stage === 5 ? '<span class="pill done">Выдан</span>' : '<span class="pill">' + esc(D.stages[stage]) + "</span>"; }

  function setTop(t, canBack) { title.textContent = t; back.hidden = !canBack; $("#code").textContent = S.logged ? D.client.code : ""; }
  function setTab(id) { document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.tab === id); }); }

  var R = {
    login: function () {
      setTop("Вход", false);
      view.innerHTML = '<div class="logo">ИМПОРТ МАРКЕТ</div><p class="center muted">Ваши грузы из Китая — в одном месте</p>' +
        '<div class="card"><div class="seg" id="lseg"><button class="on" data-m="code">Код клиента</button><button data-m="phone">Телефон</button></div>' +
        '<label class="f" id="llab">Код с маркировки</label><input class="in" id="lin" inputmode="text" placeholder="1000-000" autocomplete="off">' +
        '<div class="err" id="lerr"></div><button class="big-btn" id="lgo">Войти</button>' +
        '<p class="muted center">Демо: код <b>1000-000</b> или телефон <b>+7 900 000-00-00</b></p></div>' +
        '<a class="ghost" href="#help">Нет кода? Как начать</a>';
      var mode = "code";
      $("#lseg").onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return; mode = b.dataset.m;
        this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
        $("#llab").textContent = mode === "code" ? "Код с маркировки" : "Телефон";
        $("#lin").placeholder = mode === "code" ? "1000-000" : "+7 900 000-00-00"; $("#lin").inputMode = mode === "code" ? "text" : "tel";
      };
      $("#lgo").onclick = function () {
        var v = $("#lin").value.replace(/\s|-|\+|\(|\)/g, "");
        var ok = mode === "code" ? v === "1000000" : /^[78]?9000000000$/.test(v);
        if (!ok) { $("#lerr").textContent = mode === "code" ? "Демо: введите 1000-000" : "Демо: введите +7 900 000-00-00"; return; }
        S.logged = true; sessionStorage.setItem("lk2.in", "1"); location.hash = "#home";
      };
    },
    home: function () {
      setTop("Мои грузы", false); setTab("home");
      var active = D.cargos.filter(function (c) { return c.stage < 5; }), done = D.cargos.filter(function (c) { return c.stage === 5; });
      function card(c) {
        return '<a class="card" href="#cargo/' + c.id + '"><div class="row cargo-head"><b>' + esc(c.name) + "</b>" + pill(c.stage) + "</div>" + scale(c.stage) +
          '<div class="meta">' + (c.party !== "—" ? "<span>" + esc(c.party) + "</span>" : "") + (c.kg ? "<span>" + c.places + " мест · " + String(c.kg).replace(".", ",") + " кг</span>" : "<span>ждём на складе</span>") + "</div></a>";
      }
      view.innerHTML = '<a class="big-btn" href="#send/1">＋ Отправить груз</a>' + active.map(card).join("") +
        (done.length ? '<p class="muted" style="margin:18px 4px 0">Выданные</p>' + done.map(card).join("") : "");
    },
    cargo: function (id) {
      var c = D.cargos.filter(function (x) { return x.id === id; })[0]; if (!c) return go("home");
      setTop(c.name, true); setTab("home");
      var steps = c.hist.map(function (h, i) { return '<li class="' + (i === 0 ? (c.stage === 5 ? "on" : "cur") : "on") + '">' + esc(h[0]) + "<small>" + esc(h[1]) + "</small></li>"; }).join("");
      var ph = ["", "b", "c"].slice(0, c.photos).map(function (k, i) { return '<div class="ph ' + k + '">Фото ' + (i + 1) + " · демо</div>"; }).join("");
      view.innerHTML = '<div class="card">' + pill(c.stage) + scale(c.stage) + '<div class="meta"><span>Трек ' + esc(c.track) + "</span><span>" + esc(c.method) + "</span></div></div>" +
        '<div class="card"><h2>История</h2><ul class="tl">' + steps + "</ul></div>" +
        (ph ? '<div class="card"><h2>Фото со склада</h2><div class="photos">' + ph + "</div></div>" : "") +
        '<div class="card list"><h2>Документы</h2>' + c.docs.map(function (d) { return '<div class="li"><span>📄 ' + esc(d) + '</span><span class="r">открыть</span></div>'; }).join("") + "</div>" +
        '<button class="ghost" id="addopis">＋ Загрузить ещё опись</button>';
      $("#addopis").onclick = function () { alert("Демо: здесь откроется выбор файла"); };
    },
    send: function (n) {
      n = +n || 1; document.body.classList.add("wizard"); setTop("Новая отправка", true);
      var d = S.draft, bar = '<div class="steps">' + [1, 2, 3, 4].map(function (i) { return '<span class="' + (i <= n ? "on" : "") + '"></span>'; }).join("") + "</div>";
      var names = ["", "Что везём", "Опись", "Как везём", "Итог"];
      var head = bar + '<p class="step-t">Шаг ' + n + " из 4</p><h2>" + names[n] + "</h2>";
      if (n === 1) {
        view.innerHTML = head + '<label class="f">Товар</label><input class="in" id="w" placeholder="Например, стулья" value="' + esc(d.what) + '">' +
          '<label class="f">Трек по Китаю (если есть)</label><input class="in" id="t" placeholder="SF…, YT…" value="' + esc(d.track) + '">' +
          '<label class="f">Поставщик или магазин</label><input class="in" id="s" placeholder="1688, Taobao, фабрика…" value="' + esc(d.supplier) + '">' +
          '<div class="row" style="gap:8px"><div style="flex:1"><label class="f">Мест</label><input class="in" id="p" inputmode="numeric" value="' + esc(d.places) + '"></div>' +
          '<div style="flex:1"><label class="f">Вес, кг</label><input class="in" id="k" inputmode="decimal" value="' + esc(d.kg) + '"></div>' +
          '<div style="flex:1"><label class="f">Объём, м³</label><input class="in" id="m" inputmode="decimal" value="' + esc(d.m3) + '"></div></div>' +
          '<p class="muted">Вес и объём можно примерно — склад уточнит при приёмке.</p><button class="big-btn" id="nx">Дальше</button>';
        $("#nx").onclick = function () {
          d.what = $("#w").value.trim(); d.track = $("#t").value.trim(); d.supplier = $("#s").value.trim(); d.places = $("#p").value; d.kg = $("#k").value; d.m3 = $("#m").value;
          if (!d.what) { $("#w").focus(); $("#w").style.outline = "2px solid #d70015"; return; } go("send/2");
        };
      } else if (n === 2) {
        view.innerHTML = head + '<p class="muted">Без описи груз не грузим. Подойдёт Excel или фото.</p>' +
          '<div class="drop" id="drop"><div class="ico">⬆️</div><b>Перетащите или выберите файл</b><div class="muted">xlsx, csv, jpg, png, pdf</div></div>' +
          '<input type="file" id="fi" multiple accept=".xlsx,.xls,.csv,.pdf,image/*" hidden><div class="files" id="fl"></div>' +
          '<button class="big-btn" id="nx">' + (d.files.length ? "Дальше" : "Дальше без описи") + "</button>";
        var drop = $("#drop"), fi = $("#fi");
        function draw() {
          $("#fl").innerHTML = d.files.map(function (f, i) {
            return '<div class="file"><span class="x" data-i="' + i + '">✕</span>' + (f.url ? '<img src="' + f.url + '" alt="">' : '<div class="ext">📊</div>') + '<div>' + esc(f.name.slice(0, 18)) + "</div></div>";
          }).join("");
          $("#nx").textContent = d.files.length ? "Дальше" : "Дальше без описи";
        }
        function add(list) { Array.prototype.forEach.call(list, function (f) { d.files.push({ name: f.name, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : "" }); }); draw(); }
        drop.onclick = function () { fi.click(); }; fi.onchange = function () { add(fi.files); };
        drop.ondragover = function (e) { e.preventDefault(); drop.classList.add("over"); };
        drop.ondragleave = function () { drop.classList.remove("over"); };
        drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove("over"); add(e.dataTransfer.files); };
        $("#fl").onclick = function (e) { var x = e.target.closest(".x"); if (x) { d.files.splice(+x.dataset.i, 1); draw(); } };
        $("#nx").onclick = function () { go("send/3"); }; draw();
      } else if (n === 3) {
        view.innerHTML = head + D.methods.map(function (m) {
          return '<div class="card opt' + (d.method === m.id ? " on" : "") + '" data-m="' + m.id + '"><span class="ico">' + m.ico + "</span><div><b>" + esc(m.t) + '</b><span class="muted">' + esc(m.d) + " · " + m.days + "</span></div></div>";
        }).join("") + '<button class="big-btn" id="nx">Дальше</button>';
        view.querySelectorAll(".opt").forEach(function (el) { el.onclick = function () { d.method = el.dataset.m; go("send/3"); }; });
        $("#nx").onclick = function () { go("send/4"); };
      } else {
        var m = D.methods.filter(function (x) { return x.id === d.method; })[0];
        var kg = num(d.kg) || 100, m3 = num(d.m3) || 0.5;
        var base = m.unit === "kg" ? kg * m.rate * D.usd : m3 * m.rate * D.usd;
        var china = 30 * D.cny, wh = 200, fee = 0, total = base + china + wh + fee;
        view.innerHTML = head + '<div class="card"><div class="row"><b>' + esc(d.what || "Груз") + '</b><span class="muted">' + esc(m.t) + "</span></div>" +
          '<div class="meta"><span>' + (d.places || "?") + " мест</span><span>" + kg + " кг</span><span>" + m3 + " м³</span><span>опись: " + (d.files.length ? d.files.length + " файл." : "нет") + "</span></div></div>" +
          '<div class="card calc"><h2 style="margin-bottom:8px">Расчёт по себестоимости<span class="tag-demo">ДЕМО</span></h2>' +
          "<div><span>Перевозка " + (m.unit === "kg" ? kg + " кг × " + m.rate + " $" : m3 + " м³ × " + m.rate + " $") + " × " + D.usd + " ₽</span><span>" + fmt(base) + " ₽</span></div>" +
          "<div><span>Доставка по Китаю (30 ¥ × " + D.cny + " ₽)</span><span>" + fmt(china) + " ₽</span></div>" +
          "<div><span>Приёмка и упаковка на складе</span><span>" + fmt(wh) + " ₽</span></div>" +
          "<div><span>Наша наценка</span><span>" + fmt(fee) + " ₽</span></div>" +
          "<div><span>Итого предварительно</span><span>" + fmt(total) + " ₽</span></div></div>" +
          '<p class="muted">Ставки и курс — демо. Окончательная сумма — после взвешивания на складе. Срок: ' + m.days + "</p>" +
          (d.files.length ? "" : '<p class="muted" style="color:#8a5a00">⚠ Без описи груз будет ждать на складе. Опись можно добавить позже в карточке груза.</p>') +
          '<button class="big-btn green" id="ok">Подтвердить</button>';
        $("#ok").onclick = function () {
          view.innerHTML = '<div class="done-ico">✅</div><h2 class="center">Отправка оформлена</h2><p class="center muted">Демо: ничего не отправлено.<br>Адрес склада в Китае и маркировка — в карточке груза.</p>' +
            '<div class="card"><b>Маркировка</b><div style="font-size:22px;font-weight:700;margin-top:6px">' + D.client.code + " | " + esc((d.what || "ГРУЗ").toUpperCase()) + "</div><p class=\"muted\">Напишите на каждом месте</p></div>" +
            '<a class="big-btn" href="#home" id="fin">К моим грузам</a>';
          S.draft = freshDraft(); setTop("Готово", false);
        };
      }
    },
    warehouse: function () {
      setTop("Склад", false); setTab("warehouse");
      var w = D.warehouse, kg = w.reduce(function (a, x) { return a + x.kg; }, 0), pl = w.reduce(function (a, x) { return a + x.places; }, 0);
      view.innerHTML = '<div class="card"><div class="muted">Склад СФХ · ваши приходы</div><div style="font-size:28px;font-weight:700;margin-top:4px">' + pl + " мест · " + String(kg).replace(".", ",") + ' кг</div></div>' +
        '<div class="card list">' + w.map(function (x) {
          return '<div class="li"><div><b>' + esc(x.what) + '</b><div class="muted">' + esc(x.no) + " · " + x.d + '</div></div><div class="r">' + x.places + " м · " + String(x.kg).replace(".", ",") + " кг<br>" +
            (x.ok ? '<span class="pill done">к отправке</span>' : '<span class="pill warn">нужна опись</span>') + "</div></div>";
        }).join("") + "</div>" + '<p class="muted">Груз «нужна опись» не уйдёт в погрузку, пока вы не загрузите опись.</p>';
    },
    docs: function () {
      setTop("Документы", false); setTab("docs");
      var rows = [];
      D.cargos.forEach(function (c) { c.docs.forEach(function (d) { rows.push([d, c.name, c.party]); }); });
      view.innerHTML = '<div class="card list">' + rows.map(function (r) { return '<div class="li"><span>📄 ' + esc(r[0]) + '<div class="muted">' + esc(r[1]) + '</div></span><span class="r">' + esc(r[2]) + "</span></div>"; }).join("") + "</div>" +
        '<button class="big-btn" id="up">Загрузить документ</button>';
      $("#up").onclick = function () { alert("Демо: здесь откроется выбор файла"); };
    },
    help: function () {
      setTop("Помощь", false); setTab("help");
      view.innerHTML = '<div class="card faq">' +
        "<details open><summary>Как отправить груз?</summary><p>«Отправить груз» → товар и трек → опись → способ → подтвердить. Маркировку пишем на каждое место.</p></details>" +
        "<details><summary>Зачем опись?</summary><p>Без описи груз не грузим: его нельзя оформить на таможне.</p></details>" +
        "<details><summary>Почему так дёшево?</summary><p>Вы оформляете всё сами, без менеджера, поэтому мы берём себестоимость.</p></details>" +
        "<details><summary>Когда окончательная цена?</summary><p>После взвешивания на складе СФХ. Предварительная — сразу в расчёте.</p></details></div>" +
        '<p class="muted center" style="margin-top:28px">Не нашли ответ?</p><a class="ghost" href="#" id="mgr">Написать менеджеру</a>' +
        (S.logged ? '<button class="ghost" id="out" style="color:#d70015">Выйти</button>' : "");
      $("#mgr").onclick = function (e) { e.preventDefault(); alert("Демо: откроется чат с менеджером"); };
      if ($("#out")) $("#out").onclick = function () { S.logged = false; sessionStorage.removeItem("lk2.in"); go("login"); };
    }
  };
  function go(h) { location.hash = "#" + h; }
  function route() {
    var h = location.hash.replace(/^#/, "") || "home", p = h.split("/");
    document.body.classList.remove("wizard");
    if (!S.logged && p[0] !== "help") p = ["login"];
    if (S.logged && p[0] === "login") p = ["home"];
    document.body.classList.toggle("nologin", !S.logged);
    (R[p[0]] || R.home)(p[1]); window.scrollTo(0, 0);
  }
  back.onclick = function () { history.length > 1 ? history.back() : go("home"); };
  window.addEventListener("hashchange", route); route();
})();
