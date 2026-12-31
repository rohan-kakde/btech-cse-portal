    // --- SIM 3: Optical Fiber TIR ---
    export function drawFiber() {
      const angle = Number(document.getElementById("sliderAngle").value);
      const n1 = Number(document.getElementById("sliderN1").value);
      const n2 = Number(document.getElementById("sliderN2").value);
      document.getElementById("valAngle").textContent = angle + "°";
      document.getElementById("valN1").textContent = n1.toFixed(2);
      document.getElementById("valN2").textContent = n2.toFixed(2);

      const safeN2 = Math.min(n2, n1 - 0.01);
      const crit = Math.asin(safeN2 / n1) * (180 / Math.PI);
      const na = Math.sqrt(Math.max(0, n1 * n1 - safeN2 * safeN2));
      const accept = Math.asin(Math.min(1, na)) * (180 / Math.PI);
      const isTIR = angle >= crit;

      document.getElementById("outCritical").textContent = crit.toFixed(1) + "°";
      document.getElementById("outNA").textContent = na.toFixed(3);
      document.getElementById("outAccept").textContent = accept.toFixed(1) + "°";

      const badge = document.getElementById("tirBadge");
      badge.textContent = isTIR ? "Total Internal Reflection (Guiding)" : "Refraction / Signal Loss";
      badge.className = isTIR
        ? "px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
        : "px-3 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200";

      const c = document.getElementById("canvasFiber");
      const { ctx, w } = fitCanvas(c, 900, 260);

      // Cladding & Core
      ctx.fillStyle = "#F5F5F4"; ctx.fillRect(0, 30, w, 200);
      ctx.fillStyle = "#FEF3C7"; ctx.fillRect(0, 75, w, 110);
      ctx.strokeStyle = "#D97706"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 75); ctx.lineTo(w, 75); ctx.moveTo(0, 185); ctx.lineTo(w, 185); ctx.stroke();

      ctx.fillStyle = "#57534E"; ctx.font = "11px JetBrains Mono";
      ctx.fillText(`Cladding (n₂ = ${safeN2.toFixed(2)})`, 14, 58);
      ctx.fillText(`Core (n₁ = ${n1.toFixed(2)})`, 14, 134);

      // Light ray
      const stepX = Math.tan((angle * Math.PI) / 180) * 55;
      ctx.strokeStyle = isTIR ? "#D97706" : "#E11D48";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 130);
      let x = 20 + stepX, y = 75, up = false;
      ctx.lineTo(x, y);
      if (isTIR) {
        while (x < w) {
          x += stepX * 2;
          y = up ? 75 : 185;
          ctx.lineTo(x, y);
          up = !up;
        }
      } else {
        ctx.lineTo(x + 90, 20);
      }
      ctx.stroke();
    }

    ["sliderAngle", "sliderN1", "sliderN2"].forEach(id => {
      document.getElementById(id).addEventListener("input", drawFiber);
    });

