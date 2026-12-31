    // --- SIM 2: Logic Gates ---
    let inputA = 0, inputB = 0;
    function evalGate(gate, a, b) {
      if (gate === "AND") return a & b;
      if (gate === "OR") return a | b;
      if (gate === "NOT") return a ? 0 : 1;
      if (gate === "XOR") return a ^ b;
      if (gate === "NAND") return (a & b) ? 0 : 1;
      return 0;
    }

    export function drawLogic() {
      const gate = document.getElementById("gateSelect").value;
      const out = evalGate(gate, inputA, inputB);
      const c = document.getElementById("canvasLogic");
      const { ctx } = fitCanvas(c, 420, 190);

      // Wires
      ctx.lineWidth = 3;
      ctx.strokeStyle = inputA ? "#D97706" : "#A8A29E";
      ctx.beginPath(); ctx.moveTo(40, gate === "NOT" ? 95 : 65); ctx.lineTo(140, gate === "NOT" ? 95 : 65); ctx.stroke();

      if (gate !== "NOT") {
        ctx.strokeStyle = inputB ? "#D97706" : "#A8A29E";
        ctx.beginPath(); ctx.moveTo(40, 125); ctx.lineTo(140, 125); ctx.stroke();
      }

      ctx.strokeStyle = out ? "#10B981" : "#A8A29E";
      ctx.beginPath(); ctx.moveTo(270, 95); ctx.lineTo(380, 95); ctx.stroke();

      // Gate box
      ctx.fillStyle = "#FEF3C7";
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(140, 42, 130, 106, 20); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#1C1917";
      ctx.font = "700 20px Newsreader";
      ctx.textAlign = "center";
      ctx.fillText(gate, 205, 102);

      // Output badge
      const badge = document.getElementById("logicOutputBadge");
      badge.textContent = out;
      badge.className = out
        ? "inline-flex items-center px-3 py-1 rounded-full font-mono text-sm font-bold bg-emerald-100 text-emerald-700"
        : "inline-flex items-center px-3 py-1 rounded-full font-mono text-sm font-bold bg-stone-200 text-charcoal";

      // Truth table
      const rows = gate === "NOT"
        ? [[0, "-", evalGate(gate, 0, 0)], [1, "-", evalGate(gate, 1, 0)]]
        : [[0, 0, evalGate(gate, 0, 0)], [0, 1, evalGate(gate, 0, 1)], [1, 0, evalGate(gate, 1, 0)], [1, 1, evalGate(gate, 1, 1)]];

      document.getElementById("truthTableContainer").innerHTML = `
        <table class="w-full text-xs font-mono text-center bg-white">
          <thead class="bg-amberSoft/60 text-amberDeep"><tr><th class="py-2">A</th><th class="py-2">B</th><th class="py-2">Y (${gate})</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const active = r[0] === inputA && (gate === "NOT" || r[1] === inputB);
              return `<tr class="border-t border-warmBorder ${active ? 'bg-amberSoft font-bold' : ''}"><td class="py-2">${r[0]}</td><td class="py-2">${r[1]}</td><td class="py-2 ${r[2] ? 'text-emerald-700' : ''}">${r[2]}</td></tr>`;
            }).join("")}
          </tbody>
        </table>
      `;
    }

    document.getElementById("toggleA").addEventListener("click", (e) => {
      inputA = inputA ? 0 : 1;
      e.target.textContent = `A = ${inputA}`;
      e.target.className = inputA ? "px-4 py-2 rounded-xl font-mono text-sm font-semibold border transition-all bg-amberSoft border-amberMid text-amberDeep" : "px-4 py-2 rounded-xl font-mono text-sm font-semibold border transition-all bg-white border-warmBorder text-stoneMuted";
      drawLogic();
    });
    document.getElementById("toggleB").addEventListener("click", (e) => {
      inputB = inputB ? 0 : 1;
      e.target.textContent = `B = ${inputB}`;
      e.target.className = inputB ? "px-4 py-2 rounded-xl font-mono text-sm font-semibold border transition-all bg-amberSoft border-amberMid text-amberDeep" : "px-4 py-2 rounded-xl font-mono text-sm font-semibold border transition-all bg-white border-warmBorder text-stoneMuted";
      drawLogic();
    });
    document.getElementById("gateSelect").addEventListener("change", drawLogic);

