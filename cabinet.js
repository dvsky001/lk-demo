/* Кабинет клиента v1.2 — на основе test1 cabinet v2.1. Демо-данные, без сервера. */
(function () {
  "use strict";

  const SFH_PILLS = [
    { id: "45", label: "СФХ 45", status: "china" },
    { id: "44", label: "СФХ 44", status: "china" },
    { id: "43", label: "СФХ 43", status: "load" },
    { id: "42", label: "СФХ 42", status: "transit" },
    { id: "41", label: "СФХ 41", status: "rf", active: true },
    { id: "40", label: "СФХ 40", status: "grey", muted: true },
    { id: "39", label: "СФХ 39", status: "grey", muted: true },
    { id: "38", label: "СФХ 38", status: "grey", muted: true },
  ];

  const ROWS = [
    { product: "", pieces: "", places: 23, weightKg: 390.5, marking: "1000-000", delivery: "", track: "" },
    { product: "", pieces: "", places: 1, weightKg: 650, marking: "1000-000", delivery: "", track: "SF0000000001" },
    { product: "Диван", pieces: "", places: 1, weightKg: 68, marking: "1000-000-01", delivery: "не грузим", track: "" },
    { product: "", pieces: "", places: 1, weightKg: 31.5, marking: "1000-000", delivery: "", track: "SF0000000002" },
    { product: "", pieces: "", places: 3, weightKg: 59.5, marking: "1000-000", delivery: "", track: "YT0000000003" },
  ];

  const SUMMARY = (() => {
    const kg = ROWS.reduce((a, r) => a + (Number(r.weightKg) || 0), 0);
    const pl = ROWS.reduce((a, r) => a + (Number(r.places) || 0), 0);
    return `${ROWS.length} приход(ов) · ${pl} мест · ${kg.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} кг`;
  })();

  const DOC_ICON =
    '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';
  const TRASH_ICON =
    '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

  let activeId = "41";

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderPills() {
    const root = document.getElementById("sfhPillList");
    if (!root) return;
    root.innerHTML = SFH_PILLS.map((p) => {
      const cls = [
        "sfh-pill",
        `status-${p.status}`,
        p.muted ? "is-muted" : "",
        p.id === activeId ? "is-active" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const disabled = p.muted ? "disabled" : "";
      return `<button type="button" class="${cls}" data-sfh="${esc(p.id)}" role="listitem" ${disabled}>${esc(p.label)}</button>`;
    }).join("");
  }

  function renderGrid() {
    const root = document.getElementById("markingGrid");
    if (!root) return;
    const body = ROWS.map((r) => {
      const weight =
        r.weightKg != null && r.weightKg !== ""
          ? `${Number(r.weightKg).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} кг`
          : "—";
      return `<tr>
        <td class="product-cell">${esc(r.product)}</td>
        <td class="col-vol">${esc(r.pieces || "")}</td>
        <td class="col-vol">${esc(r.places ?? "")}</td>
        <td class="col-vol">${esc(weight)}</td>
        <td>${esc(r.marking)}</td>
        <td>${esc(r.delivery)}</td>
        <td class="col-track"><span class="track-code">${esc(r.track)}</span></td>
        <td class="col-opis"><div class="opis-cell">
          <button type="button" class="row-opis-btn" title="Опись" aria-label="Опись">${DOC_ICON}</button>
          <span class="row-opis-name" hidden></span>
          <button type="button" class="row-opis-del" title="Удалить" aria-label="Удалить">${TRASH_ICON}</button>
        </div></td>
      </tr>`;
    }).join("");

    root.innerHTML = `<table>
      <thead>
        <tr>
          <th>ТОВАР</th>
          <th>ШТУКИ</th>
          <th>МЕСТ</th>
          <th>ВЕС</th>
          <th>МАРКИРОВКА</th>
          <th>ДОСТАВКА 元</th>
          <th>ТРЕК НОМЕР</th>
          <th>ОПИСЬ</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
  }

  function bindRowOpis() {
    const root = document.getElementById("markingGrid");
    if (!root || root.dataset.opisBound) return;
    root.dataset.opisBound = "1";
    const input = document.createElement("input");
    input.type = "file"; input.hidden = true;
    input.accept = ".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png,.heic";
    document.body.appendChild(input);
    let cell = null;
    root.addEventListener("click", (e) => {
      const add = e.target.closest(".row-opis-btn");
      const del = e.target.closest(".row-opis-del");
      if (add) { cell = add.closest(".opis-cell"); input.value = ""; input.click(); }
      if (del) {
        const c = del.closest(".opis-cell"), n = c.querySelector(".row-opis-name");
        n.hidden = true; n.textContent = ""; c.querySelector(".row-opis-btn").classList.remove("has-file"); c.classList.remove("has-opis");
      }
    });
    input.addEventListener("change", () => {
      const f = input.files && input.files[0];
      if (!f || !cell) return;
      const n = cell.querySelector(".row-opis-name");
      n.textContent = f.name; n.title = f.name; n.hidden = false;
      cell.querySelector(".row-opis-btn").classList.add("has-file"); cell.classList.add("has-opis");
    });
  }

  function setChip(id) {
    const chip = document.getElementById("contextChip");
    if (chip) chip.textContent = `СФХ ${id}`;
  }

  function setSummary(text) {
    const box = document.getElementById("markingResponse");
    if (!box) return;
    box.classList.add("is-ok");
    box.innerHTML = `<div class="tracking-response-text">${esc(text)}</div>`;
  }

  function bind() {
    document.getElementById("sfhPillList")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".sfh-pill");
      if (!btn || btn.disabled) return;
      activeId = btn.getAttribute("data-sfh") || activeId;
      renderPills();
      setChip(activeId);
    });

    document.getElementById("markingReloadBtn")?.addEventListener("click", () => {
      setSummary(SUMMARY + " · обновлено");
      window.setTimeout(() => setSummary(SUMMARY), 1200);
    });

    document.getElementById("markingExportBtn")?.addEventListener("click", () => {
      const header = ["product", "pieces", "places", "weightKg", "marking", "delivery", "track"];
      const lines = [header.join(",")].concat(
        ROWS.map((r) =>
          header
            .map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`)
            .join(",")
        )
      );
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sfh-${activeId}-arrivals.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    document.getElementById("sidebarLoginBtn")?.addEventListener("click", (e) => {
      e.preventDefault();
      const out = document.body.classList.toggle("is-logged-out");
      const t = document.getElementById("sidebarLoginText");
      if (t) t.textContent = out ? "Войти" : "Выйти";
    });

    document.getElementById("waybillShotBtn")?.addEventListener("click", () => {
      document.getElementById("waybillFile")?.click();
    });

    document.getElementById("waybillFile")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      const nameEl = document.getElementById("waybillFileName");
      const thumb = document.getElementById("waybillThumb");
      if (file && nameEl) {
        nameEl.hidden = false;
        nameEl.textContent = file.name;
        thumb?.classList.add("is-filled");
      }
    });

    document.getElementById("inventorySlots")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-opis-slot]");
      if (!btn) return;
      const input = document.getElementById("inventoryFile");
      if (!input) return;
      input.dataset.slot = btn.getAttribute("data-opis-slot") || "1";
      input.click();
    });

    document.getElementById("inventoryFile")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      const slot = e.target.dataset.slot || "1";
      if (!file) return;
      const list = document.getElementById("inventoryUploaded");
      if (list) {
        const li = document.createElement("li");
        li.textContent = `Опись ${slot}: ${file.name}`;
        list.appendChild(li);
      }
      document
        .querySelector(`[data-opis-slot="${slot}"]`)
        ?.classList.add("is-filled");
      e.target.value = "";
    });
  }

  function init() {
    renderPills();
    renderGrid(); bindRowOpis();
    setChip(activeId);
    setSummary(SUMMARY);
    bind();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
