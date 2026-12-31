    // --- SIM 5: Matrix & Eigenvalue ---
    export function drawMatrix() {
      const a = Number(document.getElementById("matA").value) || 0;
      const b = Number(document.getElementById("matB").value) || 0;
      const c = Number(document.getElementById("matC").value) || 0;
      const d = Number(document.getElementById("matD").value) || 0;

      const det = a * d - b * c;
      const tr = a + d;
      const disc = tr * tr - 4 * det;
      document.getElementById("matDet").textContent = det.toFixed(2);
      document.getElementById("matTrace").textContent = tr.toFixed(2);
      document.getElementById("matEigen").textContent = disc >= 0
        ? `${((tr + Math.sqrt(disc)) / 2).toFixed(2)}, ${((tr - Math.sqrt(disc)) / 2).toFixed(2)}`
        : "Complex";

      const cv = document.getElementById("canvasMatrix");
      const { ctx, w, h } = fitCanvas(cv, 580, 300);
      const ox = w / 2, oy = h / 2, s = 45;

      // Grid axes
      ctx.strokeStyle = "#E7E5E4"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();

      // Unit square (dashed)
      ctx.strokeStyle = "#A8A29E"; ctx.setLineDash([4, 4]);
      ctx.strokeRect(ox, oy - s, s, s);
      ctx.setLineDash([]);

      // Transformed parallelogram
      ctx.fillStyle = "rgba(253, 230, 138, 0.55)";
      ctx.strokeStyle = "#D97706"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + a * s, oy - c * s);
      ctx.lineTo(ox + (a + b) * s, oy - (c + d) * s);
      ctx.lineTo(ox + b * s, oy - d * s);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ["matA", "matB", "matC", "matD"].forEach(id => {
      document.getElementById(id).addEventListener("input", drawMatrix);
    });
    document.getElementById("btnResetMatrix").addEventListener("click", () => {
      document.getElementById("matA").value = 2;
      document.getElementById("matB").value = 0.5;
      document.getElementById("matC").value = 0;
      document.getElementById("matD").value = 1;
      drawMatrix();
    });

