    // --- SIM 10: Python List Slicing ---
    const pyList = ['B','T','E','C','H','_','C','S','E'];
    export function drawPySlice() {
      const start = Number(document.getElementById("pyStart").value) || 0;
      const stop = Number(document.getElementById("pyStop").value) || 5;
      const step = Math.max(1, Number(document.getElementById("pyStep").value) || 1);
      const selected = new Set();
      const s = start < 0 ? Math.max(0, pyList.length + start) : start;
      const e = stop < 0 ? Math.max(0, pyList.length + stop) : Math.min(pyList.length, stop);
      const out = [];
      for (let i = s; i < e; i += step) {
        if (i >= 0 && i < pyList.length) {
          selected.add(i);
          out.push(pyList[i]);
        }
      }
      document.getElementById("pySliceBoxes").innerHTML = pyList.map((ch, idx) => `
        <div class="w-11 h-12 rounded-xl border-2 flex flex-col items-center justify-center font-mono text-xs transition ${selected.has(idx) ? 'bg-amberSoft border-amberDeep text-amberDeep font-bold' : 'bg-white border-warmBorder text-stoneMuted'}">
          <span>${ch}</span>
          <span class="text-[9px] opacity-70">${idx}</span>
        </div>
      `).join("");
      document.getElementById("pySliceResult").textContent = JSON.stringify(out);
    }
    ["pyStart", "pyStop", "pyStep"].forEach(id => document.getElementById(id).addEventListener("input", drawPySlice));

