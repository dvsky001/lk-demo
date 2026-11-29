/* v1.2 — адрес склада и этикетка маркировки (демо) */
(() => {
  "use strict";
  const CODE = "1000-000";
  const $ = (id) => document.getElementById(id);
  const addr = () => $("whAddress").textContent.trim();
  const num = (id, d) => { const v = parseFloat(String($(id).value).replace(",", ".")); return isFinite(v) ? v : d; };

  function draw(canvas, n, m, kg) {
    const c = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    const font = '-apple-system, "SF Pro Text", "Segoe UI", Roboto, Arial, sans-serif';
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#1c1c1e"; c.lineWidth = 6; c.strokeRect(12, 12, W - 24, H - 24);
    c.fillStyle = "#1c1c1e"; c.textBaseline = "top";
    c.font = `600 28px ${font}`; c.fillText("IMPORT MARKET · СФХ", 48, 44);
    c.font = `800 150px ${font}`; c.fillText(CODE, 44, 100);
    c.fillRect(48, 290, W - 96, 3);
    c.font = `700 56px ${font}`; c.fillText(`Место ${n} из ${m}`, 48, 318);
    c.font = `500 44px ${font}`; c.fillText(`Вес: ${kg.toLocaleString("ru-RU")} кг`, 48, 396);
    c.font = `400 26px ${font}`; c.fillStyle = "#636366";
    c.fillText(addr().slice(0, 52), 48, 470);
  }

  function refresh() {
    const m = Math.max(1, Math.round(num("lblPlaces", 1)));
    const n = Math.min(m, Math.max(1, Math.round(num("lblPlace", 1))));
    $("lblPlace").max = m;
    draw($("labelCanvas"), n, m, num("lblWeight", 0));
    return { n, m };
  }

  ["lblPlaces", "lblPlace", "lblWeight"].forEach((id) => $(id).addEventListener("input", refresh));

  $("pngBtn").addEventListener("click", () => {
    const { n, m } = refresh();
    const a = document.createElement("a");
    a.download = `marking-${CODE}-${n}-of-${m}.png`;
    a.href = $("labelCanvas").toDataURL("image/png");
    a.click();
  });

  $("printBtn").addEventListener("click", () => {
    const m = Math.max(1, Math.round(num("lblPlaces", 1))), kg = num("lblWeight", 0);
    const area = $("printArea"); area.innerHTML = "";
    const tmp = document.createElement("canvas"); tmp.width = 800; tmp.height = 560;
    for (let i = 1; i <= m; i++) { draw(tmp, i, m, kg); const img = new Image(); img.src = tmp.toDataURL("image/png"); area.appendChild(img); }
    setTimeout(() => window.print(), 100);
  });

  $("copyAddrBtn").addEventListener("click", async () => {
    const t = `${addr()}\nКод: ${CODE}`;
    try { await navigator.clipboard.writeText(t); $("copyAddrBtn").textContent = "Скопировано"; }
    catch { $("copyAddrBtn").textContent = "Не удалось скопировать"; }
    setTimeout(() => { $("copyAddrBtn").textContent = "Скопировать адрес и код"; }, 1600);
  });

  refresh();
})();
