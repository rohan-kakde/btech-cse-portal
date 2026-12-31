    // --- SIM 4: CPU Cycle ---
    const cpuStages = [
      { name: "FETCH", desc: "PC sends address to Memory; Instruction loaded into IR via Bus." },
      { name: "DECODE", desc: "Control Unit interprets opcode & addressing mode in IR." },
      { name: "EXECUTE", desc: "ALU performs arithmetic/logic operation using registers." },
      { name: "CACHE / MEM", desc: "Checking L1 Cache: HIT! Data written back in 1 cycle." }
    ];
    let cpuIdx = -1, cpuTimer = null;

    export function drawCpu() {
      const c = document.getElementById("canvasCpu");
      const { ctx } = fitCanvas(c, 900, 280);

      const boxes = [
        { x: 60, y: 90, w: 160, h: 100, label: "1. FETCH", sub: "PC → IR" },
        { x: 270, y: 90, w: 160, h: 100, label: "2. DECODE", sub: "Control Unit" },
        { x: 480, y: 90, w: 160, h: 100, label: "3. EXECUTE", sub: "ALU & Regs" },
        { x: 690, y: 90, w: 150, h: 100, label: "4. CACHE/MEM", sub: "Hit / Miss" }
      ];

      boxes.forEach((b, i) => {
        const active = i === cpuIdx;
        ctx.fillStyle = active ? "#FEF3C7" : "#FFFFFF";
        ctx.strokeStyle = active ? "#D97706" : "#D6D3D1";
        ctx.lineWidth = active ? 3 : 1.5;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.stroke();

        ctx.fillStyle = active ? "#D97706" : "#1C1917";
        ctx.font = "600 14px Inter"; ctx.textAlign = "center";
        ctx.fillText(b.label, b.x + b.w / 2, b.y + 44);
        ctx.fillStyle = "#57534E"; ctx.font = "12px JetBrains Mono";
        ctx.fillText(b.sub, b.x + b.w / 2, b.y + 70);

        if (i < boxes.length - 1) {
          ctx.strokeStyle = i < cpuIdx ? "#D97706" : "#D6D3D1";
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(b.x + b.w + 4, b.y + 50); ctx.lineTo(boxes[i + 1].x - 4, b.y + 50); ctx.stroke();
        }
      });
    }

    document.getElementById("btnStepCpu").addEventListener("click", () => {
      stopAllSimTimers();
      cpuIdx = (cpuIdx + 1) % cpuStages.length;
      document.getElementById("cpuStatus").innerHTML = `<strong>${cpuStages[cpuIdx].name}:</strong> ${cpuStages[cpuIdx].desc}`;
      drawCpu();
    });
    document.getElementById("btnAutoCpu").addEventListener("click", () => {
      stopAllSimTimers();
      cpuTimer = setInterval(() => {
        cpuIdx = (cpuIdx + 1) % cpuStages.length;
        document.getElementById("cpuStatus").innerHTML = `<strong>${cpuStages[cpuIdx].name}:</strong> ${cpuStages[cpuIdx].desc}`;
        drawCpu();
      }, 1100);
    });
    document.getElementById("btnResetCpu").addEventListener("click", () => {
      stopAllSimTimers();
      cpuIdx = -1;
      document.getElementById("cpuStatus").textContent = "Stage: Idle — Click Step Cycle or Auto Play.";
      drawCpu();
    });

