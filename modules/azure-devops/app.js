(function () {
  "use strict";

  const STORAGE_KEY = "ado_devops_teacher_sandbox_v2";
  const DATA = window.ADO_SANDBOX_DATA;

  /* ==================== CRISP FLUENT SVG ICONS ==================== */
  const ICONS = {
    overview: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    boards: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#009ccc" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/><line x1="15" y1="4" x2="15" y2="20"/></svg>`,
    repos: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d83b01" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M18 9a9 9 0 0 1-9 9"/></svg>`,
    pipelines: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0078d4" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    testplans: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5c2d91" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    artifacts: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#cb2e6d" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    lock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    branch: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M6 9v6M18 9a9 9 0 0 1-9 9"/></svg>`,
    file: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    x: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    play: `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
  };

  let state = loadState();
  let activeSpotlightSelector = null;
  let draggedWorkItemId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.workItems) && parsed.releases && parsed.variableGroups) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Could not load saved sandbox state:", err);
    }
    return DATA.createInitialState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save sandbox state:", err);
    }
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function nowStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function showToast(message, type) {
    const stack = document.getElementById("toastStack");
    const el = document.createElement("div");
    el.className = "toast" + (type ? " " + type : "");
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  function termTip(termKey) {
    if (!DATA.TERMS[termKey]) return "";
    return `<button type="button" class="term-tip-btn" data-term="${escapeHtml(termKey)}" title="Explain: ${escapeHtml(termKey)}" aria-label="Explain ${escapeHtml(termKey)}">?</button>`;
  }

  function coachBanner(title, body, analogy, actionHtml) {
    if (!state.coachMode) return "";
    return `
      <div class="coach-tip">
        <div>
          <strong>${title}</strong> ${body}
          ${analogy ? `<div class="coach-tip-analogy"><strong>Everyday analogy:</strong> ${analogy}</div>` : ""}
        </div>
        ${actionHtml || ""}
      </div>
    `;
  }

  function hasNullSafeFix(code) {
    const activeCode = (code || "")
      .split("\n")
      .map((line) => line.replace(/\/\/.*$/, ""))
      .join("\n");
    if (/\binput\.apartment\.trim\s*\(/.test(activeCode)) return false;
    return activeCode.includes("??") || activeCode.includes('|| ""') || activeCode.includes("|| ''") || activeCode.includes("?.trim(");
  }

  function isMainFixed() {
    const code = (state.repoFiles.main && state.repoFiles.main["src/checkoutMapper.ts"]) || "";
    return hasNullSafeFix(code);
  }

  function isBranchFixed(branchName) {
    const code = (state.repoFiles[branchName] && state.repoFiles[branchName]["src/checkoutMapper.ts"]) || "";
    return hasNullSafeFix(code);
  }

  /* ==================== REAL LINE-BY-LINE DIFF ENGINE ==================== */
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
    // Trim long unchanged regions while keeping context
    const changedIndices = new Set();
    out.forEach((row, idx) => {
      if (row.type !== "ctx") {
        for (let k = Math.max(0, idx - 2); k <= Math.min(out.length - 1, idx + 2); k++) {
          changedIndices.add(k);
        }
      }
    });
    if (changedIndices.size === 0) return [];
    const filtered = [];
    let lastIncluded = -1;
    out.forEach((row, idx) => {
      if (changedIndices.has(idx)) {
        if (lastIncluded !== -1 && idx - lastIncluded > 1) {
          filtered.push({ type: "ctx", ln: "...", text: "... unchanged lines ..." });
        }
        filtered.push(row);
        lastIncluded = idx;
      }
    });
    return filtered;
  }

  function formatLogsHtml(logText) {
    return escapeHtml(logText)
      .split("\n")
      .map((line) => {
        if (line.includes("##[error]") || line.includes("FAIL")) return `<span class="log-fail">${line}</span>`;
        if (line.includes("PASS")) return `<span class="log-pass">${line}</span>`;
        if (line.includes("Running") || line.includes("Agent:") || line.includes("Task")) return `<span class="log-info">${line}</span>`;
        return line;
      })
      .join("\n");
  }

  /* ==================== 8-LESSON GUIDED CURRICULUM ==================== */
  function getLessons() {
    const story101 = state.workItems.find((w) => w.id === 101);
    const l1 = state.flags.movedOrCommentedStory || (story101 && story101.state !== "New");
    const l2 = state.flags.loggedBugFromTestRunner;
    const l3 = state.flags.committedToFeatureBranch;
    const l4 = state.flags.completedPullRequest;
    const l5 = state.flags.inspectedLibrary && state.flags.inspectedYaml;
    const l6 = state.flags.loggedBugFromPipeline;
    const l7 = state.flags.triggeredAndApprovedRelease;
    const l8 = state.flags.completedQuiz;

    return [
      {
        id: "l1",
        num: 1,
        hub: "Boards",
        title: "Pick up your first User Story on the Sprint Board",
        done: l1,
        why: "Before writing code or tests, every team member reads the User Story and its Acceptance Criteria so everyone agrees what 'done' means.",
        coachNext: "Open Boards -> Sprint Board, click User Story #101 to read its Acceptance Criteria, then drag it (or click 'Active ->') to move it to Active.",
        steps: [
          "Open Boards -> Sprint Board.",
          "Click card #101 ('Allow customers to complete checkout without an apartment number') to inspect its Acceptance Criteria.",
          "Move #101 from New into Active (drag the card or click the 'Active ->' button)."
        ],
        spotlight: "[data-open-wi='101']",
        go: () => {
          state.activeSection = "boards";
          state.boardsTab = "board";
          state.boardsFilterType = "ALL";
          activeSpotlightSelector = "[data-open-wi='101']";
          saveState();
          render();
        }
      },
      {
        id: "l2",
        num: 2,
        hub: "Test Plans",
        title: "Run a manual Test Case & file a linked Bug",
        done: l2,
        why: "Testers use Azure Test Plans to check software step-by-step. When a step breaks, Azure Test Runner builds a clean Bug report with exact repro steps automatically.",
        coachNext: "Go to Test Plans -> Execute, click 'Run' on Test Case #202, mark Steps 1 & 2 Pass, Step 3 Fail, then click 'Create Bug from Failure'.",
        steps: [
          "Open Test Plans -> Execute (Test Runner).",
          "Select '02 - Story #101: Optional Apartment Checkout' and click 'Run' on Test Case #202.",
          "Click Pass on Step 1 & Step 2, click Fail on Step 3, then click 'Create Bug from Failure'."
        ],
        spotlight: "[data-run-tc='202']",
        go: () => {
          state.activeSection = "testplans";
          state.testPlansTab = "execute";
          state.selectedSuiteId = "suite-2";
          activeSpotlightSelector = "[data-run-tc='202']";
          saveState();
          render();
        }
      },
      {
        id: "l3",
        num: 3,
        hub: "Repos",
        title: "Fix the bug safely on a Feature Branch (never on main!)",
        done: l3,
        why: "The 'main' branch is locked by Branch Policies so nobody can accidentally break the live website. Developers always copy code onto a Feature Branch first.",
        coachNext: "Go to Repos -> Files, switch Branch to 'feature/fix-optional-apartment', click 'Apply Guided Fix' (or edit line 19), and click Commit.",
        steps: [
          "Open Repos -> Files. Notice the lock warning when 'main' is selected.",
          "Switch the Branch dropdown to 'feature/fix-optional-apartment'.",
          "Open 'src/checkoutMapper.ts', click 'Apply Guided Fix' (or replace input.apartment.trim() yourself), enter a message, and click Commit."
        ],
        spotlight: "#branchSelect",
        go: () => {
          state.activeSection = "repos";
          state.reposTab = "files";
          state.selectedFile = "src/checkoutMapper.ts";
          activeSpotlightSelector = state.selectedBranch === "main" ? "#branchSelect" : "#applyGuidedFixBtn";
          saveState();
          render();
        }
      },
      {
        id: "l4",
        num: 4,
        hub: "Repos (PR)",
        title: "Open a Pull Request, inspect the Diff & Squash Merge",
        done: l4,
        why: "Pull Requests let teammates inspect your exact red/green code diff and verify automated checks pass before merging your branch into main.",
        coachNext: "Go to Repos -> Pull Requests, click '+ New Pull Request' from your feature branch, review the red/green Diff, click Approve, then Complete (Squash Merge).",
        steps: [
          "Open Repos -> Pull Requests.",
          "Click '+ New Pull Request' (from feature/fix-optional-apartment -> main) and link Work Item #101.",
          "Inspect the red/green line Diff, click 'Approve', and click 'Complete (Squash Merge)'."
        ],
        spotlight: "#newPrBtn",
        go: () => {
          state.activeSection = "repos";
          state.reposTab = "prs";
          activeSpotlightSelector = "#newPrBtn";
          saveState();
          render();
        }
      },
      {
        id: "l5",
        num: 5,
        hub: "Pipelines",
        title: "Inspect Secret Variable Groups & decode azure-pipelines.yml",
        done: l5,
        why: "Real DevOps engineers NEVER store passwords in Git (they use Library Variable Groups) and understand how azure-pipelines.yml instructs the CI/CD robot.",
        coachNext: !state.flags.inspectedLibrary
          ? "Open Pipelines -> Library to inspect the masked secrets in 'ShopFlow-Secrets'."
          : "Now open Pipelines -> YAML Guide and click at least 2 code blocks to read their plain-English explanations.",
        steps: [
          "Open Pipelines -> Library and inspect how 'ShopFlow-Secrets' masks passwords as ********.",
          "Open Pipelines -> YAML Guide.",
          "Click at least 2 sections of azure-pipelines.yml to read what each part tells the robot to do."
        ],
        spotlight: !state.flags.inspectedLibrary ? "[data-nav='pipelines'][data-sub='library']" : "[data-yaml-block='test']",
        go: () => {
          state.activeSection = "pipelines";
          if (!state.flags.inspectedLibrary) {
            state.pipelinesTab = "library";
            state.flags.inspectedLibrary = true;
            activeSpotlightSelector = ".secret-group-card";
          } else {
            state.pipelinesTab = "yaml";
            activeSpotlightSelector = "[data-yaml-block='test']";
          }
          saveState();
          render();
        }
      },
      {
        id: "l6",
        num: 6,
        hub: "Pipelines",
        title: "Investigate a Failed CI Pipeline Run like a pro",
        done: l6,
        why: "When overnight automated tests turn red, you open the Pipeline Tests tab, read the stack trace + correlationId, and log an actionable Bug.",
        coachNext: "Open Pipeline Run #501 (Failed), click the failed test in the Tests tab, read the Plain-English Error Decoder, and click 'Create Bug from Failed Test'.",
        steps: [
          "Open Pipelines -> All Runs and click Failed Run #501.",
          "Review the Stage Console Logs and scroll to the Tests tab.",
          "Click the failed test, read the Plain-English Error Decoder, and click 'Create Bug from Failed Test'."
        ],
        spotlight: "#createBugFromPipeBtn",
        go: () => {
          state.activeSection = "pipelines";
          state.pipelinesTab = "runDetail";
          state.selectedPipelineRunId = 501;
          state.selectedStageIndex = 1;
          state.selectedPipelineTestIdx = 1;
          activeSpotlightSelector = "#createBugFromPipeBtn";
          saveState();
          render();
        }
      },
      {
        id: "l7",
        num: 7,
        hub: "Releases",
        title: "Run CI Pipeline & Approve a Production Release Gate",
        done: l7,
        why: "Continuous Delivery automates building and deploying to Staging, then pauses at a human Approval Gate so Production only updates when you say Go.",
        coachNext: "Trigger a new Pipeline Run (using 'Run pipeline'), then go to Pipelines -> Releases and click 'Approve & Deploy to Production' on Release v1.4.2.",
        steps: [
          "Click 'Run pipeline' in Pipelines to watch live animated CI stages execute.",
          "Open Pipelines -> Releases (Staging -> Approval Gate -> Production).",
          "Click 'Approve & Deploy to Production' to ship v1.4.2 live (and optionally test Rollback!)."
        ],
        spotlight: "#approveProdReleaseBtn",
        go: () => {
          state.activeSection = "pipelines";
          state.pipelinesTab = "releases";
          activeSpotlightSelector = "#approveProdReleaseBtn";
          saveState();
          render();
        }
      },
      {
        id: "l8",
        num: 8,
        hub: "Mastery",
        title: "Complete the 6-Question Plain-English Mastery Check",
        done: l8,
        why: "Testing yourself locks in the mental model so when you open real Azure DevOps on the job, every single button feels familiar.",
        coachNext: "Click 'Glossary & Quiz' in the top bar, switch to the Quick Mastery Quiz tab, and answer all 6 questions!",
        steps: [
          "Click 'Glossary & Quiz' in the top right.",
          "Switch to the 'Quick Mastery Quiz' tab.",
          "Answer all 6 questions with instant feedback to earn your Sandbox Completion Badge."
        ],
        spotlight: "#openGlossaryBtn",
        go: () => {
          openGlossaryModal("quiz");
        }
      }
    ];
  }

  function applySpotlight() {
    document.querySelectorAll(".coach-spotlight").forEach((el) => el.classList.remove("coach-spotlight"));
    if (!activeSpotlightSelector || !state.coachMode) return;
    const target = document.querySelector(activeSpotlightSelector);
    if (target) {
      target.classList.add("coach-spotlight");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function renderCoachBar() {
    const bar = document.getElementById("coachBar");
    if (!state.coachMode) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");

    const lessons = getLessons();
    const doneCount = lessons.filter((l) => l.done).length;
    const nextLesson = lessons.find((l) => !l.done);

    if (!nextLesson) {
      bar.innerHTML = `
        <div class="coach-bar-left">
          <span class="coach-step-pill complete">All 8/8 Lessons Complete</span>
          <div class="coach-bar-text">
            <strong>Sandbox Mastered!</strong> You have completed the full Boards -> Test Plans -> Repos -> PR -> Pipelines -> Releases workflow.
            <div class="coach-bar-sub">Feel free to experiment freely, test Rollback, toggle Coach Mode OFF for pure ADO UI, or reset anytime.</div>
          </div>
        </div>
        <div class="coach-bar-actions">
          <button class="pill-btn" id="coachBarDrawerBtn">Review Lessons</button>
          <button class="pill-btn primary" id="coachBarGlossaryBtn">Open Glossary &amp; Quiz</button>
        </div>
      `;
      document.getElementById("coachBarDrawerBtn").addEventListener("click", () => {
        document.getElementById("missionsDrawer").classList.add("open");
      });
      document.getElementById("coachBarGlossaryBtn").addEventListener("click", () => openGlossaryModal("glossary"));
      return;
    }

    bar.innerHTML = `
      <div class="coach-bar-left">
        <span class="coach-step-pill">Lesson ${nextLesson.num} of ${lessons.length}</span>
        <div class="coach-bar-text">
          <strong>${escapeHtml(nextLesson.title)}</strong>
          <div class="coach-bar-sub">${escapeHtml(nextLesson.coachNext)}</div>
        </div>
      </div>
      <div class="coach-bar-actions">
        <button class="pill-btn primary" id="coachHighlightBtn">Show Me Where to Click</button>
        ${"speechSynthesis" in window ? `<button class="pill-btn" id="coachReadBtn" title="Read this step out loud">Read Aloud</button>` : ""}
        <button class="pill-btn" id="coachWhyBtn">Why?</button>
        <button class="pill-btn" id="coachAllLessonsBtn">All Lessons (${doneCount}/${lessons.length})</button>
      </div>
    `;

    document.getElementById("coachHighlightBtn").addEventListener("click", () => {
      nextLesson.go();
      showToast(`Highlighted Lesson ${nextLesson.num}: follow the pulsing blue box!`);
    });
    const readBtn = document.getElementById("coachReadBtn");
    if (readBtn) {
      readBtn.addEventListener("click", () => {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(`Lesson ${nextLesson.num}. ${nextLesson.title}. ${nextLesson.coachNext}`);
          u.lang = "en-US";
          u.rate = 0.94;
          window.speechSynthesis.speak(u);
        } catch (err) { /* ignore */ }
      });
    }
    document.getElementById("coachWhyBtn").addEventListener("click", () => {
      openModal(
        `Why Lesson ${nextLesson.num} Matters in Real Jobs`,
        `
          <p style="font-size:14px;margin-bottom:12px;"><strong>${escapeHtml(nextLesson.title)}</strong></p>
          <div class="glossary-analogy" style="margin-bottom:12px;">${escapeHtml(nextLesson.why)}</div>
          <p style="font-size:13px;font-weight:700;margin-bottom:6px;">Exact steps to complete this lesson:</p>
          <ol style="padding-left:20px;font-size:13px;line-height:1.65;">
            ${nextLesson.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ol>
        `,
        `
          <button class="pill-btn" id="whyCloseBtn">Close</button>
          <button class="pill-btn primary" id="whyGoBtn">Take Me There</button>
        `
      );
      document.getElementById("whyCloseBtn").addEventListener("click", closeModal);
      document.getElementById("whyGoBtn").addEventListener("click", () => {
        closeModal();
        nextLesson.go();
      });
    });
    document.getElementById("coachAllLessonsBtn").addEventListener("click", () => {
      document.getElementById("missionsDrawer").classList.add("open");
    });
  }

  function renderMissions() {
    const lessons = getLessons();
    const doneCount = lessons.filter((m) => m.done).length;
    const nextLesson = lessons.find((m) => !m.done);
    document.getElementById("missionCounter").textContent = `${doneCount}/${lessons.length}`;
    const pct = Math.round((doneCount / lessons.length) * 100);

    const body = document.getElementById("missionsBody");
    body.innerHTML = `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
          <strong>Zero-to-Hero Progress</strong>
          <span>${pct}% Complete (${doneCount}/${lessons.length})</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      ${lessons.map((m) => `
        <div class="mission-card ${m.done ? "done" : (nextLesson && nextLesson.id === m.id ? "current" : "")}">
          <h4>
            <span>${m.num}. [${escapeHtml(m.hub)}] ${escapeHtml(m.title)}</span>
            <span class="badge ${m.done ? "passed" : "neutral"}">${m.done ? "Done" : "Pending"}</span>
          </h4>
          <p>${escapeHtml(m.why)}</p>
          <ol>${m.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
          ${!m.done ? `<div style="margin-top:9px;"><button class="mini-btn primary" data-mission-go="${m.id}">Take Me There &amp; Highlight -&gt;</button></div>` : ""}
        </div>
      `).join("")}
    `;

    body.querySelectorAll("[data-mission-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = lessons.find((x) => x.id === btn.dataset.missionGo);
        if (target) {
          document.getElementById("missionsDrawer").classList.remove("open");
          target.go();
        }
      });
    });
  }

  /* ==================== SIDEBAR ==================== */
  function renderSidebar() {
    const activePrCount = state.pullRequests.filter((p) => p.status === "Active").length;
    const openBugCount = state.workItems.filter((w) => w.type === "Bug" && w.state !== "Closed").length;
    const failedRuns = state.pipelineRuns.filter((r) => r.status === "Failed").length;
    const awaitingApproval = state.releases.currentRelease.approvalStatus === "Awaiting";

    const navItems = [
      {
        id: "overview",
        label: "Overview",
        icon: ICONS.overview,
        sub: [
          { id: "summary", label: "Summary & Flow Map", badge: "" },
          { id: "wiki", label: "Project Wiki", badge: "" }
        ]
      },
      {
        id: "boards",
        label: "Boards",
        icon: ICONS.boards,
        sub: [
          { id: "board", label: "Sprint Board", badge: "" },
          { id: "backlog", label: "Work Items", badge: openBugCount ? `${openBugCount} bugs` : "", badgeClass: "alert" },
          { id: "queries", label: "Queries", badge: "" }
        ]
      },
      {
        id: "repos",
        label: "Repos",
        icon: ICONS.repos,
        sub: [
          { id: "files", label: "Files", badge: "" },
          { id: "commits", label: "Commits", badge: String(state.commits.length) },
          { id: "branches", label: "Branches & Policies", badge: String(state.branches.length) },
          { id: "prs", label: "Pull Requests", badge: activePrCount ? String(activePrCount) : "" }
        ]
      },
      {
        id: "pipelines",
        label: "Pipelines",
        icon: ICONS.pipelines,
        sub: [
          { id: "runs", label: "Pipelines (Runs)", badge: failedRuns ? `${failedRuns} fail` : "", badgeClass: "alert" },
          { id: "releases", label: "Releases", badge: awaitingApproval ? "1 gate" : "", badgeClass: "warn" },
          { id: "library", label: "Library (Secrets)", badge: "" },
          { id: "yaml", label: "YAML Guide", badge: "" }
        ]
      },
      {
        id: "testplans",
        label: "Test Plans",
        icon: ICONS.testplans,
        sub: [
          { id: "define", label: "Define (Author)", badge: "" },
          { id: "execute", label: "Execute (Runner)", badge: "" },
          { id: "runs", label: "Test Runs", badge: "" }
        ]
      },
      {
        id: "artifacts",
        label: "Artifacts",
        icon: ICONS.artifacts,
        sub: [
          { id: "feeds", label: "Feeds & Reports", badge: String(state.artifacts.length) }
        ]
      }
    ];

    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = navItems.map((item) => {
      const isActive = state.activeSection === item.id;
      let subHtml = "";
      if (isActive && item.sub.length) {
        const currentSub =
          item.id === "overview" ? state.overviewTab :
          item.id === "boards" ? state.boardsTab :
          item.id === "repos" ? state.reposTab :
          item.id === "pipelines" ? (state.pipelinesTab === "runDetail" ? "runs" : state.pipelinesTab) :
          item.id === "testplans" ? state.testPlansTab :
          "feeds";

        subHtml = `<div class="subnav-group">${item.sub.map((s) => `
          <div class="subnav-item ${currentSub === s.id ? "active" : ""}" data-nav="${item.id}" data-sub="${s.id}">
            <span>${escapeHtml(s.label)}</span>
            ${s.badge ? `<span class="nav-badge ${s.badgeClass || ""}">${escapeHtml(s.badge)}</span>` : ""}
          </div>
        `).join("")}</div>`;
      }
      return `
        <div class="nav-item ${isActive ? "active" : ""}" data-nav="${item.id}">
          <span class="nav-item-main">
            <span class="nav-icon">${item.icon}</span>
            <span>${escapeHtml(item.label)}</span>
          </span>
        </div>
        ${subHtml}
      `;
    }).join("");

    nav.querySelectorAll(".nav-item").forEach((el) => {
      el.addEventListener("click", () => {
        activeSpotlightSelector = null;
        state.activeSection = el.dataset.nav;
        if (state.activeSection === "pipelines" && state.pipelinesTab === "runDetail") {
          state.pipelinesTab = "runs";
        }
        closeMobileSidebar();
        saveState();
        render();
      });
    });

    nav.querySelectorAll(".subnav-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        activeSpotlightSelector = null;
        const sec = el.dataset.nav;
        const sub = el.dataset.sub;
        state.activeSection = sec;
        if (sec === "overview") state.overviewTab = sub;
        if (sec === "boards") state.boardsTab = sub;
        if (sec === "repos") state.reposTab = sub;
        if (sec === "pipelines") {
          state.pipelinesTab = sub;
          if (sub === "library") state.flags.inspectedLibrary = true;
        }
        if (sec === "testplans") state.testPlansTab = sub;
        closeMobileSidebar();
        saveState();
        render();
      });
    });
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("mobile-open");
    document.getElementById("sidebarScrim").classList.remove("open");
  }

  /* ==================== MAIN RENDER ==================== */
  function render() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("themeIcon").outerHTML =
      `<svg id="themeIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${
        state.theme === "dark"
          ? `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`
          : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`
      }</svg>`;

    const coachBtn = document.getElementById("toggleCoachModeBtn");
    coachBtn.classList.toggle("active", state.coachMode);
    document.getElementById("coachModeLabel").textContent = state.coachMode ? "ON" : "OFF";

    renderSidebar();
    renderMissions();
    renderCoachBar();

    const labels = {
      overview: "Overview / " + (state.overviewTab === "wiki" ? "Project Wiki" : "Summary"),
      boards: "Boards / Sprint 12",
      repos: "Repos / ShopFlow-WebApp",
      pipelines: "Pipelines / ShopFlow-CI-CD",
      testplans: "Test Plans / Release 1.4",
      artifacts: "Artifacts / ShopFlow-Feeds"
    };
    document.getElementById("breadcrumbCurrent").textContent = labels[state.activeSection] || "Overview";

    if (state.activeSection === "overview") renderOverview();
    else if (state.activeSection === "boards") renderBoards();
    else if (state.activeSection === "repos") renderRepos();
    else if (state.activeSection === "pipelines") renderPipelines();
    else if (state.activeSection === "testplans") renderTestPlans();
    else if (state.activeSection === "artifacts") renderArtifacts();

    bindTermTips();
    applySpotlight();
  }

  /* ==================== 1. OVERVIEW ==================== */
  function renderOverview() {
    const totalTests = state.testCases.length;
    const passedTests = state.testCases.filter((t) => t.outcome === "Passed").length;
    const openBugs = state.workItems.filter((w) => w.type === "Bug" && w.state !== "Closed").length;
    const latestRun = state.pipelineRuns[0];
    const activePrs = state.pullRequests.filter((p) => p.status === "Active").length;
    const rel = state.releases.currentRelease;

    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Project Overview &mdash; ShopFlow-WebApp</h1>
        <p>LearnDevOpsOrg &middot; Agile Delivery, Git Collaboration, Automated Testing &amp; Release Governance</p>
      </div>
      <div class="view-actions">
        <button class="pill-btn primary" id="ovRunPipeBtn">${ICONS.play} Run Pipeline</button>
        <button class="pill-btn" id="ovNewBugBtn">+ Report Bug</button>
        <button class="pill-btn" id="ovIntroBtn">How ADO Works (30s)</button>
      </div>
    `;

    document.getElementById("ovRunPipeBtn").addEventListener("click", openRunPipelineModal);
    document.getElementById("ovNewBugBtn").addEventListener("click", () => openNewWorkItemModal("Bug"));
    document.getElementById("ovIntroBtn").addEventListener("click", openWelcomeIntroModal);

    const body = document.getElementById("viewBody");
    const tabsHtml = `
      <div class="tabs">
        <div class="tab ${state.overviewTab === "summary" ? "active" : ""}" data-otab="summary">Summary &amp; Live DevOps Map</div>
        <div class="tab ${state.overviewTab === "wiki" ? "active" : ""}" data-otab="wiki">Project Wiki (Beginner Guide)</div>
      </div>
    `;

    if (state.overviewTab === "wiki") {
      body.innerHTML = `
        ${tabsHtml}
        <div class="card" style="max-width:880px;">
          <h2 style="font-size:18px;margin-bottom:10px;">ShopFlow-WebApp &mdash; Team Handbook (Wiki)</h2>
          <p style="color:var(--text-secondary);margin-bottom:14px;">
            In real companies, Azure DevOps includes a built-in <strong>Wiki</strong> so new teammates can understand how the project works on Day 1 without hunting through old emails.
          </p>

          <h3 style="font-size:14.5px;margin:14px 0 6px;">1. What is ShopFlow-WebApp?</h3>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">
            ShopFlow is a simple online store where customers sign in, add shoes or gear to a cart, enter promo codes (like <code>WELCOME10</code>), and check out.
            Right now in <strong>Sprint 12</strong>, customers living in houses (with no apartment number) hit an HTTP 500 crash during checkout because <code>src/checkoutMapper.ts</code> crashes when <code>apartment</code> is missing.
          </p>

          <h3 style="font-size:14.5px;margin:14px 0 6px;">2. How Our Team Ships Changes Safely (Zero-Fear Workflow)</h3>
          <ol style="padding-left:20px;font-size:13px;line-height:1.7;color:var(--text-secondary);">
            <li><strong>Plan (Boards):</strong> Pick a User Story from Sprint 12 and read its Acceptance Criteria.</li>
            <li><strong>Verify (Test Plans):</strong> Execute step-by-step Test Cases and file Bugs with clear Repro Steps.</li>
            <li><strong>Code (Repos):</strong> Create or switch to a feature branch (never edit <code>main</code> directly!) and commit your fix.</li>
            <li><strong>Review (Pull Requests):</strong> Open a Pull Request linked to the Work Item, inspect the red/green Diff, get Approval, and Squash Merge.</li>
            <li><strong>Automate (Pipelines):</strong> Azure Pipelines automatically builds the app, runs Playwright tests, and stores build files in Artifacts.</li>
            <li><strong>Release (Approval Gate):</strong> Changes deploy automatically to <code>STAGING</code>, then pause for a human Approval Gate before going live to <code>PRODUCTION</code>.</li>
          </ol>

          <h3 style="font-size:14.5px;margin:14px 0 6px;">3. Environments</h3>
          <table class="ado-table">
            <thead><tr><th>Environment</th><th>URL</th><th>Purpose</th><th>Who Can Deploy?</th></tr></thead>
            <tbody>
              <tr><td><strong>STAGING</strong></td><td><code>https://staging.shopflow.demo</code></td><td>Safe dress-rehearsal copy of the website for QA testing</td><td>Automatic via Azure Pipelines</td></tr>
              <tr><td><strong>PRODUCTION</strong></td><td><code>https://www.shopflow.demo</code></td><td>Real live store used by paying customers</td><td>Requires Manual Approval Gate</td></tr>
            </tbody>
          </table>
        </div>
      `;
    } else {
      const lessons = getLessons();
      const doneCount = lessons.filter((l) => l.done).length;
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Start Here (Zero Experience Needed):",
          `Azure DevOps is one workspace with 5 connected rooms that take an idea all the way to live customers. Click any station in the map below to jump straight there, or follow the bottom <strong>Coach Bar</strong> step-by-step (${doneCount}/8 lessons done). Click any blue <code>?</code> icon anywhere to get a plain-English explanation!`,
          "Think of Azure DevOps like a well-run restaurant: Boards = order tickets, Repos = recipe vault, Pipelines = automated quality conveyor belt, Test Plans = taste-test checklist, Artifacts = sealed delivery boxes."
        )}

        <div style="font-size:12px;font-weight:700;color:var(--text-secondary);text-transform:uppercase;margin-bottom:8px;">
          Interactive DevOps Lifecycle Map (Click any station to open it)
        </div>
        <div class="flow-map">
          <div class="flow-node" style="border-top-color:var(--hub-boards);" data-jump="boards" data-sub="board">
            <div class="flow-node-top"><span>Step 1</span><span>Plan</span></div>
            <h4>Boards</h4>
            <p>Organize User Stories, Tasks &amp; Bugs for Sprint 12.</p>
            <div class="flow-node-stat">${state.workItems.length} Work Items &middot; ${openBugs} Open Bugs</div>
          </div>
          <div class="flow-node" style="border-top-color:var(--hub-repos);" data-jump="repos" data-sub="files">
            <div class="flow-node-top"><span>Step 2</span><span>Code</span></div>
            <h4>Repos (Git)</h4>
            <p>Edit code safely on Feature Branches while main stays locked.</p>
            <div class="flow-node-stat">${state.branches.length} Branches &middot; ${state.commits.length} Commits</div>
          </div>
          <div class="flow-node" style="border-top-color:#e67e22;" data-jump="repos" data-sub="prs">
            <div class="flow-node-top"><span>Step 3</span><span>Review</span></div>
            <h4>Pull Requests</h4>
            <p>Inspect red/green Diffs, pass Policies &amp; Squash Merge.</p>
            <div class="flow-node-stat">${activePrs} Active PR &middot; ${isMainFixed() ? "Fix Merged" : "Fix Pending"}</div>
          </div>
          <div class="flow-node" style="border-top-color:var(--hub-pipelines);" data-jump="pipelines" data-sub="runs">
            <div class="flow-node-top"><span>Step 4</span><span>Build &amp; Test</span></div>
            <h4>Pipelines (CI)</h4>
            <p>Cloud robot compiles code &amp; runs automated Playwright tests.</p>
            <div class="flow-node-stat">Latest #${latestRun.id}: ${escapeHtml(latestRun.status)}</div>
          </div>
          <div class="flow-node" style="border-top-color:var(--hub-testplans);" data-jump="testplans" data-sub="execute">
            <div class="flow-node-top"><span>Step 5</span><span>Verify</span></div>
            <h4>Test Plans</h4>
            <p>Step-by-step Test Runner linked to User Stories.</p>
            <div class="flow-node-stat">${passedTests}/${totalTests} Test Cases Passed</div>
          </div>
          <div class="flow-node" style="border-top-color:var(--hub-artifacts);" data-jump="pipelines" data-sub="releases">
            <div class="flow-node-top"><span>Step 6</span><span>Ship</span></div>
            <h4>Releases &amp; Artifacts</h4>
            <p>Staging deploy, Human Approval Gate, Prod &amp; Rollback.</p>
            <div class="flow-node-stat">Prod: ${escapeHtml(state.releases.liveProdVersion)} (${escapeHtml(rel.approvalStatus)})</div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="card">
            <div class="kpi-label">Live Production Version</div>
            <div class="kpi-value" style="color:var(--success);">${escapeHtml(state.releases.liveProdVersion)}</div>
            <div class="kpi-sub">Pending Release: ${escapeHtml(rel.version)} (${escapeHtml(rel.approvalStatus)})</div>
          </div>
          <div class="card">
            <div class="kpi-label">Test Pass Rate</div>
            <div class="kpi-value" style="color:var(--ado-blue);">${Math.round((passedTests / Math.max(1, totalTests)) * 100)}%</div>
            <div class="kpi-sub">${passedTests} of ${totalTests} Test Cases Passed</div>
          </div>
          <div class="card">
            <div class="kpi-label">Open Bugs (Sprint 12)</div>
            <div class="kpi-value" style="color:var(--bug-color);">${openBugs}</div>
            <div class="kpi-sub">Tracked with Repro Steps &amp; Severity</div>
          </div>
          <div class="card">
            <div class="kpi-label">Latest CI Run (#${latestRun.id})</div>
            <div class="kpi-value" style="font-size:20px;margin-top:8px;">
              <span class="badge ${latestRun.status.toLowerCase()}">${escapeHtml(latestRun.status)}</span>
            </div>
            <div class="kpi-sub">${escapeHtml(latestRun.suite)} on <code>${escapeHtml(latestRun.branch)}</code></div>
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <h3 style="margin-bottom:8px;font-size:15px;">Why Everything Links Together (Traceability)</h3>
            <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">
              Notice how real Azure DevOps connects every action with ID numbers like <code>#101</code>. Watch what happens when you fix the checkout bug in this sandbox:
            </p>
            <table class="ado-table">
              <thead><tr><th>Stage</th><th>What Happens in ShopFlow-WebApp</th><th>Status</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>1. Story #101</strong></td>
                  <td>Pick up the optional apartment story on Sprint Board</td>
                  <td><span class="badge ${lessons[0].done ? "passed" : "neutral"}">${lessons[0].done ? "Active/Done" : "Waiting"}</span></td>
                </tr>
                <tr>
                  <td><strong>2. Code Fix</strong></td>
                  <td>Fix <code>src/checkoutMapper.ts</code> on feature branch &amp; merge PR</td>
                  <td><span class="badge ${isMainFixed() ? "passed" : "warn"}">${isMainFixed() ? "Fixed on main" : "Bug still on main"}</span></td>
                </tr>
                <tr>
                  <td><strong>3. CI Verification</strong></td>
                  <td>Re-run Pipeline on <code>main</code> &mdash; automated test turns Green!</td>
                  <td><span class="badge ${state.pipelineRuns.some((r) => r.branch === "main" && r.suite === "Full Regression" && r.status === "Succeeded") ? "passed" : "neutral"}">${state.pipelineRuns.some((r) => r.branch === "main" && r.suite === "Full Regression" && r.status === "Succeeded") ? "Green on main" : "Not re-run yet"}</span></td>
                </tr>
                <tr>
                  <td><strong>4. Production Ship</strong></td>
                  <td>Approve Release Gate to deploy <code>${escapeHtml(rel.version)}</code> to Production</td>
                  <td><span class="badge ${rel.prodStatus === "Succeeded" ? "passed" : "awaiting"}">${escapeHtml(rel.prodStatus)}</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="card">
            <h3 style="margin-bottom:10px;font-size:15px;">Live Project Activity Feed</h3>
            <div style="display:flex;flex-direction:column;gap:7px;">
              <div class="comment-box">
                <strong>Pipeline #${latestRun.id}</strong> (${escapeHtml(latestRun.suite)}) finished: <span class="badge ${latestRun.status.toLowerCase()}">${escapeHtml(latestRun.status)}</span>
              </div>
              <div class="comment-box">
                <strong>Release ${escapeHtml(rel.version)}:</strong> Staging <span class="badge passed">Succeeded</span> &rarr; Prod <span class="badge ${rel.prodStatus === "Succeeded" ? "passed" : "awaiting"}">${escapeHtml(rel.prodStatus === "Pending" ? "Awaiting Approval" : rel.prodStatus)}</span>
              </div>
              ${state.pullRequests.slice(0, 2).map((pr) => `
                <div class="comment-box" style="cursor:pointer;" data-jump="repos" data-sub="prs">
                  <strong>PR #${pr.id}:</strong> ${escapeHtml(pr.title)} <span class="badge ${pr.status.toLowerCase()}">${escapeHtml(pr.status)}</span>
                </div>
              `).join("")}
              ${state.workItems.slice(0, 2).map((w) => `
                <div class="comment-box" style="cursor:pointer;" data-open-wi="${w.id}">
                  <strong>#${w.id} [${escapeHtml(w.type)}]:</strong> ${escapeHtml(w.title)} <span class="badge neutral">${escapeHtml(w.state)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll("[data-jump]").forEach((el) => {
        el.addEventListener("click", () => {
          state.activeSection = el.dataset.jump;
          const sub = el.dataset.sub;
          if (sub) {
            if (state.activeSection === "boards") state.boardsTab = sub;
            if (state.activeSection === "repos") state.reposTab = sub;
            if (state.activeSection === "pipelines") state.pipelinesTab = sub;
            if (state.activeSection === "testplans") state.testPlansTab = sub;
          }
          saveState();
          render();
        });
      });

      body.querySelectorAll("[data-open-wi]").forEach((el) => {
        el.addEventListener("click", () => openWorkItemModal(Number(el.dataset.openWi)));
      });
    }

    body.querySelectorAll("[data-otab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.overviewTab = t.dataset.otab;
        saveState();
        render();
      });
    });
  }

  /* ==================== 2. BOARDS ==================== */
  function renderBoards() {
    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Boards &mdash; Sprint 12 ${termTip("Sprint")}</h1>
        <p>Area Path ${termTip("Area Path")}: ShopFlow &middot; Iteration Path ${termTip("Iteration Path")}: Sprint 12 (Nov 23 - Dec 4)</p>
      </div>
      <div class="view-actions">
        <button class="pill-btn primary" id="newBugBtn">+ New Bug</button>
        <button class="pill-btn" id="newStoryBtn">+ New User Story</button>
        <button class="pill-btn" id="newTaskBtn">+ New Task</button>
      </div>
    `;

    document.getElementById("newBugBtn").addEventListener("click", () => openNewWorkItemModal("Bug"));
    document.getElementById("newStoryBtn").addEventListener("click", () => openNewWorkItemModal("User Story"));
    document.getElementById("newTaskBtn").addEventListener("click", () => openNewWorkItemModal("Task"));

    const body = document.getElementById("viewBody");
    const tabsHtml = `
      <div class="tabs">
        <div class="tab ${state.boardsTab === "board" ? "active" : ""}" data-btab="board">Sprint Board (Kanban)</div>
        <div class="tab ${state.boardsTab === "backlog" ? "active" : ""}" data-btab="backlog">Work Items (${state.workItems.length})</div>
        <div class="tab ${state.boardsTab === "queries" ? "active" : ""}" data-btab="queries">Shared Queries</div>
      </div>
    `;

    if (state.boardsTab === "board") {
      const cols = [
        { name: "New", hint: "Planned, not started" },
        { name: "Active", hint: "Being worked on now" },
        { name: "Resolved", hint: "Built, waiting for QA" },
        { name: "Closed", hint: "Verified & complete" }
      ];
      const filteredItems = state.workItems.filter((w) => state.boardsFilterType === "ALL" || w.type === state.boardsFilterType);

      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "What is a Sprint Board?",
          `Each card is a piece of team work: <span class="wi-dot story"></span> <strong>User Story</strong> ${termTip("User Story")} (new feature), <span class="wi-dot task"></span> <strong>Task</strong> (sub-step), or <span class="wi-dot bug"></span> <strong>Bug</strong> (something broken). <strong>Drag and drop</strong> any card into the next column, or use its arrow buttons, or click a card to inspect its <strong>Acceptance Criteria</strong> ${termTip("Acceptance Criteria")}.`,
          "Exactly like sticky notes moving from Left (To Do) to Right (Done) on a whiteboard."
        )}

        <div class="filter-bar">
          <label for="boardTypeFilter">Filter by Type:</label>
          <select id="boardTypeFilter">
            <option value="ALL" ${state.boardsFilterType === "ALL" ? "selected" : ""}>All Types (${state.workItems.length})</option>
            <option value="User Story" ${state.boardsFilterType === "User Story" ? "selected" : ""}>User Stories</option>
            <option value="Bug" ${state.boardsFilterType === "Bug" ? "selected" : ""}>Bugs</option>
            <option value="Task" ${state.boardsFilterType === "Task" ? "selected" : ""}>Tasks</option>
          </select>
          <span style="font-size:12px;color:var(--text-secondary);margin-left:auto;">Tip: Drag cards between columns or click a card to open full details.</span>
        </div>

        <div class="board-columns">
          ${cols.map((col, colIdx) => {
            const items = filteredItems.filter((w) => w.state === col.name);
            return `
              <div class="board-col" data-drop-col="${col.name}">
                <div class="board-col-header">
                  <div>
                    <div>${col.name}</div>
                    <div class="board-col-sub">${col.hint}</div>
                  </div>
                  <span class="nav-badge">${items.length}</span>
                </div>
                <div class="board-col-body">
                  ${items.map((w) => {
                    const typeCls = w.type === "Bug" ? "type-Bug" : w.type === "Task" ? "type-Task" : "type-Story";
                    const dotCls = w.type === "Bug" ? "bug" : w.type === "Task" ? "task" : "story";
                    return `
                      <div class="wi-card ${typeCls}" draggable="true" data-wi-drag="${w.id}" data-open-wi="${w.id}">
                        <div class="wi-top">
                          <span class="wi-type-label"><span class="wi-dot ${dotCls}"></span><strong>#${w.id}</strong> ${escapeHtml(w.type)}</span>
                          ${w.severity ? `<span class="badge failed">${escapeHtml(w.severity.split(" ")[0])}</span>` : `<span>${w.storyPoints || 0} pts</span>`}
                        </div>
                        <div class="wi-title">${escapeHtml(w.title)}</div>
                        <div style="margin-bottom:6px;">
                          ${(w.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
                        </div>
                        <div class="wi-footer">
                          <span>${escapeHtml(w.assignedTo)}</span>
                          <span>Priority P${w.priority}</span>
                        </div>
                        <div class="wi-move-bar">
                          ${colIdx > 0 ? `<button type="button" class="mini-btn" data-move-wi="${w.id}" data-dir="-1">&lt;- ${cols[colIdx - 1].name}</button>` : ""}
                          ${colIdx < cols.length - 1 ? `<button type="button" class="mini-btn" data-move-wi="${w.id}" data-dir="1">${cols[colIdx + 1].name} -&gt;</button>` : ""}
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      document.getElementById("boardTypeFilter").addEventListener("change", (e) => {
        state.boardsFilterType = e.target.value;
        saveState();
        render();
      });

      body.querySelectorAll("[data-open-wi]").forEach((card) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest("[data-move-wi]")) return;
          openWorkItemModal(Number(card.dataset.openWi));
        });
      });

      // Real HTML5 Drag and Drop
      body.querySelectorAll("[data-wi-drag]").forEach((card) => {
        card.addEventListener("dragstart", (e) => {
          draggedWorkItemId = Number(card.dataset.wiDrag);
          card.classList.add("dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(draggedWorkItemId));
        });
        card.addEventListener("dragend", () => {
          card.classList.remove("dragging");
          draggedWorkItemId = null;
          body.querySelectorAll(".board-col").forEach((c) => c.classList.remove("drag-over"));
        });
      });

      body.querySelectorAll("[data-drop-col]").forEach((colEl) => {
        colEl.addEventListener("dragover", (e) => {
          e.preventDefault();
          colEl.classList.add("drag-over");
        });
        colEl.addEventListener("dragleave", () => {
          colEl.classList.remove("drag-over");
        });
        colEl.addEventListener("drop", (e) => {
          e.preventDefault();
          colEl.classList.remove("drag-over");
          const id = draggedWorkItemId || Number(e.dataTransfer.getData("text/plain"));
          const targetState = colEl.dataset.dropCol;
          moveWorkItemToState(id, targetState);
        });
      });

      const colNames = cols.map((c) => c.name);
      body.querySelectorAll("[data-move-wi]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = Number(btn.dataset.moveWi);
          const dir = Number(btn.dataset.dir);
          const wi = state.workItems.find((x) => x.id === id);
          if (!wi) return;
          const idx = colNames.indexOf(wi.state);
          const next = colNames[idx + dir];
          if (next) moveWorkItemToState(id, next);
        });
      });
    } else if (state.boardsTab === "backlog") {
      body.innerHTML = `
        ${tabsHtml}
        <table class="ado-table">
          <thead>
            <tr><th>ID</th><th>Type</th><th>Title</th><th>State</th><th>Assigned To</th><th>Area Path</th><th>Priority</th></tr>
          </thead>
          <tbody>
            ${state.workItems.map((w) => {
              const dotCls = w.type === "Bug" ? "bug" : w.type === "Task" ? "task" : "story";
              return `
                <tr style="cursor:pointer;" data-open-wi="${w.id}">
                  <td><strong>#${w.id}</strong></td>
                  <td><span class="wi-type-label"><span class="wi-dot ${dotCls}"></span>${escapeHtml(w.type)}</span></td>
                  <td><strong>${escapeHtml(w.title)}</strong></td>
                  <td><span class="badge ${w.state === "Closed" ? "passed" : w.state === "Active" ? "active" : "neutral"}">${escapeHtml(w.state)}</span></td>
                  <td>${escapeHtml(w.assignedTo)}</td>
                  <td><code>${escapeHtml(w.areaPath)}</code></td>
                  <td>P${w.priority}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      `;
      body.querySelectorAll("[data-open-wi]").forEach((row) => {
        row.addEventListener("click", () => openWorkItemModal(Number(row.dataset.openWi)));
      });
    } else {
      const activeBugs = state.workItems.filter((w) => w.type === "Bug" && w.state !== "Closed");
      const myItems = state.workItems.filter((w) => w.assignedTo.includes("You"));
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "What are Shared Queries?",
          "Queries are saved live filters (like SQL for your tickets). Teams pin them to dashboards so nobody loses track of critical bugs before a release.",
          "Like a smart email folder that automatically gathers every urgent message in one spot."
        )}
        <div class="two-col equal">
          <div class="card">
            <h3 style="margin-bottom:10px;font-size:14.5px;">Query: Open Bugs in Sprint 12 (${activeBugs.length})</h3>
            <table class="ado-table">
              <thead><tr><th>ID</th><th>Title</th><th>Severity</th><th>State</th></tr></thead>
              <tbody>
                ${activeBugs.map((b) => `
                  <tr style="cursor:pointer;" data-open-wi="${b.id}">
                    <td><strong>#${b.id}</strong></td>
                    <td>${escapeHtml(b.title)}</td>
                    <td><span class="badge failed">${escapeHtml(b.severity || "2 - High")}</span></td>
                    <td>${escapeHtml(b.state)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div class="card">
            <h3 style="margin-bottom:10px;font-size:14.5px;">Query: Assigned to Me (@Me) (${myItems.length})</h3>
            <table class="ado-table">
              <thead><tr><th>ID</th><th>Type</th><th>Title</th><th>State</th></tr></thead>
              <tbody>
                ${myItems.map((w) => `
                  <tr style="cursor:pointer;" data-open-wi="${w.id}">
                    <td><strong>#${w.id}</strong></td>
                    <td>${escapeHtml(w.type)}</td>
                    <td>${escapeHtml(w.title)}</td>
                    <td>${escapeHtml(w.state)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
      body.querySelectorAll("[data-open-wi]").forEach((row) => {
        row.addEventListener("click", () => openWorkItemModal(Number(row.dataset.openWi)));
      });
    }

    body.querySelectorAll("[data-btab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.boardsTab = t.dataset.btab;
        saveState();
        render();
      });
    });
  }

  function moveWorkItemToState(id, targetState) {
    const wi = state.workItems.find((x) => x.id === id);
    if (!wi || wi.state === targetState) return;
    wi.state = targetState;
    if (id === 101 && targetState !== "New") {
      if (!state.flags.movedOrCommentedStory) {
        state.flags.movedOrCommentedStory = true;
        activeSpotlightSelector = null;
        showToast("Lesson 1 Complete! You moved User Story #101 to " + targetState + ".", "success");
      } else {
        showToast(`Moved #${id} to ${targetState}`, "success");
      }
    } else {
      showToast(`Moved #${id} to ${targetState}`, "success");
    }
    saveState();
    render();
  }

  /* ==================== 3. REPOS ==================== */
  function renderRepos() {
    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Repos &mdash; ShopFlow-WebApp</h1>
        <p>Git Repository &middot; <strong>Branch Policies</strong> ${termTip("Branch Policy")} protect <code>main</code> (PR + Build Check + Linked Work Item + Approval)</p>
      </div>
      <div class="view-actions">
        <button class="pill-btn" id="newBranchBtn">${ICONS.branch} New Branch</button>
        <button class="pill-btn primary" id="newPrBtn">+ New Pull Request</button>
      </div>
    `;
    document.getElementById("newBranchBtn").addEventListener("click", openNewBranchModal);
    document.getElementById("newPrBtn").addEventListener("click", openNewPrModal);

    const body = document.getElementById("viewBody");
    const tabsHtml = `
      <div class="tabs">
        <div class="tab ${state.reposTab === "files" ? "active" : ""}" data-rtab="files">Files</div>
        <div class="tab ${state.reposTab === "commits" ? "active" : ""}" data-rtab="commits">Commits (${state.commits.length})</div>
        <div class="tab ${state.reposTab === "branches" ? "active" : ""}" data-rtab="branches">Branches &amp; Policies (${state.branches.length})</div>
        <div class="tab ${state.reposTab === "prs" ? "active" : ""}" data-rtab="prs">Pull Requests (${state.pullRequests.length})</div>
      </div>
    `;

    if (state.reposTab === "files") {
      const branchFiles = state.repoFiles[state.selectedBranch] || state.repoFiles.main;
      const fileNames = Object.keys(branchFiles);
      if (!branchFiles[state.selectedFile]) state.selectedFile = fileNames[0];
      const isMain = state.selectedBranch === "main";
      const showGuidedFixBtn = !isMain && state.selectedFile === "src/checkoutMapper.ts" && !isBranchFixed(state.selectedBranch);

      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Why can't you edit 'main' directly?",
          `In real teams, <code>main</code> is the live master code protected by <strong>Branch Policies</strong> ${termTip("Branch Policy")}. Switch the Branch dropdown below to <code>feature/fix-optional-apartment</code> ${termTip("Branch")} to unlock the editor, apply the fix, and Commit!`,
          "Photocopying a master recipe onto your own worksheet before testing a new ingredient."
        )}

        <div class="filter-bar">
          <label for="branchSelect">Active Branch:</label>
          <select id="branchSelect">
            ${state.branches.map((b) => `<option value="${escapeHtml(b)}" ${b === state.selectedBranch ? "selected" : ""}>${escapeHtml(b)}</option>`).join("")}
          </select>
          ${isMain
            ? `<span class="badge warn">${ICONS.lock} Protected by Branch Policy (Read-Only)</span>`
            : `<span class="badge passed">Editable Feature Branch</span>`
          }
          ${showGuidedFixBtn ? `<button type="button" class="pill-btn primary" id="applyGuidedFixBtn" style="margin-left:auto;">Apply Guided Fix (1-Click Beginner Helper)</button>` : ""}
        </div>

        <div class="split-layout">
          <div class="tree-panel">
            <div class="tree-heading">Repository Files</div>
            ${fileNames.map((f) => `
              <div class="tree-item ${f === state.selectedFile ? "active" : ""}" data-file="${escapeHtml(f)}">
                <span style="display:flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:12px;">${ICONS.file} ${escapeHtml(f)}</span>
              </div>
            `).join("")}
            ${state.coachMode ? `
              <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);font-size:12px;color:var(--text-secondary);">
                <strong>Where is the checkout bug?</strong><br/>
                Look at <code>src/checkoutMapper.ts</code> line 19: <code>input.apartment.trim()</code> crashes when a customer leaves Apartment empty. Change it to <code>(input.apartment ?? "").trim()</code>!
              </div>
            ` : ""}
          </div>

          <div class="code-shell">
            <div class="code-toolbar">
              <span style="font-family:var(--font-mono);">${escapeHtml(state.selectedFile)}</span>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <input type="text" id="commitMsgInput" class="input" placeholder="Commit message (e.g. Fix null apartment crash #101)" style="width:280px;padding:4px 8px;font-size:12px;" ${isMain ? "disabled" : ""} />
                <button class="pill-btn primary" id="commitFileBtn" ${isMain ? "disabled title='Switch to a feature branch to commit'" : ""}>${ICONS.check} Commit</button>
              </div>
            </div>
            <textarea class="code-textarea" id="codeEditorArea" spellcheck="false" ${isMain ? "readonly" : ""}>${escapeHtml(branchFiles[state.selectedFile])}</textarea>
          </div>
        </div>
      `;

      document.getElementById("branchSelect").addEventListener("change", (e) => {
        state.selectedBranch = e.target.value;
        if (state.selectedBranch !== "main" && activeSpotlightSelector === "#branchSelect") {
          activeSpotlightSelector = "#applyGuidedFixBtn";
        }
        saveState();
        render();
      });

      body.querySelectorAll("[data-file]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedFile = el.dataset.file;
          saveState();
          render();
        });
      });

      const guidedBtn = document.getElementById("applyGuidedFixBtn");
      if (guidedBtn) {
        guidedBtn.addEventListener("click", () => {
          document.getElementById("codeEditorArea").value = DATA.FIXED_CHECKOUT_MAPPER;
          document.getElementById("commitMsgInput").value = "Fix null-safe optional apartment mapping (#101)";
          activeSpotlightSelector = "#commitFileBtn";
          applySpotlight();
          showToast("Applied the 1-line null-safe fix! Now click 'Commit' to save it to your branch.", "success");
        });
      }

      document.getElementById("commitFileBtn").addEventListener("click", () => {
        if (state.selectedBranch === "main") {
          showToast("Blocked by Branch Policy: You cannot commit directly to main! Switch to a feature branch.", "warn");
          return;
        }
        const newContent = document.getElementById("codeEditorArea").value;
        const msg = document.getElementById("commitMsgInput").value.trim() || `Update ${state.selectedFile} (#101)`;
        state.repoFiles[state.selectedBranch][state.selectedFile] = newContent;
        state.commits.unshift({
          hash: Math.random().toString(16).slice(2, 9),
          message: msg,
          author: "You (Learner)",
          branch: state.selectedBranch,
          date: nowStamp()
        });
        const firstCommit = !state.flags.committedToFeatureBranch;
        state.flags.committedToFeatureBranch = true;
        activeSpotlightSelector = null;
        saveState();
        showToast(
          firstCommit
            ? `Lesson 3 Complete! Committed safely to ${state.selectedBranch}. Next: open a Pull Request!`
            : `Committed to ${state.selectedBranch}!`,
          "success"
        );
        render();
      });
    } else if (state.reposTab === "commits") {
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "What is a Commit History?",
          "Every Commit is a saved snapshot with a unique 7-character ID (hash), who made it, when, and why. If something breaks later, you can see the exact change in seconds."
        )}
        <table class="ado-table">
          <thead><tr><th>Commit Hash</th><th>Message</th><th>Branch</th><th>Author</th><th>Timestamp</th></tr></thead>
          <tbody>
            ${state.commits.map((c) => `
              <tr>
                <td><code>${escapeHtml(c.hash)}</code></td>
                <td><strong>${escapeHtml(c.message)}</strong></td>
                <td><span class="tag">${escapeHtml(c.branch)}</span></td>
                <td>${escapeHtml(c.author)}</td>
                <td>${escapeHtml(c.date)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    } else if (state.reposTab === "branches") {
      const bp = state.branchPolicies;
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Branches & Branch Policies:",
          `A repository can have many parallel <strong>Branches</strong> ${termTip("Branch")}. Click any branch to inspect its files, or review the active <strong>Branch Policies</strong> ${termTip("Branch Policy")} protecting <code>main</code>.`
        )}
        <div class="two-col">
          <div class="card">
            <h3 style="font-size:15px;margin-bottom:10px;">Active Git Branches</h3>
            <table class="ado-table">
              <thead><tr><th>Branch Name</th><th>Protection</th><th>Action</th></tr></thead>
              <tbody>
                ${state.branches.map((b) => `
                  <tr>
                    <td><code>${escapeHtml(b)}</code> ${b === "main" ? `<span class="badge active" style="margin-left:5px;">Default</span>` : ""}</td>
                    <td>${b === "main" ? `<span class="badge warn">${ICONS.lock} Policies Enforced</span>` : `<span class="badge passed">Editable</span>`}</td>
                    <td><button class="mini-btn" data-open-branch="${escapeHtml(b)}">Browse Files -&gt;</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          <div class="card">
            <h3 style="font-size:15px;margin-bottom:8px;">Branch Policies on <code>main</code> ${termTip("Branch Policy")}</h3>
            <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">These automated guardrails block accidental pushes directly to <code>main</code>:</p>
            <div style="border:1px solid var(--border);border-radius:4px;">
              <div class="pr-policy-item">
                <span>Block direct pushes to <code>main</code> (Require Pull Request)</span>
                <span class="badge passed">${bp.requirePr ? "Enabled" : "Off"}</span>
              </div>
              <div class="pr-policy-item">
                <span>Require minimum ${bp.minReviewers} peer reviewer approval</span>
                <span class="badge passed">Enabled</span>
              </div>
              <div class="pr-policy-item">
                <span>Check for linked Work Items (Boards traceability)</span>
                <span class="badge passed">${bp.requireLinkedWorkItem ? "Enabled" : "Off"}</span>
              </div>
              <div class="pr-policy-item" style="border-bottom:none;">
                <span>Build Validation (Run ShopFlow-CI-CD before merge)</span>
                <span class="badge passed">${bp.requireBuildValidation ? "Enabled" : "Off"}</span>
              </div>
            </div>
          </div>
        </div>
      `;
      body.querySelectorAll("[data-open-branch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedBranch = btn.dataset.openBranch;
          state.reposTab = "files";
          saveState();
          render();
        });
      });
    } else {
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "What is a Pull Request (PR)?",
          `A <strong>Pull Request</strong> ${termTip("Pull Request")} shows your teammates the exact <strong>Diff</strong> ${termTip("Diff")} (red = removed lines, green = added lines) and checks all 3 Branch Policy gates before allowing a <strong>Squash Merge</strong> ${termTip("Squash Merge")} into <code>main</code>.`,
          "Like submitting a draft essay to an editor who checks Track Changes before publishing it."
        )}

        ${state.pullRequests.map((pr) => {
          // Compute real live diff against main!
          const srcFiles = state.repoFiles[pr.sourceBranch] || {};
          const mainFiles = state.repoFiles.main || {};
          const diffFiles = (pr.changedFiles && pr.changedFiles.length)
            ? pr.changedFiles
            : Object.keys(srcFiles).filter((f) => srcFiles[f] !== mainFiles[f]);

          const diffHtml = pr.status === "Completed"
            ? `<div style="margin-top:10px;font-size:12px;color:var(--success);font-weight:600;">Merged cleanly into <code>main</code> via Squash Commit.</div>`
            : diffFiles.length
              ? diffFiles.map((fname) => {
                  const rows = computeLineDiff(mainFiles[fname] || "", srcFiles[fname] || "");
                  if (!rows.length) return "";
                  return `
                    <div class="diff-viewer">
                      <div class="diff-header">
                        <span>Diff: ${escapeHtml(fname)}</span>
                        <span style="color:var(--text-secondary);font-weight:500;">Red (-) removed &middot; Green (+) added</span>
                      </div>
                      ${rows.map((r) => `
                        <div class="diff-line ${r.type}">
                          <span class="diff-ln">${r.ln}</span>
                          <span>${r.type === "add" ? "+" : r.type === "del" ? "-" : " "}</span>
                          <span>${escapeHtml(r.text)}</span>
                        </div>
                      `).join("")}
                    </div>
                  `;
                }).join("")
              : `<div style="margin-top:10px;font-size:12px;color:var(--text-secondary);">No file differences remaining vs <code>main</code>.</div>`;

          return `
            <div class="card" style="margin-bottom:13px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                <div>
                  <div style="font-size:15px;font-weight:700;margin-bottom:4px;">
                    PR #${pr.id}: ${escapeHtml(pr.title)}
                    <span class="badge ${pr.status.toLowerCase()}" style="margin-left:6px;">${escapeHtml(pr.status)}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-secondary);">
                    <code>${escapeHtml(pr.sourceBranch)}</code> -&gt; <code>${escapeHtml(pr.targetBranch)}</code> &middot; by ${escapeHtml(pr.author)} &middot; Linked Work Items:
                    ${pr.linkedWorkItemIds.length
                      ? pr.linkedWorkItemIds.map((wid) => `<button type="button" class="trace-link-chip" data-open-wi="${wid}">#${wid}</button>`).join("")
                      : `<span style="color:var(--danger);font-weight:600;">None</span>`
                    }
                  </div>
                  <p style="font-size:12.5px;margin-top:6px;">${escapeHtml(pr.description)}</p>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${pr.status === "Active" ? `
                    <button class="pill-btn ${pr.approved ? "success" : ""}" data-approve-pr="${pr.id}">${pr.approved ? "Approved" : "Approve PR"}</button>
                    <button class="pill-btn primary" data-complete-pr="${pr.id}">Complete (Squash Merge)</button>
                  ` : ""}
                </div>
              </div>

              <div style="margin-top:12px;border:1px solid var(--border);border-radius:4px;">
                <div class="pr-policy-item">
                  <span>Gate 1: Build Validation (ShopFlow-CI-CD)</span>
                  <span class="badge passed">${escapeHtml(pr.buildCheck)}</span>
                </div>
                <div class="pr-policy-item">
                  <span>Gate 2: Linked Work Item (Traceability)</span>
                  <span class="badge ${pr.linkedWorkItemIds.length ? "passed" : "failed"}">${pr.linkedWorkItemIds.length ? "Linked" : "Required"}</span>
                </div>
                <div class="pr-policy-item" style="border-bottom:none;">
                  <span>Gate 3: Minimum 1 Reviewer Approval</span>
                  <span class="badge ${pr.approved ? "passed" : "warn"}">${pr.approved ? "Approved" : "Waiting for Approval"}</span>
                </div>
              </div>

              ${diffHtml}

              <div style="margin-top:10px;">
                ${(pr.comments || []).map((c) => `
                  <div class="comment-box">
                    <strong>${escapeHtml(c.author)}</strong> <span style="color:var(--text-muted);font-size:11px;">${escapeHtml(c.date)}</span>
                    <div style="margin-top:2px;">${escapeHtml(c.text)}</div>
                  </div>
                `).join("")}
                ${pr.status === "Active" ? `
                  <div style="display:flex;gap:6px;margin-top:6px;">
                    <input class="input" data-pr-comment-input="${pr.id}" placeholder="Leave a code review comment (e.g. Looks clean, nice null-safety!)..." style="flex:1;padding:5px 9px;font-size:12px;" />
                    <button class="mini-btn" data-pr-comment-btn="${pr.id}">Comment</button>
                  </div>
                ` : ""}
              </div>
            </div>
          `;
        }).join("")}
      `;

      body.querySelectorAll("[data-open-wi]").forEach((btn) => {
        btn.addEventListener("click", () => openWorkItemModal(Number(btn.dataset.openWi)));
      });

      body.querySelectorAll("[data-pr-comment-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const prId = Number(btn.dataset.prCommentBtn);
          const input = body.querySelector(`[data-pr-comment-input="${prId}"]`);
          const txt = input && input.value.trim();
          if (!txt) return;
          const pr = state.pullRequests.find((p) => p.id === prId);
          if (!pr) return;
          pr.comments.push({ author: "You (Learner)", date: nowStamp(), text: txt });
          saveState();
          render();
        });
      });

      body.querySelectorAll("[data-approve-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pr = state.pullRequests.find((p) => p.id === Number(btn.dataset.approvePr));
          if (!pr) return;
          pr.approved = true;
          activeSpotlightSelector = `[data-complete-pr='${pr.id}']`;
          saveState();
          showToast(`Approved PR #${pr.id}! Now click 'Complete (Squash Merge)'.`, "success");
          render();
        });
      });

      body.querySelectorAll("[data-complete-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pr = state.pullRequests.find((p) => p.id === Number(btn.dataset.completePr));
          if (!pr) return;
          if (!pr.approved) {
            showToast("Branch Policy requires at least 1 reviewer approval first! Click 'Approve PR'.", "warn");
            return;
          }
          pr.status = "Completed";
          if (state.repoFiles[pr.sourceBranch]) {
            Object.assign(state.repoFiles.main, state.repoFiles[pr.sourceBranch]);
          }
          // Link PR back onto Work Items for real traceability!
          pr.linkedWorkItemIds.forEach((wid) => {
            const wi = state.workItems.find((w) => w.id === wid);
            if (wi) {
              wi.linkedPrIds = wi.linkedPrIds || [];
              if (!wi.linkedPrIds.includes(pr.id)) wi.linkedPrIds.push(pr.id);
              if (wi.state === "Active" || wi.state === "New") wi.state = "Resolved";
            }
          });
          state.commits.unshift({
            hash: Math.random().toString(16).slice(2, 9),
            message: `Merged PR #${pr.id}: ${pr.title} (Squash)`,
            author: "You (Learner)",
            branch: "main",
            date: nowStamp()
          });
          const firstMerge = !state.flags.completedPullRequest;
          state.flags.completedPullRequest = true;
          activeSpotlightSelector = null;
          saveState();
          showToast(
            firstMerge
              ? `Lesson 4 Complete! PR #${pr.id} merged into main via Squash Commit.`
              : `PR #${pr.id} merged into main!`,
            "success"
          );
          render();
        });
      });
    }

    body.querySelectorAll("[data-rtab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.reposTab = t.dataset.rtab;
        saveState();
        render();
      });
    });
  }

  /* ==================== 4. PIPELINES & RELEASES & LIBRARY ==================== */
  function renderPipelines() {
    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Pipelines &mdash; ShopFlow-CI-CD ${termTip("CI/CD Pipeline")}</h1>
        <p>Automated Build, Playwright E2E/API Tests, Secret Library &amp; Approval-Gated Releases</p>
      </div>
      <div class="view-actions">
        <button class="pill-btn primary" id="runPipeBtn">${ICONS.play} Run pipeline</button>
      </div>
    `;
    document.getElementById("runPipeBtn").addEventListener("click", openRunPipelineModal);

    const body = document.getElementById("viewBody");
    const tabsHtml = `
      <div class="tabs">
        <div class="tab ${state.pipelinesTab === "runs" ? "active" : ""}" data-ptab="runs">All Runs (${state.pipelineRuns.length})</div>
        <div class="tab ${state.pipelinesTab === "runDetail" ? "active" : ""}" data-ptab="runDetail">Run #${state.selectedPipelineRunId} Inspector</div>
        <div class="tab ${state.pipelinesTab === "releases" ? "active" : ""}" data-ptab="releases">Releases &amp; Approvals</div>
        <div class="tab ${state.pipelinesTab === "library" ? "active" : ""}" data-ptab="library">Library (Secrets)</div>
        <div class="tab ${state.pipelinesTab === "yaml" ? "active" : ""}" data-ptab="yaml">Interactive YAML Guide</div>
      </div>
    `;

    if (state.pipelinesTab === "runs") {
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "What is a Pipeline Run?",
          `Every row below is one execution of the automated factory robot defined in <code>azure-pipelines.yml</code>. Click Failed Run <strong>#501</strong> to practice reading real console logs and stack traces, or click <strong>Run pipeline</strong> to watch a live run!`,
          "Like checking security camera footage and quality inspection reports for every batch leaving the factory."
        )}
        <table class="ado-table">
          <thead><tr><th>Run</th><th>Status</th><th>Trigger / Message</th><th>Branch</th><th>Env / Suite</th><th>Started</th><th>Duration</th></tr></thead>
          <tbody>
            ${state.pipelineRuns.map((r) => `
              <tr style="cursor:pointer;" data-open-run="${r.id}">
                <td><strong>#${r.id}</strong></td>
                <td><span class="badge ${r.status.toLowerCase()}">${escapeHtml(r.status)}</span></td>
                <td><strong>${escapeHtml(r.commitMsg)}</strong> <span class="badge neutral" style="margin-left:4px;">${escapeHtml(r.trigger)}</span></td>
                <td><code>${escapeHtml(r.branch)}</code></td>
                <td>${escapeHtml(r.env)} &middot; ${escapeHtml(r.suite)}</td>
                <td>${escapeHtml(r.startedAt)}</td>
                <td>${escapeHtml(r.duration)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
      body.querySelectorAll("[data-open-run]").forEach((row) => {
        row.addEventListener("click", () => {
          state.selectedPipelineRunId = Number(row.dataset.openRun);
          state.pipelinesTab = "runDetail";
          state.selectedStageIndex = 1;
          const runObj = state.pipelineRuns.find((x) => x.id === state.selectedPipelineRunId);
          const failIdx = runObj ? runObj.testResults.findIndex((t) => t.status === "Failed") : 0;
          state.selectedPipelineTestIdx = failIdx >= 0 ? failIdx : 0;
          saveState();
          render();
        });
      });
    } else if (state.pipelinesTab === "releases") {
      const rel = state.releases.currentRelease;
      const isAwaiting = rel.approvalStatus === "Awaiting";
      const isProdLive = rel.prodStatus === "Succeeded";

      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Continuous Delivery: Staging -> Human Approval Gate -> Production",
          `Notice how <strong>Staging</strong> deploys automatically for testing, then pauses at a human <strong>Approval Gate</strong> ${termTip("Approval Gate")} before touching live customers in <strong>Production</strong>. If a release ever misbehaves live, click <strong>Rollback</strong> ${termTip("Rollback")} to revert instantly!`,
          "Like testing a new dish in the kitchen (Staging), getting the head chef's thumbs-up (Approval Gate), and only then serving it to guests (Production)."
        )}

        <div class="card" style="margin-bottom:15px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="font-size:16px;">Release ${escapeHtml(rel.version)} <span class="badge ${isProdLive ? "passed" : isAwaiting ? "awaiting" : "neutral"}">${isProdLive ? "Live in Production" : isAwaiting ? "Awaiting Production Approval" : escapeHtml(rel.prodStatus)}</span></h3>
              <p style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">Artifact: <code>shopflow-web-bundle (${escapeHtml(rel.version)})</code> &middot; Currently live on www.shopflow.demo: <strong>${escapeHtml(state.releases.liveProdVersion)}</strong></p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${state.releases.liveProdVersion !== "v1.4.1" ? `<button class="pill-btn danger" id="rollbackProdBtn">Rollback Production to v1.4.1</button>` : ""}
              <button class="pill-btn" id="jumpArtifactsBtn">Inspect Artifacts -&gt;</button>
            </div>
          </div>

          <div class="release-flow">
            <div class="release-stage-card succeeded">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>Stage 1: STAGING</strong>
                <span class="badge passed">${escapeHtml(rel.stagingStatus)}</span>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);">URL: <code>https://staging.shopflow.demo</code></div>
              <div style="font-size:12px;color:var(--text-secondary);">Auto-deployed after CI passed at ${escapeHtml(rel.stagingTime)}. Smoke checks green.</div>
            </div>

            <div class="approval-gate-box ${rel.approvalStatus === "Approved" ? "approved" : ""}">
              <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;">Human Approval Gate ${termTip("Approval Gate")}</div>
              <span class="badge ${rel.approvalStatus === "Approved" ? "passed" : "awaiting"}">${escapeHtml(rel.approvalStatus)}</span>
              ${isAwaiting
                ? `<button class="pill-btn primary" id="approveProdReleaseBtn">Approve &amp; Deploy to Production</button>`
                : `<div style="font-size:11.5px;">Approved by ${escapeHtml(rel.approvedBy || "You")}</div>`
              }
            </div>

            <div class="release-stage-card ${isProdLive ? "succeeded" : rel.prodStatus === "RolledBack" ? "rolledback" : "awaiting"}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>Stage 2: PRODUCTION</strong>
                <span class="badge ${isProdLive ? "passed" : rel.prodStatus === "Deploying" ? "running" : rel.prodStatus === "RolledBack" ? "failed" : "neutral"}">${escapeHtml(rel.prodStatus)}</span>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);">URL: <code>https://www.shopflow.demo</code></div>
              <div style="font-size:12px;color:var(--text-secondary);">
                ${isProdLive
                  ? `Deployed cleanly at ${escapeHtml(rel.prodTime)}. Live traffic healthy (0% 5xx errors).`
                  : rel.prodStatus === "Deploying"
                    ? "Rolling out container replicas & running post-deploy health check..."
                    : rel.prodStatus === "RolledBack"
                      ? "Rolled back cleanly to previous verified artifact v1.4.1."
                      : "Paused until Approval Gate is signed off."
                }
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 style="font-size:15px;margin-bottom:10px;">Production Deployment History</h3>
          <table class="ado-table">
            <thead><tr><th>Version</th><th>Environment</th><th>Status</th><th>Deployed By</th><th>Date</th></tr></thead>
            <tbody>
              ${state.releases.history.map((h) => `
                <tr>
                  <td><strong>${escapeHtml(h.version)}</strong></td>
                  <td>${escapeHtml(h.env)}</td>
                  <td><span class="badge ${h.status === "Succeeded" ? "passed" : "warn"}">${escapeHtml(h.status)}</span></td>
                  <td>${escapeHtml(h.deployedBy)}</td>
                  <td>${escapeHtml(h.date)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;

      const approveBtn = document.getElementById("approveProdReleaseBtn");
      if (approveBtn) {
        approveBtn.addEventListener("click", () => {
          rel.approvalStatus = "Approved";
          rel.approvedBy = "You (Learner)";
          rel.prodStatus = "Deploying";
          activeSpotlightSelector = null;
          saveState();
          render();
          showToast(`Approved Release ${rel.version}! Deploying to Production...`);

          setTimeout(() => {
            rel.prodStatus = "Succeeded";
            rel.prodTime = nowStamp();
            state.releases.liveProdVersion = rel.version;
            state.releases.history.unshift({
              version: rel.version,
              date: nowStamp(),
              env: "Production",
              status: "Succeeded",
              deployedBy: "You (Learner)"
            });
            state.flags.triggeredAndApprovedRelease = true;
            saveState();
            showToast(`Lesson 7 Complete! Release ${rel.version} is now live in Production.`, "success");
            render();
          }, 1400);
        });
      }

      const rbBtn = document.getElementById("rollbackProdBtn");
      if (rbBtn) {
        rbBtn.addEventListener("click", () => {
          state.releases.liveProdVersion = "v1.4.1";
          rel.prodStatus = "RolledBack";
          rel.approvalStatus = "Awaiting";
          state.releases.history.unshift({
            version: "v1.4.1 (Rollback)",
            date: nowStamp(),
            env: "Production",
            status: "Rolled Back",
            deployedBy: "You (Learner)"
          });
          saveState();
          showToast("Rolled back Production safely to v1.4.1! Customers are protected.", "warn");
          render();
        });
      }

      document.getElementById("jumpArtifactsBtn").addEventListener("click", () => {
        state.activeSection = "artifacts";
        saveState();
        render();
      });
    } else if (state.pipelinesTab === "library") {
      state.flags.inspectedLibrary = true;
      saveState();

      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Secrets Hygiene: Why Pipelines > Library Exists",
          `<strong>NEVER</strong> paste passwords or API keys into Git files! Instead, teams store them in <strong>Variable Groups</strong> ${termTip("Variable Group")} here in Library (often linked to Azure Key Vault). Secret values are locked and replaced with <code>********</code> inside logs.`,
          "Putting your house key in a locked wall safe instead of taping it onto your front door."
        )}

        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button class="pill-btn primary" id="addVarBtn">+ Add Secret Variable</button>
        </div>

        <div class="two-col equal">
          ${state.variableGroups.map((vg) => `
            <div class="card secret-group-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <h3 style="font-size:15px;">${escapeHtml(vg.name)}</h3>
                <span class="badge ${vg.id === "vg-secrets" ? "warn" : "active"}">${escapeHtml(vg.source)}</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">${escapeHtml(vg.description)}</p>
              <table class="ado-table">
                <thead><tr><th>Variable Name</th><th>Stored Value</th><th>Purpose</th></tr></thead>
                <tbody>
                  ${vg.variables.map((v) => `
                    <tr>
                      <td><code>$(${escapeHtml(v.name)})</code></td>
                      <td>
                        ${v.isSecret
                          ? `<span class="badge neutral">${ICONS.lock} ********</span>`
                          : `<code>${escapeHtml(v.value)}</code>`
                        }
                      </td>
                      <td style="font-size:12px;color:var(--text-secondary);">${escapeHtml(v.note)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `).join("")}
        </div>
      `;

      document.getElementById("addVarBtn").addEventListener("click", openAddVariableModal);
    } else if (state.pipelinesTab === "yaml") {
      const selectedBlock = DATA.YAML_BLOCKS.find((b) => b.id === state.selectedYamlBlockId) || DATA.YAML_BLOCKS[0];
      if (!state.yamlBlocksRead.includes(selectedBlock.id)) {
        state.yamlBlocksRead.push(selectedBlock.id);
        if (state.yamlBlocksRead.length >= 2) {
          state.flags.inspectedYaml = true;
        }
        saveState();
      }

      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Interactive azure-pipelines.yml Translator",
          `<strong>YAML</strong> ${termTip("YAML")} looks scary at first, but it is just a numbered checklist for a cloud robot! <strong>Click any section on the left</strong> to read a crystal-clear plain-English translation on the right (${state.yamlBlocksRead.length}/${DATA.YAML_BLOCKS.length} sections explored).`
        )}

        <div class="yaml-grid">
          <div class="code-shell">
            <div class="code-toolbar">
              <span>azure-pipelines.yml (Click any section to decode it)</span>
              <span>Ubuntu Cloud Agent</span>
            </div>
            <div>
              ${DATA.YAML_BLOCKS.map((blk) => `
                <div class="yaml-block ${blk.id === selectedBlock.id ? "active" : ""}" data-yaml-block="${blk.id}">
                  <div class="yaml-block-tag">${escapeHtml(blk.label)} ${state.yamlBlocksRead.includes(blk.id) ? "(Read)" : ""}</div>
                  <div>${escapeHtml(blk.code)}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="card">
            <div class="kpi-label" style="margin-bottom:6px;">Plain-English Translator</div>
            <h3 style="font-size:16px;color:var(--ado-blue);margin-bottom:10px;">${escapeHtml(selectedBlock.label)}</h3>
            <p style="font-size:13.5px;margin-bottom:12px;"><strong>What this does:</strong> ${escapeHtml(selectedBlock.plainEnglish)}</p>
            <div class="glossary-analogy" style="margin-bottom:12px;">
              <strong>Everyday Analogy:</strong> ${escapeHtml(selectedBlock.analogy)}
            </div>
            <div class="error-decoder-box" style="margin-bottom:0;">
              <strong>Why DevOps &amp; QA Engineers Care:</strong><br/>
              ${escapeHtml(selectedBlock.whyItMatters)}
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll("[data-yaml-block]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedYamlBlockId = el.dataset.yamlBlock;
          if (!state.yamlBlocksRead.includes(el.dataset.yamlBlock)) {
            state.yamlBlocksRead.push(el.dataset.yamlBlock);
          }
          const wasDone = state.flags.inspectedYaml;
          if (state.yamlBlocksRead.length >= 2) {
            state.flags.inspectedYaml = true;
            if (!wasDone && state.flags.inspectedLibrary) {
              activeSpotlightSelector = null;
              showToast("Lesson 5 Complete! You inspected Secrets Library and decoded azure-pipelines.yml.", "success");
            }
          }
          saveState();
          render();
        });
      });
    } else {
      // Run Detail Inspector
      const run = state.pipelineRuns.find((r) => r.id === state.selectedPipelineRunId) || state.pipelineRuns[0];
      const stageIdx = Math.min(state.selectedStageIndex, run.stages.length - 1);
      const selectedStage = run.stages[stageIdx];
      const passedCount = run.testResults.filter((t) => t.status === "Passed").length;
      const failedCount = run.testResults.filter((t) => t.status === "Failed").length;
      const testIdx = Math.min(state.selectedPipelineTestIdx, Math.max(0, run.testResults.length - 1));
      const selectedTest = run.testResults[testIdx];

      body.innerHTML = `
        ${tabsHtml}
        <div class="card" style="margin-bottom:15px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:13px;">
            <div>
              <h3 style="font-size:16px;">Run #${run.id} &mdash; ${escapeHtml(run.commitMsg)} <span class="badge ${run.status.toLowerCase()}" style="margin-left:5px;">${escapeHtml(run.status)}</span></h3>
              <div style="font-size:12.5px;color:var(--text-secondary);">Branch: <code>${escapeHtml(run.branch)}</code> &middot; Env: <strong>${escapeHtml(run.env)}</strong> &middot; Suite: <strong>${escapeHtml(run.suite)}</strong> &middot; Artifact ${termTip("Pipeline Artifact")}: <code>playwright-html-report</code></div>
            </div>
            <button class="pill-btn" id="backToRunsBtn">&lt;- All Runs</button>
          </div>

          <div class="stage-row">
            ${run.stages.map((st, idx) => `
              <div class="stage-box ${idx === stageIdx ? "selected" : ""}" data-stage-idx="${idx}">
                <div style="font-size:12.5px;font-weight:700;margin-bottom:5px;">${escapeHtml(st.name)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
                  <span class="badge ${st.status.toLowerCase()}">${escapeHtml(st.status)}</span>
                  <span style="color:var(--text-secondary);">${escapeHtml(st.duration)}</span>
                </div>
              </div>
              ${idx < run.stages.length - 1 ? `<span class="stage-arrow">-&gt;</span>` : ""}
            `).join("")}
          </div>

          <div style="font-size:12px;font-weight:700;color:var(--text-secondary);margin-bottom:6px;">Stage Console Logs &mdash; ${escapeHtml(selectedStage.name)}</div>
          <div class="terminal-log">${formatLogsHtml(selectedStage.logs)}</div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <h3 style="font-size:15px;">Tests Tab (Parsed from JUnit XML ${termTip("JUnit XML")}) &mdash; <span style="color:var(--success);">${passedCount} Passed</span> / <span style="color:var(--danger);">${failedCount} Failed</span></h3>
            <span style="font-size:12px;color:var(--text-secondary);">Pass Rate: ${run.testResults.length ? Math.round((passedCount / run.testResults.length) * 100) : 0}%</span>
          </div>

          ${run.testResults.length ? `
            <div class="two-col">
              <div>
                <table class="ado-table">
                  <thead><tr><th>Status</th><th>Automated Test</th><th>Duration</th></tr></thead>
                  <tbody>
                    ${run.testResults.map((tr, i) => `
                      <tr style="cursor:pointer;${i === testIdx ? "background:var(--ado-blue-soft);" : ""}" data-select-ptest="${i}">
                        <td><span class="badge ${tr.status.toLowerCase()}">${escapeHtml(tr.status)}</span></td>
                        <td>
                          <div style="font-weight:600;">${escapeHtml(tr.name)}</div>
                          <div style="font-size:11px;color:var(--text-secondary);font-family:var(--font-mono);">${escapeHtml(tr.file)}</div>
                        </td>
                        <td>${escapeHtml(tr.duration)}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>

              <div style="border:1px solid var(--border);border-radius:4px;padding:12px;background:var(--bg-surface-alt);">
                ${selectedTest ? `
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
                    <strong style="font-size:13.5px;">${escapeHtml(selectedTest.name)}</strong>
                    <span class="badge ${selectedTest.status.toLowerCase()}">${escapeHtml(selectedTest.status)}</span>
                  </div>
                  ${selectedTest.status === "Failed" ? `
                    <div style="background:var(--danger-bg);color:var(--danger);padding:8px 10px;border-radius:4px;font-size:12.5px;font-weight:700;margin-bottom:10px;">
                      ${escapeHtml(selectedTest.error)}
                    </div>
                    <div style="font-size:12px;font-weight:700;margin-bottom:4px;">Raw Stack Trace &amp; Server Response ${termTip("Correlation ID")}:</div>
                    <div class="terminal-log" style="max-height:170px;margin-bottom:10px;">${escapeHtml(selectedTest.stackTrace)}</div>
                    ${state.coachMode && selectedTest.plainBreakdown && selectedTest.plainBreakdown.length ? `
                      <div class="error-decoder-box">
                        <strong>Plain-English Error Decoder (How to Read This Without Panicking):</strong>
                        <ul>
                          ${selectedTest.plainBreakdown.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
                        </ul>
                      </div>
                    ` : ""}
                    <button class="pill-btn primary" id="createBugFromPipeBtn">+ Create Bug from Failed Test</button>
                  ` : `
                    <p style="font-size:13px;color:var(--text-secondary);">This test passed cleanly in ${escapeHtml(selectedTest.duration)}. ${failedCount > 0 ? "Click the red Failed test on the left to practice error triage!" : "All tests in this run are green!"}</p>
                  `}
                ` : ""}
              </div>
            </div>
          ` : `<p style="font-size:13px;color:var(--text-secondary);">Pipeline is currently running... test results will appear here once Stage 3 publishes JUnit XML.</p>`}
        </div>
      `;

      document.getElementById("backToRunsBtn").addEventListener("click", () => {
        state.pipelinesTab = "runs";
        saveState();
        render();
      });
      body.querySelectorAll("[data-stage-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedStageIndex = Number(el.dataset.stageIdx);
          render();
        });
      });
      body.querySelectorAll("[data-select-ptest]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedPipelineTestIdx = Number(el.dataset.selectPtest);
          render();
        });
      });
      const bugBtn = document.getElementById("createBugFromPipeBtn");
      if (bugBtn && selectedTest) {
        bugBtn.addEventListener("click", () => {
          openNewWorkItemModal("Bug", {
            title: `[CI Run #${run.id}] ${selectedTest.name}`,
            severity: "1 - Critical",
            tags: ["Playwright", "CI-Failure", "Checkout"],
            reproSteps: `Detected automatically in Pipeline Run #${run.id} (${run.env} / ${run.suite}).\nTest File: ${selectedTest.file}\n\nError:\n${selectedTest.error}\n\nStack Trace:\n${selectedTest.stackTrace}`,
            source: "pipeline",
            linkedIds: [101]
          });
        });
      }
    }

    body.querySelectorAll("[data-ptab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.pipelinesTab = t.dataset.ptab;
        if (state.pipelinesTab === "library") state.flags.inspectedLibrary = true;
        saveState();
        render();
      });
    });
  }

  /* ==================== 5. TEST PLANS ==================== */
  function renderTestPlans() {
    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Test Plans &mdash; Release 1.4 Quality Verification</h1>
        <p>Requirement-based Suites ${termTip("Requirement-based Suite")}, Manual Test Runner &amp; Automated Coverage</p>
      </div>
      <div class="view-actions">
        <button class="pill-btn primary" id="newTcBtn">+ New Test Case</button>
      </div>
    `;
    document.getElementById("newTcBtn").addEventListener("click", openNewTestCaseModal);

    const body = document.getElementById("viewBody");
    const suiteCases = state.testCases.filter((tc) => tc.suiteId === state.selectedSuiteId);
    const currentSuite = state.testSuites.find((s) => s.id === state.selectedSuiteId) || state.testSuites[0];

    const tabsHtml = `
      <div class="tabs">
        <div class="tab ${state.testPlansTab === "define" ? "active" : ""}" data-tptab="define">Define (Author Test Cases)</div>
        <div class="tab ${state.testPlansTab === "execute" ? "active" : ""}" data-tptab="execute">Execute (Test Runner)</div>
        <div class="tab ${state.testPlansTab === "runs" ? "active" : ""}" data-tptab="runs">Test Runs &amp; History</div>
      </div>
    `;

    if (state.testPlansTab === "runs") {
      const passed = state.testCases.filter((t) => t.outcome === "Passed").length;
      const failed = state.testCases.filter((t) => t.outcome === "Failed").length;
      const active = state.testCases.filter((t) => t.outcome === "Active").length;
      body.innerHTML = `
        ${tabsHtml}
        <div class="kpi-grid">
          <div class="card"><div class="kpi-label">Passed</div><div class="kpi-value" style="color:var(--success);">${passed}</div></div>
          <div class="card"><div class="kpi-label">Failed</div><div class="kpi-value" style="color:var(--danger);">${failed}</div></div>
          <div class="card"><div class="kpi-label">Not Run / Active</div><div class="kpi-value" style="color:var(--ado-blue);">${active}</div></div>
        </div>
        <div class="card">
          <h3 style="margin-bottom:10px;font-size:15px;">Recent Test Runs (Manual &amp; Automated)</h3>
          <table class="ado-table">
            <thead><tr><th>Run ID</th><th>Title</th><th>Type</th><th>Date</th><th>Passed</th><th>Failed</th><th>Duration</th></tr></thead>
            <tbody>
              ${state.testRuns.map((r) => `
                <tr>
                  <td><strong>#${r.id}</strong></td>
                  <td>${escapeHtml(r.title)}</td>
                  <td><span class="badge neutral">${escapeHtml(r.type)}</span></td>
                  <td>${escapeHtml(r.date)}</td>
                  <td><span class="badge passed">${r.passed}</span></td>
                  <td><span class="badge ${r.failed > 0 ? "failed" : "neutral"}">${r.failed}</span></td>
                  <td>${escapeHtml(r.duration)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else {
      body.innerHTML = `
        ${tabsHtml}
        ${coachBanner(
          "Define vs. Execute in Azure Test Plans:",
          `<strong>Define</strong> is where you design step-by-step test checklists. <strong>Execute</strong> launches the interactive <strong>Test Runner</strong> where you mark steps Pass or Fail — and if a step fails, Azure pre-fills a Bug ticket with every step automatically!`,
          "Like an airplane pilot's pre-flight checklist: first you write the checklist (Define), then you walk through each item before takeoff (Execute)."
        )}
        <div class="split-layout">
          <div class="tree-panel">
            <div class="tree-heading">Release 1.4 Test Plan</div>
            ${state.testSuites.map((s) => {
              const count = state.testCases.filter((tc) => tc.suiteId === s.id).length;
              return `
                <div class="tree-item ${s.id === state.selectedSuiteId ? "active" : ""}" data-suite="${s.id}">
                  <span>${escapeHtml(s.name)}</span>
                  <span class="nav-badge">${count}</span>
                </div>
              `;
            }).join("")}
            <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);font-size:12px;color:var(--text-secondary);line-height:1.55;">
              <strong>3 Suite Types:</strong><br/>
              &bull; <em>Static:</em> Manual folder.<br/>
              &bull; <em>Requirement-based:</em> Linked to a User Story.<br/>
              &bull; <em>Query-based:</em> Auto-updates via filter.
            </div>
          </div>

          <div class="card" style="padding:0;overflow-x:auto;">
            <div style="padding:12px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <div>
                <strong>${escapeHtml(currentSuite.name)}</strong>
                <span class="badge neutral" style="margin-left:6px;">${escapeHtml(currentSuite.type)}</span>
              </div>
              <span style="font-size:12px;color:var(--text-secondary);">${suiteCases.length} test cases</span>
            </div>
            <table class="ado-table" style="border:none;">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Test Case</th>
                  <th>Automation</th>
                  ${state.testPlansTab === "execute" ? "<th>Outcome</th><th>Action</th>" : "<th>Steps</th><th>Priority</th>"}
                </tr>
              </thead>
              <tbody>
                ${suiteCases.map((tc) => `
                  <tr>
                    <td><strong>#${tc.id}</strong></td>
                    <td>
                      <div style="font-weight:600;cursor:pointer;color:var(--ado-blue);" data-view-tc="${tc.id}">${escapeHtml(tc.title)}</div>
                      ${tc.automatedTestName ? `<div style="font-size:11.5px;color:var(--text-secondary);font-family:var(--font-mono);">${escapeHtml(tc.automatedTestName)}</div>` : ""}
                    </td>
                    <td>
                      <span class="badge ${tc.automationStatus === "Automated" ? "passed" : tc.automationStatus === "Planned" ? "planned" : "neutral"}">
                        ${escapeHtml(tc.automationStatus)}
                      </span>
                    </td>
                    ${state.testPlansTab === "execute"
                      ? `
                        <td><span class="badge ${tc.outcome.toLowerCase()}">${escapeHtml(tc.outcome)}</span></td>
                        <td><button class="pill-btn primary" style="padding:3px 10px;font-size:12px;" data-run-tc="${tc.id}">${ICONS.play} Run</button></td>
                      `
                      : `
                        <td>${tc.steps.length} steps</td>
                        <td>P${tc.priority}</td>
                      `
                    }
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;

      body.querySelectorAll("[data-suite]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedSuiteId = el.dataset.suite;
          saveState();
          render();
        });
      });
      body.querySelectorAll("[data-run-tc]").forEach((btn) => {
        btn.addEventListener("click", () => openTestRunnerModal(Number(btn.dataset.runTc)));
      });
      body.querySelectorAll("[data-view-tc]").forEach((el) => {
        el.addEventListener("click", () => openTestCaseDetailsModal(Number(el.dataset.viewTc)));
      });
    }

    body.querySelectorAll("[data-tptab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.testPlansTab = t.dataset.tptab;
        saveState();
        render();
      });
    });
  }

  /* ==================== 6. ARTIFACTS ==================== */
  function renderArtifacts() {
    document.getElementById("viewHeader").innerHTML = `
      <div class="view-title-group">
        <h1>Artifacts &mdash; Build Packages &amp; Test Evidence ${termTip("Pipeline Artifact")}</h1>
        <p>Immutable versioned outputs produced by Azure Pipelines for Release deployment and QA debugging</p>
      </div>
    `;

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${coachBanner(
        "What are Artifacts?",
        "When a Pipeline finishes, the temporary cloud computer is deleted! Anything you want to keep — like the compiled website package (for Staging/Production) or failure screenshots & traces — is saved here as a versioned <strong>Artifact</strong>.",
        "Like saving a sealed, date-stamped delivery box so you can deploy the exact same tested build to Staging and Production — or roll back to yesterday's box."
      )}

      <div class="card" style="padding:0;overflow-x:auto;">
        <table class="ado-table" style="border:none;">
          <thead>
            <tr><th>Artifact Name</th><th>Version</th><th>Type</th><th>Size</th><th>Source Run</th><th>Created</th><th>Inspect</th></tr>
          </thead>
          <tbody>
            ${state.artifacts.map((art) => `
              <tr>
                <td><strong>${escapeHtml(art.name)}</strong></td>
                <td><code>${escapeHtml(art.version)}</code></td>
                <td><span class="badge neutral">${escapeHtml(art.type)}</span></td>
                <td>${escapeHtml(art.size)}</td>
                <td>Run #${art.sourceRunId}</td>
                <td>${escapeHtml(art.createdAt)}</td>
                <td><button class="mini-btn" data-inspect-art="${art.id}">Inspect Contents</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-inspect-art]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const art = state.artifacts.find((a) => a.id === btn.dataset.inspectArt);
        if (!art) return;
        openModal(
          `Artifact Inspector: ${art.name} (${art.version})`,
          `
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">
              Type: <strong>${escapeHtml(art.type)}</strong> &middot; Size: <strong>${escapeHtml(art.size)}</strong> &middot; Produced by Pipeline Run <strong>#${art.sourceRunId}</strong>
            </p>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">Files inside this Artifact bundle:</div>
            <div class="terminal-log">${art.contents.map((c) => "  - " + escapeHtml(c)).join("\n")}</div>
          `,
          `<button class="pill-btn primary" id="closeArtModalBtn">Close</button>`
        );
        document.getElementById("closeArtModalBtn").addEventListener("click", closeModal);
      });
    });
  }

  /* ==================== MODALS ==================== */
  function openModal(title, bodyHtml, footerHtml, wide) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = bodyHtml;
    document.getElementById("modalFooter").innerHTML = footerHtml;
    document.getElementById("modalContainer").className = "modal" + (wide ? " wide" : "");
    document.getElementById("modalBackdrop").classList.add("open");
    bindTermTips();
  }

  function closeModal() {
    document.getElementById("modalBackdrop").classList.remove("open");
  }

  function openWelcomeIntroModal() {
    openModal(
      "Welcome to the Azure DevOps Interactive Sandbox",
      `
        <p style="font-size:14px;margin-bottom:8px;">
          <strong>Never touched Azure DevOps before?</strong> You are in the exact right place.
        </p>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">
          This is a 100% safe, realistic practice copy of Microsoft Azure DevOps running locally in your browser.
          Nothing is sent online, you cannot break anything, and you can press <strong>Reset Sandbox</strong> anytime.
        </p>
        <div style="font-size:12.5px;font-weight:700;color:var(--ado-blue);text-transform:uppercase;margin-bottom:6px;">
          The 30-Second Mental Model (The Restaurant Kitchen Analogy)
        </div>
        <div class="intro-grid">
          <div class="intro-card" style="border-top-color:var(--hub-boards);">
            <h4>1. Boards = Order Ticket Wall</h4>
            <p>Shows what features (User Stories), work steps (Tasks), and broken things (Bugs) the team is handling this Sprint.</p>
          </div>
          <div class="intro-card" style="border-top-color:var(--hub-repos);">
            <h4>2. Repos = Safe Recipe Vault</h4>
            <p>Stores all code. You edit on a separate copy (Branch), then open a Pull Request so teammates check your diff before merging into main.</p>
          </div>
          <div class="intro-card" style="border-top-color:var(--hub-pipelines);">
            <h4>3. Pipelines = Automated Robot</h4>
            <p>Runs automatically on every change: builds the app, runs Playwright tests, deploys to Staging, and waits for a Human Approval Gate before Production.</p>
          </div>
          <div class="intro-card" style="border-top-color:var(--hub-testplans);">
            <h4>4. Test Plans = Quality Checklist</h4>
            <p>Step-by-step verification linked to User Stories. Failing a step pre-fills a Bug report automatically.</p>
          </div>
          <div class="intro-card" style="border-top-color:var(--hub-artifacts);">
            <h4>5. Artifacts = Sealed Delivery Boxes</h4>
            <p>Saves versioned build bundles &amp; test failure screenshots so teams can deploy cleanly or roll back in seconds.</p>
          </div>
        </div>
        <div class="glossary-analogy">
          <strong>Your Mission in ShopFlow-WebApp:</strong> Customers without an apartment number hit a crash at Checkout. Follow the 8 short guided lessons at the bottom of your screen to diagnose, fix, review, test, and deploy it like a real DevOps &amp; QA team!
        </div>
      `,
      `
        <button class="pill-btn" id="introExploreBtn">Let Me Explore Freely</button>
        <button class="pill-btn primary" id="introStartLessonBtn">Start Lesson 1 (Highlight Where to Click)</button>
      `,
      true
    );

    document.getElementById("introExploreBtn").addEventListener("click", () => {
      state.introSeen = true;
      saveState();
      closeModal();
    });

    document.getElementById("introStartLessonBtn").addEventListener("click", () => {
      state.introSeen = true;
      state.coachMode = true;
      saveState();
      closeModal();
      const firstLesson = getLessons().find((l) => !l.done) || getLessons()[0];
      firstLesson.go();
    });
  }

  function openWorkItemModal(id) {
    const wi = state.workItems.find((w) => w.id === id);
    if (!wi) return;

    const linkedPrs = (wi.linkedPrIds || []).map((pid) => state.pullRequests.find((p) => p.id === pid)).filter(Boolean);
    const linkedWis = (wi.linkedIds || []).map((wid) => state.workItems.find((w) => w.id === wid)).filter(Boolean);

    openModal(
      `#${wi.id} — ${wi.type}`,
      `
        <div class="form-group">
          <label>Title</label>
          <input class="input" id="wiTitle" value="${escapeHtml(wi.title)}" />
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>State</label>
            <select id="wiState">
              ${["New", "Active", "Resolved", "Closed"].map((s) => `<option ${wi.state === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Assigned To</label>
            <input class="input" id="wiAssigned" value="${escapeHtml(wi.assignedTo)}" />
          </div>
          <div class="form-group">
            <label>Area Path ${termTip("Area Path")}</label>
            <input class="input" id="wiArea" value="${escapeHtml(wi.areaPath)}" />
          </div>
          <div class="form-group">
            <label>Iteration Path ${termTip("Iteration Path")}</label>
            <input class="input" id="wiIter" value="${escapeHtml(wi.iterationPath)}" />
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="wiPrio">
              ${[1, 2, 3, 4].map((p) => `<option value="${p}" ${wi.priority === p ? "selected" : ""}>P${p}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Severity (Bugs)</label>
            <select id="wiSev">
              <option value="">None</option>
              ${["1 - Critical", "2 - High", "3 - Medium", "4 - Low"].map((s) => `<option ${wi.severity === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea rows="3" id="wiDesc">${escapeHtml(wi.description)}</textarea>
        </div>
        ${wi.type === "Bug" ? `
          <div class="form-group">
            <label>Repro Steps (Exact steps to reproduce the bug)</label>
            <textarea rows="5" id="wiRepro">${escapeHtml(wi.reproSteps)}</textarea>
          </div>
        ` : `
          <div class="form-group">
            <label>Acceptance Criteria ${termTip("Acceptance Criteria")}</label>
            <textarea rows="4" id="wiAc">${escapeHtml(wi.acceptanceCriteria)}</textarea>
          </div>
        `}

        <div class="form-group">
          <label>Traceability &amp; Development Links</label>
          <div>
            ${linkedWis.map((lw) => `<button type="button" class="trace-link-chip" data-jump-wi="${lw.id}">Work Item #${lw.id}: ${escapeHtml(lw.title.slice(0, 34))}</button>`).join("")}
            ${linkedPrs.map((lp) => `<button type="button" class="trace-link-chip" data-jump-pr="${lp.id}">PR #${lp.id} (${escapeHtml(lp.status)})</button>`).join("")}
            ${!linkedWis.length && !linkedPrs.length ? `<span style="font-size:12px;color:var(--text-secondary);">No linked PRs or child items yet. Linking a PR to #${wi.id} automatically adds it here!</span>` : ""}
          </div>
        </div>

        <div class="form-group">
          <label>Discussion (${(wi.comments || []).length})</label>
          ${(wi.comments || []).map((c) => `
            <div class="comment-box">
              <strong>${escapeHtml(c.author)}</strong> <span style="color:var(--text-muted);font-size:11px;">${escapeHtml(c.date)}</span>
              <div style="margin-top:3px;">${escapeHtml(c.text)}</div>
            </div>
          `).join("")}
          <input class="input" id="wiNewComment" placeholder="Add a team comment (e.g. Reviewed Acceptance Criteria, starting work now)..." />
        </div>
      `,
      `
        <button class="pill-btn" id="cancelWiBtn">Cancel</button>
        <button class="pill-btn primary" id="saveWiBtn">Save &amp; Close</button>
      `,
      true
    );

    document.querySelectorAll("[data-jump-wi]").forEach((b) => {
      b.addEventListener("click", () => openWorkItemModal(Number(b.dataset.jumpWi)));
    });
    document.querySelectorAll("[data-jump-pr]").forEach((b) => {
      b.addEventListener("click", () => {
        closeModal();
        state.activeSection = "repos";
        state.reposTab = "prs";
        saveState();
        render();
      });
    });

    document.getElementById("cancelWiBtn").addEventListener("click", closeModal);
    document.getElementById("saveWiBtn").addEventListener("click", () => {
      wi.title = document.getElementById("wiTitle").value.trim() || wi.title;
      wi.state = document.getElementById("wiState").value;
      wi.assignedTo = document.getElementById("wiAssigned").value.trim();
      wi.areaPath = document.getElementById("wiArea").value.trim();
      wi.iterationPath = document.getElementById("wiIter").value.trim();
      wi.priority = Number(document.getElementById("wiPrio").value);
      wi.severity = document.getElementById("wiSev").value;
      wi.description = document.getElementById("wiDesc").value;
      if (wi.type === "Bug") wi.reproSteps = document.getElementById("wiRepro").value;
      else wi.acceptanceCriteria = document.getElementById("wiAc").value;

      const newC = document.getElementById("wiNewComment").value.trim();
      if (newC) {
        wi.comments = wi.comments || [];
        wi.comments.push({ author: "You (Learner)", date: nowStamp(), text: newC });
      }
      if (wi.id === 101 && (wi.state !== "New" || newC)) {
        const first = !state.flags.movedOrCommentedStory;
        state.flags.movedOrCommentedStory = true;
        activeSpotlightSelector = null;
        if (first) showToast("Lesson 1 Complete! You inspected and updated Story #101.", "success");
      } else {
        showToast(`Saved Work Item #${wi.id}`, "success");
      }
      saveState();
      closeModal();
      render();
    });
  }

  function openNewWorkItemModal(type, prefill) {
    const pre = prefill || {};
    openModal(
      `Create New ${type}`,
      `
        <div class="form-group">
          <label>Title</label>
          <input class="input" id="newWiTitle" value="${escapeHtml(pre.title || "")}" placeholder="Short, clear summary of the ${escapeHtml(type.toLowerCase())}..." />
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Assigned To</label>
            <input class="input" id="newWiAssigned" value="${type === "Bug" ? "Marcus Berg (Backend)" : "You (Learner)"}" />
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="newWiPrio">
              <option value="1">P1 - Critical</option>
              <option value="2" selected>P2 - High</option>
              <option value="3">P3 - Medium</option>
            </select>
          </div>
          <div class="form-group">
            <label>Severity</label>
            <select id="newWiSev">
              <option value="1 - Critical" ${pre.severity === "1 - Critical" ? "selected" : ""}>1 - Critical</option>
              <option value="2 - High" ${!pre.severity || pre.severity === "2 - High" ? "selected" : ""}>2 - High</option>
              <option value="3 - Medium">3 - Medium</option>
            </select>
          </div>
          <div class="form-group">
            <label>Tags (comma separated)</label>
            <input class="input" id="newWiTags" value="${escapeHtml((pre.tags || ["QA"]).join(", "))}" />
          </div>
        </div>
        <div class="form-group">
          <label>${type === "Bug" ? "Repro Steps & Error Evidence" : "Description & Acceptance Criteria"}</label>
          <textarea rows="6" id="newWiBody">${escapeHtml(pre.reproSteps || "")}</textarea>
        </div>
      `,
      `
        <button class="pill-btn" id="cancelNewWiBtn">Cancel</button>
        <button class="pill-btn primary" id="createWiBtn">Create ${escapeHtml(type)}</button>
      `
    );

    document.getElementById("cancelNewWiBtn").addEventListener("click", closeModal);
    document.getElementById("createWiBtn").addEventListener("click", () => {
      const title = document.getElementById("newWiTitle").value.trim();
      if (!title) {
        showToast("Please enter a title first.", "warn");
        return;
      }
      const newId = state.nextWorkItemId++;
      const bodyVal = document.getElementById("newWiBody").value;
      state.workItems.unshift({
        id: newId,
        type,
        title,
        state: "New",
        assignedTo: document.getElementById("newWiAssigned").value.trim(),
        areaPath: "ShopFlow\\Checkout",
        iterationPath: "ShopFlow\\Sprint 12",
        priority: Number(document.getElementById("newWiPrio").value),
        severity: type === "Bug" ? document.getElementById("newWiSev").value : "",
        storyPoints: 2,
        tags: document.getElementById("newWiTags").value.split(",").map((t) => t.trim()).filter(Boolean),
        description: type === "Bug" ? "Logged during QA verification." : bodyVal,
        acceptanceCriteria: type === "Bug" ? "Fix verified and covered by automated regression test." : bodyVal,
        reproSteps: type === "Bug" ? bodyVal : "",
        linkedIds: pre.linkedIds || [],
        linkedPrIds: [],
        comments: []
      });

      let toastMsg = `Created ${type} #${newId} on Sprint Board!`;
      if (pre.source === "testrunner") {
        state.flags.loggedBugFromTestRunner = true;
        activeSpotlightSelector = null;
        toastMsg = `Lesson 2 Complete! Bug #${newId} created from Test Runner and added to Sprint Board.`;
      }
      if (pre.source === "pipeline") {
        state.flags.loggedBugFromPipeline = true;
        activeSpotlightSelector = null;
        toastMsg = `Lesson 6 Complete! Bug #${newId} logged with full stack trace & correlationId.`;
      }
      saveState();
      closeModal();
      showToast(toastMsg, "success");
      render();
    });
  }

  function openNewTestCaseModal() {
    openModal(
      "New Test Case",
      `
        <div class="form-group">
          <label>Test Case Title</label>
          <input class="input" id="tcTitle" placeholder="e.g. Verify empty postal code shows friendly inline message" />
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Automation Status</label>
            <select id="tcAuto">
              <option>Not Automated</option>
              <option>Planned</option>
              <option>Automated</option>
            </select>
          </div>
          <div class="form-group">
            <label>Priority</label>
            <select id="tcPrio"><option value="1">P1</option><option value="2" selected>P2</option><option value="3">P3</option></select>
          </div>
        </div>
        <div class="form-group">
          <label>Step 1 Action</label>
          <input class="input" id="tcStep1A" placeholder="Leave Postal Code empty and click Place Order" />
        </div>
        <div class="form-group">
          <label>Step 1 Expected Result</label>
          <input class="input" id="tcStep1E" placeholder="Form shows 'Postal code is required' without submitting" />
        </div>
      `,
      `
        <button class="pill-btn" id="cancelTcBtn">Cancel</button>
        <button class="pill-btn primary" id="saveTcBtn">Save Test Case</button>
      `
    );
    document.getElementById("cancelTcBtn").addEventListener("click", closeModal);
    document.getElementById("saveTcBtn").addEventListener("click", () => {
      const title = document.getElementById("tcTitle").value.trim();
      if (!title) return showToast("Enter a Test Case title.", "warn");
      const id = state.nextTestCaseId++;
      state.testCases.push({
        id,
        suiteId: state.selectedSuiteId,
        title,
        priority: Number(document.getElementById("tcPrio").value),
        assignedTo: "You (Learner)",
        automationStatus: document.getElementById("tcAuto").value,
        automatedTestName: "",
        outcome: "Active",
        steps: [
          {
            action: document.getElementById("tcStep1A").value.trim() || "Execute test action",
            expected: document.getElementById("tcStep1E").value.trim() || "Verify expected output"
          }
        ]
      });
      saveState();
      closeModal();
      showToast(`Created Test Case #${id}`, "success");
      render();
    });
  }

  function openTestCaseDetailsModal(tcId) {
    const tc = state.testCases.find((t) => t.id === tcId);
    if (!tc) return;
    openModal(
      `Test Case #${tc.id} — Details`,
      `
        <p style="font-weight:700;font-size:15px;margin-bottom:8px;">${escapeHtml(tc.title)}</p>
        <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">
          <span class="badge neutral">Priority P${tc.priority}</span>
          <span class="badge active">${escapeHtml(tc.automationStatus)}</span>
          <span class="badge ${tc.outcome.toLowerCase()}">${escapeHtml(tc.outcome)}</span>
        </div>
        ${tc.automatedTestName ? `<div style="margin-bottom:12px;font-size:12px;"><strong>Linked Automated Test:</strong> <code>${escapeHtml(tc.automatedTestName)}</code></div>` : ""}
        <table class="ado-table">
          <thead><tr><th>#</th><th>Action (What Tester Does)</th><th>Expected Result</th></tr></thead>
          <tbody>
            ${tc.steps.map((s, idx) => `
              <tr>
                <td><strong>${idx + 1}</strong></td>
                <td>${escapeHtml(s.action)}</td>
                <td>${escapeHtml(s.expected)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `,
      `
        <button class="pill-btn" id="closeTcDetBtn">Close</button>
        <button class="pill-btn primary" id="launchRunnerFromDetBtn">${ICONS.play} Run in Test Runner</button>
      `,
      true
    );
    document.getElementById("closeTcDetBtn").addEventListener("click", closeModal);
    document.getElementById("launchRunnerFromDetBtn").addEventListener("click", () => openTestRunnerModal(tc.id));
  }

  function openTestRunnerModal(tcId) {
    const tc = state.testCases.find((t) => t.id === tcId);
    if (!tc) return;
    const stepStatuses = tc.steps.map(() => "none");
    let failComment = "";

    function renderRunner() {
      const hasFail = stepStatuses.includes("fail");
      const allPass = stepStatuses.every((s) => s === "pass");

      openModal(
        `Azure Test Runner — Test Case #${tc.id}`,
        `
          <div style="margin-bottom:12px;">
            <strong>${escapeHtml(tc.title)}</strong>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Mark each step Pass or Fail. If a step fails, click <strong>Create Bug from Failure</strong> and Azure DevOps pre-fills the Bug report for you!</div>
          </div>
          ${tc.steps.map((s, idx) => `
            <div class="step-row ${stepStatuses[idx] === "pass" ? "step-pass" : stepStatuses[idx] === "fail" ? "step-fail" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div style="flex:1;min-width:220px;">
                  <strong>Step ${idx + 1}:</strong> ${escapeHtml(s.action)}
                  <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;"><em>Expected:</em> ${escapeHtml(s.expected)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;">
                  <button class="mini-btn" data-step-pass="${idx}" style="${stepStatuses[idx] === "pass" ? "background:var(--success);color:#fff;border-color:var(--success);" : ""}">Pass</button>
                  <button class="mini-btn" data-step-fail="${idx}" style="${stepStatuses[idx] === "fail" ? "background:var(--danger);color:#fff;border-color:var(--danger);" : ""}">Fail</button>
                </div>
              </div>
            </div>
          `).join("")}
          <div class="form-group" style="margin-top:10px;">
            <label>Observed Actual Result / Notes (Optional)</label>
            <textarea rows="2" id="runnerComment" placeholder="e.g. Step 3 returned HTTP 500 when Apartment was left blank.">${escapeHtml(failComment)}</textarea>
          </div>
        `,
        `
          <button class="pill-btn" id="cancelRunBtn">Cancel</button>
          ${hasFail ? `<button class="pill-btn danger" id="runnerBugBtn">+ Create Bug from Failure</button>` : ""}
          <button class="pill-btn primary" id="saveRunBtn">Save &amp; Close (${hasFail ? "Failed" : allPass ? "Passed" : "In Progress"})</button>
        `,
        true
      );

      document.getElementById("runnerComment").addEventListener("input", (e) => {
        failComment = e.target.value;
      });
      document.querySelectorAll("[data-step-pass]").forEach((b) => {
        b.addEventListener("click", () => {
          stepStatuses[Number(b.dataset.stepPass)] = "pass";
          renderRunner();
        });
      });
      document.querySelectorAll("[data-step-fail]").forEach((b) => {
        b.addEventListener("click", () => {
          stepStatuses[Number(b.dataset.stepFail)] = "fail";
          renderRunner();
        });
      });
      document.getElementById("cancelRunBtn").addEventListener("click", closeModal);

      const bugBtn = document.getElementById("runnerBugBtn");
      if (bugBtn) {
        bugBtn.addEventListener("click", () => {
          tc.outcome = "Failed";
          const repro = tc.steps.map((s, i) => `Step ${i + 1} [${stepStatuses[i].toUpperCase()}]: ${s.action}\nExpected: ${s.expected}`).join("\n\n") +
            `\n\nActual Result:\n${failComment || "Checkout returned HTTP 500 Internal Server Error when Apartment field was left blank."}`;
          saveState();
          openNewWorkItemModal("Bug", {
            title: `[Test Case #${tc.id}] ${tc.title} fails with HTTP 500`,
            severity: "2 - High",
            tags: ["Test-Runner", "Checkout"],
            reproSteps: repro,
            source: "testrunner",
            linkedIds: [101]
          });
        });
      }

      document.getElementById("saveRunBtn").addEventListener("click", () => {
        const outcome = hasFail ? "Failed" : allPass ? "Passed" : "Active";
        tc.outcome = outcome;
        state.testRuns.unshift({
          id: 303 + state.testRuns.length,
          title: `Manual Run — #${tc.id} ${tc.title.slice(0, 34)}`,
          type: "Manual",
          date: nowStamp(),
          passed: outcome === "Passed" ? 1 : 0,
          failed: outcome === "Failed" ? 1 : 0,
          total: 1,
          duration: "1m 10s"
        });
        saveState();
        closeModal();
        showToast(`Test Case #${tc.id} saved as ${outcome}`, "success");
        render();
      });
    }

    renderRunner();
  }

  function openNewBranchModal() {
    openModal(
      "Create New Git Branch",
      `
        <div class="form-group">
          <label>New Branch Name (no spaces)</label>
          <input class="input" id="branchNameInput" placeholder="e.g. feature/cart-free-shipping-banner" />
        </div>
        <div class="form-group">
          <label>Copy From (Base Branch)</label>
          <select id="branchBaseSelect">
            ${state.branches.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join("")}
          </select>
        </div>
      `,
      `
        <button class="pill-btn" id="cancelBrBtn">Cancel</button>
        <button class="pill-btn primary" id="createBrBtn">Create Branch</button>
      `
    );
    document.getElementById("cancelBrBtn").addEventListener("click", closeModal);
    document.getElementById("createBrBtn").addEventListener("click", () => {
      const name = document.getElementById("branchNameInput").value.trim().replace(/\s+/g, "-");
      const base = document.getElementById("branchBaseSelect").value;
      if (!name) return showToast("Enter a branch name.", "warn");
      if (state.branches.includes(name)) return showToast("Branch already exists.", "warn");
      state.branches.push(name);
      state.repoFiles[name] = Object.assign({}, state.repoFiles[base]);
      state.selectedBranch = name;
      state.reposTab = "files";
      saveState();
      closeModal();
      showToast(`Created branch ${name}`, "success");
      render();
    });
  }

  function openNewPrModal() {
    const featureBranches = state.branches.filter((b) => b !== "main");
    openModal(
      "New Pull Request",
      `
        <div class="form-grid">
          <div class="form-group">
            <label>Source Branch (Your Changes)</label>
            <select id="prSource">
              ${featureBranches.map((b) => `<option value="${escapeHtml(b)}" ${b === "feature/fix-optional-apartment" ? "selected" : ""}>${escapeHtml(b)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Target Branch (Protected)</label>
            <input class="input" value="main" disabled />
          </div>
        </div>
        <div class="form-group">
          <label>Pull Request Title</label>
          <input class="input" id="prTitle" value="Fix null-safe optional apartment mapping in Checkout (#101)" />
        </div>
        <div class="form-group">
          <label>Link Work Item (Required by Branch Policy)</label>
          <select id="prLinkWi">
            ${state.workItems.map((w) => `<option value="${w.id}" ${w.id === 101 ? "selected" : ""}>#${w.id} [${escapeHtml(w.type)}] ${escapeHtml(w.title.slice(0, 52))}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea rows="3" id="prDesc">Handled missing or null apartment field safely in src/checkoutMapper.ts so customers without an apartment number can check out without HTTP 500 errors.</textarea>
        </div>
      `,
      `
        <button class="pill-btn" id="cancelPrBtn">Cancel</button>
        <button class="pill-btn primary" id="submitPrBtn">Create Pull Request</button>
      `
    );
    document.getElementById("cancelPrBtn").addEventListener("click", closeModal);
    document.getElementById("submitPrBtn").addEventListener("click", () => {
      const id = state.nextPrId++;
      const src = document.getElementById("prSource").value;
      const mainFiles = state.repoFiles.main || {};
      const srcFiles = state.repoFiles[src] || {};
      const changed = Object.keys(srcFiles).filter((f) => srcFiles[f] !== mainFiles[f]);

      state.pullRequests.unshift({
        id,
        title: document.getElementById("prTitle").value.trim() || `Merge ${src}`,
        sourceBranch: src,
        targetBranch: "main",
        author: "You (Learner)",
        status: "Active",
        description: document.getElementById("prDesc").value,
        linkedWorkItemIds: [Number(document.getElementById("prLinkWi").value)],
        buildCheck: "Passed",
        approved: false,
        comments: [],
        changedFiles: changed.length ? changed : ["src/checkoutMapper.ts"]
      });
      state.activeSection = "repos";
      state.reposTab = "prs";
      activeSpotlightSelector = `[data-approve-pr='${id}']`;
      saveState();
      closeModal();
      showToast(`Created Pull Request #${id}! Review the Diff, click Approve, then Squash Merge.`, "success");
      render();
    });
  }

  function openAddVariableModal() {
    openModal(
      "Add Variable to ShopFlow-Secrets",
      `
        <div class="form-group">
          <label>Variable Name (UPPER_SNAKE_CASE)</label>
          <input class="input" id="varNameInput" placeholder="e.g. SLACK_ALERT_WEBHOOK" />
        </div>
        <div class="form-group">
          <label>Value</label>
          <input class="input" id="varValInput" placeholder="Enter value..." />
        </div>
        <div class="form-group">
          <label>Purpose Note</label>
          <input class="input" id="varNoteInput" placeholder="What does the pipeline use this for?" />
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
          <input type="checkbox" id="varSecretCheck" checked />
          <strong>Keep this value secret (Mask as ******** in all logs)</strong>
        </label>
      `,
      `
        <button class="pill-btn" id="cancelVarBtn">Cancel</button>
        <button class="pill-btn primary" id="saveVarBtn">Save Variable</button>
      `
    );
    document.getElementById("cancelVarBtn").addEventListener("click", closeModal);
    document.getElementById("saveVarBtn").addEventListener("click", () => {
      const name = document.getElementById("varNameInput").value.trim().toUpperCase().replace(/\s+/g, "_");
      const value = document.getElementById("varValInput").value.trim();
      const note = document.getElementById("varNoteInput").value.trim() || "Custom sandbox variable";
      const isSecret = document.getElementById("varSecretCheck").checked;
      if (!name || !value) return showToast("Enter both a variable name and value.", "warn");
      const targetGroup = state.variableGroups.find((g) => g.id === (isSecret ? "vg-secrets" : "vg-config"));
      targetGroup.variables.push({ name, value, isSecret, note });
      saveState();
      closeModal();
      showToast(`Saved $(${name}) safely in ${targetGroup.name}!`, "success");
      render();
    });
  }

  function openRunPipelineModal() {
    openModal(
      "Run Pipeline — ShopFlow-CI-CD",
      `
        <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">
          ${isMainFixed()
            ? "Notice: Because your null-safe fix has been merged into <code>main</code>, running Full Regression on <code>main</code> will now PASS all green!"
            : "Notice: The checkout bug is still unmerged on <code>main</code>, so Full Regression on <code>main</code> will catch it and fail (unless you fixed & merged it first, or run against your fixed feature branch!)."
          }
        </p>
        <div class="form-group">
          <label>Branch to Build &amp; Test</label>
          <select id="runPipeBranch">
            ${state.branches.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)} ${isBranchFixed(b) ? "(Contains Fix)" : "(Has Checkout Bug)"}</option>`).join("")}
          </select>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label>Target Environment</label>
            <select id="runPipeEnv">
              <option value="STAGING">STAGING (https://staging.shopflow.demo)</option>
              <option value="TEST">TEST (https://test.shopflow.demo)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Playwright Suite</label>
            <select id="runPipeSuite">
              <option value="Full Regression">Full Regression (Tests optional apartment checkout)</option>
              <option value="Smoke">Smoke Suite (Fast core checks only)</option>
            </select>
          </div>
        </div>
      `,
      `
        <button class="pill-btn" id="cancelPipeBtn">Cancel</button>
        <button class="pill-btn primary" id="startPipeBtn">${ICONS.play} Run Pipeline</button>
      `
    );

    document.getElementById("cancelPipeBtn").addEventListener("click", closeModal);
    document.getElementById("startPipeBtn").addEventListener("click", () => {
      const branch = document.getElementById("runPipeBranch").value;
      const env = document.getElementById("runPipeEnv").value;
      const suite = document.getElementById("runPipeSuite").value;
      closeModal();
      executeSimulatedPipeline(branch, env, suite);
    });
  }

  function executeSimulatedPipeline(branch, env, suite) {
    const runId = state.nextPipelineRunId++;
    const fixedOnBranch = isBranchFixed(branch);
    const willFail = suite === "Full Regression" && !fixedOnBranch;

    const newRun = {
      id: runId,
      pipelineName: "ShopFlow-CI-CD",
      branch,
      commitMsg: `Manual Run (${suite} on ${env})`,
      trigger: "Manual",
      status: "Running",
      startedAt: nowStamp(),
      duration: "Running...",
      env,
      suite,
      stages: [
        { name: "1. Install & Type Check", status: "Running", duration: "...", logs: "Allocating Microsoft-hosted agent (ubuntu-latest)...\nRunning npm ci..." },
        { name: "2. Playwright E2E & API", status: "Active", duration: "Pending", logs: "Waiting for Stage 1..." },
        { name: "3. Publish JUnit & Artifacts", status: "Active", duration: "Pending", logs: "Waiting for Stage 2..." }
      ],
      testResults: []
    };

    state.pipelineRuns.unshift(newRun);
    state.activeSection = "pipelines";
    state.pipelinesTab = "runDetail";
    state.selectedPipelineRunId = runId;
    state.selectedStageIndex = 0;
    render();
    showToast(`Triggered Pipeline Run #${runId} on ${branch}...`);

    setTimeout(() => {
      newRun.stages[0].status = "Succeeded";
      newRun.stages[0].duration = "26s";
      newRun.stages[0].logs = `NodeTool@0 -> Node.js v20.18.0\nnpm ci -> installed 142 packages\nnpx tsc --noEmit -> PASS (0 TypeScript errors).`;
      newRun.stages[1].status = "Running";
      newRun.stages[1].logs = `Injecting masked secrets from ShopFlow-Secrets...\nLaunching Playwright Chromium workers against ${env}...`;
      state.selectedStageIndex = 1;
      render();
    }, 1100);

    setTimeout(() => {
      newRun.stages[1].status = willFail ? "Failed" : "Succeeded";
      newRun.stages[1].duration = willFail ? "1m 32s" : "1m 14s";
      newRun.stages[1].logs = willFail
        ? `Running 4 tests using 4 workers (ENV=${env})\n  PASS  customer signs in and adds item to cart (2.9s)\n  PASS  applies WELCOME10 discount code (1.3s)\n  PASS  checkout with apartment number succeeds (2.1s)\n  FAIL  checkout without optional apartment does not return HTTP 500 (1.7s)\n##[error]1 failed, 3 passed. Exit code 1.`
        : `Running ${suite === "Smoke" ? 3 : 4} tests using 4 workers (ENV=${env})\n  PASS  customer signs in and adds item to cart (2.8s)\n  PASS  applies WELCOME10 discount code (1.2s)\n  PASS  checkout with apartment number succeeds (2.0s)${suite === "Full Regression" ? "\n  PASS  checkout without optional apartment does not return HTTP 500 (1.5s)" : ""}\nPASS: All automated tests succeeded!`;

      newRun.stages[2].status = "Succeeded";
      newRun.stages[2].duration = "11s";
      newRun.stages[2].logs = `Task PublishTestResults@2 (condition: succeededOrFailed())\nParsed JUnit XML and published to Tests tab.\nUploaded artifact 'playwright-html-report'${!willFail ? " and 'shopflow-web-bundle'" : ""}.`;

      newRun.status = willFail ? "Failed" : "Succeeded";
      newRun.duration = willFail ? "2m 09s" : "1m 51s";

      newRun.testResults = willFail
        ? [
            { name: "customer signs in and adds item to cart", file: "tests/auth-cart.spec.ts:4", status: "Passed", duration: "2.9s", error: "", stackTrace: "", plainBreakdown: [] },
            {
              name: "checkout without optional apartment does not return HTTP 500",
              file: "tests/checkout.spec.ts:19",
              status: "Failed",
              duration: "1.7s",
              error: "Expected HTTP status 201 (Created), but server returned 500 (Internal Server Error)",
              stackTrace: `Expected: 201\nReceived: 500\n\n{"error":"TypeError","message":"Cannot read properties of undefined (reading 'trim') at src/checkoutMapper.ts:19","correlationId":"corr-shop-${runId}-b4e9"}\n    at tests/checkout.spec.ts:28:26`,
              plainBreakdown: [
                "Branch '" + branch + "' still has the unfixed checkoutMapper.ts bug.",
                "Fix it on your feature branch and Squash Merge into main, then re-run to watch this turn GREEN!"
              ]
            },
            { name: "applies WELCOME10 discount code", file: "tests/auth-cart.spec.ts:12", status: "Passed", duration: "1.3s", error: "", stackTrace: "", plainBreakdown: [] },
            { name: "checkout with apartment number succeeds", file: "tests/checkout.spec.ts:4", status: "Passed", duration: "2.1s", error: "", stackTrace: "", plainBreakdown: [] }
          ]
        : [
            { name: "customer signs in and adds item to cart", file: "tests/auth-cart.spec.ts:4", status: "Passed", duration: "2.8s", error: "", stackTrace: "", plainBreakdown: [] },
            { name: "applies WELCOME10 discount code", file: "tests/auth-cart.spec.ts:12", status: "Passed", duration: "1.2s", error: "", stackTrace: "", plainBreakdown: [] },
            { name: "checkout with apartment number succeeds", file: "tests/checkout.spec.ts:4", status: "Passed", duration: "2.0s", error: "", stackTrace: "", plainBreakdown: [] },
            ...(suite === "Full Regression" ? [{ name: "checkout without optional apartment does not return HTTP 500", file: "tests/checkout.spec.ts:19", status: "Passed", duration: "1.5s", error: "", stackTrace: "", plainBreakdown: [] }] : [])
          ];

      if (!willFail) {
        const tc202 = state.testCases.find((t) => t.id === 202);
        if (tc202 && suite === "Full Regression") tc202.outcome = "Passed";
        state.artifacts.unshift({
          id: "art-" + runId,
          name: "shopflow-web-bundle",
          version: `1.4.2-build.${runId}`,
          type: "Build Package (ZIP)",
          size: "14.7 MB",
          sourceRunId: runId,
          createdAt: nowStamp(),
          contents: [
            "dist/index.html (4.2 KB)",
            "dist/assets/checkout.fixed.js (69 KB)",
            `manifest.json (branch: ${branch}, tests: ALL PASSED)`
          ]
        });
      }

      state.selectedPipelineTestIdx = willFail ? 1 : 0;
      saveState();
      showToast(`Pipeline #${runId} finished: ${newRun.status}!`, willFail ? "warn" : "success");
      render();
    }, 2400);
  }

  /* ==================== GLOSSARY & MASTERY QUIZ MODAL ==================== */
  function openGlossaryModal(initialTab) {
    let activeTab = initialTab || "glossary";
    let searchTerm = "";

    function renderGlossaryContent() {
      const termKeys = Object.keys(DATA.TERMS).filter((k) => {
        if (!searchTerm) return true;
        const q = searchTerm.toLowerCase();
        const t = DATA.TERMS[k];
        return k.toLowerCase().includes(q) || t.plain.toLowerCase().includes(q) || t.analogy.toLowerCase().includes(q);
      });

      const answeredCount = Object.keys(state.quizAnswers).length;
      const correctCount = DATA.QUIZ_QUESTIONS.filter((q) => state.quizAnswers[q.id] === q.correctIndex).length;

      const bodyHtml = `
        <div class="tabs">
          <div class="tab ${activeTab === "glossary" ? "active" : ""}" data-gtab="glossary">Plain-English Dictionary (${Object.keys(DATA.TERMS).length} Terms)</div>
          <div class="tab ${activeTab === "quiz" ? "active" : ""}" data-gtab="quiz">Quick Mastery Quiz (${correctCount}/${DATA.QUIZ_QUESTIONS.length} Correct)</div>
        </div>

        ${activeTab === "glossary" ? `
          <div class="form-group">
            <input class="input" id="glossaryFilterInput" value="${escapeHtml(searchTerm)}" placeholder="Filter terms (e.g. Branch, YAML, Rollback, Sprint, Secret)..." />
          </div>
          ${termKeys.map((key) => {
            const t = DATA.TERMS[key];
            return `
              <div class="glossary-card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <h4>${escapeHtml(key)}</h4>
                  <button class="mini-btn" data-glossary-jump="${escapeHtml(t.hub)}">See in ${escapeHtml(t.hub)} -&gt;</button>
                </div>
                <div style="font-size:12.5px;margin-bottom:5px;"><strong>Plain English:</strong> ${escapeHtml(t.plain)}</div>
                <div class="glossary-analogy"><strong>Everyday Analogy:</strong> ${escapeHtml(t.analogy)}</div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:5px;"><strong>On the job:</strong> ${escapeHtml(t.realJob)}</div>
              </div>
            `;
          }).join("")}
        ` : `
          <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:5px;">
              <strong>Mastery Check Progress</strong>
              <span>${answeredCount}/${DATA.QUIZ_QUESTIONS.length} Answered &middot; ${correctCount} Correct</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${Math.round((answeredCount / DATA.QUIZ_QUESTIONS.length) * 100)}%"></div></div>
          </div>
          ${DATA.QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = state.quizAnswers[q.id];
            const isAnswered = chosen !== undefined;
            return `
              <div class="quiz-card">
                <div style="font-weight:700;font-size:13.5px;">${idx + 1}. ${escapeHtml(q.question)}</div>
                <div class="quiz-options">
                  ${q.options.map((opt, oIdx) => {
                    let cls = "";
                    if (isAnswered) {
                      if (oIdx === q.correctIndex) cls = "correct";
                      else if (oIdx === chosen) cls = "wrong";
                    }
                    return `<button type="button" class="quiz-option ${cls}" data-quiz-q="${q.id}" data-quiz-opt="${oIdx}">${escapeHtml(opt)}</button>`;
                  }).join("")}
                </div>
                ${isAnswered ? `
                  <div class="quiz-explain">
                    <strong>${chosen === q.correctIndex ? "Correct!" : "Not quite — here is why:"}</strong> ${escapeHtml(q.explanation)}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}
        `}
      `;

      openModal(
        "Plain-English Azure DevOps Dictionary & Mastery Quiz",
        bodyHtml,
        `
          ${activeTab === "quiz" && answeredCount > 0 ? `<button class="pill-btn" id="resetQuizBtn">Retry Quiz</button>` : ""}
          <button class="pill-btn primary" id="closeGlossaryModalBtn">Done</button>
        `,
        true
      );

      document.querySelectorAll("[data-gtab]").forEach((t) => {
        t.addEventListener("click", () => {
          activeTab = t.dataset.gtab;
          renderGlossaryContent();
        });
      });

      const filterEl = document.getElementById("glossaryFilterInput");
      if (filterEl) {
        filterEl.addEventListener("input", (e) => {
          searchTerm = e.target.value;
          renderGlossaryContent();
          const refreshed = document.getElementById("glossaryFilterInput");
          if (refreshed) {
            refreshed.focus();
            refreshed.setSelectionRange(searchTerm.length, searchTerm.length);
          }
        });
      }

      document.querySelectorAll("[data-glossary-jump]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.activeSection = btn.dataset.glossaryJump;
          saveState();
          closeModal();
          render();
        });
      });

      document.querySelectorAll("[data-quiz-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qId = btn.dataset.quizQ;
          const optIdx = Number(btn.dataset.quizOpt);
          state.quizAnswers[qId] = optIdx;
          if (Object.keys(state.quizAnswers).length >= DATA.QUIZ_QUESTIONS.length) {
            const first = !state.flags.completedQuiz;
            state.flags.completedQuiz = true;
            activeSpotlightSelector = null;
            if (first) showToast("Lesson 8 Complete! You finished the Azure DevOps Mastery Quiz.", "success");
          }
          saveState();
          render();
          renderGlossaryContent();
        });
      });

      const resetQBtn = document.getElementById("resetQuizBtn");
      if (resetQBtn) {
        resetQBtn.addEventListener("click", () => {
          state.quizAnswers = {};
          saveState();
          renderGlossaryContent();
        });
      }

      document.getElementById("closeGlossaryModalBtn").addEventListener("click", closeModal);
    }

    renderGlossaryContent();
  }

  /* ==================== TERM EXPLAINER POPOVER ==================== */
  function bindTermTips() {
    document.querySelectorAll(".term-tip-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const key = btn.dataset.term;
        const t = DATA.TERMS[key];
        if (!t) return;

        const pop = document.getElementById("termPopover");
        document.getElementById("termPopoverTitle").textContent = key;
        document.getElementById("termPopoverBody").innerHTML = `
          <div><strong>Plain English:</strong> ${escapeHtml(t.plain)}</div>
          <div class="term-popover-analogy"><strong>Analogy:</strong> ${escapeHtml(t.analogy)}</div>
          <div style="color:var(--text-secondary);"><strong>Real Job Tip:</strong> ${escapeHtml(t.realJob)}</div>
        `;
        pop.classList.add("open");
        pop.setAttribute("aria-hidden", "false");

        const rect = btn.getBoundingClientRect();
        const popW = 340;
        const left = Math.min(window.innerWidth - popW - 12, Math.max(12, rect.left - 20));
        const top = rect.bottom + 8 + 200 > window.innerHeight ? Math.max(54, rect.top - 210) : rect.bottom + 8;
        pop.style.left = left + "px";
        pop.style.top = top + "px";
      });
    });
  }

  function closeTermPopover() {
    const pop = document.getElementById("termPopover");
    pop.classList.remove("open");
    pop.setAttribute("aria-hidden", "true");
  }

  /* ==================== GLOBAL SEARCH ==================== */
  function setupGlobalSearch() {
    const input = document.getElementById("globalSearchInput");
    const drop = document.getElementById("searchDropdown");

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        drop.classList.remove("open");
        drop.innerHTML = "";
        return;
      }

      const hits = [];
      state.workItems.forEach((w) => {
        if (`#${w.id} ${w.title} ${w.type}`.toLowerCase().includes(q)) {
          hits.push({ type: w.type, label: `#${w.id} ${w.title}`, action: () => openWorkItemModal(w.id) });
        }
      });
      Object.keys(state.repoFiles.main).forEach((f) => {
        if (f.toLowerCase().includes(q)) {
          hits.push({
            type: "File",
            label: f,
            action: () => {
              state.activeSection = "repos";
              state.reposTab = "files";
              state.selectedFile = f;
              saveState();
              render();
            }
          });
        }
      });
      state.pullRequests.forEach((pr) => {
        if (`pr #${pr.id} ${pr.title}`.toLowerCase().includes(q)) {
          hits.push({
            type: "PR",
            label: `PR #${pr.id}: ${pr.title}`,
            action: () => {
              state.activeSection = "repos";
              state.reposTab = "prs";
              saveState();
              render();
            }
          });
        }
      });
      state.pipelineRuns.forEach((r) => {
        if (`#${r.id} ${r.commitMsg} ${r.status}`.toLowerCase().includes(q)) {
          hits.push({
            type: "Pipeline",
            label: `Run #${r.id} (${r.status}) — ${r.commitMsg}`,
            action: () => {
              state.activeSection = "pipelines";
              state.pipelinesTab = "runDetail";
              state.selectedPipelineRunId = r.id;
              saveState();
              render();
            }
          });
        }
      });
      Object.keys(DATA.TERMS).forEach((k) => {
        if (k.toLowerCase().includes(q)) {
          hits.push({
            type: "Term",
            label: `${k} — ${DATA.TERMS[k].plain.slice(0, 48)}...`,
            action: () => openGlossaryModal("glossary")
          });
        }
      });

      if (!hits.length) {
        drop.innerHTML = `<div class="search-result-item" style="color:var(--text-secondary);cursor:default;">No matching work items, files, runs, or terms.</div>`;
      } else {
        drop.innerHTML = hits.slice(0, 8).map((h, i) => `
          <div class="search-result-item" data-search-hit="${i}">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(h.label)}</span>
            <span class="search-result-type">${escapeHtml(h.type)}</span>
          </div>
        `).join("");
        drop.querySelectorAll("[data-search-hit]").forEach((el) => {
          el.addEventListener("click", () => {
            const hit = hits[Number(el.dataset.searchHit)];
            drop.classList.remove("open");
            input.value = "";
            if (hit) hit.action();
          });
        });
      }
      drop.classList.add("open");
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#globalSearchWrap")) {
        drop.classList.remove("open");
      }
      if (!e.target.closest("#termPopover") && !e.target.closest(".term-tip-btn")) {
        closeTermPopover();
      }
    });
  }

  /* ==================== GLOBAL EVENT LISTENERS ==================== */
  document.getElementById("logoHomeBtn").addEventListener("click", () => {
    state.activeSection = "overview";
    state.overviewTab = "summary";
    saveState();
    render();
  });

  document.getElementById("crumbOrg").addEventListener("click", () => {
    state.activeSection = "overview";
    saveState();
    render();
  });

  document.getElementById("crumbProj").addEventListener("click", () => {
    state.activeSection = "overview";
    saveState();
    render();
  });

  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("mobile-open");
    document.getElementById("sidebarScrim").classList.toggle("open");
  });

  document.getElementById("sidebarScrim").addEventListener("click", closeMobileSidebar);

  document.getElementById("toggleCoachModeBtn").addEventListener("click", () => {
    state.coachMode = !state.coachMode;
    if (!state.coachMode) activeSpotlightSelector = null;
    saveState();
    render();
    showToast(state.coachMode ? "Beginner Coach Mode ON (tips & guided bar active)." : "Coach Mode OFF (pure Azure DevOps interface).");
  });

  document.getElementById("toggleMissionsBtn").addEventListener("click", () => {
    document.getElementById("missionsDrawer").classList.toggle("open");
  });

  document.getElementById("closeMissionsBtn").addEventListener("click", () => {
    document.getElementById("missionsDrawer").classList.remove("open");
  });

  document.getElementById("openGlossaryBtn").addEventListener("click", () => openGlossaryModal("glossary"));

  document.getElementById("toggleThemeBtn").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveState();
    render();
  });

  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });

  document.getElementById("closeTermPopoverBtn").addEventListener("click", closeTermPopover);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeTermPopover();
      document.getElementById("missionsDrawer").classList.remove("open");
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      const s = document.getElementById("globalSearchInput");
      if (s) s.focus();
    }
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "azure-devops-sandbox-session.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Sandbox session exported to JSON!", "success");
  });

  document.getElementById("importJsonBtn").addEventListener("click", () => {
    document.getElementById("jsonFileInput").click();
  });

  document.getElementById("jsonFileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.workItems)) throw new Error("Invalid file");
        state = parsed;
        saveState();
        render();
        showToast("Sandbox session loaded!", "success");
      } catch (err) {
        showToast("Invalid JSON session file.", "warn");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  document.getElementById("replayIntroBtn").addEventListener("click", openWelcomeIntroModal);

  document.getElementById("resetSimBtn").addEventListener("click", () => {
    if (!confirm("Reset the entire Azure DevOps Sandbox back to Sprint 12 starting state?")) return;
    state = DATA.createInitialState();
    state.introSeen = true;
    activeSpotlightSelector = null;
    saveState();
    render();
    showToast("Sandbox reset to fresh starting state.");
  });

  setupGlobalSearch();
  render();

  if (!state.introSeen) {
    openWelcomeIntroModal();
  }
})();
