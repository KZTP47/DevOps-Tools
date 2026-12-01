/* Shared Inclusive Pedagogical Core Engine
 * Provides: HTML escaping, localStorage persistence, Read-Aloud speech,
 * Spotlight Highlighter, Coach Bar, Lessons Drawer, Term Explainers,
 * Diff Engine, Modals, Glossary & Mastery Quiz, and JSON Save/Load/Reset.
 */
(function () {
  "use strict";

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function nowStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = 0.94;
      window.speechSynthesis.speak(utter);
      return true;
    } catch (e) {
      return false;
    }
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
  }

  function computeLineDiff(baseText, headText) {
    const baseLines = (baseText || "").split("\n");
    const headLines = (headText || "").split("\n");
    const maxLen = Math.max(baseLines.length, headLines.length);
    const out = [];
    for (let i = 0; i < maxLen; i++) {
      const a = baseLines[i];
      const b = headLines[i];
      if (a === b) {
        out.push({ type: "ctx", ln: i + 1, text: a !== undefined ? a : "" });
      } else {
        if (a !== undefined) out.push({ type: "del", ln: i + 1, text: a });
        if (b !== undefined) out.push({ type: "add", ln: i + 1, text: b });
      }
    }
    const changed = new Set();
    out.forEach((row, idx) => {
      if (row.type !== "ctx") {
        for (let k = Math.max(0, idx - 2); k <= Math.min(out.length - 1, idx + 2); k++) {
          changed.add(k);
        }
      }
    });
    if (!changed.size) return [];
    const filtered = [];
    let last = -1;
    out.forEach((row, idx) => {
      if (changed.has(idx)) {
        if (last !== -1 && idx - last > 1) {
          filtered.push({ type: "ctx", ln: "...", text: "... unchanged lines ..." });
        }
        filtered.push(row);
        last = idx;
      }
    });
    return filtered;
  }

  function formatLogsHtml(logText) {
    return escapeHtml(logText)
      .split("\n")
      .map((line) => {
        if (line.includes("ERROR") || line.includes("FAIL") || line.includes("AssertionError") || line.includes("exit code 1")) {
          return `<span class="log-fail">${line}</span>`;
        }
        if (line.includes("PASS") || line.includes("SUCCESS") || line.includes("DONE") || line.includes("CACHED")) {
          return `<span class="log-pass">${line}</span>`;
        }
        if (line.includes("Step ") || line.includes("Stage ") || line.includes("Run ") || line.includes("[Pipeline]") || line.includes("Agent")) {
          return `<span class="log-info">${line}</span>`;
        }
        return line;
      })
      .join("\n");
  }

  function createSandboxCore(config) {
    // config: { storageKey, toolName, introTitle, introSubtitle, introCards, introMission, terms, quiz, createInitialState, getLessons, onRender }
    let state = loadState();
    let activeSpotlight = null;

    function loadState() {
      try {
        const raw = localStorage.getItem(config.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed._schema === config.storageKey) return parsed;
        }
      } catch (e) {
        console.warn("State load fallback:", e);
      }
      const fresh = config.createInitialState();
      fresh._schema = config.storageKey;
      return fresh;
    }

    function saveState() {
      try {
        state._schema = config.storageKey;
        localStorage.setItem(config.storageKey, JSON.stringify(state));
      } catch (e) {
        console.warn("State save failed:", e);
      }
    }

    function getState() { return state; }

    function setSpotlight(selector) {
      activeSpotlight = selector;
    }

    function clearSpotlight() {
      activeSpotlight = null;
      document.querySelectorAll(".coach-spotlight").forEach((el) => el.classList.remove("coach-spotlight"));
    }

    function applySpotlight() {
      document.querySelectorAll(".coach-spotlight").forEach((el) => el.classList.remove("coach-spotlight"));
      if (!activeSpotlight || !state.coachMode) return;
      const el = document.querySelector(activeSpotlight);
      if (el) {
        el.classList.add("coach-spotlight");
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    function showToast(msg, type) {
      const stack = document.getElementById("toastStack");
      if (!stack) return;
      const el = document.createElement("div");
      el.className = "sb-toast" + (type ? " " + type : "");
      el.textContent = msg;
      stack.appendChild(el);
      setTimeout(() => el.remove(), 4200);
    }

    function termTip(termKey) {
      if (!config.terms || !config.terms[termKey]) return "";
      return `<button type="button" class="term-tip-btn" data-term="${escapeHtml(termKey)}" title="Explain: ${escapeHtml(termKey)}" aria-label="Explain ${escapeHtml(termKey)}">?</button>`;
    }

    function coachBanner(title, body, analogy, actionHtml) {
      if (!state.coachMode) return "";
      const renderTicks = (s) => String(s || "").replace(/`([^`]+)`/g, "<code>$1</code>");
      return `
        <div class="sb-coach-banner">
          <div style="flex:1;min-width:220px;">
            <strong class="title">${renderTicks(title)}</strong> ${renderTicks(body)}
            ${analogy ? `<div class="sb-analogy"><strong>Everyday analogy:</strong> ${renderTicks(analogy)}</div>` : ""}
          </div>
          ${actionHtml || ""}
        </div>
      `;
    }

    function openModal(title, bodyHtml, footerHtml, wide) {
      document.getElementById("modalTitle").textContent = title;
      document.getElementById("modalBody").innerHTML = bodyHtml;
      document.getElementById("modalFooter").innerHTML = footerHtml;
      document.getElementById("modalContainer").className = "sb-modal" + (wide ? " wide" : "");
      document.getElementById("modalBackdrop").classList.add("open");
      bindTermTips();
    }

    function closeModal() {
      stopSpeaking();
      document.getElementById("modalBackdrop").classList.remove("open");
    }

    function closeTermPopover() {
      const pop = document.getElementById("termPopover");
      if (!pop) return;
      pop.classList.remove("open");
      pop.setAttribute("aria-hidden", "true");
    }

    function bindTermTips() {
      document.querySelectorAll(".term-tip-btn").forEach((btn) => {
        if (btn.dataset.boundTerm) return;
        btn.dataset.boundTerm = "1";
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const key = btn.dataset.term;
          const t = config.terms[key];
          if (!t) return;
          const pop = document.getElementById("termPopover");
          document.getElementById("termPopoverTitle").textContent = key;
          document.getElementById("termPopoverBody").innerHTML = `
            <div><strong>Plain English:</strong> ${formatInline(t.plain)}</div>
            <div class="term-popover-analogy"><strong>Everyday Analogy:</strong> ${formatInline(t.analogy)}</div>
            <div style="color:var(--sb-text-secondary);"><strong>On the job:</strong> ${formatInline(t.realJob)}</div>
          `;
          pop.classList.add("open");
          pop.setAttribute("aria-hidden", "false");
          const rect = btn.getBoundingClientRect();
          const popW = 350;
          const left = Math.min(window.innerWidth - popW - 12, Math.max(12, rect.left - 20));
          const top = rect.bottom + 8 + 210 > window.innerHeight ? Math.max(56, rect.top - 220) : rect.bottom + 8;
          pop.style.left = left + "px";
          pop.style.top = top + "px";
        });
      });
    }

    function openWelcomeIntroModal() {
      const speechAllowed = "speechSynthesis" in window;
      openModal(
        config.introTitle,
        `
          <p style="font-size:14.5px;margin-bottom:8px;">
            <strong>Never used ${escapeHtml(config.toolName)} before?</strong> Take a deep breath — you are in a 100% safe learning space.
          </p>
          <p style="font-size:13px;color:var(--sb-text-secondary);margin-bottom:12px;">
            ${escapeHtml(config.introSubtitle)} Nothing goes online, you cannot break anything, and you can press <strong>Reset Sandbox</strong> anytime.
          </p>
          <div style="font-size:12px;font-weight:800;color:var(--sb-accent);text-transform:uppercase;margin-bottom:6px;">
            30-Second Visual Map (Plain-English Analogies)
          </div>
          <div class="sb-intro-grid">
            ${config.introCards.map((c) => `
              <div class="sb-intro-card" style="${c.color ? `border-top-color:${c.color};` : ""}">
                <h4>${formatInline(c.title)}</h4>
                <p>${formatInline(c.text)}</p>
              </div>
            `).join("")}
          </div>
          <div class="term-popover-analogy" style="margin-top:10px;">
            <strong>Your Guided Practice Mission:</strong> ${escapeHtml(config.introMission)}
          </div>
        `,
        `
          ${speechAllowed ? `<button class="sb-btn" id="introReadBtn">Read Aloud</button>` : ""}
          <button class="sb-btn" id="introExploreBtn">Explore Freely</button>
          <button class="sb-btn primary" id="introStartBtn">Start Lesson 1 (Show Me Where to Click)</button>
        `,
        true
      );

      const readBtn = document.getElementById("introReadBtn");
      if (readBtn) {
        readBtn.addEventListener("click", () => {
          const text = `${config.introTitle}. ${config.introSubtitle} ${config.introCards.map((c) => c.title + ". " + c.text).join(" ")} ${config.introMission}`;
          speakText(text);
        });
      }

      document.getElementById("introExploreBtn").addEventListener("click", () => {
        state.introSeen = true;
        saveState();
        closeModal();
      });

      document.getElementById("introStartBtn").addEventListener("click", () => {
        state.introSeen = true;
        state.coachMode = true;
        saveState();
        closeModal();
        const lessons = config.getLessons(state);
        const first = lessons.find((l) => !l.done) || lessons[0];
        if (first && first.go) first.go();
      });
    }

    function openGlossaryModal(initialTab) {
      let activeTab = initialTab || "glossary";
      let search = "";

      function renderModalBody() {
        const termKeys = Object.keys(config.terms).filter((k) => {
          if (!search) return true;
          const q = search.toLowerCase();
          const t = config.terms[k];
          return k.toLowerCase().includes(q) || t.plain.toLowerCase().includes(q) || t.analogy.toLowerCase().includes(q);
        });

        const answeredCount = Object.keys(state.quizAnswers || {}).length;
        const correctCount = config.quiz.filter((q) => (state.quizAnswers || {})[q.id] === q.correctIndex).length;

        const html = `
          <div class="sb-tabs">
            <div class="sb-tab ${activeTab === "glossary" ? "active" : ""}" data-gtab="glossary">Plain-English Dictionary (${Object.keys(config.terms).length} Terms)</div>
            <div class="sb-tab ${activeTab === "quiz" ? "active" : ""}" data-gtab="quiz">Quick Mastery Quiz (${correctCount}/${config.quiz.length} Correct)</div>
          </div>

          ${activeTab === "glossary" ? `
            <div class="sb-form-group">
              <input class="sb-input" id="sbGlossaryFilter" value="${escapeHtml(search)}" placeholder="Search terms in plain English..." />
            </div>
            ${termKeys.map((k) => {
              const t = config.terms[k];
              return `
                <div class="sb-glossary-card">
                  <h4>${escapeHtml(k)}</h4>
                  <div style="font-size:13px;margin-bottom:5px;"><strong>Plain English:</strong> ${formatInline(t.plain)}</div>
                  <div class="term-popover-analogy"><strong>Everyday Analogy:</strong> ${formatInline(t.analogy)}</div>
                  <div style="font-size:12px;color:var(--sb-text-secondary);margin-top:5px;"><strong>On the job:</strong> ${formatInline(t.realJob)}</div>
                </div>
              `;
            }).join("")}
          ` : `
            <div style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;">
                <strong>Mastery Check Progress</strong>
                <span>${answeredCount}/${config.quiz.length} Answered &middot; ${correctCount} Correct</span>
              </div>
              <div class="sb-progress-bar"><div class="sb-progress-fill" style="width:${Math.round((answeredCount / config.quiz.length) * 100)}%"></div></div>
            </div>
            ${config.quiz.map((q, idx) => {
              const chosen = (state.quizAnswers || {})[q.id];
              const isAnswered = chosen !== undefined;
              return `
                <div class="sb-quiz-card">
                  <div style="font-weight:700;font-size:13.5px;">${idx + 1}. ${formatInline(q.question)}</div>
                  <div class="sb-quiz-options">
                    ${q.options.map((opt, oIdx) => {
                      let cls = "";
                      if (isAnswered) {
                        if (oIdx === q.correctIndex) cls = "correct";
                        else if (oIdx === chosen) cls = "wrong";
                      }
                      return `<button type="button" class="sb-quiz-opt ${cls}" data-quiz-q="${q.id}" data-quiz-opt="${oIdx}">${formatInline(opt)}</button>`;
                    }).join("")}
                  </div>
                  ${isAnswered ? `
                    <div class="sb-quiz-explain">
                      <strong>${chosen === q.correctIndex ? "Correct!" : "Good try — here is why:"}</strong> ${formatInline(q.explanation)}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          `}
        `;

        openModal(
          `${config.toolName} — Plain-English Dictionary & Mastery Quiz`,
          html,
          `
            ${activeTab === "quiz" && answeredCount > 0 ? `<button class="sb-btn" id="sbResetQuizBtn">Retry Quiz</button>` : ""}
            <button class="sb-btn primary" id="sbCloseGlossaryBtn">Done</button>
          `,
          true
        );

        document.querySelectorAll("[data-gtab]").forEach((t) => {
          t.addEventListener("click", () => {
            activeTab = t.dataset.gtab;
            renderModalBody();
          });
        });

        const fEl = document.getElementById("sbGlossaryFilter");
        if (fEl) {
          fEl.addEventListener("input", (e) => {
            search = e.target.value;
            renderModalBody();
            const again = document.getElementById("sbGlossaryFilter");
            if (again) {
              again.focus();
              again.setSelectionRange(search.length, search.length);
            }
          });
        }

        document.querySelectorAll("[data-quiz-q]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.quizAnswers = state.quizAnswers || {};
            state.quizAnswers[btn.dataset.quizQ] = Number(btn.dataset.quizOpt);
            if (Object.keys(state.quizAnswers).length >= config.quiz.length) {
              const first = !state.flags.completedQuiz;
              state.flags.completedQuiz = true;
              clearSpotlight();
              if (first) showToast(`Final Lesson Complete! You mastered ${config.toolName}!`, "success");
            }
            saveState();
            renderAll();
            renderModalBody();
          });
        });

        const rq = document.getElementById("sbResetQuizBtn");
        if (rq) {
          rq.addEventListener("click", () => {
            state.quizAnswers = {};
            saveState();
            renderModalBody();
          });
        }

        document.getElementById("sbCloseGlossaryBtn").addEventListener("click", closeModal);
      }

      renderModalBody();
    }

    function renderCoachBarAndDrawer() {
      const lessons = config.getLessons(state);
      const doneCount = lessons.filter((l) => l.done).length;
      const nextLesson = lessons.find((l) => !l.done);
      const pct = Math.round((doneCount / lessons.length) * 100);

      const counterEl = document.getElementById("missionCounter");
      if (counterEl) counterEl.textContent = `${doneCount}/${lessons.length}`;

      const drawerBody = document.getElementById("missionsBody");
      if (drawerBody) {
        drawerBody.innerHTML = `
          <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;">
              <strong>Zero-to-Hero Progress</strong>
              <span>${pct}% Complete (${doneCount}/${lessons.length})</span>
            </div>
            <div class="sb-progress-bar"><div class="sb-progress-fill" style="width:${pct}%"></div></div>
          </div>
          ${lessons.map((l) => `
            <div class="sb-lesson-card ${l.done ? "done" : (nextLesson && nextLesson.id === l.id ? "current" : "")}">
              <h4>
                <span>${l.num}. ${formatInline(l.title)}</span>
                <span class="sb-badge ${l.done ? "passed" : "neutral"}">${l.done ? "Done" : "Pending"}</span>
              </h4>
              <p>${formatInline(l.why)}</p>
              <ol>${l.steps.map((s) => `<li>${formatInline(s)}</li>`).join("")}</ol>
              ${!l.done ? `<div style="margin-top:9px;"><button class="sb-btn sm primary" data-lesson-go="${l.id}">Take Me There &amp; Highlight -&gt;</button></div>` : ""}
            </div>
          `).join("")}
        `;
        drawerBody.querySelectorAll("[data-lesson-go]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const target = lessons.find((x) => x.id === btn.dataset.lessonGo);
            if (target) {
              document.getElementById("missionsDrawer").classList.remove("open");
              target.go();
            }
          });
        });
      }

      const bar = document.getElementById("coachBar");
      if (!bar) return;
      if (!state.coachMode) {
        bar.classList.add("hidden");
        return;
      }
      bar.classList.remove("hidden");
      const speechAllowed = "speechSynthesis" in window;

      if (!nextLesson) {
        bar.innerHTML = `
          <div class="sb-coach-bar-left">
            <span class="sb-step-pill complete">All ${lessons.length}/${lessons.length} Lessons Done!</span>
            <div>
              <div class="sb-coach-bar-title">You Mastered the ${escapeHtml(config.toolName)} Sandbox!</div>
              <div class="sb-coach-bar-next">Keep experimenting freely, switch Coach Mode OFF for pure tool mode, or press Reset Sandbox to practice again.</div>
            </div>
          </div>
          <div class="sb-coach-bar-actions">
            <button class="sb-btn" id="sbCoachReviewBtn">Review Lessons</button>
            <button class="sb-btn primary" id="sbCoachDictBtn">Glossary &amp; Quiz</button>
          </div>
        `;
        document.getElementById("sbCoachReviewBtn").addEventListener("click", () => {
          document.getElementById("missionsDrawer").classList.add("open");
        });
        document.getElementById("sbCoachDictBtn").addEventListener("click", () => openGlossaryModal("glossary"));
        return;
      }

      bar.innerHTML = `
        <div class="sb-coach-bar-left">
          <span class="sb-step-pill">Lesson ${nextLesson.num} of ${lessons.length}</span>
          <div style="min-width:0;">
            <div class="sb-coach-bar-title">${formatInline(nextLesson.title)}</div>
            <div class="sb-coach-bar-next">${formatInline(nextLesson.coachNext)}</div>
          </div>
        </div>
        <div class="sb-coach-bar-actions">
          <button class="sb-btn primary" id="sbHighlightBtn">Show Me Where to Click</button>
          ${speechAllowed ? `<button class="sb-btn" id="sbReadStepBtn" title="Read this step out loud">Read Aloud</button>` : ""}
          <button class="sb-btn" id="sbWhyBtn">Why?</button>
          <button class="sb-btn" id="sbAllLessonsBtn">Lessons (${doneCount}/${lessons.length})</button>
        </div>
      `;

      document.getElementById("sbHighlightBtn").addEventListener("click", () => {
        nextLesson.go();
        showToast(`Lesson ${nextLesson.num}: Follow the pulsing highlight!`);
      });

      const readBtn = document.getElementById("sbReadStepBtn");
      if (readBtn) {
        readBtn.addEventListener("click", () => {
          speakText(`Lesson ${nextLesson.num}. ${nextLesson.title}. ${nextLesson.coachNext}`);
        });
      }

      document.getElementById("sbWhyBtn").addEventListener("click", () => {
        openModal(
          `Why Lesson ${nextLesson.num} Matters`,
          `
            <p style="font-size:14.5px;margin-bottom:10px;"><strong>${escapeHtml(nextLesson.title)}</strong></p>
            <div class="term-popover-analogy" style="margin-bottom:12px;">${escapeHtml(nextLesson.why)}</div>
            <p style="font-size:13px;font-weight:700;margin-bottom:6px;">Step-by-step checklist:</p>
            <ol style="padding-left:20px;font-size:13.5px;line-height:1.7;">
              ${nextLesson.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
            </ol>
          `,
          `
            ${speechAllowed ? `<button class="sb-btn" id="sbWhyReadBtn">Read Aloud</button>` : ""}
            <button class="sb-btn" id="sbWhyCloseBtn">Close</button>
            <button class="sb-btn primary" id="sbWhyGoBtn">Take Me There</button>
          `
        );
        const wRead = document.getElementById("sbWhyReadBtn");
        if (wRead) wRead.addEventListener("click", () => speakText(`${nextLesson.title}. ${nextLesson.why}. ${nextLesson.steps.join(". ")}`));
        document.getElementById("sbWhyCloseBtn").addEventListener("click", closeModal);
        document.getElementById("sbWhyGoBtn").addEventListener("click", () => {
          closeModal();
          nextLesson.go();
        });
      });

      document.getElementById("sbAllLessonsBtn").addEventListener("click", () => {
        document.getElementById("missionsDrawer").classList.add("open");
      });
    }

    function renderAll() {
      document.documentElement.setAttribute("data-theme", state.theme || "light");
      const coachBtn = document.getElementById("toggleCoachModeBtn");
      if (coachBtn) {
        coachBtn.classList.toggle("coach-on", !!state.coachMode);
        const lbl = document.getElementById("coachModeLabel");
        if (lbl) lbl.textContent = state.coachMode ? "ON" : "OFF";
      }
      const themeIcon = document.getElementById("themeIcon");
      if (themeIcon) {
        themeIcon.innerHTML = state.theme === "dark"
          ? `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`
          : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
      }

      renderCoachBarAndDrawer();
      config.onRender(state);
      bindTermTips();
      applySpotlight();
    }

    function closeMobileSidebar() {
      const sb = document.getElementById("sidebar");
      const sc = document.getElementById("sidebarScrim");
      if (sb) sb.classList.remove("mobile-open");
      if (sc) sc.classList.remove("open");
    }

    function bindChrome() {
      const mobileBtn = document.getElementById("mobileMenuBtn");
      if (mobileBtn) {
        mobileBtn.addEventListener("click", () => {
          document.getElementById("sidebar").classList.toggle("mobile-open");
          document.getElementById("sidebarScrim").classList.toggle("open");
        });
      }
      const scrim = document.getElementById("sidebarScrim");
      if (scrim) scrim.addEventListener("click", closeMobileSidebar);

      const coachBtn = document.getElementById("toggleCoachModeBtn");
      if (coachBtn) {
        coachBtn.addEventListener("click", () => {
          state.coachMode = !state.coachMode;
          if (!state.coachMode) clearSpotlight();
          saveState();
          renderAll();
          showToast(state.coachMode ? "Beginner Coach Mode ON." : "Coach Mode OFF (Pure Tool Interface).");
        });
      }

      const mBtn = document.getElementById("toggleMissionsBtn");
      if (mBtn) mBtn.addEventListener("click", () => document.getElementById("missionsDrawer").classList.toggle("open"));

      const cmBtn = document.getElementById("closeMissionsBtn");
      if (cmBtn) cmBtn.addEventListener("click", () => document.getElementById("missionsDrawer").classList.remove("open"));

      const gBtn = document.getElementById("openGlossaryBtn");
      if (gBtn) gBtn.addEventListener("click", () => openGlossaryModal("glossary"));

      const tBtn = document.getElementById("toggleThemeBtn");
      if (tBtn) {
        tBtn.addEventListener("click", () => {
          state.theme = state.theme === "dark" ? "light" : "dark";
          saveState();
          renderAll();
        });
      }

      const closeM = document.getElementById("closeModalBtn");
      if (closeM) closeM.addEventListener("click", closeModal);
      const backdrop = document.getElementById("modalBackdrop");
      if (backdrop) backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });

      const closeP = document.getElementById("closeTermPopoverBtn");
      if (closeP) closeP.addEventListener("click", closeTermPopover);

      document.addEventListener("click", (e) => {
        if (!e.target.closest("#termPopover") && !e.target.closest(".term-tip-btn")) {
          closeTermPopover();
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeModal();
          closeTermPopover();
          const d = document.getElementById("missionsDrawer");
          if (d) d.classList.remove("open");
        }
      });

      const expBtn = document.getElementById("exportJsonBtn");
      if (expBtn) {
        expBtn.addEventListener("click", () => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${config.storageKey}.json`;
          a.click();
          URL.revokeObjectURL(url);
          showToast("Saved sandbox progress to JSON!", "success");
        });
      }

      const impBtn = document.getElementById("importJsonBtn");
      const fileInput = document.getElementById("jsonFileInput");
      if (impBtn && fileInput) {
        impBtn.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(reader.result);
              if (!parsed || parsed._schema !== config.storageKey) throw new Error("Wrong sandbox file");
              state = parsed;
              saveState();
              renderAll();
              showToast("Loaded saved sandbox session!", "success");
            } catch (err) {
              showToast("That JSON file does not match this sandbox.", "warn");
            }
          };
          reader.readAsText(file);
          e.target.value = "";
        });
      }

      const introBtn = document.getElementById("replayIntroBtn");
      if (introBtn) introBtn.addEventListener("click", openWelcomeIntroModal);

      const resetBtn = document.getElementById("resetSimBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (!confirm(`Reset the ${config.toolName} sandbox back to its starting state?`)) return;
          state = config.createInitialState();
          state._schema = config.storageKey;
          state.introSeen = true;
          clearSpotlight();
          saveState();
          renderAll();
          showToast(`${config.toolName} sandbox reset to fresh start.`);
        });
      }
    }

    function start() {
      bindChrome();
      renderAll();
      if (!state.introSeen) openWelcomeIntroModal();
    }

    return {
      getState,
      saveState,
      render: renderAll,
      setSpotlight,
      clearSpotlight,
      showToast,
      termTip,
      coachBanner,
      openModal,
      closeModal,
      openGlossaryModal,
      openWelcomeIntroModal,
      closeMobileSidebar,
      start
    };
  }

  window.SandboxCore = {
    escapeHtml,
    nowStamp,
    speakText,
    stopSpeaking,
    computeLineDiff,
    formatLogsHtml,
    create: createSandboxCore
  };
})();
