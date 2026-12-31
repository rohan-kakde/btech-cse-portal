    // --- SIM 9: Fuzzy Set Membership ---
    export function drawFuzzy() {
      const a = Number(document.getElementById("sliderFa").value);
      const b = Number(document.getElementById("sliderFb").value);
      const cVal = Number(document.getElementById("sliderFc").value);
      document.getElementById("valFa").textContent = a;
      document.getElementById("valFb").textContent = b;
      document.getElementById("valFc").textContent = cVal;

      const cv = document.getElementById("canvasFuzzy");
      const { ctx, w: cw, h: ch } = fitCanvas(cv, 900, 220);
      const pad = 45, w = cw - pad * 2, h = ch - 60;
      const sx = (x) => pad + (x / 10) * w;
      const sy = (y) => 180 - y * h;

      ctx.strokeStyle = "#E7E5E4"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pad, 180); ctx.lineTo(cw - pad, 180); ctx.moveTo(pad, 20); ctx.lineTo(pad, 180); ctx.stroke();

      ctx.fillStyle = "rgba(253, 230, 138, 0.55)";
      ctx.strokeStyle = "#D97706"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx(a), sy(0));
      ctx.lineTo(sx(b), sy(1));
      ctx.lineTo(sx(cVal), sy(0));
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#57534E"; ctx.font = "11px JetBrains Mono";
      ctx.fillText("μ(x)=1", 6, sy(1) + 4);
      ctx.fillText("μ(x)=0", 6, sy(0) + 4);
    }
    ["sliderFa", "sliderFb", "sliderFc"].forEach(id => document.getElementById(id).addEventListener("input", drawFuzzy));

