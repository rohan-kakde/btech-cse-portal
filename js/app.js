import { SYLLABUS } from "../data/syllabus.js";
import { drawAlgo } from "./labs/algo.js";
import { drawLogic } from "./labs/logic.js";
import { drawFiber } from "./labs/fiber.js";
import { drawCpu } from "./labs/cpu.js";
import { drawMatrix } from "./labs/matrix.js";
import { drawChem } from "./labs/chem.js";
import { drawFuzzy } from "./labs/fuzzy.js";
import { drawPySlice } from "./labs/python.js";
import { drawRecursion } from "./labs/recursion.js";
import { drawPointers } from "./labs/pointers.js";
import "./labs/web.js";
import "./labs/comm.js";
import "./labs/linux.js";

    // State persisted in localStorage
    const STORAGE_PROGRESS = "btech_cse_progress_v1";
    const STORAGE_NOTES = "btech_cse_notes_v1";
    const STORAGE_STARS = "btech_cse_starred_v1";
    const starredOnly = document.getElementById("starredOnly");
    const starredUnits = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_STARS) || "[]");
      if (Array.isArray(saved)) saved.forEach(id => starredUnits.add(id));
    } catch {
      showToast("Could not load starred units.");
    }

    let progressState = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || "{}");
    let notesState = JSON.parse(localStorage.getItem(STORAGE_NOTES) || "{}");
    let currentSem = "sem1";
    let currentCat = "ALL";
    let searchQuery = "";
    let activeUnitId = null;
    let activeUnitMeta = { code: "", title: "", topics: "" };

    // Gemini API helper (uses Vercel serverless /api/ai endpoint with optional SSE streaming)
    const languageSelectors = document.querySelectorAll(".ai-language");
    languageSelectors.forEach(selector => {
      selector.addEventListener("change", () => {
        languageSelectors.forEach(other => { other.value = selector.value; });
      });
    });

    async function callGeminiQuiz(promptText) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: promptText,
            stream: false,
            format: "quiz",
            language: languageSelectors[0].value
          }),
          signal: controller.signal
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          let fallback = "AI assistant is temporarily unavailable. Please try again in a moment.";
          if (res.status === 429 || res.status === 503) {
            fallback = "AI assistant is busy right now. Please try again in a moment.";
          } else if (res.status === 504) {
            fallback = "AI request timed out. Please try again in a moment.";
          }
          throw new Error(data.error || fallback);
        }
        if (!data.text && !data.quiz) {
          throw new Error("AI assistant returned an empty response. Please try again.");
        }
        return data;
      } catch (err) {
        if (err && err.name === "AbortError") {
          throw new Error("AI request timed out. Please try again in a moment.");
        }
        if (err && err.name === "TypeError") {
          throw new Error("Could not reach the AI assistant. Check your connection and try again.");
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    async function callGemini(promptText, onChunk) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: promptText, stream: Boolean(onChunk), language: languageSelectors[0].value }),
          signal: controller.signal
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          let fallback = "AI assistant is temporarily unavailable. Please try again in a moment.";
          if (res.status === 429 || res.status === 503) {
            fallback = "AI assistant is busy right now. Please try again in a moment.";
          } else if (res.status === 504) {
            fallback = "AI request timed out. Please try again in a moment.";
          }
          throw new Error(data.error || fallback);
        }
        const contentType = res.headers.get("content-type") || "";
        if (onChunk && contentType.includes("text/event-stream") && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let fullText = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payload = trimmed.slice(5).trim();
              if (!payload || payload === "[DONE]") continue;
              try {
                const parsed = JSON.parse(payload);
                if (parsed.text) {
                  fullText += parsed.text;
                  onChunk(fullText, parsed.text);
                }
              } catch {}
            }
          }
          if (!fullText) throw new Error("AI assistant returned an empty response. Please try again.");
          return fullText;
        }
        const data = await res.json().catch(() => ({}));
        if (!data.text) {
          throw new Error("AI assistant returned an empty response. Please try again.");
        }
        if (onChunk) onChunk(data.text, data.text);
        return data.text;
      } catch (err) {
        if (err && err.name === "AbortError") {
          throw new Error("AI request timed out. Please try again in a moment.");
        }
        if (err && err.name === "TypeError") {
          throw new Error("Could not reach the AI assistant. Check your connection and try again.");
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    function saveState() {
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progressState));
      localStorage.setItem(STORAGE_NOTES, JSON.stringify(notesState));
      updateStats();
      const viewGraph = document.getElementById("view-graph");
      if (viewGraph && !viewGraph.classList.contains("hidden") && typeof renderConceptGraph === "function") {
        renderConceptGraph();
      }
    }

    function showToast(msg) {
      const toast = document.getElementById("toast");
      toast.textContent = msg;
      toast.classList.remove("translate-y-20", "opacity-0");
      setTimeout(() => toast.classList.add("translate-y-20", "opacity-0"), 2400);
    }

    // Minimal safe Markdown renderer for note preview
    function renderMarkdown(md) {
      const rawText = (md || "").replace(/\r\n/g, "\n");
      if (!rawText.trim()) {
        return '<span class="text-stoneMuted italic">Nothing to preview yet...</span>';
      }

      let html = rawText
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      const blocks = [];
      const addBlock = (markup) => {
        const token = `@@MDBLOCK_${blocks.length}@@`;
        blocks.push(markup);
        return token;
      };

      const formatInline = (text) => {
        const inlineCodes = [];
        let out = text.replace(/`([^`\n]+)`/g, (_, code) => {
          const tok = `@@MDINLINE_${inlineCodes.length}@@`;
          inlineCodes.push(`<code class="px-1.5 py-0.5 rounded bg-amberSoft font-mono text-xs text-amberDeep">${code}</code>`);
          return tok;
        });
        out = out
          .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
          .replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
        return out.replace(/@@MDINLINE_(\d+)@@/g, (_, idx) => inlineCodes[Number(idx)]);
      };

      // Extract fenced code blocks before inline formatting
      html = html.replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => {
        const trimmed = code.replace(/\n$/, "");
        return addBlock(`<pre class="md-code-block"><code>${trimmed}</code></pre>`);
      });

      // Extract pipe Markdown tables
      const lines = html.split("\n");
      const processedLines = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const nextLine = lines[i + 1];
        if (
          line.includes("|") &&
          nextLine &&
          /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(nextLine)
        ) {
          const splitRow = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
          const headers = splitRow(line);
          i += 2;
          const bodyRows = [];
          while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
            bodyRows.push(splitRow(lines[i]));
            i++;
          }
          i--;
          const thead = `<thead><tr>${headers.map(h => `<th>${formatInline(h)}</th>`).join("")}</tr></thead>`;
          const tbody = bodyRows.length
            ? `<tbody>${bodyRows.map(r => `<tr>${headers.map((_, ci) => `<td>${formatInline(r[ci] || "")}</td>`).join("")}</tr>`).join("")}</tbody>`
            : "";
          processedLines.push(addBlock(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`));
        } else {
          processedLines.push(line);
        }
      }
      html = processedLines.join("\n");

      // Block-level elements (headings, horizontal rules, blockquotes)
      html = html
        .replace(/^### (.+)$/gm, (_, txt) => `<h3>${formatInline(txt)}</h3>`)
        .replace(/^## (.+)$/gm, (_, txt) => `<h2>${formatInline(txt)}</h2>`)
        .replace(/^# (.+)$/gm, (_, txt) => `<h1>${formatInline(txt)}</h1>`)
        .replace(/^---$/gm, '<hr class="my-2 border-warmBorder">')
        .replace(/^&gt; (.+)$/gm, (_, txt) => `<blockquote class="md-quote">${formatInline(txt)}</blockquote>`);

      // Group consecutive unordered list items
      html = html.replace(/(?:^[-*] .+(?:\n|$))+/gm, (match) => {
        const items = match
          .trim()
          .split("\n")
          .map(item => `<li>${formatInline(item.replace(/^[-*] /, ""))}</li>`)
          .join("");
        return `<ul class="md-list">${items}</ul>\n`;
      });

      // Group consecutive numbered list items
      html = html.replace(/(?:^\d+\.\s+.+(?:\n|$))+/gm, (match) => {
        const items = match
          .trim()
          .split("\n")
          .map(item => `<li>${formatInline(item.replace(/^\d+\.\s+/, ""))}</li>`)
          .join("");
        return `<ol class="md-ol">${items}</ol>\n`;
      });

      // Format remaining inline text outside already-built block tags
      html = html.split("\n").map(line => {
        if (/^(?:<(?:h[1-3]|ul|ol|blockquote|hr)|@@MDBLOCK_\d+@@$)/.test(line)) return line;
        return formatInline(line);
      }).join("\n");

      // Avoid extra <br> right after block-level elements
      html = html
        .replace(/(<\/(?:h1|h2|h3|ul|ol|blockquote)>|<hr class="my-2 border-warmBorder">|@@MDBLOCK_\d+@@)\n/g, "$1")
        .replace(/\n/g, "<br>");

      // Restore code blocks and tables
      html = html.replace(/@@MDBLOCK_(\d+)@@/g, (_, idx) => blocks[Number(idx)]);
      return html;
    }

    function getAllUnits() {
      const list = [];
      ["sem1", "sem2"].forEach(semKey => {
        SYLLABUS[semKey].courses.forEach(c => {
          c.units.forEach(u => list.push({ ...u, courseCode: c.code, courseName: c.name, sem: SYLLABUS[semKey].label, semKey }));
        });
      });
      return list;
    }

    let progressBreakdownSem = "all";
    let progressBreakdownOpen = true;

    function computeSubjectProgress(semKey, state = progressState) {
      const sem = SYLLABUS[semKey];
      if (!sem || !Array.isArray(sem.courses)) return [];
      const safeState = state || {};
      return sem.courses.map(course => {
        const units = Array.isArray(course.units) ? course.units : [];
        const total = units.length;
        let completed = 0;
        let inProgress = 0;
        let revision = 0;
        units.forEach(u => {
          const st = safeState[u.id];
          if (st === "completed") completed++;
          else if (st === "in-progress") inProgress++;
          else if (st === "revision") revision++;
        });
        const pct = total ? Math.round((completed / total) * 100) : 0;
        return {
          code: course.code,
          name: course.name,
          semKey,
          total,
          completed,
          inProgress,
          revision,
          pct
        };
      });
    }

    window.jumpToSubjectFromProgress = function(semKey, courseCode) {
      if (currentSem !== "compare" && currentSem !== semKey) {
        currentSem = semKey;
        document.querySelectorAll(".sem-tab").forEach(b => {
          const isMatch = b.dataset.sem === semKey;
          b.classList.toggle("bg-amberSoft", isMatch);
          b.classList.toggle("text-amberDeep", isMatch);
          b.classList.toggle("text-stoneMuted", !isMatch);
        });
      }
      if (currentCat !== "ALL") {
        currentCat = "ALL";
        document.querySelectorAll(".cat-chip").forEach(b => {
          const isAll = b.dataset.cat === "ALL";
          b.className = isAll
            ? "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-charcoal text-white"
            : "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-white border border-warmBorder text-stoneMuted hover:border-amberMid";
        });
      }
      renderSyllabus();
      const targetEl = document.getElementById("syllabusContainer");
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    function renderSubjectProgressBreakdown() {
      const grid = document.getElementById("subjectProgressGrid");
      if (!grid) return;

      const semsToShow = progressBreakdownSem === "all" ? ["sem1", "sem2"] : [progressBreakdownSem];
      grid.className = semsToShow.length === 2
        ? "grid grid-cols-1 lg:grid-cols-2 gap-6"
        : "grid grid-cols-1 gap-4";

      grid.innerHTML = semsToShow.map(semKey => {
        const rows = computeSubjectProgress(semKey);
        const semCompleted = rows.reduce((sum, r) => sum + r.completed, 0);
        const semTotal = rows.reduce((sum, r) => sum + r.total, 0);
        const semPct = semTotal ? Math.round((semCompleted / semTotal) * 100) : 0;

        const rowsHtml = rows.map(r => {
          const barClass = r.pct === 100
            ? "bg-emerald-500"
            : (r.pct > 0 ? "bg-gradient-to-r from-amberMid to-amberDeep" : "bg-transparent");
          const revBadge = r.revision > 0
            ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200 shrink-0">↺ ${r.revision} rev</span>`
            : "";
          return `
            <button type="button" onclick="jumpToSubjectFromProgress('${r.semKey}', '${r.code.replace(/'/g, "\\'")}')" class="w-full text-left p-2.5 rounded-xl bg-cream/60 hover:bg-amberSoft/40 border border-warmBorder/80 hover:border-amberMid/60 transition group">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amberSoft text-amberDeep border border-amberLight shrink-0">${r.code.split(" / ")[0]}</span>
                  <span class="text-xs font-medium text-charcoal truncate group-hover:text-amberDeep transition">${r.name}</span>
                  ${revBadge}
                </div>
                <div class="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                  <span class="text-stoneMuted">${r.completed}/${r.total}</span>
                  <span class="font-semibold w-9 text-right ${r.pct === 100 ? 'text-emerald-700' : 'text-amberDeep'}">${r.pct}%</span>
                </div>
              </div>
              <div class="w-full h-2 bg-amberSoft/70 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-500 ${barClass}" style="width: ${r.pct}%"></div>
              </div>
            </button>
          `;
        }).join("");

        return `
          <div class="space-y-2.5 min-w-0">
            <div class="flex items-center justify-between pb-1">
              <h3 class="font-serif text-base font-semibold text-charcoal">${SYLLABUS[semKey].label}</h3>
              <span class="text-[11px] font-mono text-stoneMuted">${semCompleted}/${semTotal} units · <strong class="text-amberDeep">${semPct}%</strong></span>
            </div>
            <div class="space-y-2">${rowsHtml}</div>
          </div>
        `;
      }).join("");
    }

    document.querySelectorAll(".prog-sem-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        progressBreakdownSem = btn.dataset.progSem;
        document.querySelectorAll(".prog-sem-btn").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        btn.classList.add("bg-amberSoft", "text-amberDeep");
        btn.classList.remove("text-stoneMuted");
        renderSubjectProgressBreakdown();
      });
    });

    document.getElementById("toggleProgressBreakdownBtn").addEventListener("click", (e) => {
      progressBreakdownOpen = !progressBreakdownOpen;
      document.getElementById("subjectProgressBody").classList.toggle("hidden", !progressBreakdownOpen);
      e.target.textContent = progressBreakdownOpen ? "Hide" : "Show";
    });

    function updateStats() {
      const allUnits = getAllUnits();
      const completed = allUnits.filter(u => progressState[u.id] === "completed").length;
      const pct = allUnits.length ? Math.round((completed / allUnits.length) * 100) : 0;
      document.getElementById("statProgressPct").textContent = pct + "%";
      document.getElementById("statProgressBar").style.width = pct + "%";
      document.getElementById("statProgressText").textContent = `${completed} of ${allUnits.length} units completed`;
      document.getElementById("statNotesCount").textContent = Object.keys(notesState).length;
      renderSubjectProgressBreakdown();
    }

    function getStatusBadge(status) {
      if (status === "completed") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Completed</span>';
      if (status === "in-progress") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amberSoft text-amberDeep border border-amberLight">◐ In Progress</span>';
      if (status === "revision") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">↺ Revision</span>';
      return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-stoneMuted">Not Started</span>';
    }

    starredOnly.addEventListener("click", () => {
      starredOnly.setAttribute("aria-pressed", starredOnly.getAttribute("aria-pressed") !== "true");
      renderSyllabus();
    });

    function toggleStar(event) {
      event.stopPropagation();
      const button = event.currentTarget;
      const id = button.dataset.starUnit;
      const selected = !starredUnits.has(id);
      if (selected) starredUnits.add(id);
      else starredUnits.delete(id);
      try {
        localStorage.setItem(STORAGE_STARS, JSON.stringify([...starredUnits]));
      } catch {
        showToast("Star changes will only last until you reload.");
      }
      if (!selected && starredOnly.getAttribute("aria-pressed") === "true") {
        renderSyllabus();
        starredOnly.focus();
      } else {
        button.setAttribute("aria-pressed", selected);
        button.textContent = selected ? "★" : "☆";
      }
    }

    function renderCourseCard(course) {
      if (currentCat !== "ALL" && course.category !== currentCat) return "";
      const matchSearch = (text) => !searchQuery || text.toLowerCase().includes(searchQuery.toLowerCase());
      const courseMatches = matchSearch(course.name) || matchSearch(course.code);
      const unitMatches = u => matchSearch(u.title) || matchSearch(u.topics);
      const onlyStars = starredOnly.getAttribute("aria-pressed") === "true";
      let units = course.units;
      if (onlyStars) {
        units = units.filter(u => starredUnits.has(u.id) && (courseMatches || unitMatches(u)));
        if (!units.length) return "";
      } else if (!courseMatches && !units.some(unitMatches)) return "";

      const completedCount = course.units.filter(u => progressState[u.id] === "completed").length;
      const unitPct = course.units.length ? Math.round((completedCount / course.units.length) * 100) : 0;

      const unitsHtml = units.map(u => {
        const starred = starredUnits.has(u.id);
        const st = progressState[u.id] || "none";
        const hasNote = !!notesState[u.id];
        return `
          <div class="accordion-item border-t border-warmBorder">
            <div class="flex items-start justify-between gap-3 py-3 px-4 cursor-pointer hover:bg-cream/60 transition" onclick="this.parentElement.classList.toggle('open')">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-medium text-charcoal">${u.title}</span>
                  ${getStatusBadge(st)}
                  ${hasNote ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amberSoft text-amberDeep">📝 Note</span>' : ''}
                </div>
              </div>
              <button type="button" data-star-unit="${u.id}" aria-pressed="${starred}" aria-label="Star ${course.code} ${u.title}"
                onclick="toggleStar(event)" class="no-print shrink-0 -my-1.5 w-8 h-8 rounded-lg text-xl text-amberDeep hover:bg-amberSoft focus-visible:ring-2 focus-visible:ring-amberMid">${starred ? "★" : "☆"}</button>
              <svg class="w-4 h-4 text-stoneMuted shrink-0 mt-0.5 accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
            <div class="accordion-content">
              <div class="accordion-inner px-4 pb-4 pt-1 bg-cream/40">
                <p class="text-xs sm:text-sm text-stoneMuted leading-relaxed">${u.topics}</p>
                <div class="mt-3 flex flex-wrap items-center gap-2 no-print">
                  <button onclick="openNotesDrawer('${u.id}', '${course.code.replace(/'/g, "\\'")}', '${u.title.replace(/'/g, "\\'")}', '${u.topics.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-warmBorder hover:border-amberMid hover:bg-amberSoft/40 transition shadow-sm">
                    ${hasNote ? "Edit Note & AI" : "+ Add Note / AI"}
                  </button>
                  <button onclick="quickToggleComplete('${u.id}')" class="px-3 py-1.5 rounded-lg text-xs font-medium ${st === 'completed' ? 'bg-emerald-600 text-white' : 'bg-amberSoft text-amberDeep border border-amberLight hover:bg-amberLight'} transition">
                    ${st === 'completed' ? "✓ Marked Complete" : "Mark Complete"}
                  </button>
                  ${u.id === 's1-c-u5' || u.id === 's2-py-u3' ? `<button onclick="openSimulation('recursion')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-cream text-charcoal border border-warmBorder hover:border-amberMid transition">Visual Lab →</button>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join("");

      const labsHtml = course.labs && course.labs.length ? `
        <div class="border-t border-warmBorder bg-amberSoft/20 px-4 py-3">
          <p class="text-[11px] font-mono font-semibold uppercase tracking-wider text-amberDeep mb-2">Lab / Practicals</p>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-stoneMuted">
            ${course.labs.map(l => `<li class="flex items-start gap-1.5"><span class="text-amberDeep">•</span><span>${l}</span></li>`).join("")}
          </ul>
        </div>
      ` : "";

      return `
        <div class="bg-white rounded-2xl border border-warmBorder shadow-sm overflow-hidden transition hover:border-amberMid/60 animate-fade-slide">
          <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amberSoft text-amberDeep border border-amberLight">${course.code}</span>
                <span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-cream border border-warmBorder text-stoneMuted">${course.category}</span>
                <span class="text-[11px] font-mono text-stoneMuted">${course.credits} Credits</span>
              </div>
              <h3 class="font-serif text-xl font-semibold text-charcoal">${course.name}</h3>
              <p class="text-xs text-stoneMuted mt-1">${course.hours} · ${course.marks} · Min Pass: ${course.passing}</p>
            </div>
            <div class="shrink-0 w-full sm:w-36">
              <div class="flex items-center justify-between text-[11px] font-mono mb-1">
                <span class="text-stoneMuted">${completedCount}/${course.units.length} units</span>
                <span class="text-amberDeep font-semibold">${unitPct}%</span>
              </div>
              <div class="w-full h-1.5 bg-amberSoft rounded-full overflow-hidden">
                <div class="h-full bg-amberDeep rounded-full transition-all duration-300" style="width:${unitPct}%"></div>
              </div>
            </div>
          </div>
          ${unitsHtml}
          ${onlyStars ? "" : labsHtml}
        </div>
      `;
    }

    function renderCourses(sem) {
      const cards = sem.courses.map(renderCourseCard).join("");
      const message = starredOnly.getAttribute("aria-pressed") === "true"
        ? "No matching starred units. Turn off Starred Only to see other units."
        : "No matching courses or topics found.";
      return cards || `<div class="bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted">${message}</div>`;
    }

    function renderSyllabus() {
      const container = document.getElementById("syllabusContainer");
      let html = "";
      if (currentSem === "compare") {
        const sem1Cards = SYLLABUS.sem1.courses.map(renderCourseCard).filter(Boolean).join("");
        const sem2Cards = SYLLABUS.sem2.courses.map(renderCourseCard).filter(Boolean).join("");
        if (!sem1Cards && !sem2Cards) {
          html = `<div class="bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted"><p class="font-serif text-lg font-medium text-charcoal">No topics found</p><p class="text-xs mt-1">Try another keyword or category filter.</p></div>`;
        } else {
          html = `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                  <span>Semester I</span>
                  <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
                </h2>
                <div class="space-y-4">${sem1Cards || '<div class="bg-white rounded-2xl border border-warmBorder p-8 text-center text-xs text-stoneMuted">No topics found in Semester I.</div>'}</div>
              </div>
              <div>
                <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                  <span>Semester II</span>
                  <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
                </h2>
                <div class="space-y-4">${sem2Cards || '<div class="bg-white rounded-2xl border border-warmBorder p-8 text-center text-xs text-stoneMuted">No topics found in Semester II.</div>'}</div>
              </div>
            </div>`;
        html = `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                <span>Semester I</span>
                <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
              </h2>
              <div class="space-y-4">${renderCourses(SYLLABUS.sem1)}</div>
            </div>
            <div>
              <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                <span>Semester II</span>
                <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
              </h2>
              <div class="space-y-4">${renderCourses(SYLLABUS.sem2)}</div>
            </div>
          `;
        }
      } else {
        const sem = SYLLABUS[currentSem];
        const cards = sem.courses.map(renderCourseCard).filter(Boolean).join("");
        html = cards || `<div class="bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted"><p class="font-serif text-lg font-medium text-charcoal">No topics found</p><p class="text-xs mt-1">Try another keyword or category filter.</p></div>`;
        html = renderCourses(SYLLABUS[currentSem]);
      }
      container.innerHTML = html;
      updateStats();
    }

    window.quickToggleComplete = function(unitId) {
      progressState[unitId] = progressState[unitId] === "completed" ? "none" : "completed";
      saveState();
      renderSyllabus();
      showToast(progressState[unitId] === "completed" ? "Unit marked complete!" : "Unit reset to not started");
    };

    // Drawer Logic
    const drawer = document.getElementById("notesDrawer");
    const drawerBackdrop = document.getElementById("notesDrawerBackdrop");
    let previewMode = false;
    window.openNotesDrawer = function(unitId, code, title, topics = "") {
      activeUnitId = unitId;
      activeUnitMeta = { code, title, topics };
      document.getElementById("drawerUnitCode").textContent = code;
      document.getElementById("drawerUnitTitle").textContent = title;
      const note = notesState[unitId] || { content: "", tags: "" };
      document.getElementById("noteTextarea").value = note.content || "";
      document.getElementById("noteTagsInput").value = (note.tags || []).join(", ");
      previewMode = false;
      document.getElementById("noteMdToolbar").classList.remove("hidden");
      document.getElementById("noteTextarea").classList.remove("hidden");
      document.getElementById("notePreviewBox").classList.add("hidden");
      const errBox = document.getElementById("drawerAiError");
      if (errBox) {
        errBox.textContent = "";
        errBox.classList.add("hidden");
      }
      document.getElementById("togglePreviewBtn").textContent = "Preview";
      highlightStatusBtns(progressState[unitId] || "none");
      drawerBackdrop.classList.remove("hidden");
      drawer.classList.remove("translate-x-full");
    };

    function closeNotesDrawer() {
      drawerBackdrop.classList.add("hidden");
      drawer.classList.add("translate-x-full");
    }

    function highlightStatusBtns(st) {
      document.querySelectorAll(".status-btn").forEach(btn => {
        btn.classList.remove("bg-amberSoft", "border-amberMid", "text-amberDeep");
        if (btn.dataset.status === st) {
          btn.classList.add("bg-amberSoft", "border-amberMid", "text-amberDeep");
        }
      });
    }

    document.getElementById("closeDrawerBtn").addEventListener("click", closeNotesDrawer);
    drawerBackdrop.addEventListener("click", closeNotesDrawer);

    document.querySelectorAll(".status-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!activeUnitId) return;
        progressState[activeUnitId] = btn.dataset.status;
        highlightStatusBtns(btn.dataset.status);
        saveState();
        renderSyllabus();
      });
    });

    function computeMarkdownEdit(value, start, end, action) {
      const text = value || "";
      const s = Math.max(0, Math.min(start ?? 0, text.length));
      const e = Math.max(s, Math.min(end ?? s, text.length));
      const selected = text.slice(s, e);
      const before = text.slice(0, s);
      const after = text.slice(e);
      const needsNewline = s > 0 && before[before.length - 1] !== "\n";
      const linePrefix = needsNewline ? "\n" : "";

      if (action === "bold" || action === "italic" || action === "code") {
        const markers = {
          bold: ["**", "**", "bold text"],
          italic: ["*", "*", "italic text"],
          code: ["`", "`", "code"]
        };
        const [open, close, placeholder] = markers[action];
        const inner = selected || placeholder;
        const inserted = `${open}${inner}${close}`;
        return {
          value: before + inserted + after,
          selStart: s + open.length,
          selEnd: s + open.length + inner.length
        };
      }

      if (action === "list") {
        if (selected) {
          const formatted = selected
            .split("\n")
            .map(line => (line.trim() ? (line.startsWith("- ") ? line : `- ${line}`) : line))
            .join("\n");
          const inserted = `${linePrefix}${formatted}`;
          return {
            value: before + inserted + after,
            selStart: s + linePrefix.length,
            selEnd: s + inserted.length
          };
        }
        const inserted = `${linePrefix}- list item`;
        const selStart = s + linePrefix.length + 2;
        return {
          value: before + inserted + after,
          selStart,
          selEnd: selStart + "list item".length
        };
      }

      if (action === "heading") {
        if (selected) {
          const clean = selected.replace(/^#{1,3}\s+/, "");
          const inserted = `${linePrefix}## ${clean}`;
          return {
            value: before + inserted + after,
            selStart: s + linePrefix.length + 3,
            selEnd: s + inserted.length
          };
        }
        const inserted = `${linePrefix}## Heading`;
        const selStart = s + linePrefix.length + 3;
        return {
          value: before + inserted + after,
          selStart,
          selEnd: selStart + "Heading".length
        };
      }

      return { value: text, selStart: s, selEnd: e };
    }

    function applyMarkdownFormat(action) {
      const ta = document.getElementById("noteTextarea");
      if (!ta || previewMode) return;
      const next = computeMarkdownEdit(ta.value, ta.selectionStart, ta.selectionEnd, action);
      ta.value = next.value;
      ta.focus();
      ta.setSelectionRange(next.selStart, next.selEnd);
    }

    document.querySelectorAll("#noteMdToolbar [data-md-action]").forEach(btn => {
      btn.addEventListener("click", () => applyMarkdownFormat(btn.dataset.mdAction));
    });

    document.getElementById("noteTextarea").addEventListener("keydown", (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "b") {
        e.preventDefault();
        applyMarkdownFormat("bold");
      } else if (key === "i") {
        e.preventDefault();
        applyMarkdownFormat("italic");
      }
    });

    document.getElementById("togglePreviewBtn").addEventListener("click", () => {
      previewMode = !previewMode;
      const ta = document.getElementById("noteTextarea");
      const pv = document.getElementById("notePreviewBox");
      const tb = document.getElementById("noteMdToolbar");
      if (previewMode) {
        pv.innerHTML = renderMarkdown(ta.value);
        ta.classList.add("hidden");
        tb.classList.add("hidden");
        pv.classList.remove("hidden");
        document.getElementById("togglePreviewBtn").textContent = "Edit";
      } else {
        ta.classList.remove("hidden");
        tb.classList.remove("hidden");
        pv.classList.add("hidden");
        document.getElementById("togglePreviewBtn").textContent = "Preview";
      }
    });

    document.getElementById("saveNoteBtn").addEventListener("click", () => {
      if (!activeUnitId) return;
      const content = document.getElementById("noteTextarea").value.trim();
      const tags = document.getElementById("noteTagsInput").value.split(",").map(t => t.trim()).filter(Boolean);
      if (content) {
        notesState[activeUnitId] = { content, tags, updatedAt: new Date().toISOString() };
        showToast("Note saved locally!");
      } else {
        delete notesState[activeUnitId];
        showToast("Empty note removed");
      }
      saveState();
      renderSyllabus();
      renderAllNotes();
      closeNotesDrawer();
    });

    document.getElementById("deleteNoteBtn").addEventListener("click", () => {
      if (!activeUnitId) return;
      delete notesState[activeUnitId];
      saveState();
      renderSyllabus();
      renderAllNotes();
      closeNotesDrawer();
      showToast("Note deleted");
    });

    // AI Assistant buttons inside Notes Drawer
    let drawerAiBusy = false;
    async function runDrawerAi(kind) {
      if (drawerAiBusy) return;
      drawerAiBusy = true;
      const spinner = document.getElementById("aiSpinner");
      const errBox = document.getElementById("drawerAiError");
      const ta = document.getElementById("noteTextarea");
      const aiBtns = ["btnAiNotes", "btnAiExplain", "btnAiQuiz"].map(id => document.getElementById(id));

      errBox.textContent = "";
      errBox.classList.add("hidden");
      spinner.classList.remove("hidden");
      spinner.classList.add("inline-flex");
      aiBtns.forEach(btn => {
        btn.disabled = true;
        btn.classList.add("opacity-60", "cursor-not-allowed");
      });

      try {
        let prompt = "";
        if (kind === "quiz") {
          prompt = `Create 5 exam-focused multiple-choice questions for ${activeUnitMeta.code} - ${activeUnitMeta.title}. Syllabus topics: ${activeUnitMeta.topics}`;
          const quizRes = await callGeminiQuiz(prompt);
          const parsedQuiz = parseQuizResponse(quizRes);
          if (parsedQuiz && parsedQuiz.length) {
            openQuizModal(parsedQuiz, activeUnitId, activeUnitMeta);
          } else {
            const prefix = ta.value ? `${ta.value}\n\n---\n\n` : "";
            ta.value = prefix + (quizRes.text || "");
            showToast("Quiz added as Markdown notes! Click Save Note.");
          }
        } else {
          if (kind === "notes") {
            prompt = `Generate 7-mark exam-oriented study notes in Markdown for Subject: ${activeUnitMeta.code}, Unit: ${activeUnitMeta.title}. Syllabus topics: ${activeUnitMeta.topics}. Include: Definition, Key Points, Formula/Syntax, Example, and Exam Tip.`;
          } else if (kind === "explain") {
            prompt = `Explain simply (ELI5 with a visual analogy) for a 1st-year B.Tech CSE student: ${activeUnitMeta.code} - ${activeUnitMeta.title}. Topics: ${activeUnitMeta.topics}`;
          }
          const prefix = ta.value ? `${ta.value}\n\n---\n\n` : "";
          const reply = await callGemini(prompt, (fullText) => {
            ta.value = prefix + fullText;
            ta.scrollTop = ta.scrollHeight;
          });
          ta.value = prefix + reply;
          showToast("AI content added to note! Click Save Note.");
        }
      } catch (err) {
        const msg = (err && err.message) ? err.message : "AI assistant is busy right now. Please try again in a moment.";
        errBox.textContent = msg;
        errBox.classList.remove("hidden");
        showToast(msg);
      } finally {
        spinner.classList.add("hidden");
        spinner.classList.remove("inline-flex");
        aiBtns.forEach(btn => {
          btn.disabled = false;
          btn.classList.remove("opacity-60", "cursor-not-allowed");
        });
        drawerAiBusy = false;
      }
    }

    document.getElementById("btnAiNotes").addEventListener("click", () => runDrawerAi("notes"));
    document.getElementById("btnAiExplain").addEventListener("click", () => runDrawerAi("explain"));
    document.getElementById("btnAiQuiz").addEventListener("click", () => runDrawerAi("quiz"));

    // Floating Ask AI Tutor Panel
    const aiPanel = document.getElementById("aiTutorPanel");
    document.getElementById("fabAiTutor").addEventListener("click", () => aiPanel.classList.toggle("hidden"));
    document.getElementById("closeAiTutorBtn").addEventListener("click", () => aiPanel.classList.add("hidden"));

    let aiTutorBusy = false;
    document.getElementById("aiTutorForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (aiTutorBusy) return;
      const input = document.getElementById("aiTutorInput");
      const submitBtn = document.getElementById("aiTutorSubmit");
      const box = document.getElementById("aiTutorMessages");
      const q = input.value.trim();
      if (!q) return;

      aiTutorBusy = true;
      input.value = "";
      input.disabled = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      submitBtn.classList.add("opacity-60", "cursor-not-allowed");

      box.innerHTML += `<div class="p-2.5 rounded-xl bg-charcoal text-white ml-6">${q.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div>`;
      const loadingId = "ai-load-" + Date.now();
      box.innerHTML += `<div id="${loadingId}" class="p-2.5 rounded-xl bg-cream border border-warmBorder text-stoneMuted mr-6 flex items-center gap-2"><svg class="w-3.5 h-3.5 animate-spin text-amberDeep shrink-0" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"></path></svg><span>Thinking...</span></div>`;
      box.scrollTop = box.scrollHeight;

      try {
        let streamEl = null;
        const reply = await callGemini(`Student doubt (B.Tech CSE Sem 1/2): ${q}`, (fullText) => {
          if (!streamEl) {
            const loader = document.getElementById(loadingId);
            streamEl = document.createElement("div");
            streamEl.className = "p-3 rounded-xl bg-amberSoft/50 border border-amberLight text-charcoal mr-4 leading-relaxed md-content min-w-0";
            if (loader) loader.replaceWith(streamEl);
            else box.appendChild(streamEl);
          }
          streamEl.innerHTML = renderMarkdown(fullText);
          box.scrollTop = box.scrollHeight;
        });
        if (!streamEl) {
          document.getElementById(loadingId).outerHTML = `<div class="p-3 rounded-xl bg-amberSoft/50 border border-amberLight text-charcoal mr-4 leading-relaxed md-content min-w-0">${renderMarkdown(reply)}</div>`;
        }
      } catch (err) {
        const msg = (err && err.message) ? err.message : "AI assistant is busy right now. Please try again in a moment.";
        const safeMsg = msg.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        document.getElementById(loadingId).outerHTML = `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 mr-4">${safeMsg}</div>`;
      } finally {
        input.disabled = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Send";
        submitBtn.classList.remove("opacity-60", "cursor-not-allowed");
        aiTutorBusy = false;
        input.focus();
      }
      box.scrollTop = box.scrollHeight;
    });

    let notesSearchQuery = "";
    let notesSemFilter = "all";

    window.resetNotesFilters = function() {
      notesSearchQuery = "";
      notesSemFilter = "all";
      const input = document.getElementById("notesSearch");
      if (input) input.value = "";
      const clearBtn = document.getElementById("clearNotesSearch");
      if (clearBtn) clearBtn.classList.add("hidden");
      document.querySelectorAll(".notes-sem-btn").forEach(b => {
        const isAll = b.dataset.notesSem === "all";
        b.classList.toggle("bg-amberSoft", isAll);
        b.classList.toggle("text-amberDeep", isAll);
        b.classList.toggle("text-stoneMuted", !isAll);
      });
      renderAllNotes();
    };

    document.getElementById("notesSearch").addEventListener("input", (e) => {
      notesSearchQuery = e.target.value.trim();
      document.getElementById("clearNotesSearch").classList.toggle("hidden", !notesSearchQuery);
      renderAllNotes();
    });

    document.getElementById("clearNotesSearch").addEventListener("click", () => {
      notesSearchQuery = "";
      document.getElementById("notesSearch").value = "";
      document.getElementById("clearNotesSearch").classList.add("hidden");
      renderAllNotes();
    });

    document.querySelectorAll(".notes-sem-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        notesSemFilter = btn.dataset.notesSem;
        document.querySelectorAll(".notes-sem-btn").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        btn.classList.add("bg-amberSoft", "text-amberDeep");
        btn.classList.remove("text-stoneMuted");
        renderAllNotes();
      });
    });

    function renderAllNotes() {
      const container = document.getElementById("allNotesContainer");
      const unitMap = Object.fromEntries(getAllUnits().map(u => [u.id, u]));
      const keys = Object.keys(notesState);
      if (!keys.length && !notesSearchQuery && notesSemFilter === "all") {
        container.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted">No notes yet. Open any unit in the Syllabus view and click <strong>+ Add Note</strong>.</div>`;
        return;
      }

      const q = notesSearchQuery.toLowerCase();
      const filteredKeys = keys.filter(id => {
        const u = unitMap[id] || { title: id, courseCode: "UNIT", courseName: "", topics: "", sem: "", semKey: "" };
        const n = notesState[id];
        if (notesSemFilter !== "all" && u.semKey !== notesSemFilter) return false;
        if (!q) return true;
        const haystack = [
          u.title,
          u.courseName,
          u.courseCode,
          u.topics,
          u.sem,
          n.content,
          (n.tags || []).join(" ")
        ].join(" ").toLowerCase();
        return haystack.includes(q);
      });

      if (!filteredKeys.length) {
        container.innerHTML = `
          <div class="col-span-full bg-white rounded-2xl border border-warmBorder p-12 text-center">
            <p class="font-serif text-lg font-medium text-charcoal">No topics found</p>
            <p class="text-xs text-stoneMuted mt-1">No saved notes match your current search or semester filter.</p>
            <button type="button" onclick="resetNotesFilters()" class="mt-4 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-amberSoft text-amberDeep border border-amberLight hover:bg-amberLight transition">Clear filters</button>
          </div>
        `;
        return;
      }

      container.innerHTML = filteredKeys.map(id => {
        const u = unitMap[id] || { title: id, courseCode: "UNIT", sem: "" };
        const n = notesState[id];
        return `
          <div class="bg-white rounded-2xl border border-warmBorder p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-amberMid transition min-w-0 overflow-hidden">
            <div class="min-w-0">
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-amberSoft text-amberDeep">${u.courseCode}</span>
                <span class="text-[11px] text-stoneMuted">${u.sem}</span>
              </div>
              <h4 class="font-serif font-semibold text-base mb-2">${u.title}</h4>
              <div class="text-xs text-stoneMuted leading-relaxed line-clamp-4 md-content min-w-0">${renderMarkdown(n.content)}</div>
            </div>
            <div class="pt-3 border-t border-warmBorder flex items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1">${(n.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full text-[10px] bg-cream border border-warmBorder">#${t}</span>`).join("")}</div>
              <button onclick="openNotesDrawer('${id}', '${u.courseCode.replace(/'/g, "\\'")}', '${u.title.replace(/'/g, "\\'")}')" class="text-xs font-medium text-amberDeep hover:underline shrink-0">Edit</button>
            </div>
          </div>
        `;
      }).join("");
    }

    // Export / Import JSON
    document.getElementById("exportNotesBtn").addEventListener("click", () => {
      const data = JSON.stringify({ progress: progressState, notes: notesState, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "btech-cse-study-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded!");
    });

    document.getElementById("importNotesInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed.progress) progressState = parsed.progress;
          if (parsed.notes) notesState = parsed.notes;
          saveState();
          renderSyllabus();
          renderAllNotes();
          showToast("Backup imported successfully!");
        } catch {
          showToast("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    });

    // View Switching
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        document.querySelectorAll(".nav-btn").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        document.querySelectorAll(`.nav-btn[data-view="${view}"]`).forEach(b => {
          b.classList.add("bg-amberSoft", "text-amberDeep");
          b.classList.remove("text-stoneMuted");
        });
        stopAllSimTimers();
        document.getElementById("view-syllabus").classList.toggle("hidden", view !== "syllabus");
        document.getElementById("view-animations").classList.toggle("hidden", view !== "animations");
        document.getElementById("view-graph").classList.toggle("hidden", view !== "graph");
        document.getElementById("view-notes").classList.toggle("hidden", view !== "notes");
        if (view === "notes") renderAllNotes();
        if (view === "animations") initActiveSim();
        if (view === "graph") renderConceptGraph();
      });
    });

    // Semester & Category Filters
    document.querySelectorAll(".sem-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        currentSem = btn.dataset.sem;
        document.querySelectorAll(".sem-tab").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        btn.classList.add("bg-amberSoft", "text-amberDeep");
        btn.classList.remove("text-stoneMuted");
        renderSyllabus();
      });
    });

    document.querySelectorAll(".cat-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        currentCat = btn.dataset.cat;
        document.querySelectorAll(".cat-chip").forEach(b => {
          b.className = "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-white border border-warmBorder text-stoneMuted hover:border-amberMid";
        });
        btn.className = "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-charcoal text-white";
        renderSyllabus();
      });
    });

    document.getElementById("globalSearch").addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderSyllabus();
    });

    // ======================= VISUAL ANIMATIONS LAB =======================
    let activeSim = "algo";
    let simSearchQuery = "";
    let simSemFilter = "all";

    function fitCanvas(canvas, logicalW, logicalH) {
      const cssW = canvas.clientWidth || logicalW;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssH = Math.round(cssW * (logicalH / logicalW));
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(canvas.width / logicalW, 0, 0, canvas.height / logicalH, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);
      return { ctx, w: logicalW, h: logicalH };
    }

    function stopAllSimTimers() {
      if (typeof algoTimer !== "undefined" && algoTimer) {
        clearInterval(algoTimer);
        algoTimer = null;
        algoHighlight = [];
      }
      if (typeof cpuTimer !== "undefined" && cpuTimer) {
        clearInterval(cpuTimer);
        cpuTimer = null;
      }
      if (typeof stopRecPlay === "function") {
        stopRecPlay();
      }
    }

    function selectSimTab(simId) {
      stopAllSimTimers();
      activeSim = simId;
      document.querySelectorAll(".sim-tab").forEach(b => {
        const isActive = b.dataset.sim === simId;
        b.classList.toggle("bg-amberSoft", isActive);
        b.classList.toggle("text-amberDeep", isActive);
        b.classList.toggle("border-amberLight", isActive);
        b.classList.toggle("bg-white", !isActive);
        b.classList.toggle("text-stoneMuted", !isActive);
        b.classList.toggle("border-warmBorder", !isActive);
        b.classList.toggle("hover:border-amberMid", !isActive);
      });
      document.querySelectorAll(".sim-panel").forEach(p => p.classList.add("hidden"));
      document.getElementById(`sim-${activeSim}`).classList.remove("hidden");
      initActiveSim();
    }

    function filterSimulations() {
      const q = simSearchQuery.toLowerCase();
      const visibleTabs = [];
      document.querySelectorAll(".sim-tab").forEach(btn => {
        const sems = (btn.dataset.sem || "").split(/\s+/);
        const semMatch = simSemFilter === "all" || sems.includes(simSemFilter);
        const text = (btn.textContent + " " + (btn.dataset.keywords || "")).toLowerCase();
        const queryMatch = !q || text.includes(q);
        const visible = semMatch && queryMatch;
        btn.classList.toggle("hidden", !visible);
        if (visible) visibleTabs.push(btn);
      });

      document.getElementById("clearSimSearch").classList.toggle("hidden", !simSearchQuery);
      const emptyEl = document.getElementById("simEmptyState");
      const simContainer = document.getElementById("simContainer");

      if (!visibleTabs.length) {
        emptyEl.classList.remove("hidden");
        simContainer.classList.add("hidden");
      } else {
        emptyEl.classList.add("hidden");
        simContainer.classList.remove("hidden");
        const activeTab = document.querySelector(`.sim-tab[data-sim="${activeSim}"]`);
        if (activeTab && activeTab.classList.contains("hidden")) {
          selectSimTab(visibleTabs[0].dataset.sim);
        }
      }
    }

    function resetSimFilters() {
      simSearchQuery = "";
      simSemFilter = "all";
      document.getElementById("simSearch").value = "";
      document.querySelectorAll(".sim-sem-btn").forEach(b => {
        const isAll = b.dataset.simSem === "all";
        b.classList.toggle("bg-amberSoft", isAll);
        b.classList.toggle("text-amberDeep", isAll);
        b.classList.toggle("text-stoneMuted", !isAll);
      });
      filterSimulations();
    }

    window.openSimulation = function(simId) {
      document.querySelectorAll(".nav-btn").forEach(b => {
        const isAnim = b.dataset.view === "animations";
        b.classList.toggle("bg-amberSoft", isAnim);
        b.classList.toggle("text-amberDeep", isAnim);
        b.classList.toggle("text-stoneMuted", !isAnim);
      });
      document.getElementById("view-syllabus").classList.add("hidden");
      document.getElementById("view-graph").classList.add("hidden");
      document.getElementById("view-notes").classList.add("hidden");
      document.getElementById("view-animations").classList.remove("hidden");
      const targetTab = document.querySelector(`.sim-tab[data-sim="${simId}"]`);
      if (targetTab && targetTab.classList.contains("hidden")) {
        resetSimFilters();
      }
      selectSimTab(simId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    document.querySelectorAll(".sim-tab").forEach(btn => {
      btn.addEventListener("click", () => selectSimTab(btn.dataset.sim));
    });

    document.getElementById("simSearch").addEventListener("input", (e) => {
      simSearchQuery = e.target.value.trim();
      filterSimulations();
    });

    document.getElementById("clearSimSearch").addEventListener("click", () => {
      simSearchQuery = "";
      document.getElementById("simSearch").value = "";
      filterSimulations();
    });

    document.getElementById("resetSimFilterBtn").addEventListener("click", resetSimFilters);

    document.querySelectorAll(".sim-sem-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        simSemFilter = btn.dataset.simSem;
        document.querySelectorAll(".sim-sem-btn").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        btn.classList.add("bg-amberSoft", "text-amberDeep");
        btn.classList.remove("text-stoneMuted");
        filterSimulations();
      });
    });

    function initActiveSim() {
      if (activeSim === "algo") drawAlgo();
      if (activeSim === "logic") drawLogic();
      if (activeSim === "fiber") drawFiber();
      if (activeSim === "cpu") drawCpu();
      if (activeSim === "matrix") drawMatrix();
      if (activeSim === "chem") drawChem();
      if (activeSim === "fuzzy") drawFuzzy();
      if (activeSim === "python") drawPySlice();
      if (activeSim === "web") updateFlex();
      if (activeSim === "recursion") drawRecursion();
      if (activeSim === "pointers") drawPointers();
    }

    let resizeRaf = null;
    window.addEventListener("resize", () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const viewAnim = document.getElementById("view-animations");
        if (viewAnim && !viewAnim.classList.contains("hidden")) {
          initActiveSim();
        }
      });
    });


    const STORAGE_QUIZ_SCORES = "btech_cse_quiz_scores_v1";
    let quizScoresState = JSON.parse(localStorage.getItem(STORAGE_QUIZ_SCORES) || "{}");
    let quizSession = null;

    function validateQuizItems(list) {
      if (!Array.isArray(list)) return null;
      const valid = list
        .map(item => {
          if (!item || typeof item.question !== "string" || !Array.isArray(item.options)) return null;
          const options = item.options.map(o => String(o).trim()).filter(Boolean);
          const ansIdx = Number(item.answerIndex);
          if (!item.question.trim() || options.length < 2 || options.length > 6 || !Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= options.length) {
            return null;
          }
          return {
            question: item.question.trim(),
            options,
            answerIndex: ansIdx,
            explanation: typeof item.explanation === "string" ? item.explanation.trim() : ""
          };
        })
        .filter(Boolean);
      return valid.length ? valid : null;
    }

    function parseFormattedMcqText(rawText) {
      if (typeof rawText !== "string" || !rawText.trim()) return null;
      const blocks = rawText.trim().split(/\n(?=\s*(?:Q?\d+[.)]|###\s*Q?\d+))/i);
      const parsed = [];
      for (const block of blocks) {
        const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
        if (lines.length < 4) continue;
        const qLine = lines[0].replace(/^(?:###\s*)?(?:Q?\d+[.)]\s*)/i, "").trim();
        const options = [];
        let answerLetter = null;
        let explanation = "";
        for (let i = 1; i < lines.length; i++) {
          const optMatch = lines[i].match(/^([A-D])[.)]\s+(.+)$/i);
          if (optMatch) {
            options.push(optMatch[2].trim());
            continue;
          }
          const ansMatch = lines[i].match(/^(?:\*\*)?Answer(?:\*\*)?\s*:\s*([A-D])\b/i);
          if (ansMatch) {
            answerLetter = ansMatch[1].toUpperCase();
            continue;
          }
          const expMatch = lines[i].match(/^(?:\*\*)?Explanation(?:\*\*)?\s*:\s*(.+)$/i);
          if (expMatch) {
            explanation = expMatch[1].trim();
          }
        }
        const ansIdx = answerLetter ? "ABCD".indexOf(answerLetter) : -1;
        if (qLine && options.length >= 2 && ansIdx >= 0 && ansIdx < options.length) {
          parsed.push({ question: qLine, options, answerIndex: ansIdx, explanation });
        }
      }
      return parsed.length ? parsed : null;
    }

    function parseQuizResponse(payload) {
      if (!payload) return null;
      if (Array.isArray(payload.quiz)) {
        const direct = validateQuizItems(payload.quiz);
        if (direct) return direct;
      }
      const rawText = typeof payload === "string" ? payload : (payload.text || "");
      if (!rawText.trim()) return null;

      let cleaned = rawText.trim();
      const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fenceMatch) cleaned = fenceMatch[1].trim();

      try {
        const obj = JSON.parse(cleaned);
        const list = Array.isArray(obj) ? obj : obj?.questions;
        const fromJson = validateQuizItems(list);
        if (fromJson) return fromJson;
      } catch {}

      return parseFormattedMcqText(rawText);
    }

    function getQuizStats() {
      if (!quizSession) return { correct: 0, wrong: 0, answered: 0, total: 0 };
      let correct = 0;
      let wrong = 0;
      quizSession.questions.forEach((q, idx) => {
        const chosen = quizSession.answers[idx];
        if (chosen === null || chosen === undefined) return;
        if (chosen === q.answerIndex) correct++;
        else wrong++;
      });
      return {
        correct,
        wrong,
        answered: correct + wrong,
        total: quizSession.questions.length
      };
    }

    function openQuizModal(questions, unitId, unitMeta) {
      quizSession = {
        unitId,
        meta: { ...unitMeta },
        questions,
        answers: new Array(questions.length).fill(null),
        currentIdx: 0,
        warnedUnanswered: false
      };
      document.getElementById("quizUnitCode").textContent = unitMeta.code || "UNIT";
      document.getElementById("quizUnitTitle").textContent = unitMeta.title || "Interactive Quiz";
      const best = unitId ? quizScoresState[unitId] : null;
      const bestBadge = document.getElementById("quizBestBadge");
      if (best) {
        bestBadge.textContent = `Best: ${best.score}/${best.total}`;
        bestBadge.classList.remove("hidden");
      } else {
        bestBadge.classList.add("hidden");
      }
      document.getElementById("quizModalBackdrop").classList.remove("hidden");
      renderQuizQuestion();
    }

    function closeQuizModal() {
      document.getElementById("quizModalBackdrop").classList.add("hidden");
    }

    function renderQuizQuestion() {
      if (!quizSession) return;
      const { questions, answers, currentIdx } = quizSession;
      const q = questions[currentIdx];
      const chosen = answers[currentIdx];
      const stats = getQuizStats();

      document.getElementById("quizQuestionArea").classList.remove("hidden");
      document.getElementById("quizResultsArea").classList.add("hidden");
      document.getElementById("quizFooterQuestion").classList.remove("hidden");
      document.getElementById("quizFooterResults").classList.add("hidden");
      document.getElementById("quizUnansweredHint").classList.add("hidden");

      document.getElementById("quizScoreBadge").textContent = `Score: ${stats.correct}/${stats.total}`;
      document.getElementById("quizProgressLabel").textContent = `Question ${currentIdx + 1} of ${stats.total}`;
      document.getElementById("quizAnsweredLabel").textContent = `${stats.answered} answered`;
      document.getElementById("quizProgressBar").style.width = `${Math.round(((currentIdx + 1) / stats.total) * 100)}%`;

      document.getElementById("quizQuestionText").textContent = `${currentIdx + 1}. ${q.question}`;

      const letters = ["A", "B", "C", "D", "E", "F"];
      const optionsBox = document.getElementById("quizOptionsList");
      optionsBox.innerHTML = q.options.map((opt, idx) => {
        let btnCls = "bg-white border-warmBorder text-charcoal hover:border-amberMid hover:bg-amberSoft/30";
        let badgeCls = "bg-cream border-warmBorder text-stoneMuted";
        if (chosen !== null) {
          if (idx === q.answerIndex) {
            btnCls = "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
            badgeCls = "bg-emerald-600 border-emerald-600 text-white";
          } else if (idx === chosen) {
            btnCls = "bg-rose-50 border-rose-500 text-rose-900";
            badgeCls = "bg-rose-600 border-rose-600 text-white";
          } else {
            btnCls = "bg-cream/60 border-warmBorder text-stoneMuted opacity-70";
          }
        }
        return `
          <button type="button" data-opt-idx="${idx}" ${chosen !== null ? "disabled" : ""} class="quiz-opt-btn w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition ${btnCls}">
            <span class="w-6 h-6 rounded-lg border font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 ${badgeCls}">${letters[idx] || idx + 1}</span>
            <span class="flex-1 leading-relaxed"></span>
          </button>
        `;
      }).join("");

      optionsBox.querySelectorAll(".quiz-opt-btn").forEach((btn, idx) => {
        btn.querySelector("span:last-child").textContent = q.options[idx];
        btn.addEventListener("click", () => selectQuizOption(idx));
      });

      const expBox = document.getElementById("quizExplanationBox");
      if (chosen !== null) {
        const isCorrect = chosen === q.answerIndex;
        const prefix = isCorrect ? "✓ Correct!" : `✕ Incorrect — Correct answer is ${letters[q.answerIndex]}.`;
        expBox.innerHTML = `<strong class="${isCorrect ? "text-emerald-700" : "text-rose-700"}">${prefix}</strong> ${q.explanation ? q.explanation.replace(/&/g, "&amp;").replace(/</g, "&lt;") : ""}`;
        expBox.classList.remove("hidden");
      } else {
        expBox.classList.add("hidden");
      }

      document.getElementById("btnQuizPrev").disabled = currentIdx === 0;
      document.getElementById("btnQuizNext").textContent = currentIdx === stats.total - 1 ? "Finish & View Score" : "Next";
    }

    function selectQuizOption(optIdx) {
      if (!quizSession || quizSession.answers[quizSession.currentIdx] !== null) return;
      quizSession.answers[quizSession.currentIdx] = optIdx;
      quizSession.warnedUnanswered = false;
      renderQuizQuestion();
    }

    function renderQuizResults() {
      if (!quizSession) return;
      const stats = getQuizStats();
      const skipped = stats.total - stats.answered;
      const pct = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;

      if (quizSession.unitId) {
        const prev = quizScoresState[quizSession.unitId];
        if (!prev || stats.correct >= prev.score) {
          quizScoresState[quizSession.unitId] = { score: stats.correct, total: stats.total, updatedAt: new Date().toISOString() };
          localStorage.setItem(STORAGE_QUIZ_SCORES, JSON.stringify(quizScoresState));
        }
        const best = quizScoresState[quizSession.unitId];
        const bestBadge = document.getElementById("quizBestBadge");
        bestBadge.textContent = `Best: ${best.score}/${best.total}`;
        bestBadge.classList.remove("hidden");
      }

      document.getElementById("quizQuestionArea").classList.add("hidden");
      document.getElementById("quizResultsArea").classList.remove("hidden");
      document.getElementById("quizFooterQuestion").classList.add("hidden");
      document.getElementById("quizFooterResults").classList.remove("hidden");

      document.getElementById("quizScoreBadge").textContent = `Score: ${stats.correct}/${stats.total}`;
      document.getElementById("quizFinalScore").textContent = `${stats.correct}/${stats.total}`;
      document.getElementById("quizFinalPct").textContent = `(${pct}%)`;
      document.getElementById("quizCountCorrect").textContent = stats.correct;
      document.getElementById("quizCountWrong").textContent = stats.wrong;
      document.getElementById("quizCountSkipped").textContent = skipped;

      let note = "Keep practicing — review the explanations below and try again.";
      if (pct >= 80) note = "Great grasp of this unit! You're exam-ready.";
      else if (pct >= 60) note = "Solid attempt! Brush up on the missed questions.";
      document.getElementById("quizSummaryNote").textContent = note;

      const letters = ["A", "B", "C", "D", "E", "F"];
      const reviewList = document.getElementById("quizReviewList");
      reviewList.innerHTML = quizSession.questions.map((q, idx) => {
        const chosen = quizSession.answers[idx];
        const isCorrect = chosen === q.answerIndex;
        const badge = chosen === null
          ? '<span class="px-2 py-0.5 rounded bg-stone-100 text-stoneMuted font-mono text-[10px]">Skipped</span>'
          : (isCorrect
            ? '<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px]">Correct</span>'
            : `<span class="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-mono text-[10px]">Picked ${letters[chosen]} · Ans ${letters[q.answerIndex]}</span>`);
        return `
          <div class="p-3 rounded-xl bg-cream border border-warmBorder flex items-start justify-between gap-2">
            <span class="text-charcoal font-medium">${idx + 1}. ${q.question.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>
            <span class="shrink-0">${badge}</span>
          </div>
        `;
      }).join("");
    }

    document.getElementById("btnQuizPrev").addEventListener("click", () => {
      if (!quizSession || quizSession.currentIdx === 0) return;
      quizSession.currentIdx--;
      quizSession.warnedUnanswered = false;
      renderQuizQuestion();
    });

    document.getElementById("btnQuizNext").addEventListener("click", () => {
      if (!quizSession) return;
      const total = quizSession.questions.length;
      if (quizSession.currentIdx < total - 1) {
        quizSession.currentIdx++;
        quizSession.warnedUnanswered = false;
        renderQuizQuestion();
        return;
      }
      const stats = getQuizStats();
      const remaining = stats.total - stats.answered;
      if (remaining > 0 && !quizSession.warnedUnanswered) {
        quizSession.warnedUnanswered = true;
        const hint = document.getElementById("quizUnansweredHint");
        hint.textContent = `${remaining} unanswered — click again to finish`;
        hint.classList.remove("hidden");
        return;
      }
      renderQuizResults();
    });

    document.getElementById("btnQuizRetry").addEventListener("click", () => {
      if (!quizSession) return;
      quizSession.answers = new Array(quizSession.questions.length).fill(null);
      quizSession.currentIdx = 0;
      quizSession.warnedUnanswered = false;
      renderQuizQuestion();
    });

    document.getElementById("btnQuizSaveNotes").addEventListener("click", () => {
      if (!quizSession) return;
      const letters = ["A", "B", "C", "D", "E", "F"];
      const md = quizSession.questions.map((q, idx) => {
        const opts = q.options.map((o, oi) => `- ${letters[oi]}) ${o}`).join("\n");
        const exp = q.explanation ? `\nExplanation: ${q.explanation}` : "";
        return `**Q${idx + 1}. ${q.question}**\n${opts}\n**Answer:** ${letters[q.answerIndex]}${exp}`;
      }).join("\n\n");
      const ta = document.getElementById("noteTextarea");
      ta.value = ta.value ? `${ta.value}\n\n---\n\n${md}` : md;
      closeQuizModal();
      showToast("Quiz saved to note editor! Click Save Note.");
    });

    document.getElementById("closeQuizModalBtn").addEventListener("click", closeQuizModal);
    document.getElementById("btnQuizDone").addEventListener("click", closeQuizModal);
    document.getElementById("quizModalBackdrop").addEventListener("click", (e) => {
      if (e.target === e.currentTarget) closeQuizModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("quizModalBackdrop").classList.contains("hidden")) {
        closeQuizModal();
      }
    });

    // Initial boot
    window.addEventListener("DOMContentLoaded", () => {
      renderSyllabus();
    });
