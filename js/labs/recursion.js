    // --- SIM 13: Recursion & Call Stack ---
    let recSteps = [];
    let recStepIdx = 0;
    let recTimer = null;

    function buildRecursionSteps(fn, n) {
      const val = Math.max(1, Math.min(6, Number(n) || 4));
      const steps = [];
      const stack = [];

      if (fn === "factorial") {
        steps.push({ stack: [], line: -1, phase: "Ready", msg: `Ready to trace factorial(${val}). Click Play or Step to start.`, result: "--" });
        for (let k = val; k >= 1; k--) {
          if (k === 1) {
            stack.push({ label: "factorial(1)", status: "base case → 1", tone: "base" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 1,
              phase: "Base Case",
              msg: "Reached base case factorial(1) = 1. Now unwinding the stack.",
              result: "--"
            });
          } else {
            stack.push({ label: `factorial(${k})`, status: `waiting for ${k} * factorial(${k - 1})`, tone: "push" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 2,
              phase: "Push Frame",
              msg: `Pushed factorial(${k}); pausing to evaluate factorial(${k - 1}).`,
              result: "--"
            });
          }
        }
        let acc = 1;
        stack.pop();
        for (let k = 2; k <= val; k++) {
          const prev = acc;
          acc = k * prev;
          stack[stack.length - 1] = { label: `factorial(${k})`, status: `returns ${k} × ${prev} = ${acc}`, tone: "ret" };
          steps.push({
            stack: stack.map(f => ({ ...f })),
            line: 2,
            phase: "Unwind / Return",
            msg: `factorial(${k - 1}) returned ${prev}, so factorial(${k}) returns ${k} × ${prev} = ${acc}.`,
            result: k === val ? String(acc) : "--"
          });
          stack.pop();
        }
        if (val === 1) {
          steps[steps.length - 1].result = "1";
        } else {
          steps.push({
            stack: [],
            line: -1,
            phase: "Done",
            msg: `Call stack empty. Final result: factorial(${val}) = ${acc}.`,
            result: String(acc)
          });
        }
      } else {
        steps.push({ stack: [], line: -1, phase: "Ready", msg: `Ready to trace power(2, ${val}). Click Play or Step to start.`, result: "--" });
        for (let k = val; k >= 0; k--) {
          if (k === 0) {
            stack.push({ label: "power(2, 0)", status: "base case → 1", tone: "base" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 1,
              phase: "Base Case",
              msg: "Reached base case power(2, 0) = 1. Now unwinding the stack.",
              result: "--"
            });
          } else {
            stack.push({ label: `power(2, ${k})`, status: `waiting for 2 * power(2, ${k - 1})`, tone: "push" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 2,
              phase: "Push Frame",
              msg: `Pushed power(2, ${k}); pausing to evaluate power(2, ${k - 1}).`,
              result: "--"
            });
          }
        }
        let acc = 1;
        stack.pop();
        for (let k = 1; k <= val; k++) {
          const prev = acc;
          acc = 2 * prev;
          stack[stack.length - 1] = { label: `power(2, ${k})`, status: `returns 2 × ${prev} = ${acc}`, tone: "ret" };
          steps.push({
            stack: stack.map(f => ({ ...f })),
            line: 2,
            phase: "Unwind / Return",
            msg: `power(2, ${k - 1}) returned ${prev}, so power(2, ${k}) returns 2 × ${prev} = ${acc}.`,
            result: k === val ? String(acc) : "--"
          });
          stack.pop();
        }
        steps.push({
          stack: [],
          line: -1,
          phase: "Done",
          msg: `Call stack empty. Final result: power(2, ${val}) = ${acc}.`,
          result: String(acc)
        });
      }
      return steps;
    }

    function getRecCodeLines(fn) {
      if (fn === "factorial") {
        return [
          "int factorial(int n) {",
          "  if (n <= 1) return 1;",
          "  return n * factorial(n - 1);",
          "}"
        ];
      }
      return [
        "int power(int base, int n) {",
        "  if (n == 0) return 1;",
        "  return base * power(base, n - 1);",
        "}"
      ];
    }

    function stopRecPlay() {
      if (recTimer) {
        clearInterval(recTimer);
        recTimer = null;
      }
      const playBtn = document.getElementById("btnRecPlay");
      if (playBtn) playBtn.textContent = "Play";
    }

    function resetRecursion() {
      stopRecPlay();
      const fn = document.getElementById("recFnSelect").value;
      const nInput = document.getElementById("recNInput");
      const clamped = Math.max(1, Math.min(6, Number(nInput.value) || 4));
      nInput.value = clamped;
      recSteps = buildRecursionSteps(fn, clamped);
      recStepIdx = 0;
      drawRecursion();
    }

    export function drawRecursion() {
      const fn = document.getElementById("recFnSelect").value;
      if (!recSteps.length) {
        recSteps = buildRecursionSteps(fn, document.getElementById("recNInput").value);
      }
      const st = recSteps[Math.min(recStepIdx, recSteps.length - 1)];
      const lines = getRecCodeLines(fn);
      document.getElementById("recCodeBox").innerHTML = lines.map((line, i) => `
        <div class="px-2 py-0.5 rounded ${st.line === i ? 'bg-amberDeep/40 text-amberLight font-semibold' : ''}">${line.replace(/</g, "&lt;")}</div>
      `).join("");

      document.getElementById("recStatus").textContent = `Step ${recStepIdx}/${recSteps.length - 1}: ${st.msg}`;
      document.getElementById("recDepth").textContent = st.stack.length;
      document.getElementById("recPhase").textContent = st.phase;
      document.getElementById("recResult").textContent = st.result;

      const cv = document.getElementById("canvasRecursion");
      if (!cv) return;
      const { ctx, w, h } = fitCanvas(cv, 600, 320);

      ctx.strokeStyle = "#E7E5E4";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, h - 26);
      ctx.lineTo(w - 40, h - 26);
      ctx.stroke();

      ctx.fillStyle = "#57534E";
      ctx.font = "11px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.fillText("Call Stack (bottom → top)", w / 2, h - 9);

      if (!st.stack.length) {
        ctx.fillStyle = "#A8A29E";
        ctx.font = "13px Inter";
        ctx.fillText("Stack is empty", w / 2, h / 2);
        return;
      }

      const frameH = 34;
      const gap = 6;
      const frameW = w - 140;
      const startX = 70;
      st.stack.forEach((frame, idx) => {
        const y = h - 34 - (idx + 1) * frameH - idx * gap;
        const isTop = idx === st.stack.length - 1;
        if (frame.tone === "base") {
          ctx.fillStyle = "#ECFDF5";
          ctx.strokeStyle = "#10B981";
        } else if (frame.tone === "ret") {
          ctx.fillStyle = "#FEF3C7";
          ctx.strokeStyle = "#D97706";
        } else {
          ctx.fillStyle = isTop ? "#FEF3C7" : "#FFFFFF";
          ctx.strokeStyle = isTop ? "#D97706" : "#D6D3D1";
        }
        ctx.lineWidth = isTop ? 2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(startX, y, frameW, frameH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1C1917";
        ctx.font = "600 12px JetBrains Mono";
        ctx.textAlign = "left";
        ctx.fillText(frame.label, startX + 12, y + 21);

        ctx.fillStyle = "#57534E";
        ctx.font = "11px Inter";
        ctx.textAlign = "right";
        ctx.fillText(frame.status, startX + frameW - 12, y + 21);

        if (isTop) {
          ctx.fillStyle = "#D97706";
          ctx.font = "700 10px JetBrains Mono";
          ctx.textAlign = "right";
          ctx.fillText("TOP →", startX - 8, y + 21);
        }
      });
    }

    document.getElementById("btnRecStep").addEventListener("click", () => {
      stopRecPlay();
      if (!recSteps.length) resetRecursion();
      if (recStepIdx < recSteps.length - 1) {
        recStepIdx++;
        drawRecursion();
      }
    });

    document.getElementById("btnRecPlay").addEventListener("click", () => {
      if (recTimer) {
        stopRecPlay();
        return;
      }
      if (!recSteps.length) resetRecursion();
      if (recStepIdx >= recSteps.length - 1) {
        recStepIdx = 0;
        drawRecursion();
      }
      document.getElementById("btnRecPlay").textContent = "Pause";
      recTimer = setInterval(() => {
        if (recStepIdx >= recSteps.length - 1) {
          stopRecPlay();
          return;
        }
        recStepIdx++;
        drawRecursion();
      }, 850);
    });

    document.getElementById("btnRecReset").addEventListener("click", resetRecursion);
    document.getElementById("recFnSelect").addEventListener("change", resetRecursion);
    document.getElementById("recNInput").addEventListener("change", resetRecursion);

    // Privacy Notice Modal
    const privacyModal = document.getElementById("privacyModal");
    const openPrivacyModalBtn = document.getElementById("openPrivacyModalBtn");
    if (privacyModal && openPrivacyModalBtn) {
      openPrivacyModalBtn.addEventListener("click", () => {
        privacyModal.showModal();
      });

      // Fallback light-dismiss for browsers without native <dialog closedby="any">
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const isOutsideModal = (e) => {
          const r = privacyModal.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        privacyModal.addEventListener("pointerdown", (e) => {
          pressedOutside = isOutsideModal(e);
        });
        privacyModal.addEventListener("pointerup", (e) => {
          if (pressedOutside && isOutsideModal(e)) privacyModal.close();
          pressedOutside = false;
        });
      }
    }

    // ======================= CONCEPT DEPENDENCY GRAPH =======================
    const CONCEPT_GRAPH_NODES = [
      // Column 0: Early Sem I foundations
      { id: "s1-c-u1", shortLabel: "C Basics & Operators", track: "programming", col: 0 },
      { id: "s1-c-u2", shortLabel: "C Loops & Branching", track: "programming", col: 0 },
      { id: "s1-alg-u1", shortLabel: "Linear Algebra I", track: "math", col: 0 },
      { id: "s1-bee-u1", shortLabel: "Analog & Op-Amps", track: "science", col: 0 },
      { id: "s1-bee-u2", shortLabel: "Digital Logic Gates", track: "systems", col: 0 },
      { id: "s1-chem-u3", shortLabel: "Nanomaterials", track: "science", col: 0 },

      // Column 1: Core Sem I concepts
      { id: "s1-c-u3", shortLabel: "C Arrays (1D & 2D)", track: "programming", col: 1 },
      { id: "s1-c-u4", shortLabel: "Strings & Pointers", track: "programming", col: 1 },
      { id: "s1-c-u5", shortLabel: "C Functions & Recursion", track: "programming", col: 1 },
      { id: "s1-alg-u2", shortLabel: "Vector Spaces & Rank", track: "math", col: 1 },
      { id: "s1-alg-u5", shortLabel: "Sequences & Series", track: "math", col: 1 },
      { id: "s1-bee-u3", shortLabel: "Microcontrollers & ADC", track: "systems", col: 1 },
      { id: "s1-web-u2", shortLabel: "Git, Tools & Deploy", track: "systems", col: 1 },

      // Column 2: Sem II entry & bridge
      { id: "s2-py-u1", shortLabel: "Python Data Types & I/O", track: "programming", col: 2 },
      { id: "s2-py-u2", shortLabel: "Python Control Flow", track: "programming", col: 2 },
      { id: "s2-mfcs-u1", shortLabel: "Relations & Functions", track: "math", col: 2 },
      { id: "s2-mfcs-u2", shortLabel: "Set Theory & Fuzzy Logic", track: "math", col: 2 },
      { id: "s2-cao-u1", shortLabel: "CPU Functional Blocks", track: "systems", col: 2 },
      { id: "s2-cao-u2", shortLabel: "ALU & Arithmetic", track: "systems", col: 2 },
      { id: "s2-phy-u3", shortLabel: "Semiconductor Physics", track: "science", col: 2 },

      // Column 3: Sem II advanced topics
      { id: "s2-py-u3", shortLabel: "Python Functions & Lists", track: "programming", col: 3 },
      { id: "s2-py-u4", shortLabel: "Tuples, Sets & Dicts", track: "programming", col: 3 },
      { id: "s2-mfcs-u3", shortLabel: "Curve Fitting & Reg.", track: "math", col: 3 },
      { id: "s2-mfcs-u5", shortLabel: "Combinatorics & Rec.", track: "math", col: 3 },
      { id: "s2-cao-u3", shortLabel: "Cache & Memory Org.", track: "systems", col: 3 },
      { id: "s2-cao-u4", shortLabel: "I/O & Interrupts", track: "systems", col: 3 },
      { id: "s2-linux-u1", shortLabel: "Linux & Shell Scripts", track: "systems", col: 3 },
      { id: "s2-phy-u5", shortLabel: "Nanotechnology", track: "science", col: 3 }
    ];

    const CONCEPT_GRAPH_EDGES = [
      ["s1-c-u1", "s1-c-u2"],
      ["s1-c-u1", "s2-py-u1"],
      ["s1-c-u2", "s1-c-u3"],
      ["s1-c-u2", "s2-py-u2"],
      ["s1-c-u3", "s1-c-u4"],
      ["s1-c-u3", "s2-py-u3"],
      ["s1-c-u4", "s2-cao-u3"],
      ["s1-c-u5", "s2-py-u3"],
      ["s1-c-u5", "s2-mfcs-u5"],
      ["s2-py-u1", "s2-py-u2"],
      ["s2-py-u2", "s2-py-u3"],
      ["s2-py-u3", "s2-py-u4"],
      ["s1-alg-u1", "s1-alg-u2"],
      ["s1-alg-u1", "s2-mfcs-u3"],
      ["s1-alg-u2", "s2-mfcs-u1"],
      ["s1-alg-u5", "s2-mfcs-u5"],
      ["s2-mfcs-u1", "s2-mfcs-u2"],
      ["s1-bee-u2", "s2-cao-u1"],
      ["s1-bee-u2", "s2-cao-u2"],
      ["s1-bee-u3", "s2-cao-u4"],
      ["s2-cao-u1", "s2-cao-u3"],
      ["s2-cao-u1", "s2-cao-u4"],
      ["s1-web-u2", "s2-linux-u1"],
      ["s1-bee-u1", "s2-phy-u3"],
      ["s1-chem-u3", "s2-phy-u5"]
    ];

    let graphTrack = "all";
    let graphSearchQuery = "";
    let selectedGraphNode = null;
    let hoveredGraphNode = null;
    let graphRenderCache = null;

    function buildDependencyGraph(nodes, edges) {
      const nodeMap = new Map();
      nodes.forEach(n => {
        if (n && n.id) nodeMap.set(n.id, n);
      });

      const prereqMap = new Map();
      const dependentMap = new Map();
      nodeMap.forEach((_, id) => {
        prereqMap.set(id, []);
        dependentMap.set(id, []);
      });

      const validEdges = [];
      edges.forEach(edge => {
        if (!Array.isArray(edge) || edge.length < 2) return;
        const [fromId, toId] = edge;
        if (!fromId || !toId || fromId === toId) return;
        if (!nodeMap.has(fromId) || !nodeMap.has(toId)) return;
        validEdges.push([fromId, toId]);
        prereqMap.get(toId).push(fromId);
        dependentMap.get(fromId).push(toId);
      });

      function getRelatedNodes(startId, adjMap) {
        const visited = new Set();
        if (!nodeMap.has(startId)) return visited;
        const queue = [...(adjMap.get(startId) || [])];
        while (queue.length) {
          const cur = queue.shift();
          if (cur === startId || visited.has(cur)) continue;
          visited.add(cur);
          (adjMap.get(cur) || []).forEach(next => {
            if (!visited.has(next) && next !== startId) queue.push(next);
          });
        }
        return visited;
      }

      return { nodeMap, validEdges, prereqMap, dependentMap, getRelatedNodes };
    }

    function getGraphNodeStyle(nodeId, focusId, prereqs, dependents, matchesSearch) {
      const isDone = progressState[nodeId] === "completed";
      if (focusId) {
        if (nodeId === focusId) {
          return { fill: "#1C1917", stroke: "#D97706", strokeWidth: 2.5, titleColor: "#FFFFFF", metaColor: "#FDE68A", dotColor: isDone ? "#10B981" : "#F59E0B", opacity: 1 };
        }
        if (prereqs.has(nodeId)) {
          return { fill: "#FEF3C7", stroke: "#D97706", strokeWidth: 2, titleColor: "#1C1917", metaColor: "#B45309", dotColor: isDone ? "#10B981" : "#D97706", opacity: 1 };
        }
        if (dependents.has(nodeId)) {
          return { fill: "#EFF6FF", stroke: "#2563EB", strokeWidth: 2, titleColor: "#1C1917", metaColor: "#1D4ED8", dotColor: isDone ? "#10B981" : "#2563EB", opacity: 1 };
        }
        return {
          fill: isDone ? "#ECFDF5" : "#FFFFFF",
          stroke: isDone ? "#10B981" : "#E7E5E4",
          strokeWidth: 1.5,
          titleColor: "#1C1917",
          metaColor: "#57534E",
          dotColor: isDone ? "#10B981" : "#D6D3D1",
          opacity: 0.24
        };
      }
      return {
        fill: isDone ? "#ECFDF5" : "#FFFFFF",
        stroke: matchesSearch === false ? "#E7E5E4" : (isDone ? "#10B981" : "#E7E5E4"),
        strokeWidth: matchesSearch === true ? 2.2 : 1.5,
        titleColor: "#1C1917",
        metaColor: "#57534E",
        dotColor: isDone ? "#10B981" : "#D6D3D1",
        opacity: matchesSearch === false ? 0.25 : 1
      };
    }

    function updateGraphHighlights() {
      if (!graphRenderCache) return;
      const { graph, visibleIds, searchMatches } = graphRenderCache;
      const focusId = hoveredGraphNode || selectedGraphNode;
      const prereqs = focusId ? graph.getRelatedNodes(focusId, graph.prereqMap) : new Set();
      const dependents = focusId ? graph.getRelatedNodes(focusId, graph.dependentMap) : new Set();

      document.querySelectorAll("#conceptGraphSvg g.graph-node").forEach(el => {
        const id = el.dataset.nodeId;
        const matchFlag = graphSearchQuery ? searchMatches.has(id) : null;
        const st = getGraphNodeStyle(id, focusId, prereqs, dependents, matchFlag);
        el.setAttribute("opacity", st.opacity);
        const rect = el.querySelector(".node-box");
        const dot = el.querySelector(".node-dot");
        const title = el.querySelector(".node-title");
        const meta = el.querySelector(".node-meta");
        if (rect) {
          rect.setAttribute("fill", st.fill);
          rect.setAttribute("stroke", st.stroke);
          rect.setAttribute("stroke-width", st.strokeWidth);
        }
        if (dot) dot.setAttribute("fill", st.dotColor);
        if (title) title.setAttribute("fill", st.titleColor);
        if (meta) meta.setAttribute("fill", st.metaColor);
      });

      document.querySelectorAll("#conceptGraphSvg path.graph-edge").forEach(path => {
        const from = path.dataset.from;
        const to = path.dataset.to;
        if (!focusId) {
          const dim = graphSearchQuery && !searchMatches.has(from) && !searchMatches.has(to);
          path.setAttribute("stroke", "#D6D3D1");
          path.setAttribute("stroke-width", "1.75");
          path.setAttribute("opacity", dim ? "0.2" : "0.9");
          path.setAttribute("marker-end", "url(#arrowDefault)");
          return;
        }
        const isPrereqEdge = (to === focusId || prereqs.has(to)) && prereqs.has(from);
        const isDownstreamEdge = (from === focusId || dependents.has(from)) && dependents.has(to);
        if (isPrereqEdge) {
          path.setAttribute("stroke", "#D97706");
          path.setAttribute("stroke-width", "2.4");
          path.setAttribute("opacity", "1");
          path.setAttribute("marker-end", "url(#arrowPrereq)");
        } else if (isDownstreamEdge) {
          path.setAttribute("stroke", "#2563EB");
          path.setAttribute("stroke-width", "2.4");
          path.setAttribute("opacity", "1");
          path.setAttribute("marker-end", "url(#arrowDownstream)");
        } else {
          path.setAttribute("stroke", "#E7E5E4");
          path.setAttribute("stroke-width", "1.5");
          path.setAttribute("opacity", "0.2");
          path.setAttribute("marker-end", "url(#arrowDefault)");
        }
      });

      renderGraphInspector(focusId, prereqs, dependents, visibleIds);
    }

    function renderGraphInspector(focusId, prereqs, dependents, visibleIds) {
      const box = document.getElementById("graphInspector");
      const clearBtn = document.getElementById("btnClearGraphSelect");
      if (clearBtn) clearBtn.classList.toggle("hidden", !selectedGraphNode);
      if (!focusId) {
        box.innerHTML = `<p class="text-xs sm:text-sm text-stoneMuted">Click or hover any unit node above to inspect its prerequisites, downstream Semester II topics, and completion status.</p>`;
        return;
      }

      const unitMap = Object.fromEntries(getAllUnits().map(u => [u.id, u]));
      const nodeMeta = CONCEPT_GRAPH_NODES.find(n => n.id === focusId);
      const unit = unitMap[focusId];
      if (!unit || !nodeMeta) return;

      const isDone = progressState[focusId] === "completed";
      const makeChips = (idSet, emptyText, chipStyle) => {
        const ids = Array.from(idSet).filter(id => visibleIds.has(id) || graphTrack === "all");
        if (!ids.length) return `<span class="text-xs text-stoneMuted italic">${emptyText}</span>`;
        return ids.map(id => {
          const n = CONCEPT_GRAPH_NODES.find(item => item.id === id);
          const u = unitMap[id];
          const label = n ? n.shortLabel : (u ? u.title : id);
          return `<button type="button" onclick="focusGraphNode('${id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${chipStyle}">${label}</button>`;
        }).join("");
      };

      box.innerHTML = `
        <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1.5">
              <span class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-amberSoft text-amberDeep border border-amberLight">${unit.courseCode}</span>
              <span class="text-[11px] font-medium px-2 py-0.5 rounded bg-cream border border-warmBorder text-stoneMuted">${unit.sem}</span>
              ${getStatusBadge(progressState[focusId] || "none")}
            </div>
            <h3 class="font-serif text-lg sm:text-xl font-semibold text-charcoal">${unit.courseName} — ${unit.title}</h3>
            <p class="text-xs text-stoneMuted mt-1 leading-relaxed">${unit.topics}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" onclick="quickToggleComplete('${focusId}')" class="px-3 py-1.5 rounded-xl text-xs font-medium transition ${isDone ? 'bg-emerald-600 text-white' : 'bg-amberSoft text-amberDeep border border-amberLight hover:bg-amberLight'}">
              ${isDone ? "✓ Completed" : "Mark Complete"}
            </button>
            <button type="button" onclick="openNotesDrawer('${focusId}', '${unit.courseCode.replace(/'/g, "\\'")}', '${unit.title.replace(/'/g, "\\'")}', '${unit.topics.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-warmBorder hover:border-amberMid transition">
              ${notesState[focusId] ? "Edit Note & AI" : "+ Add Note / AI"}
            </button>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-warmBorder">
          <div>
            <p class="text-[11px] font-mono font-semibold uppercase tracking-wider text-amberDeep mb-2">Prerequisites (Learn First)</p>
            <div class="flex flex-wrap gap-1.5">${makeChips(prereqs, "Foundational Sem I topic (no prerequisites)", "bg-amberSoft/70 text-amberDeep border-amberLight hover:bg-amberSoft")}</div>
          </div>
          <div>
            <p class="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-700 mb-2">Unlocks (Downstream Topics)</p>
            <div class="flex flex-wrap gap-1.5">${makeChips(dependents, "Terminal topic in this track", "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100")}</div>
          </div>
        </div>
      `;
    }

    window.focusGraphNode = function(nodeId) {
      const target = CONCEPT_GRAPH_NODES.find(n => n.id === nodeId);
      if (target && graphTrack !== "all" && target.track !== graphTrack) {
        graphTrack = "all";
        document.querySelectorAll(".graph-track-btn").forEach(b => {
          const isAll = b.dataset.track === "all";
          b.className = isAll
            ? "graph-track-btn px-3 py-1.5 rounded-xl text-xs font-medium bg-amberSoft text-amberDeep border border-amberLight transition"
            : "graph-track-btn px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-stoneMuted border border-warmBorder hover:border-amberMid transition";
        });
      }
      selectedGraphNode = nodeId;
      hoveredGraphNode = null;
      renderConceptGraph();
    };

    function renderConceptGraph() {
      const svg = document.getElementById("conceptGraphSvg");
      if (!svg) return;

      const unitMap = Object.fromEntries(getAllUnits().map(u => [u.id, u]));
      const visibleNodes = CONCEPT_GRAPH_NODES.filter(n => graphTrack === "all" || n.track === graphTrack);
      const visibleIds = new Set(visibleNodes.map(n => n.id));
      const graph = buildDependencyGraph(visibleNodes, CONCEPT_GRAPH_EDGES);

      const q = graphSearchQuery.toLowerCase();
      const searchMatches = new Set();
      if (q) {
        visibleNodes.forEach(n => {
          const u = unitMap[n.id];
          const text = [n.shortLabel, u?.courseCode, u?.courseName, u?.title, u?.topics].join(" ").toLowerCase();
          if (text.includes(q)) searchMatches.add(n.id);
        });
      }

      const cols = [[], [], [], []];
      visibleNodes.forEach(n => cols[n.col].push(n));
      const maxRows = Math.max(1, ...cols.map(c => c.length));

      const nodeW = 190;
      const nodeH = 56;
      const rowGap = 18;
      const topPad = 46;
      const bottomPad = 24;
      const colX = [24, 244, 464, 684];
      const svgW = 898;
      const svgH = Math.max(300, topPad + maxRows * (nodeH + rowGap) + bottomPad);

      const positions = new Map();
      cols.forEach((colNodes, cIdx) => {
        const colHeight = colNodes.length * nodeH + Math.max(0, colNodes.length - 1) * rowGap;
        const startY = topPad + Math.max(0, Math.floor((svgH - topPad - bottomPad - colHeight) / 2));
        colNodes.forEach((n, rIdx) => {
          positions.set(n.id, { x: colX[cIdx], y: startY + rIdx * (nodeH + rowGap) });
        });
      });

      const colHeaders = [
        { x: colX[0] + nodeW / 2, label: "SEM I · FOUNDATIONS" },
        { x: colX[1] + nodeW / 2, label: "SEM I · CORE" },
        { x: colX[2] + nodeW / 2, label: "SEM II · BRIDGE" },
        { x: colX[3] + nodeW / 2, label: "SEM II · ADVANCED" }
      ];

      const defs = `
        <defs>
          <marker id="arrowDefault" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#D6D3D1" />
          </marker>
          <marker id="arrowPrereq" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#D97706" />
          </marker>
          <marker id="arrowDownstream" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563EB" />
          </marker>
        </defs>
      `;

      const headersMarkup = colHeaders.map(h => `
        <text x="${h.x}" y="24" text-anchor="middle" fill="#57534E" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600" letter-spacing="0.06em">${h.label}</text>
      `).join("");

      const dividerX = (colX[1] + nodeW + colX[2]) / 2;
      const dividerMarkup = `<line x1="${dividerX}" y1="14" x2="${dividerX}" y2="${svgH - 14}" stroke="#E7E5E4" stroke-width="1" stroke-dasharray="4 4" />`;

      const edgesMarkup = graph.validEdges.map(([fromId, toId]) => {
        const p1 = positions.get(fromId);
        const p2 = positions.get(toId);
        if (!p1 || !p2) return "";
        const x1 = p1.x + nodeW;
        const y1 = p1.y + nodeH / 2;
        const x2 = p2.x - 4;
        const y2 = p2.y + nodeH / 2;
        const dx = Math.max(36, Math.abs(x2 - x1) * 0.45);
        const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
        return `<path class="graph-edge" data-from="${fromId}" data-to="${toId}" d="${d}" fill="none" stroke="#D6D3D1" stroke-width="1.75" marker-end="url(#arrowDefault)" style="transition: opacity 0.15s ease, stroke 0.15s ease;" />`;
      }).join("");

      const nodesMarkup = visibleNodes.map(n => {
        const pos = positions.get(n.id);
        const u = unitMap[n.id];
        const code = u ? u.courseCode.split(" / ")[0] : n.id;
        const semTag = n.id.startsWith("s1-") ? "Sem I" : "Sem II";
        return `
          <g class="graph-node" data-node-id="${n.id}" transform="translate(${pos.x}, ${pos.y})" style="cursor: pointer; transition: opacity 0.15s ease;">
            <rect class="node-box" width="${nodeW}" height="${nodeH}" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="1.5" />
            <circle class="node-dot" cx="15" cy="18" r="4" fill="#D6D3D1" />
            <text class="node-meta" x="26" y="21" fill="#57534E" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">${code} · ${semTag}</text>
            <text class="node-title" x="14" y="40" fill="#1C1917" font-family="Inter, sans-serif" font-size="12" font-weight="600">${n.shortLabel}</text>
          </g>
        `;
      }).join("");

      svg.setAttribute("viewBox", `0 0 ${svgW} ${svgH}`);
      svg.innerHTML = `${defs}${dividerMarkup}${headersMarkup}<g>${edgesMarkup}</g><g>${nodesMarkup}</g>`;

      if (selectedGraphNode && !visibleIds.has(selectedGraphNode)) {
        selectedGraphNode = null;
      }
      graphRenderCache = { graph, visibleIds, searchMatches };

      svg.querySelectorAll("g.graph-node").forEach(el => {
        const id = el.dataset.nodeId;
        el.addEventListener("mouseenter", () => {
          hoveredGraphNode = id;
          updateGraphHighlights();
        });
        el.addEventListener("mouseleave", () => {
          hoveredGraphNode = null;
          updateGraphHighlights();
        });
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          selectedGraphNode = selectedGraphNode === id ? null : id;
          updateGraphHighlights();
        });
      });

      svg.onclick = () => {
        if (selectedGraphNode) {
          selectedGraphNode = null;
          updateGraphHighlights();
        }
      };

      updateGraphHighlights();
    }

    document.querySelectorAll(".graph-track-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        graphTrack = btn.dataset.track;
        document.querySelectorAll(".graph-track-btn").forEach(b => {
          b.className = "graph-track-btn px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-stoneMuted border border-warmBorder hover:border-amberMid transition";
        });
        btn.className = "graph-track-btn px-3 py-1.5 rounded-xl text-xs font-medium bg-amberSoft text-amberDeep border border-amberLight transition";
        renderConceptGraph();
      });
    });

    document.getElementById("graphSearch").addEventListener("input", (e) => {
      graphSearchQuery = e.target.value.trim();
      updateGraphHighlights();
      if (graphRenderCache) {
        const unitMap = Object.fromEntries(getAllUnits().map(u => [u.id, u]));
        const q = graphSearchQuery.toLowerCase();
        const matches = new Set();
        if (q) {
          graphRenderCache.visibleIds.forEach(id => {
            const n = CONCEPT_GRAPH_NODES.find(item => item.id === id);
            const u = unitMap[id];
            const text = [n?.shortLabel, u?.courseCode, u?.courseName, u?.title, u?.topics].join(" ").toLowerCase();
            if (text.includes(q)) matches.add(id);
          });
        }
        graphRenderCache.searchMatches = matches;
        updateGraphHighlights();
      }
    });

    document.getElementById("btnClearGraphSelect").addEventListener("click", () => {
      selectedGraphNode = null;
      hoveredGraphNode = null;
      updateGraphHighlights();
    });

