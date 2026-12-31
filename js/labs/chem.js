    // --- SIM 6: Beer-Lambert Law ---
    export function drawChem() {
      const eps = Number(document.getElementById("sliderEps").value);
      const conc = Number(document.getElementById("sliderConc").value);
      const len = Number(document.getElementById("sliderLen").value);
      const A = eps * conc * len;
      const T = Math.pow(10, -A) * 100;
      document.getElementById("valEps").textContent = eps.toFixed(2);
      document.getElementById("valConc").textContent = conc.toFixed(1) + " M";
      document.getElementById("valLen").textContent = len.toFixed(1) + " cm";
      document.getElementById("outAbs").textContent = A.toFixed(2);
      document.getElementById("outTrans").textContent = T.toFixed(1) + "%";

      const c = document.getElementById("canvasChem");
      const { ctx } = fitCanvas(c, 900, 220);
      // Light source
      ctx.fillStyle = "#FEF3C7"; ctx.fillRect(40, 70, 80, 80);
      ctx.strokeStyle = "#D97706"; ctx.lineWidth = 2; ctx.strokeRect(40, 70, 80, 80);
      ctx.fillStyle = "#1C1917"; ctx.font = "600 12px Inter"; ctx.fillText("Light I₀", 56, 115);
      // Incoming beam
      ctx.fillStyle = "rgba(245, 158, 11, 0.85)"; ctx.fillRect(120, 96, 230, 28);
      // Cuvette
      const cuvetteW = 90 * len;
      ctx.fillStyle = `rgba(217, 119, 6, ${Math.min(0.92, A * 0.45)})`;
      ctx.fillRect(350, 45, cuvetteW, 130);
      ctx.strokeStyle = "#1C1917"; ctx.lineWidth = 2; ctx.strokeRect(350, 45, cuvetteW, 130);
      // Transmitted beam
      ctx.fillStyle = `rgba(245, 158, 11, ${Math.max(0.08, T / 100)})`;
      ctx.fillRect(350 + cuvetteW, 96, 480 - cuvetteW, 28);
      ctx.fillStyle = "#1C1917"; ctx.fillText(`I = ${T.toFixed(1)}%`, 760, 84);
    }
    ["sliderEps", "sliderConc", "sliderLen"].forEach(id => document.getElementById(id).addEventListener("input", drawChem));

