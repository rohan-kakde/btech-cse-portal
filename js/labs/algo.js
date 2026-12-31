    // --- SIM 1: Search & Sort (Bubble Sort, Selection Sort, Linear Search, Binary Search) ---
    let algoArr = [64, 25, 12, 42, 11, 90, 34, 52, 78, 19];
    let algoHighlight = [];
    let algoFound = -1;
    let algoMinIdx = -1;
    let algoSortedIndices = [];
    let algoComparisons = 0;
    let algoSwaps = 0;
    let algoTimer = null;

    function updateAlgoCounters(comparisons, swaps) {
      algoComparisons = comparisons;
      algoSwaps = swaps;
      const cmpEl = document.getElementById("algoComparisons");
      const swpEl = document.getElementById("algoSwaps");
      if (cmpEl) cmpEl.textContent = algoComparisons;
      if (swpEl) swpEl.textContent = algoSwaps;
    }

    export function drawAlgo() {
      const c = document.getElementById("canvasAlgo");
      if (!c) return;
      const { ctx, w, h: ch } = fitCanvas(c, 900, 280);
      const padX = 40;
      const gap = 12;
      const barW = (w - padX * 2 - gap * (algoArr.length - 1)) / algoArr.length;
      const maxVal = Math.max(...algoArr, 90);

      algoArr.forEach((val, idx) => {
        const h = (val / maxVal) * (ch - 70);
        const x = padX + idx * (barW + gap);
        const y = ch - 35 - h;

        let fill = "#FDE68A";
        let stroke = "#D97706";
        if (idx === algoFound) {
          fill = "#10B981";
          stroke = "#059669";
        } else if (idx === algoMinIdx) {
          fill = "#7C3AED";
          stroke = "#5B21B6";
        } else if (algoHighlight.includes(idx)) {
          fill = "#D97706";
          stroke = "#B45309";
        } else if (algoSortedIndices.includes(idx)) {
          fill = "#BAE6FD";
          stroke = "#0284C7";
        }

        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, h, [8, 8, 2, 2]);
        ctx.fill();

        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#1C1917";
        ctx.font = "600 13px JetBrains Mono";
        ctx.textAlign = "center";
        ctx.fillText(val, x + barW / 2, y - 8);

        ctx.fillStyle = "#57534E";
        ctx.font = "11px JetBrains Mono";
        ctx.fillText(`[${idx}]`, x + barW / 2, ch - 14);
      });
    }

    document.getElementById("btnResetAlgo").addEventListener("click", () => {
      stopAllSimTimers();
      algoArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 80) + 10);
      algoArr[3] = 42;
      algoHighlight = [];
      algoFound = -1;
      algoMinIdx = -1;
      algoSortedIndices = [];
      updateAlgoCounters(0, 0);
      document.getElementById("algoStatus").textContent = "Generated new unsorted array.";
      drawAlgo();
    });

    document.getElementById("btnBubbleSort").addEventListener("click", () => {
      stopAllSimTimers();
      algoFound = -1;
      algoMinIdx = -1;
      algoSortedIndices = [];
      updateAlgoCounters(0, 0);
      let i = 0, j = 0;
      document.getElementById("algoStatus").textContent = "Running Bubble Sort...";
      algoTimer = setInterval(() => {
        if (i >= algoArr.length - 1) {
          clearInterval(algoTimer);
          algoHighlight = [];
          algoSortedIndices = algoArr.map((_, idx) => idx);
          document.getElementById("algoStatus").textContent = "Array sorted! Ready for Binary Search.";
          drawAlgo();
          return;
        }
        algoHighlight = [j, j + 1];
        algoComparisons++;
        if (algoArr[j] > algoArr[j + 1]) {
          [algoArr[j], algoArr[j + 1]] = [algoArr[j + 1], algoArr[j]];
          algoSwaps++;
        }
        updateAlgoCounters(algoComparisons, algoSwaps);
        drawAlgo();
        j++;
        if (j >= algoArr.length - i - 1) {
          algoSortedIndices.push(algoArr.length - 1 - i);
          j = 0;
          i++;
        }
      }, 220);
    });

    document.getElementById("btnSelectionSort").addEventListener("click", () => {
      clearInterval(algoTimer);
      algoFound = -1;
      algoSortedIndices = [];
      updateAlgoCounters(0, 0);
      let i = 0;
      let minIdx = 0;
      let j = 1;
      algoMinIdx = 0;
      document.getElementById("algoStatus").textContent = "Running Selection Sort...";
      algoTimer = setInterval(() => {
        if (i >= algoArr.length - 1) {
          clearInterval(algoTimer);
          algoHighlight = [];
          algoMinIdx = -1;
          algoSortedIndices = algoArr.map((_, idx) => idx);
          document.getElementById("algoStatus").textContent = "Array sorted with Selection Sort!";
          drawAlgo();
          return;
        }

        algoSortedIndices = Array.from({ length: i }, (_, idx) => idx);

        if (j < algoArr.length) {
          algoHighlight = [j];
          algoMinIdx = minIdx;
          algoComparisons++;
          if (algoArr[j] < algoArr[minIdx]) {
            minIdx = j;
            algoMinIdx = minIdx;
          }
          updateAlgoCounters(algoComparisons, algoSwaps);
          drawAlgo();
          j++;
        } else {
          if (minIdx !== i) {
            [algoArr[i], algoArr[minIdx]] = [algoArr[minIdx], algoArr[i]];
            algoSwaps++;
            updateAlgoCounters(algoComparisons, algoSwaps);
          }
          i++;
          minIdx = i;
          j = i + 1;
          algoHighlight = [];
          algoMinIdx = i < algoArr.length - 1 ? minIdx : -1;
          drawAlgo();
        }
      }, 220);
    });

    document.getElementById("btnLinearSearch").addEventListener("click", () => {
      clearInterval(algoTimer);
      const target = Number(document.getElementById("searchTargetInput").value);
      let i = 0;
      algoFound = -1;
      algoMinIdx = -1;
      algoSortedIndices = [];
      updateAlgoCounters(0, 0);
      document.getElementById("algoStatus").textContent = `Running Linear Search for ${target}...`;
      algoTimer = setInterval(() => {
        if (i >= algoArr.length) {
          clearInterval(algoTimer);
          algoHighlight = [];
          document.getElementById("algoStatus").textContent = `Target ${target} not found.`;
          drawAlgo();
          return;
        }
        algoHighlight = [i];
        algoComparisons++;
        updateAlgoCounters(algoComparisons, algoSwaps);
        if (algoArr[i] === target) {
          algoFound = i;
          clearInterval(algoTimer);
          document.getElementById("algoStatus").textContent = `Found ${target} at index [${i}]!`;
        }
        drawAlgo();
        i++;
      }, 350);
    });

    document.getElementById("btnBinarySearch").addEventListener("click", () => {
      stopAllSimTimers();
      algoArr.sort((a, b) => a - b);
      const target = Number(document.getElementById("searchTargetInput").value);
      let lo = 0, hi = algoArr.length - 1;
      algoFound = -1;
      algoMinIdx = -1;
      algoSortedIndices = algoArr.map((_, idx) => idx);
      updateAlgoCounters(0, 0);
      document.getElementById("algoStatus").textContent = `Sorted array. Searching for ${target}...`;
      algoTimer = setInterval(() => {
        if (lo > hi) {
          clearInterval(algoTimer);
          algoHighlight = [];
          document.getElementById("algoStatus").textContent = `Target ${target} not found.`;
          drawAlgo();
          return;
        }
        const mid = Math.floor((lo + hi) / 2);
        algoHighlight = [lo, mid, hi];
        algoComparisons++;
        updateAlgoCounters(algoComparisons, algoSwaps);
        if (algoArr[mid] === target) {
          algoFound = mid;
          clearInterval(algoTimer);
          document.getElementById("algoStatus").textContent = `Found ${target} at index [${mid}]!`;
        } else if (algoArr[mid] < target) {
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
        drawAlgo();
      }, 650);
    });

