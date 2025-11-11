document.addEventListener("DOMContentLoaded", () => {
  // navigation
  document.querySelectorAll(".sidebar a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const page = a.dataset.page;
      showPanel(page);
    });
  });

  function showPanel(id) {
    document
      .querySelectorAll(".panel")
      .forEach((p) => p.classList.add("hidden"));
    document.getElementById(id).classList.remove("hidden");
  }

  // calc
  document.getElementById("calc-run").addEventListener("click", async () => {
    const a = document.getElementById("calc-a").value;
    const b = document.getElementById("calc-b").value;
    const op = document.getElementById("calc-op").value;
    const res = await fetch("/api/calc", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: a, b: b, op: op }),
    }).then((r) => r.json());
    document.getElementById("calc-result").textContent = res.ok
      ? "Result: " + res.result
      : "Error: " + (res.error || "unknown");
  });

  // word pred
  document.getElementById("word-run").addEventListener("click", async () => {
    const text = document.getElementById("word-text").value;
    const res = await fetch("/api/predict_word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }),
    }).then((r) => r.json());
    document.getElementById("word-result").textContent = res.prediction
      ? "Prediction: " + res.prediction
      : JSON.stringify(res);
  });

  // stock pred
  // ======== Prediksi Harga Saham (REAL DATA) ========
  document.getElementById("stock-run").addEventListener("click", async () => {
    const symbol = document.getElementById("stock-symbol").value.trim();
    const resultDiv = document.getElementById("stock-result");

    if (!symbol) {
      resultDiv.textContent =
        "⚠️ Masukkan simbol saham terlebih dahulu (misal: TLKM, BBCA, BMRI)";
      return;
    }

    resultDiv.textContent =
      "⏳ Mengambil data harga saham dari Yahoo Finance...";

    try {
      const response = await fetch("/api/predict_stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      });
      const data = await response.json();

      if (data.ok) {
        resultDiv.innerHTML = `
        ✅ <b>${data.symbol}</b><br>
        Harga Terakhir: <b>${data.last_price}</b><br>
        Rata-rata 5 Hari: <b>${data.avg_price}</b><br>
        <i>${data.message}</i>
      `;
      } else {
        resultDiv.innerHTML = `❌ Error: ${data.error}`;
      }
    } catch (err) {
      resultDiv.innerHTML = `⚠️ Terjadi kesalahan: ${err}`;
    }
  });
});
