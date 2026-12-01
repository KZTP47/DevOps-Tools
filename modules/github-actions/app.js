(function () {
  "use strict";

  const { escapeHtml, nowStamp, computeLineDiff, formatLogsHtml } = window.SandboxCore;

  const TERMS = {
    "Workflow": {
      plain: "An automated checklist saved as a YAML file inside `.github/workflows/` that tells GitHub what to build, test, or deploy.",
      analogy: "Like a smart home routine: 'When the front door opens, turn on the hall light and check the lock.'",
      realJob: "Most repos have a `ci.yml` workflow for tests and a `deploy.yml` workflow for releasing new versions."
    },
    "Trigger (on:)": {
      plain: "The event that wakes up a GitHub Actions workflow — like pushing code (`push`), opening a Pull Request (`pull_request`), or clicking a manual button (`workflow_dispatch`).",
      analogy: "Like the doorbell button that tells you someone is at the door.",
      realJob: "Running CI on `pull_request` lets teams see green checks BEFORE merging code into `main`."
    },
    "Runner": {
      plain: "A fresh cloud computer (like `ubuntu-latest`, `windows-latest`, or `macos-latest`) provided by GitHub to run your job steps.",
      analogy: "Like renting a clean desk in a coworking space for 2 minutes, finishing your work, and leaving it spotless.",
      realJob: "Because every run starts on a brand-new runner, you know the app truly works and doesn't just depend on one developer's laptop."
    },
    "Action (uses:)": {
      plain: "A reusable pre-built building block from the GitHub Marketplace (like `actions/checkout@v4` or `actions/setup-node@v4`) so you don't write everything from scratch.",
      analogy: "Like using a ready-made Lego brick instead of molding plastic yourself.",
      realJob: "Almost every GitHub workflow starts with `uses: actions/checkout@v4` so the runner can download your repo files."
    },
    "Matrix Strategy": {
      plain: "A clever shortcut (`strategy: matrix:`) that automatically runs the same tests across multiple versions or operating systems in parallel (for example Node 18 and Node 20).",
      analogy: "Like baking the same cake recipe in two different ovens at once to prove it works in both.",
      realJob: "Open-source libraries and QA teams use matrix builds to test across Node/Python versions and Chrome/Firefox/WebKit simultaneously."
    },
    "Repository Secret": {
      plain: "An encrypted password, token, or API key stored under Settings > Secrets and read inside YAML using `${{ secrets.MY_KEY }}`.",
      analogy: "Like a locked safety deposit box — the robot can use the key inside, but nobody can read it out loud in the logs.",
      realJob: "GitHub automatically masks secret values as `***` if a script accidentally tries to print them."
    },
    "Status Check": {
      plain: "The green checkmark or red X that GitHub Actions automatically stamps onto a Pull Request to show whether tests passed.",
      analogy: "Like a teacher's green stamp on homework before it can be hung on the classroom wall.",
      realJob: "With Branch Protection enabled, GitHub physically disables the Merge button until all required Status Checks turn green."
    },
    "Artifact": {
      plain: "A file or folder saved by a workflow (`actions/upload-artifact@v4`) — like test reports, screenshots, or compiled website bundles — so you can download it later.",
      analogy: "Like keeping a printed receipt after the automated checkout machine finishes.",
      realJob: "Adding `if: always()` ensures failure screenshots still get uploaded even when a test turns red."
    },
    "workflow_dispatch": {
      plain: "A special trigger in YAML that adds a clickable 'Run workflow' button right inside the GitHub Actions UI.",
      analogy: "Like adding a manual 'Start Wash' button to a washing machine that normally runs on a timer.",
      realJob: "Super helpful for triggering staging deployments, smoke tests, or one-off database maintenance safely."
    }
  };

  const YAML_BLOCKS = [
    {
      id: "on",
      label: "1. Triggers (`on:`) — When does this workflow start?",
      code: `name: CI - Build & Test

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        default: 'staging'`,
      plain: "Starts this workflow automatically whenever code is pushed to `main`, whenever someone opens or updates a Pull Request to `main`, OR when you click the manual 'Run workflow' button (`workflow_dispatch`).",
      analogy: "Three ways to start the coffee maker: automatic morning timer, button press, or voice command.",
      why: "Testing every Pull Request catches bugs BEFORE they ever touch `main`."
    },
    {
      id: "lint",
      label: "2. Job 1 (`lint-and-build`) — Fast spell-check on Ubuntu",
      code: `jobs:
  lint-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Download repo files
        uses: actions/checkout@v4
      - name: Install Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Install dependencies & lint
        run: |
          npm ci
          npm run lint`,
      plain: "Spins up a fresh Linux computer (`ubuntu-latest`), downloads your repository code (`actions/checkout@v4`), installs Node.js, and runs a quick code quality check.",
      analogy: "Checking spelling in 15 seconds before running a full rehearsal.",
      why: "`actions/checkout@v4` is almost always Step 1 — without it, the runner has an empty folder!"
    },
    {
      id: "matrix",
      label: "3. Job 2 (`test`) — Matrix testing across Node 18 & Node 20",
      code: `  test:
    needs: lint-and-build
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18, 20]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node-version }}
      - run: npm ci
      - name: Run automated discount & checkout tests
        run: npm test
        env:
          API_KEY: \${{ secrets.API_SECRET_KEY }}`,
      plain: "Waits until `lint-and-build` succeeds (`needs:`), then runs `npm test` twice in parallel — once on Node 18 and once on Node 20 — while safely injecting the secret `API_SECRET_KEY`.",
      analogy: "Testing a bike on both rain tires and dry tires at the exact same time.",
      why: "Matrix builds prove your app works across different runtime versions without duplicating YAML code."
    },
    {
      id: "artifact",
      label: "4. Upload Artifact (`if: always()`) — Keep reports even on failure!",
      code: `      - name: Upload HTML Test Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-report-node-\${{ matrix.node-version }}
          path: reports/test-report.html`,
      plain: "Saves the HTML test report as a downloadable Artifact in GitHub Actions — and `if: always()` guarantees it STILL saves the report even if a test fails!",
      analogy: "Keeping the dashcam recording even if the test car bumps a cone.",
      why: "Without `if: always()`, GitHub skips uploading the report right when you need it most!"
    }
  ];

  const QUIZ = [
    {
      id: "gh1",
      question: "Where must GitHub Actions YAML workflow files be saved in a repository?",
      options: [
        "Inside `.github/workflows/` (for example `.github/workflows/ci.yml`).",
        "Inside the user's Desktop folder.",
        "Inside `README.md`."
      ],
      correctIndex: 0,
      explanation: "GitHub automatically looks inside `.github/workflows/` for `.yml` or `.yaml` files and turns them into live Actions workflows."
    },
    {
      id: "gh2",
      question: "What does `uses: actions/checkout@v4` do as the first step in almost every job?",
      options: [
        "It buys items in an online shopping cart.",
        "It downloads your repository's code onto the fresh cloud Runner so later steps can test it.",
        "It deletes old Git branches."
      ],
      correctIndex: 1,
      explanation: "A brand-new GitHub Runner starts completely empty. `actions/checkout@v4` fetches your repository files into the runner workspace."
    },
    {
      id: "gh3",
      question: "Why do teams add `if: always()` to the `actions/upload-artifact@v4` step for test reports?",
      options: [
        "So failure logs and HTML test reports STILL upload even when the test step fails.",
        "So the workflow runs forever in an infinite loop.",
        "So passwords are printed in plain text."
      ],
      correctIndex: 0,
      explanation: "By default, GitHub stops running later steps after a failure. `if: always()` ensures test reports and screenshots are still uploaded for debugging."
    },
    {
      id: "gh4",
      question: "What is the purpose of a Matrix Strategy (`strategy: matrix: node-version: [18, 20]`)?",
      options: [
        "To hide files from teammates.",
        "To run the same job automatically across multiple versions or operating systems in parallel.",
        "To disable automated testing on Pull Requests."
      ],
      correctIndex: 1,
      explanation: "Matrix builds save copy-pasting YAML by automatically creating one parallel job per combination (Node 18, Node 20, etc.)."
    },
    {
      id: "gh5",
      question: "How do you safely pass a secret token into a GitHub Actions workflow?",
      options: [
        "Write the real password directly inside `.github/workflows/ci.yml`.",
        "Store it in Repository Settings > Secrets and reference it as `${{ secrets.TOKEN_NAME }}`.",
        "Paste it into a public Pull Request comment."
      ],
      correctIndex: 1,
      explanation: "Repository Secrets are encrypted and automatically masked as `***` in workflow logs so credentials never leak into Git history."
    }
  ];

  const BUGGY_DISCOUNT_JS = `// src/discount.js
// Calculates a 10% welcome discount for customers typing WELCOME10.

export function applyDiscount(subtotal, promoCode) {
  if (!promoCode) return subtotal;

  // BUG: Only checks exact uppercase! Lowercase "welcome10" fails!
  // Change promoCode === "WELCOME10" to normalize with trim() and toUpperCase()
  if (promoCode === "WELCOME10") {
    return Math.round(subtotal * 0.9 * 100) / 100;
  }

  return subtotal;
}`;

  const FIXED_DISCOUNT_JS = `// src/discount.js
// Calculates a 10% welcome discount for customers typing WELCOME10.

export function applyDiscount(subtotal, promoCode) {
  if (!promoCode) return subtotal;

  // FIXED: Safely ignore extra spaces and lowercase letters!
  if (promoCode.trim().toUpperCase() === "WELCOME10") {
    return Math.round(subtotal * 0.9 * 100) / 100;
  }

  return subtotal;
}`;

  const TEST_DISCOUNT_JS = `// tests/discount.test.js
import { applyDiscount } from '../src/discount.js';

test('WELCOME10 uppercase gives 10% off', () => {
  expect(applyDiscount(100, 'WELCOME10')).toBe(90);
});

test('welcome10 lowercase ALSO gives 10% off', () => {
  expect(applyDiscount(100, 'welcome10')).toBe(90);
});`;

  function hasDiscountFix(code) {
    const active = (code || "").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    return active.includes("toUpperCase()") || active.includes("toLowerCase()");
  }

  function createInitialState() {
    return {
      theme: "light",
      coachMode: true,
      introSeen: false,
      activeTab: "actions", // code | prs | actions | settings
      actionsSub: "runs", // runs | runDetail | yaml
      selectedRunId: 42,
      selectedJobIdx: 1,
      expandedStepIdx: 3,
      selectedYamlId: "on",
      yamlRead: [],
      selectedBranch: "main",
      selectedFile: "src/discount.js",
      nextRunId: 43,
      nextPrId: 12,
      quizAnswers: {},
      flags: {
        inspectedFailedRun: false,
        decodedYaml: false,
        inspectedSecrets: false,
        committedFix: false,
        mergedPr: false,
        ranManualWorkflow: false,
        completedQuiz: false
      },
      branches: ["main", "feature/fix-discount-case"],
      files: {
        main: {
          "src/discount.js": BUGGY_DISCOUNT_JS,
          "tests/discount.test.js": TEST_DISCOUNT_JS,
          ".github/workflows/ci.yml": YAML_BLOCKS.map((b) => b.code).join("\n\n"),
          "package.json": `{\n  "name": "shopflow-app",\n  "version": "1.2.0",\n  "scripts": {\n    "lint": "eslint src tests",\n    "test": "vitest run"\n  }\n}`
        },
        "feature/fix-discount-case": {
          "src/discount.js": BUGGY_DISCOUNT_JS,
          "tests/discount.test.js": TEST_DISCOUNT_JS,
          ".github/workflows/ci.yml": YAML_BLOCKS.map((b) => b.code).join("\n\n"),
          "package.json": `{\n  "name": "shopflow-app",\n  "version": "1.2.0",\n  "scripts": {\n    "lint": "eslint src tests",\n    "test": "vitest run"\n  }\n}`
        }
      },
      secrets: [
        { name: "API_SECRET_KEY", updated: "Updated 3 days ago", usedBy: "ci.yml (Automated Tests)" },
        { name: "DEPLOY_TOKEN", updated: "Updated 1 week ago", usedBy: "deploy.yml (Staging & Prod)" }
      ],
      pullRequests: [
        {
          id: 11,
          title: "Add README badges for GitHub Actions CI",
          sourceBranch: "docs/ci-badge",
          targetBranch: "main",
          author: "Sara Lind",
          status: "Merged",
          checksStatus: "Passed",
          description: "Added green build status badge at top of README.md.",
          changedFile: "README.md"
        }
      ],
      runs: [
        {
          id: 42,
          workflow: "CI - Build & Test",
          title: "Add case-insensitive promo code test",
          branch: "main",
          event: "push",
          status: "Failed",
          duration: "1m 14s",
          time: "2 hours ago",
          artifacts: ["test-report-node-18.zip", "test-report-node-20.zip"],
          jobs: [
            {
              name: "lint-and-build",
              runner: "ubuntu-latest",
              status: "Passed",
              duration: "22s",
              steps: [
                { name: "actions/checkout@v4", status: "Passed", log: "Syncing repository: learndevops/shopflow-app (main)\nPASS: Checked out commit 8b12fa9." },
                { name: "actions/setup-node@v4 (Node 20)", status: "Passed", log: "PASS: Node v20.18.0 ready." },
                { name: "npm ci & npm run lint", status: "Passed", log: "added 96 packages in 9s\nPASS: ESLint checked 4 files — 0 warnings, 0 errors." }
              ]
            },
            {
              name: "test (Node 18 & 20 Matrix)",
              runner: "ubuntu-latest",
              status: "Failed",
              duration: "44s",
              steps: [
                { name: "actions/checkout@v4", status: "Passed", log: "PASS: Checked out commit 8b12fa9." },
                { name: "actions/setup-node@v4 (Matrix: 18, 20)", status: "Passed", log: "PASS: Matrix runners initialized (Node 18.20 & Node 20.18)." },
                { name: "npm ci", status: "Passed", log: "PASS: Dependencies installed cleanly." },
                {
                  name: "Run automated discount & checkout tests",
                  status: "Failed",
                  log: "Run npm test (with masked API_KEY=***)\n  PASS  tests/discount.test.js > WELCOME10 uppercase gives 10% off (12ms)\n  FAIL  tests/discount.test.js > welcome10 lowercase ALSO gives 10% off (8ms)\n\nAssertionError: expected 100 to be 90\n  at tests/discount.test.js:9:39\nERROR: Process completed with exit code 1.",
                  decoder: [
                    "First test passed: 'WELCOME10' in UPPERCASE gave $90 (10% off $100).",
                    "Second test FAILED: 'welcome10' in lowercase returned $100 instead of $90!",
                    "Why? Look at src/discount.js line 9 — it checks exact uppercase instead of calling .toUpperCase().",
                    "Notice API_KEY=*** — GitHub masked the secret automatically!"
                  ]
                },
                {
                  name: "Upload HTML Test Report (if: always())",
                  status: "Passed",
                  log: "PASS: if: always() triggered! Uploaded test-report-node-20.zip (1.1 MB) even though tests failed."
                }
              ]
            }
          ]
        },
        {
          id: 41,
          workflow: "CI - Build & Test",
          title: "Merge PR #11: Add README badges",
          branch: "main",
          event: "push",
          status: "Passed",
          duration: "1m 02s",
          time: "Yesterday",
          artifacts: ["test-report-node-20.zip"],
          jobs: [
            {
              name: "lint-and-build",
              runner: "ubuntu-latest",
              status: "Passed",
              duration: "21s",
              steps: [{ name: "Lint & Build", status: "Passed", log: "PASS: 0 lint errors." }]
            },
            {
              name: "test (Node 18 & 20 Matrix)",
              runner: "ubuntu-latest",
              status: "Passed",
              duration: "38s",
              steps: [{ name: "Run tests", status: "Passed", log: "PASS: All unit tests succeeded." }]
            }
          ]
        }
      ]
    };
  }

  let core;

  function getLessons(state) {
    return [
      {
        id: "gh-l1",
        num: 1,
        title: "Investigate Failed Workflow Run #42",
        done: state.flags.inspectedFailedRun,
        why: "When a GitHub Actions run turns red, developers open the failed job and read the exact step log to learn what broke.",
        coachNext: "Open Actions -> click Failed Run #42 -> click the failed step 'Run automated discount & checkout tests' to read the Plain-English Decoder.",
        steps: [
          "Click the red Failed Run #42 in Actions.",
          "Click the failed job 'test (Node 18 & 20 Matrix)'.",
          "Click the failed step to read the red error log and Plain-English Decoder."
        ],
        go: () => {
          state.activeTab = "actions";
          state.actionsSub = "runDetail";
          state.selectedRunId = 42;
          state.selectedJobIdx = 1;
          state.expandedStepIdx = 3;
          state.flags.inspectedFailedRun = true;
          core.setSpotlight("#ghErrorDecoder");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l2",
        num: 2,
        title: "Decode `.github/workflows/ci.yml` in Plain English",
        done: state.flags.decodedYaml,
        why: "Every GitHub Actions workflow is just a YAML checklist with Triggers, Runners, and Steps.",
        coachNext: "Open Actions -> YAML Guide and click at least 2 workflow blocks to see what each part tells GitHub to do.",
        steps: [
          "Go to Actions -> YAML Guide.",
          "Click at least 2 code blocks (`on:`, `lint-and-build`, `matrix`, or `upload-artifact`) to read their plain-English translations."
        ],
        go: () => {
          state.activeTab = "actions";
          state.actionsSub = "yaml";
          core.setSpotlight("[data-gh-yaml='matrix']");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l3",
        num: 3,
        title: "Check Encrypted Secrets in Repository Settings",
        done: state.flags.inspectedSecrets,
        why: "Passwords and API keys NEVER belong inside code files. GitHub stores them encrypted under Settings > Secrets.",
        coachNext: "Open the Settings tab to see how `API_SECRET_KEY` and `DEPLOY_TOKEN` are stored safely (try adding a new secret too!).",
        steps: [
          "Click the Settings tab at the top.",
          "Inspect the Actions Secrets table and Branch Protection rules."
        ],
        go: () => {
          state.activeTab = "settings";
          state.flags.inspectedSecrets = true;
          core.setSpotlight("#addSecretBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l4",
        num: 4,
        title: "Fix the Promo Code Bug Safely on a Feature Branch",
        done: state.flags.committedFix,
        why: "Because `main` is protected, you switch to a feature branch (`feature/fix-discount-case`), fix the bug, and Commit.",
        coachNext: "Open the Code tab -> switch Branch to `feature/fix-discount-case` -> click 'Apply Guided Fix' -> click Commit.",
        steps: [
          "Go to the Code tab (notice `main` is protected).",
          "Switch the branch dropdown to `feature/fix-discount-case`.",
          "Click 'Apply Guided Fix (1-Click Helper)' on `src/discount.js`, then click Commit."
        ],
        go: () => {
          state.activeTab = "code";
          state.selectedFile = "src/discount.js";
          core.setSpotlight(state.selectedBranch === "main" ? "#ghBranchSelect" : "#ghGuidedFixBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l5",
        num: 5,
        title: "Open a Pull Request, Watch Status Check Pass & Merge",
        done: state.flags.mergedPr,
        why: "GitHub Actions automatically tests your Pull Request and puts a green checkmark on it before allowing you to merge into `main`.",
        coachNext: "Open Pull requests -> click 'New pull request' -> inspect the red/green Diff -> watch the CI Status Check pass -> click 'Squash and merge'.",
        steps: [
          "Open the Pull requests tab and click 'New pull request'.",
          "Review your red/green Diff in `src/discount.js`.",
          "Confirm the GitHub Actions Status Check is green and click 'Squash and merge'."
        ],
        go: () => {
          state.activeTab = "prs";
          core.setSpotlight("#ghNewPrBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l6",
        num: 6,
        title: "Trigger a Manual Workflow (`workflow_dispatch`)",
        done: state.flags.ranManualWorkflow,
        why: "Sometimes you want to click 'Run workflow' manually to verify `main` or deploy to Staging.",
        coachNext: "Open Actions -> click 'Run workflow' -> select branch `main` and watch the live Job Graph turn 100% green!",
        steps: [
          "Go to Actions -> All Runs.",
          "Click 'Run workflow' and pick `main`.",
          "Watch `lint-and-build` -> `test (Matrix)` finish green and upload new Artifacts."
        ],
        go: () => {
          state.activeTab = "actions";
          state.actionsSub = "runs";
          core.setSpotlight("#ghRunWorkflowBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "gh-l7",
        num: 7,
        title: "Finish the 5-Question Plain-English Mastery Quiz",
        done: state.flags.completedQuiz,
        why: "Checking your understanding locks in every GitHub Actions concept for real projects.",
        coachNext: "Click 'Glossary & Quiz' in the top bar -> switch to Quick Mastery Quiz -> answer all 5 questions.",
        steps: [
          "Click 'Glossary & Quiz' in the top bar.",
          "Switch to the 'Quick Mastery Quiz' tab and answer all 5 questions."
        ],
        go: () => core.openGlossaryModal("quiz")
      }
    ];
  }

  function renderRepoTabs(state) {
    const openPrs = state.pullRequests.filter((p) => p.status === "Open").length;
    const tabs = [
      { id: "code", label: "Code" },
      { id: "prs", label: `Pull requests (${openPrs})` },
      { id: "actions", label: "Actions" },
      { id: "settings", label: "Settings" }
    ];
    const nav = document.getElementById("repoTabs");
    nav.innerHTML = tabs.map((t) => `
      <button type="button" class="gh-repo-tab ${state.activeTab === t.id ? "active" : ""}" data-rtab="${t.id}">
        ${escapeHtml(t.label)}
      </button>
    `).join("");
    nav.querySelectorAll("[data-rtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        core.clearSpotlight();
        state.activeTab = btn.dataset.rtab;
        if (state.activeTab === "settings") state.flags.inspectedSecrets = true;
        core.saveState();
        core.render();
      });
    });
  }

  function renderSidebar(state) {
    const failedCount = state.runs.filter((r) => r.status === "Failed").length;
    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = `
      <div class="sb-nav-section-label">Actions Workflows</div>
      <div class="sb-nav-item ${state.activeTab === "actions" && state.actionsSub !== "yaml" ? "active" : ""}" data-snav="actions-runs">
        <span>CI - Build &amp; Test</span>
        ${failedCount ? `<span class="sb-badge failed">${failedCount} fail</span>` : `<span class="sb-badge passed">OK</span>`}
      </div>
      <div class="sb-nav-item ${state.activeTab === "actions" && state.actionsSub === "yaml" ? "active" : ""}" data-snav="actions-yaml">
        <span>YAML Workflow Guide</span>
      </div>
      <div class="sb-nav-section-label">Repository</div>
      <div class="sb-nav-item ${state.activeTab === "code" ? "active" : ""}" data-snav="code">
        <span>Code &amp; Branches</span>
        <span class="sb-badge neutral">${state.branches.length}</span>
      </div>
      <div class="sb-nav-item ${state.activeTab === "prs" ? "active" : ""}" data-snav="prs">
        <span>Pull Requests</span>
        <span class="sb-badge neutral">${state.pullRequests.length}</span>
      </div>
      <div class="sb-nav-item ${state.activeTab === "settings" ? "active" : ""}" data-snav="settings">
        <span>Secrets &amp; Policies</span>
      </div>
    `;

    nav.querySelectorAll("[data-snav]").forEach((el) => {
      el.addEventListener("click", () => {
        core.clearSpotlight();
        const v = el.dataset.snav;
        if (v === "actions-runs") { state.activeTab = "actions"; state.actionsSub = "runs"; }
        else if (v === "actions-yaml") { state.activeTab = "actions"; state.actionsSub = "yaml"; }
        else if (v === "code") { state.activeTab = "code"; }
        else if (v === "prs") { state.activeTab = "prs"; }
        else if (v === "settings") { state.activeTab = "settings"; state.flags.inspectedSecrets = true; }
        core.closeMobileSidebar();
        core.saveState();
        core.render();
      });
    });
  }

  function renderActions(state) {
    const hdr = document.getElementById("viewHeader");
    hdr.innerHTML = `
      <div>
        <h1>GitHub Actions ${core.termTip("Workflow")}</h1>
        <p>Automated workflows defined in <code>.github/workflows/ci.yml</code></p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn gh-btn-green" id="ghRunWorkflowBtn">Run workflow (workflow_dispatch)</button>
      </div>
    `;
    document.getElementById("ghRunWorkflowBtn").addEventListener("click", () => openRunWorkflowModal(state));

    const body = document.getElementById("viewBody");
    const tabsHtml = `
      <div class="sb-tabs">
        <div class="sb-tab ${state.actionsSub === "runs" ? "active" : ""}" data-asub="runs">All Workflow Runs (${state.runs.length})</div>
        <div class="sb-tab ${state.actionsSub === "runDetail" ? "active" : ""}" data-asub="runDetail">Run #${state.selectedRunId} Inspector</div>
        <div class="sb-tab ${state.actionsSub === "yaml" ? "active" : ""}" data-asub="yaml">Interactive ci.yml Guide</div>
      </div>
    `;

    if (state.actionsSub === "runs") {
      body.innerHTML = `
        ${tabsHtml}
        ${core.coachBanner(
          "What is this Actions page?",
          `Every row is one automated run of your robot checklist (<code>ci.yml</code>). Click red <strong>Run #42</strong> to see WHY a test failed, or click green <strong>Run workflow</strong> ${core.termTip("workflow_dispatch")} to launch a fresh run!`,
          "Like a security log showing every time your automatic test robot inspected new code."
        )}
        <div class="sb-table-wrap">
          <table class="sb-table">
            <thead><tr><th>Status</th><th>Workflow Run</th><th>Branch</th><th>Trigger</th><th>Duration</th><th>When</th></tr></thead>
            <tbody>
              ${state.runs.map((r) => `
                <tr style="cursor:pointer;" data-open-run="${r.id}">
                  <td><span class="sb-badge ${r.status === "Passed" ? "passed" : r.status === "Running" ? "active" : "failed"}">${escapeHtml(r.status)}</span></td>
                  <td><strong>#${r.id} &mdash; ${escapeHtml(r.title)}</strong><div style="font-size:12px;color:var(--sb-text-secondary);">${escapeHtml(r.workflow)}</div></td>
                  <td><code>${escapeHtml(r.branch)}</code></td>
                  <td><span class="sb-badge neutral">${escapeHtml(r.event)}</span></td>
                  <td>${escapeHtml(r.duration)}</td>
                  <td>${escapeHtml(r.time)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
      body.querySelectorAll("[data-open-run]").forEach((row) => {
        row.addEventListener("click", () => {
          state.selectedRunId = Number(row.dataset.openRun);
          state.actionsSub = "runDetail";
          const run = state.runs.find((x) => x.id === state.selectedRunId);
          state.selectedJobIdx = run && run.status === "Failed" ? 1 : 0;
          state.expandedStepIdx = run && run.status === "Failed" ? 3 : 0;
          if (state.selectedRunId === 42) state.flags.inspectedFailedRun = true;
          core.saveState();
          core.render();
        });
      });
    } else if (state.actionsSub === "yaml") {
      const blk = YAML_BLOCKS.find((b) => b.id === state.selectedYamlId) || YAML_BLOCKS[0];
      if (!state.yamlRead.includes(blk.id)) {
        state.yamlRead.push(blk.id);
        if (state.yamlRead.length >= 2) state.flags.decodedYaml = true;
        core.saveState();
      }
      body.innerHTML = `
        ${tabsHtml}
        ${core.coachBanner(
          "Interactive `.github/workflows/ci.yml` Decoder",
          `Click any section of the workflow file on the left to read a simple plain-English explanation on the right (${state.yamlRead.length}/${YAML_BLOCKS.length} sections read).`
        )}
        <div class="sb-two-col">
          <div class="sb-code-shell">
            <div class="sb-code-toolbar"><span>.github/workflows/ci.yml (Click any section)</span><span>GitHub Actions YAML</span></div>
            ${YAML_BLOCKS.map((b) => `
              <div class="sb-code-block-btn ${b.id === blk.id ? "active" : ""}" data-gh-yaml="${b.id}">
                <div class="sb-block-tag">${escapeHtml(b.label)} ${state.yamlRead.includes(b.id) ? "(Read)" : ""}</div>
                <div>${escapeHtml(b.code)}</div>
              </div>
            `).join("")}
          </div>
          <div class="sb-card">
            <div class="sb-kpi-label" style="margin-bottom:6px;">Plain-English Translator</div>
            <h3 style="font-size:16px;color:var(--sb-accent);margin-bottom:10px;">${escapeHtml(blk.label)}</h3>
            <p style="margin-bottom:10px;"><strong>What it does:</strong> ${escapeHtml(blk.plain)}</p>
            <div class="term-popover-analogy" style="margin-bottom:10px;"><strong>Everyday Analogy:</strong> ${escapeHtml(blk.analogy)}</div>
            <div class="sb-decoder-box"><strong>Why this matters on the job:</strong> ${escapeHtml(blk.why)}</div>
          </div>
        </div>
      `;
      body.querySelectorAll("[data-gh-yaml]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedYamlId = el.dataset.ghYaml;
          if (!state.yamlRead.includes(el.dataset.ghYaml)) state.yamlRead.push(el.dataset.ghYaml);
          const wasDone = state.flags.decodedYaml;
          if (state.yamlRead.length >= 2) {
            state.flags.decodedYaml = true;
            if (!wasDone) {
              core.clearSpotlight();
              core.showToast("Lesson 2 Complete! You decoded how ci.yml works.", "success");
            }
          }
          core.saveState();
          core.render();
        });
      });
    } else {
      const run = state.runs.find((r) => r.id === state.selectedRunId) || state.runs[0];
      const jobIdx = Math.min(state.selectedJobIdx, run.jobs.length - 1);
      const job = run.jobs[jobIdx];

      body.innerHTML = `
        ${tabsHtml}
        <div class="sb-card" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="font-size:16.5px;">Run #${run.id}: ${escapeHtml(run.title)} <span class="sb-badge ${run.status === "Passed" ? "passed" : run.status === "Running" ? "active" : "failed"}" style="margin-left:6px;">${escapeHtml(run.status)}</span></h2>
              <div style="font-size:12.5px;color:var(--sb-text-secondary);margin-top:2px;">Branch: <code>${escapeHtml(run.branch)}</code> &middot; Trigger ${core.termTip("Trigger (on:)")}: <code>${escapeHtml(run.event)}</code> &middot; Duration: ${escapeHtml(run.duration)}</div>
            </div>
            <button class="sb-btn sm" id="ghBackRunsBtn">&lt;- All Runs</button>
          </div>

          <div style="font-size:12px;font-weight:700;color:var(--sb-text-secondary);margin-top:12px;">Visual Job Graph (Click a job box to inspect its Runner ${core.termTip("Runner")} &amp; Step Logs):</div>
          <div class="gh-job-graph">
            ${run.jobs.map((j, idx) => `
              <div class="gh-job-node ${idx === jobIdx ? "selected" : ""}" data-gh-job="${idx}">
                <div style="font-weight:800;font-size:13.5px;margin-bottom:5px;">${escapeHtml(j.name)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                  <span class="sb-badge ${j.status === "Passed" ? "passed" : j.status === "Running" ? "active" : "failed"}">${escapeHtml(j.status)}</span>
                  <span style="color:var(--sb-text-secondary);">${escapeHtml(j.runner)} &middot; ${escapeHtml(j.duration)}</span>
                </div>
              </div>
              ${idx < run.jobs.length - 1 ? `<span class="gh-job-arrow">-&gt;</span>` : ""}
            `).join("")}
          </div>
        </div>

        <div class="sb-card" style="margin-bottom:14px;">
          <h3 style="font-size:15px;margin-bottom:10px;">Job Steps: ${escapeHtml(job.name)} ${core.termTip("Matrix Strategy")}</h3>
          ${job.steps.map((st, sIdx) => {
            const isOpen = state.expandedStepIdx === sIdx;
            return `
              <div class="gh-step-row">
                <div class="gh-step-head" data-gh-step="${sIdx}">
                  <span>${isOpen ? "v" : ">"} Step ${sIdx + 1}: ${escapeHtml(st.name)}</span>
                  <span class="sb-badge ${st.status === "Passed" ? "passed" : "failed"}">${escapeHtml(st.status)}</span>
                </div>
                ${isOpen ? `
                  <div style="padding:10px 12px;">
                    <div class="sb-terminal">${formatLogsHtml(st.log)}</div>
                    ${state.coachMode && st.decoder ? `
                      <div class="sb-decoder-box" id="ghErrorDecoder">
                        <strong>Plain-English Error Decoder (What This Red Log Really Means):</strong>
                        <ul>${st.decoder.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
                      </div>
                    ` : ""}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}
        </div>

        <div class="sb-card">
          <h3 style="font-size:15px;margin-bottom:8px;">Artifacts ${core.termTip("Artifact")}</h3>
          <p style="font-size:12.5px;color:var(--sb-text-secondary);margin-bottom:10px;">Files saved at the end of this workflow run (even on failure thanks to <code>if: always()</code>):</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${run.artifacts.map((a) => `<button class="sb-btn sm" data-dl-art="${escapeHtml(a)}">Inspect ${escapeHtml(a)}</button>`).join("")}
          </div>
        </div>
      `;

      document.getElementById("ghBackRunsBtn").addEventListener("click", () => {
        state.actionsSub = "runs";
        core.saveState();
        core.render();
      });
      body.querySelectorAll("[data-gh-job]").forEach((el) => {
        el.addEventListener("click", () => {
          state.selectedJobIdx = Number(el.dataset.ghJob);
          state.expandedStepIdx = 0;
          core.render();
        });
      });
      body.querySelectorAll("[data-gh-step]").forEach((el) => {
        el.addEventListener("click", () => {
          const idx = Number(el.dataset.ghStep);
          state.expandedStepIdx = state.expandedStepIdx === idx ? -1 : idx;
          if (run.id === 42 && !state.flags.inspectedFailedRun) {
            state.flags.inspectedFailedRun = true;
            core.showToast("Lesson 1 Complete! You investigated the failed GitHub Actions log.", "success");
          }
          core.saveState();
          core.render();
        });
      });
      body.querySelectorAll("[data-dl-art]").forEach((btn) => {
        btn.addEventListener("click", () => {
          core.openModal(
            `Artifact Bundle: ${btn.dataset.dlArt}`,
            `<p style="margin-bottom:8px;">Contents saved by <code>actions/upload-artifact@v4</code>:</p><div class="sb-terminal">- reports/test-report.html (Interactive HTML summary)\n- reports/discount-test-output.log\n- metadata.json (Run #${run.id}, branch: ${run.branch})</div>`,
            `<button class="sb-btn primary" id="closeArtBtn">Close</button>`
          );
          document.getElementById("closeArtBtn").addEventListener("click", core.closeModal);
        });
      });
    }

    body.querySelectorAll("[data-asub]").forEach((t) => {
      t.addEventListener("click", () => {
        state.actionsSub = t.dataset.asub;
        core.saveState();
        core.render();
      });
    });
  }

  function renderCode(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Code &mdash; learndevops/shopflow-app</h1>
        <p>Edit code safely on a feature branch while <code>main</code> stays protected</p>
      </div>
    `;
    const isMain = state.selectedBranch === "main";
    const branchFiles = state.files[state.selectedBranch] || state.files.main;
    const fileNames = Object.keys(branchFiles);
    if (!branchFiles[state.selectedFile]) state.selectedFile = fileNames[0];
    const showFixHelper = !isMain && state.selectedFile === "src/discount.js" && !hasDiscountFix(branchFiles["src/discount.js"]);

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Why is `main` locked here?",
        "Real teams protect `main` so nobody pushes untested bugs straight to live users. Switch the branch dropdown to <code>feature/fix-discount-case</code>, fix <code>src/discount.js</code> (or click <strong>Apply Guided Fix</strong>), and click <strong>Commit</strong>!",
        "Making edits on a photocopy instead of writing directly on the master document."
      )}
      <div class="sb-card" style="margin-bottom:13px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <label for="ghBranchSelect" style="font-size:13px;font-weight:700;">Branch:</label>
        <select id="ghBranchSelect" class="sb-select">
          ${state.branches.map((b) => `<option value="${escapeHtml(b)}" ${b === state.selectedBranch ? "selected" : ""}>${escapeHtml(b)}</option>`).join("")}
        </select>
        ${isMain
          ? `<span class="sb-badge warn">Protected Branch (Read-Only)</span>`
          : `<span class="sb-badge passed">Editable Feature Branch</span>`
        }
        ${showFixHelper ? `<button type="button" class="sb-btn primary" id="ghGuidedFixBtn" style="margin-left:auto;">Apply Guided Fix (1-Click Helper)</button>` : ""}
      </div>

      <div class="gh-split">
        <div class="sb-card">
          <div style="font-size:12px;font-weight:800;text-transform:uppercase;color:var(--sb-text-secondary);margin-bottom:8px;">Files</div>
          ${fileNames.map((f) => `
            <div class="sb-nav-item ${f === state.selectedFile ? "active" : ""}" style="border-radius:5px;" data-gh-file="${escapeHtml(f)}">
              <span style="font-family:var(--sb-font-mono);font-size:12px;">${escapeHtml(f)}</span>
            </div>
          `).join("")}
        </div>
        <div class="sb-code-shell">
          <div class="sb-code-toolbar">
            <span style="font-family:var(--sb-font-mono);">${escapeHtml(state.selectedFile)}</span>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <input id="ghCommitMsg" class="sb-input" style="padding:4px 8px;font-size:12px;width:240px;" placeholder="Commit message..." ${isMain ? "disabled" : ""} />
              <button class="sb-btn gh-btn-green sm" id="ghCommitBtn" ${isMain ? "disabled" : ""}>Commit changes</button>
            </div>
          </div>
          <textarea class="sb-code-textarea" id="ghEditor" spellcheck="false" ${isMain ? "readonly" : ""}>${escapeHtml(branchFiles[state.selectedFile])}</textarea>
        </div>
      </div>
    `;

    document.getElementById("ghBranchSelect").addEventListener("change", (e) => {
      state.selectedBranch = e.target.value;
      if (state.selectedBranch !== "main") core.setSpotlight("#ghGuidedFixBtn");
      core.saveState();
      core.render();
    });
    body.querySelectorAll("[data-gh-file]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedFile = el.dataset.ghFile;
        core.saveState();
        core.render();
      });
    });
    const fixBtn = document.getElementById("ghGuidedFixBtn");
    if (fixBtn) {
      fixBtn.addEventListener("click", () => {
        document.getElementById("ghEditor").value = FIXED_DISCOUNT_JS;
        document.getElementById("ghCommitMsg").value = "Make WELCOME10 promo code case-insensitive";
        core.setSpotlight("#ghCommitBtn");
        core.showToast("Applied the 1-line fix! Now click 'Commit changes'.", "success");
      });
    }
    document.getElementById("ghCommitBtn").addEventListener("click", () => {
      if (state.selectedBranch === "main") return;
      state.files[state.selectedBranch][state.selectedFile] = document.getElementById("ghEditor").value;
      const first = !state.flags.committedFix;
      state.flags.committedFix = true;
      core.clearSpotlight();
      core.saveState();
      core.showToast(first ? "Lesson 4 Complete! Fix committed to feature branch." : "Committed changes!", "success");
      core.render();
    });
  }

  function renderPRs(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Pull requests ${core.termTip("Status Check")}</h1>
        <p>GitHub Actions automatically runs CI checks on every Pull Request before merging into <code>main</code></p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn gh-btn-green" id="ghNewPrBtn">New pull request</button>
      </div>
    `;
    document.getElementById("ghNewPrBtn").addEventListener("click", () => openNewPrModal(state));

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "How GitHub Actions protects Pull Requests:",
        "When you open a Pull Request, GitHub automatically runs your `ci.yml` workflow against your branch and attaches a green or red <strong>Status Check</strong> right inside the PR!",
        "Like an automated spelling & safety inspector signing off on your work before your boss clicks Merge."
      )}
      ${state.pullRequests.map((pr) => {
        const diffRows = pr.status === "Open"
          ? computeLineDiff(state.files.main["src/discount.js"] || "", (state.files[pr.sourceBranch] || {})["src/discount.js"] || "")
          : [];
        return `
          <div class="sb-card" style="margin-bottom:13px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <div style="font-size:15.5px;font-weight:800;">#${pr.id} ${escapeHtml(pr.title)} <span class="sb-badge ${pr.status === "Merged" ? "active" : "passed"}" style="margin-left:6px;">${escapeHtml(pr.status)}</span></div>
                <div style="font-size:12.5px;color:var(--sb-text-secondary);margin-top:3px;"><code>${escapeHtml(pr.sourceBranch)}</code> -&gt; <code>${escapeHtml(pr.targetBranch)}</code> &middot; opened by ${escapeHtml(pr.author)}</div>
                <p style="font-size:13px;margin-top:6px;">${escapeHtml(pr.description)}</p>
              </div>
              ${pr.status === "Open" ? `<button class="sb-btn gh-btn-green" data-merge-pr="${pr.id}" ${pr.checksStatus !== "Passed" ? "disabled" : ""}>Squash and merge</button>` : ""}
            </div>

            <div class="gh-check-box">
              <div class="gh-check-row">
                <span><strong>GitHub Actions Check:</strong> CI - Build &amp; Test / test (Node 18 &amp; 20)</span>
                <span class="sb-badge ${pr.checksStatus === "Passed" ? "passed" : "failed"}">${escapeHtml(pr.checksStatus)}</span>
              </div>
            </div>

            ${diffRows.length ? `
              <div class="sb-diff">
                <div class="sb-diff-head"><span>Changed File: src/discount.js</span><span style="font-weight:500;">Red (-) removed &middot; Green (+) added</span></div>
                ${diffRows.map((r) => `<div class="sb-diff-line ${r.type}"><span>${r.ln}</span><span>${r.type === "add" ? "+" : r.type === "del" ? "-" : " "}</span><span>${escapeHtml(r.text)}</span></div>`).join("")}
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}
    `;

    body.querySelectorAll("[data-merge-pr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pr = state.pullRequests.find((p) => p.id === Number(btn.dataset.mergePr));
        if (!pr) return;
        pr.status = "Merged";
        if (state.files[pr.sourceBranch]) {
          Object.assign(state.files.main, state.files[pr.sourceBranch]);
        }
        const first = !state.flags.mergedPr;
        state.flags.mergedPr = true;
        core.clearSpotlight();
        core.saveState();
        core.showToast(first ? `Lesson 5 Complete! Merged PR #${pr.id} into main.` : `Merged PR #${pr.id}!`, "success");
        core.render();
      });
    });
  }

  function renderSettings(state) {
    state.flags.inspectedSecrets = true;
    core.saveState();

    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Repository Settings &mdash; Secrets &amp; Branch Protection</h1>
        <p>How GitHub keeps API keys encrypted ${core.termTip("Repository Secret")} and locks <code>main</code></p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn gh-btn-green" id="addSecretBtn">New repository secret</button>
      </div>
    `;
    document.getElementById("addSecretBtn").addEventListener("click", () => openAddSecretModal(state));

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Keeping Secrets Safe in GitHub Actions:",
        "Once you save a secret here, nobody (not even admins) can view its value again — workflows read it via <code>${{ secrets.NAME }}</code> and GitHub masks it as <code>***</code> in logs!",
        "Like putting a spare key in a one-way safe box that only your trusted robot can unlock."
      )}
      <div class="sb-two-col equal">
        <div class="sb-card">
          <h3 style="font-size:15px;margin-bottom:10px;">Actions Repository Secrets</h3>
          <div class="sb-table-wrap">
            <table class="sb-table">
              <thead><tr><th>Secret Name</th><th>Value</th><th>Used By</th></tr></thead>
              <tbody>
                ${state.secrets.map((s) => `
                  <tr>
                    <td><code>\${{ secrets.${escapeHtml(s.name)} }}</code></td>
                    <td><span class="sb-badge neutral">Encrypted (***)</span></td>
                    <td style="font-size:12px;color:var(--sb-text-secondary);">${escapeHtml(s.usedBy)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
        <div class="sb-card">
          <h3 style="font-size:15px;margin-bottom:10px;">Branch Protection Rule: <code>main</code></h3>
          <div class="gh-check-box" style="margin-top:0;">
            <div class="gh-check-row"><span>Require a Pull Request before merging</span><span class="sb-badge passed">Enabled</span></div>
            <div class="gh-check-row"><span>Require status checks to pass (CI - Build &amp; Test)</span><span class="sb-badge passed">Enabled</span></div>
            <div class="gh-check-row"><span>Block force pushes to main</span><span class="sb-badge passed">Enabled</span></div>
          </div>
        </div>
      </div>
    `;
  }

  function openNewPrModal(state) {
    const fixed = hasDiscountFix((state.files["feature/fix-discount-case"] || {})["src/discount.js"]);
    core.openModal(
      "Open a Pull Request",
      `
        <div class="sb-form-group"><label>Compare Branch -> Base Branch</label><input class="sb-input" value="feature/fix-discount-case -> main" disabled /></div>
        <div class="sb-form-group"><label>Pull Request Title</label><input class="sb-input" id="prTitleIn" value="Fix case-insensitive WELCOME10 promo code bug" /></div>
        <div class="sb-form-group"><label>Description</label><textarea class="sb-textarea" rows="3" id="prDescIn">Updated applyDiscount() to call .trim().toUpperCase() so lowercase 'welcome10' gives 10% off.</textarea></div>
        ${!fixed ? `<div class="sb-decoder-box">Note: You haven't fixed <code>src/discount.js</code> on the feature branch yet, so the PR Status Check will show Failed until you fix it!</div>` : ""}
      `,
      `<button class="sb-btn" id="cancelPr">Cancel</button><button class="sb-btn gh-btn-green" id="createPr">Create pull request</button>`
    );
    document.getElementById("cancelPr").addEventListener("click", core.closeModal);
    document.getElementById("createPr").addEventListener("click", () => {
      const id = state.nextPrId++;
      state.pullRequests.unshift({
        id,
        title: document.getElementById("prTitleIn").value.trim() || "Fix promo code bug",
        sourceBranch: "feature/fix-discount-case",
        targetBranch: "main",
        author: "You (Learner)",
        status: "Open",
        checksStatus: fixed ? "Passed" : "Failed",
        description: document.getElementById("prDescIn").value,
        changedFile: "src/discount.js"
      });
      core.setSpotlight(fixed ? `[data-merge-pr='${id}']` : null);
      core.saveState();
      core.closeModal();
      core.showToast(fixed ? `PR #${id} created! Status Check PASSED — click 'Squash and merge'.` : `PR #${id} created, but CI Check FAILED because the bug is still in src/discount.js.`, fixed ? "success" : "warn");
      core.render();
    });
  }

  function openAddSecretModal(state) {
    core.openModal(
      "New Repository Secret",
      `
        <div class="sb-form-group"><label>Name (UPPER_SNAKE_CASE)</label><input class="sb-input" id="secName" placeholder="e.g. SLACK_WEBHOOK_URL" /></div>
        <div class="sb-form-group"><label>Secret Value (will be encrypted)</label><input class="sb-input" id="secVal" placeholder="Paste secret..." /></div>
      `,
      `<button class="sb-btn" id="cSec">Cancel</button><button class="sb-btn gh-btn-green" id="sSec">Add secret</button>`
    );
    document.getElementById("cSec").addEventListener("click", core.closeModal);
    document.getElementById("sSec").addEventListener("click", () => {
      const name = document.getElementById("secName").value.trim().toUpperCase().replace(/\s+/g, "_");
      if (!name) return core.showToast("Enter a secret name.", "warn");
      state.secrets.push({ name, updated: "Just now", usedBy: "Custom workflow secret" });
      core.saveState();
      core.closeModal();
      core.showToast(`Encrypted secret ${name} saved!`, "success");
      core.render();
    });
  }

  function openRunWorkflowModal(state) {
    core.openModal(
      "Run workflow (workflow_dispatch)",
      `
        <p style="font-size:13px;color:var(--sb-text-secondary);margin-bottom:12px;">
          Manually trigger <code>.github/workflows/ci.yml</code> on any branch.
        </p>
        <div class="sb-form-group">
          <label>Use workflow from branch:</label>
          <select id="wfBranch" class="sb-select">
            ${state.branches.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)} ${hasDiscountFix((state.files[b] || {})["src/discount.js"]) ? "(Contains Fix)" : "(Has Bug)"}</option>`).join("")}
          </select>
        </div>
        <div class="sb-form-group">
          <label>Target environment input:</label>
          <select id="wfEnv" class="sb-select"><option value="staging">staging</option><option value="production">production</option></select>
        </div>
      `,
      `<button class="sb-btn" id="cWf">Cancel</button><button class="sb-btn gh-btn-green" id="goWf">Run workflow</button>`
    );
    document.getElementById("cWf").addEventListener("click", core.closeModal);
    document.getElementById("goWf").addEventListener("click", () => {
      const branch = document.getElementById("wfBranch").value;
      const env = document.getElementById("wfEnv").value;
      core.closeModal();
      runSimulatedWorkflow(state, branch, env);
    });
  }

  function runSimulatedWorkflow(state, branch, env) {
    const id = state.nextRunId++;
    const fixed = hasDiscountFix((state.files[branch] || {})["src/discount.js"]);
    const run = {
      id,
      workflow: "CI - Build & Test",
      title: `Manual dispatch (${env})`,
      branch,
      event: "workflow_dispatch",
      status: "Running",
      duration: "Running...",
      time: "Just now",
      artifacts: ["test-report-node-18.zip", "test-report-node-20.zip"],
      jobs: [
        { name: "lint-and-build", runner: "ubuntu-latest", status: "Running", duration: "...", steps: [{ name: "Running ESLint & setup", status: "Passed", log: "Starting ubuntu-latest runner..." }] },
        { name: "test (Node 18 & 20 Matrix)", runner: "ubuntu-latest", status: "Running", duration: "Pending", steps: [{ name: "Waiting for lint-and-build...", status: "Passed", log: "Queued..." }] }
      ]
    };
    state.runs.unshift(run);
    state.activeTab = "actions";
    state.actionsSub = "runDetail";
    state.selectedRunId = id;
    state.selectedJobIdx = 0;
    state.expandedStepIdx = 0;
    core.render();
    core.showToast(`Triggered workflow Run #${id} on ${branch}...`);

    setTimeout(() => {
      run.jobs[0].status = "Passed";
      run.jobs[0].duration = "19s";
      run.jobs[0].steps = [
        { name: "actions/checkout@v4", status: "Passed", log: `PASS: Checked out ${branch}.` },
        { name: "npm ci & npm run lint", status: "Passed", log: "PASS: 0 lint errors." }
      ];
      state.selectedJobIdx = 1;
      core.render();
    }, 1000);

    setTimeout(() => {
      run.jobs[1].status = fixed ? "Passed" : "Failed";
      run.jobs[1].duration = "36s";
      run.jobs[1].steps = [
        { name: "actions/checkout@v4", status: "Passed", log: `PASS: Checked out ${branch}.` },
        { name: "actions/setup-node@v4 (Matrix: 18, 20)", status: "Passed", log: "PASS: Node 18 & Node 20 ready." },
        {
          name: "Run automated discount & checkout tests",
          status: fixed ? "Passed" : "Failed",
          log: fixed
            ? "Run npm test (API_KEY=***)\n  PASS  WELCOME10 uppercase gives 10% off (10ms)\n  PASS  welcome10 lowercase ALSO gives 10% off (7ms)\nPASS: 2 passed, 0 failed!"
            : "Run npm test (API_KEY=***)\n  PASS  WELCOME10 uppercase gives 10% off\n  FAIL  welcome10 lowercase ALSO gives 10% off\nAssertionError: expected 100 to be 90\nERROR: Process completed with exit code 1.",
          decoder: fixed ? null : ["The bug is still unfixed on " + branch + ". Fix it on the feature branch and merge PR first!"]
        },
        { name: "Upload HTML Test Report (if: always())", status: "Passed", log: "PASS: Uploaded test-report-node-20.zip." }
      ];
      run.status = fixed ? "Passed" : "Failed";
      run.duration = "55s";
      state.expandedStepIdx = 2;
      const first = !state.flags.ranManualWorkflow;
      state.flags.ranManualWorkflow = true;
      core.clearSpotlight();
      core.saveState();
      core.showToast(
        fixed
          ? (first ? `Lesson 6 Complete! Workflow #${id} PASSED all Matrix tests!` : `Workflow #${id} PASSED!`)
          : `Workflow #${id} finished with failure (bug not yet merged on ${branch}).`,
        fixed ? "success" : "warn"
      );
      core.render();
    }, 2200);
  }

  core = window.SandboxCore.create({
    storageKey: "gh_actions_sandbox_v1",
    toolName: "GitHub Actions",
    introTitle: "Welcome to the GitHub Actions Interactive Sandbox",
    introSubtitle: "Practice how real teams automate building, testing, and protecting code directly inside GitHub.",
    introCards: [
      { title: "1. Workflow (ci.yml)", text: "A simple YAML recipe stored in `.github/workflows/` telling GitHub what steps to run.", color: "#0969da" },
      { title: "2. Cloud Runners", text: "Fresh Linux/Windows/Mac computers that wake up on every push or Pull Request.", color: "#1f883d" },
      { title: "3. Matrix Tests", text: "Runs your tests across multiple versions (like Node 18 and 20) at the same time.", color: "#8250df" },
      { title: "4. Secrets & Status Checks", text: "Passwords stay hidden as `***`, and Pull Requests get green checkmarks before merging.", color: "#cf222e" }
    ],
    introMission: "A promo code test failed in Run #42 because lowercase 'welcome10' didn't work. Follow the 7 short lessons at the bottom to read the logs, decode ci.yml, fix the code on a branch, merge your PR with a green check, and run a manual workflow!",
    terms: TERMS,
    quiz: QUIZ,
    createInitialState,
    getLessons,
    onRender: (state) => {
      renderRepoTabs(state);
      renderSidebar(state);
      if (state.activeTab === "actions") renderActions(state);
      else if (state.activeTab === "code") renderCode(state);
      else if (state.activeTab === "prs") renderPRs(state);
      else renderSettings(state);
    }
  });

  document.getElementById("logoHomeBtn").addEventListener("click", () => {
    const s = core.getState();
    s.activeTab = "actions";
    s.actionsSub = "runs";
    core.saveState();
    core.render();
  });

  core.start();
})();
