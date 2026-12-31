    // --- SIM 14: C Pointer & Memory Address Visualizer ---
    let ptrArr = [10, 25, 42, 7, 99, 18];
    let ptrIdx = 0;
    let ptrLastJump = null;
    const PTR_BASE_ADDR = 0x1000;

    function formatAddr(idx) {
      return "0x" + (PTR_BASE_ADDR + idx * 4).toString(16).toUpperCase();
    }

    export function drawPointers() {
      const c = document.getElementById("canvasPointers");
      if (!c) return;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);

      const n = ptrArr.length;
      const padX = 50;
      const gap = 16;
      const cellW = (c.width - padX * 2 - gap * (n - 1)) / n;
      const cellH = 84;
      const cellY = 48;

      // Draw contiguous memory grid
      ptrArr.forEach((val, idx) => {
        const x = padX + idx * (cellW + gap);
        const isActive = idx === ptrIdx;

        // Address label above cell
        ctx.fillStyle = isActive ? "#B45309" : "#57534E";
        ctx.font = isActive ? "700 12px JetBrains Mono" : "12px JetBrains Mono";
        ctx.textAlign = "center";
        ctx.fillText(formatAddr(idx), x + cellW / 2, cellY - 12);

        // Memory cell box
        ctx.fillStyle = isActive ? "#FEF3C7" : "#FAF8F5";
        ctx.beginPath();
        ctx.roundRect(x, cellY, cellW, cellH, 10);
        ctx.fill();

        ctx.strokeStyle = isActive ? "#D97706" : "#D6D3D1";
        ctx.lineWidth = isActive ? 2.5 : 1.5;
        ctx.stroke();

        // Value inside cell
        ctx.fillStyle = "#1C1917";
        ctx.font = "700 22px JetBrains Mono";
        ctx.fillText(val, x + cellW / 2, cellY + 46);

        // Variable label below value
        ctx.fillStyle = "#78716C";
        ctx.font = "11px JetBrains Mono";
        ctx.fillText(`arr[${idx}]`, x + cellW / 2, cellY + 70);
      });

      // Draw pointer variable p box at bottom center
      const pBoxW = 240;
      const pBoxH = 64;
      const pBoxX = (c.width - pBoxW) / 2;
      const pBoxY = 205;

      ctx.fillStyle = "#1C1917";
      ctx.beginPath();
      ctx.roundRect(pBoxX, pBoxY, pBoxW, pBoxH, 12);
      ctx.fill();

      ctx.fillStyle = "#FDE68A";
      ctx.font = "700 13px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.fillText(`int *p = ${formatAddr(ptrIdx)}`, pBoxX + pBoxW / 2, pBoxY + 26);

      ctx.fillStyle = "#A7F3D0";
      ctx.font = "12px JetBrains Mono";
      ctx.fillText(`*p == ${ptrArr[ptrIdx]}  (&arr[${ptrIdx}])`, pBoxX + pBoxW / 2, pBoxY + 48);

      // Draw arrow from p box to active memory cell
      const targetX = padX + ptrIdx * (cellW + gap) + cellW / 2;
      const targetY = cellY + cellH + 4;
      const startX = pBoxX + pBoxW / 2;
      const startY = pBoxY - 2;

      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(startX, startY - 35, targetX, targetY + 35, targetX, targetY);
      ctx.stroke();

      // Arrowhead pointing up to active cell
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(targetX, targetY);
      ctx.lineTo(targetX - 6, targetY + 10);
      ctx.lineTo(targetX + 6, targetY + 10);
      ctx.closePath();
      ctx.fill();

      // Scale-factor jump badge
      if (ptrLastJump) {
        const badgeText = `sizeof(int): ${ptrLastJump}`;
        ctx.fillStyle = "#FEF3C7";
        ctx.strokeStyle = "#D97706";
        ctx.lineWidth = 1;
        const bw = 180;
        const bx = c.width - bw - 30;
        const by = 220;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 32, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#B45309";
        ctx.font = "600 12px JetBrains Mono";
        ctx.textAlign = "center";
        ctx.fillText(badgeText, bx + bw / 2, by + 20);
      }
    }

    document.getElementById("btnPtrInit").addEventListener("click", () => {
      ptrIdx = 0;
      ptrLastJump = null;
      document.getElementById("ptrStatus").textContent = `int *p = &arr[0]; -> p holds ${formatAddr(0)}, *p = ${ptrArr[0]}.`;
      drawPointers();
    });

    document.getElementById("btnPtrInc").addEventListener("click", () => {
      if (ptrIdx < ptrArr.length - 1) {
        const prevAddr = formatAddr(ptrIdx);
        ptrIdx++;
        ptrLastJump = "+4 bytes";
        document.getElementById("ptrStatus").textContent = `p++: ${prevAddr} -> ${formatAddr(ptrIdx)} (+4 bytes, sizeof(int)). *p = ${ptrArr[ptrIdx]}.`;
      } else {
        ptrLastJump = null;
        document.getElementById("ptrStatus").textContent = `Already at &arr[${ptrArr.length - 1}] (${formatAddr(ptrIdx)}).`;
      }
      drawPointers();
    });

    document.getElementById("btnPtrDec").addEventListener("click", () => {
      if (ptrIdx > 0) {
        const prevAddr = formatAddr(ptrIdx);
        ptrIdx--;
        ptrLastJump = "-4 bytes";
        document.getElementById("ptrStatus").textContent = `p--: ${prevAddr} -> ${formatAddr(ptrIdx)} (-4 bytes, sizeof(int)). *p = ${ptrArr[ptrIdx]}.`;
      } else {
        ptrLastJump = null;
        document.getElementById("ptrStatus").textContent = `Already at &arr[0] (${formatAddr(0)}).`;
      }
      drawPointers();
    });

    document.getElementById("btnPtrDerefSet").addEventListener("click", () => {
      const newVal = Number(document.getElementById("ptrNewValInput").value);
      ptrArr[ptrIdx] = Number.isNaN(newVal) ? 0 : newVal;
      ptrLastJump = null;
      document.getElementById("ptrStatus").textContent = `*p = ${ptrArr[ptrIdx]}; -> wrote ${ptrArr[ptrIdx]} into ${formatAddr(ptrIdx)} (arr[${ptrIdx}]).`;
      drawPointers();
    });

    // ======================= INTERACTIVE QUIZ MODE =======================
