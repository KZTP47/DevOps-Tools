(function () {
  "use strict";

  const { escapeHtml, nowStamp, formatLogsHtml } = window.SandboxCore;

  const TERMS = {
    "Jenkinsfile": {
      plain: "A plain text file stored inside your Git repo that lists every Stage and Step Jenkins should run — called Pipeline-as-Code.",
      analogy: "Like a laminated recipe card handed to the head chef so every meal is cooked the exact same way every day.",
      realJob: "Because the Jenkinsfile lives in Git, teams review pipeline changes in Pull Requests instead of clicking secret buttons in a web form."
    },
    "Controller & Agent": {
      plain: "The Jenkins Controller is the manager server that schedules jobs and shows the web UI; Agents (Nodes) are separate worker computers that do the actual heavy building and testing.",
      analogy: "Like an air traffic controller in the tower (Controller) directing pilots on the runway (Agents).",
      realJob: "Production teams keep the Controller lightweight and attach Linux, Windows, or Docker Agents to run builds safely in parallel."
    },
    "Stage View": {
      plain: "A color-coded table showing recent Builds across every Pipeline Stage (Checkout -> Build -> Test -> Deploy) so you spot immediately where a build slowed down or turned red.",
      analogy: "Like a scoreboard showing every quarter of a game side by side.",
      realJob: "QA and DevOps engineers glance at Stage View every morning to check build health and click any red box to read its log."
    },
    "Console Output": {
      plain: "The complete raw terminal text printed line-by-line while Jenkins executes a build — showing exact commands and error messages.",
      analogy: "Like a car mechanic's diagnostic printout explaining which exact part failed.",
      realJob: "Always scroll toward the bottom of Console Output to find `ERROR:` or `exit code 1` first."
    },
    "Build with Parameters": {
      plain: "A Jenkins form that lets a human pick options (like `ENVIRONMENT = STAGING` or `RUN_TESTS = true`) right before clicking Build.",
      analogy: "Like picking coffee size and milk type before pressing Brew.",
      realJob: "Lets QA testers trigger tests against DEV, TEST, or STAGING without editing any code."
    },
    "Jenkins Credentials": {
      plain: "Jenkins' encrypted vault (`Manage Jenkins > Credentials`) where passwords, API keys, and SSH keys are stored safely and accessed via `credentials('my-id')`.",
      analogy: "Like a locked key cabinet in the manager's office — workers borrow the key for one job, and Jenkins masks it as `****` in Console Output.",
      realJob: "Never hardcode passwords in a Jenkinsfile; always use `withCredentials` or `environment { KEY = credentials('id') }`."
    },
    "Post Block (`post { always }`)": {
      plain: "Special cleanup steps at the bottom of a Jenkinsfile that run AFTER all stages finish — `always` runs even if tests failed so JUnit reports still publish!",
      analogy: "Like washing the dishes and filing the inspection slip even if the cake burned.",
      realJob: "Putting `junit 'reports/*.xml'` inside `post { always { ... } }` ensures Jenkins shows exact test failure details."
    },
    "Input Step (Approval Gate)": {
      plain: "A built-in Jenkins pause (`input message: 'Deploy to Production?'`) that waits for a real human to click **Proceed** or **Abort** before continuing.",
      analogy: "Like a safety cover over a red launch button that requires a human to lift it and confirm.",
      realJob: "Used between Staging and Production so automated tests finish first, then a Release Manager clicks Proceed."
    }
  };

  const JENKINSFILE_BLOCKS = [
    {
      id: "agent",
      label: "1. `pipeline` & `agent` — Who runs this job?",
      code: `pipeline {
  agent { label 'linux-docker-agent' }

  parameters {
    choice(name: 'ENVIRONMENT', choices: ['STAGING', 'TEST'], description: 'Target environment')
    booleanParam(name: 'RUN_TESTS', defaultValue: true, description: 'Run automated QA suite')
  }`,
      plain: "Declares a Declarative Pipeline, asks Jenkins to send the work to a Linux worker computer labeled `linux-docker-agent`, and defines two Build Parameters so users can pick an environment.",
      analogy: "Assigning the job to Kitchen Station #1 and letting the customer choose Spicy or Mild.",
      why: "Using an Agent label prevents heavy builds from crashing the main Jenkins Controller."
    },
    {
      id: "env",
      label: "2. `environment` & `credentials()` — Safe secrets",
      code: `  environment {
    DEPLOY_API_KEY = credentials('shopflow-deploy-key')
    APP_NAME = 'shopflow-web'
  }`,
      plain: "Loads the encrypted API key `shopflow-deploy-key` from Jenkins Credentials and automatically hides its value as `****` in Console Output.",
      analogy: "Unlocking the safe only while the recipe is being cooked.",
      why: "Protects company keys from ever leaking into Git or build logs."
    },
    {
      id: "stages",
      label: "3. `stages` — Build, Test & Archive",
      code: `  stages {
    stage('Checkout SCM') {
      steps { checkout scm }
    }
    stage('Install & Build') {
      steps { sh 'npm ci && npm run build' }
    }
    stage('Automated Tests') {
      when { expression { params.RUN_TESTS } }
      steps { sh 'npm test -- --env=STAGING' }
    }
    stage('Archive Artifacts') {
      steps { archiveArtifacts artifacts: 'dist/**' }
    }
  }`,
      plain: "Runs four clear steps in order: downloads code from Git (`checkout scm`), installs & builds the app, runs automated tests, and saves the finished `dist/` files.",
      analogy: "Assembly line stations 1, 2, 3, and 4 — if Station 3 fails, Station 4 doesn't ship broken goods.",
      why: "Each `stage(...)` automatically becomes a visual column in Jenkins Stage View."
    },
    {
      id: "input",
      label: "4. `input` Approval Gate & `post { always }`",
      code: `    stage('Deploy to Production') {
      steps {
        input message: 'Approve deployment to Production?', ok: 'Proceed'
        sh './scripts/deploy-prod.sh'
      }
    }
  post {
    always {
      junit 'test-results/*.xml'
    }
  }
}`,
      plain: "Pauses before Production until a human clicks **Proceed**, and `post { always { junit ... } }` guarantees test results ALWAYS appear in Jenkins even when a build fails!",
      analogy: "Checking with the supervisor before opening the doors, and always writing down the test score.",
      why: "Combining `input` + `post { always }` is the gold standard of real enterprise Jenkinsfiles."
    }
  ];

  const BUGGY_JENKINSFILE = `pipeline {
  agent { label 'linux-docker-agent' }
  environment {
    DEPLOY_API_KEY = credentials('shopflow-deploy-key')
  }
  stages {
    stage('Checkout SCM') { steps { checkout scm } }
    stage('Install & Build') { steps { sh 'npm ci && npm run build' } }
    stage('Automated Tests') {
      steps {
        // BUG: Typo '--env=STAGNG' (missing letter I!) causes test script to fail!
        sh 'npm test -- --env=STAGNG'
      }
    }
    stage('Archive Artifacts') { steps { archiveArtifacts 'dist/**' } }
    stage('Deploy Approval') {
      steps { input message: 'Approve deploy to Production?', ok: 'Proceed' }
    }
  }
  post { always { junit 'test-results/*.xml' } }
}`;

  const FIXED_JENKINSFILE = `pipeline {
  agent { label 'linux-docker-agent' }
  environment {
    DEPLOY_API_KEY = credentials('shopflow-deploy-key')
  }
  stages {
    stage('Checkout SCM') { steps { checkout scm } }
    stage('Install & Build') { steps { sh 'npm ci && npm run build' } }
    stage('Automated Tests') {
      steps {
        // FIXED: Valid STAGING environment flag!
        sh 'npm test -- --env=STAGING'
      }
    }
    stage('Archive Artifacts') { steps { archiveArtifacts 'dist/**' } }
    stage('Deploy Approval') {
      steps { input message: 'Approve deploy to Production?', ok: 'Proceed' }
    }
  }
  post { always { junit 'test-results/*.xml' } }
}`;

  const QUIZ = [
    {
      id: "jk1",
      question: "What is a `Jenkinsfile`?",
      options: [
        "A photo of the Jenkins butler logo.",
        "A Pipeline-as-Code text file in Git that defines every stage, step, and post-action Jenkins should run.",
        "A spreadsheet of employee salaries."
      ],
      correctIndex: 1,
      explanation: "Storing your Jenkinsfile in Git means your entire build & deploy process is versioned, reviewable, and repeatable."
    },
    {
      id: "jk2",
      question: "In Jenkins architecture, what is the difference between the Controller and an Agent (Node)?",
      options: [
        "The Controller manages the UI and scheduling, while Agents are worker computers that execute the heavy build and test steps.",
        "Agents delete the Controller after every build.",
        "There is no difference — they are two words for Git branches."
      ],
      correctIndex: 0,
      explanation: "Offloading builds onto Linux, Windows, or Docker Agents keeps the Jenkins Controller fast, secure, and scalable."
    },
    {
      id: "jk3",
      question: "Why should `junit 'test-results/*.xml'` live inside `post { always { ... } }`?",
      options: [
        "So Jenkins publishes the test report even when a test fails and stops the build.",
        "So Jenkins skips running tests on Mondays.",
        "So passwords are saved in plain text."
      ],
      correctIndex: 0,
      explanation: "`post { always }` runs regardless of pass or fail, so you can see exactly which test failed in Jenkins."
    },
    {
      id: "jk4",
      question: "Where should API keys and SSH keys be kept in Jenkins?",
      options: [
        "Typed directly inside `sh 'curl -H ...'` commands.",
        "Stored safely inside Manage Jenkins > Credentials and loaded with `credentials('id')`.",
        "Pasted into the Job Description."
      ],
      correctIndex: 1,
      explanation: "Jenkins Credentials encrypts secrets and automatically masks them as `****` in Console Output."
    },
    {
      id: "jk5",
      question: "What does a Jenkins `input` step do before a Production deploy stage?",
      options: [
        "It pauses the pipeline until a human reviews the build and clicks Proceed or Abort.",
        "It immediately restarts every computer in the building.",
        "It erases all build history."
      ],
      correctIndex: 0,
      explanation: "The `input` step creates a human safety gate so Production deployments only happen when approved."
    }
  ];

  function hasJenkinsfileFix(code) {
    const active = (code || "").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    return active.includes("--env=STAGING") && !active.includes("STAGNG");
  }

  function createInitialState() {
    return {
      theme: "light",
      coachMode: true,
      introSeen: false,
      activeView: "dashboard", // dashboard | stageview | console | jenkinsfile | agents | credentials
      selectedBuildId: 14,
      selectedBlockId: "agent",
      blocksRead: [],
      jenkinsfileText: BUGGY_JENKINSFILE,
      nextBuildId: 15,
      quizAnswers: {},
      flags: {
        openedJob: false,
        inspectedFailure: false,
        checkedNodesAndCreds: false,
        fixedJenkinsfile: false,
        ranParamBuild: false,
        approvedInputGate: false,
        completedQuiz: false
      },
      nodes: [
        { name: "Built-In Controller", role: "Manager (UI + Scheduler)", status: "Online", executors: "0 (Protected)", os: "Linux Server", note: "Directs agents — never runs heavy builds directly." },
        { name: "linux-docker-agent-01", role: "Worker Agent", status: "Online (Idle)", executors: "4 executors", os: "Ubuntu 24.04 + Docker", note: "Runs Node.js, Playwright & Docker builds." },
        { name: "win-qa-agent-02", role: "Worker Agent", status: "Online (Idle)", executors: "2 executors", os: "Windows Server 2022", note: "Runs Windows desktop & browser compatibility jobs." }
      ],
      credentials: [
        { id: "shopflow-deploy-key", kind: "Secret text", scope: "Global", description: "API key for Staging/Production deployment script" },
        { id: "git-ssh-bot", kind: "SSH Username with private key", scope: "Global", description: "Read-only key for `checkout scm` from Git" },
        { id: "dockerhub-push-creds", kind: "Username with password", scope: "Global", description: "Registry login for pushing verified container images" }
      ],
      builds: [
        {
          id: 14,
          status: "Failed",
          env: "STAGING",
          startedBy: "Git Webhook (push to main)",
          time: "1 hour ago",
          duration: "54s",
          stages: [
            { name: "Checkout SCM", status: "Passed", time: "6s" },
            { name: "Install & Build", status: "Passed", time: "34s" },
            { name: "Automated Tests", status: "Failed", time: "14s" },
            { name: "Archive Artifacts", status: "Skipped", time: "-" },
            { name: "Deploy Approval", status: "Skipped", time: "-" }
          ],
          console: `Started by Git push event
Running on linux-docker-agent-01 in /var/jenkins_home/workspace/shopflow-pipeline
[Pipeline] stage (Checkout SCM)
PASS: Checked out commit c381a0f from main.
[Pipeline] stage (Install & Build)
+ npm ci && npm run build
PASS: Compiled dist/ bundle cleanly in 34s.
[Pipeline] stage (Automated Tests)
+ npm test -- --env=STAGNG
Masking secret DEPLOY_API_KEY=****
ERROR: Unknown environment 'STAGNG'! Valid values are: STAGING, TEST.
ERROR: script returned exit code 1
[Pipeline] post (always)
PASS: junit publisher recorded 0 passed, 1 configuration failure.
Finished: FAILURE`,
          decoder: [
            "Look at line: `+ npm test -- --env=STAGNG` — there is a typo! It says `STAGNG` instead of `STAGING`!",
            "Because Stage 3 failed with `exit code 1`, Jenkins safely skipped Archive Artifacts and Production Deploy.",
            "Notice `DEPLOY_API_KEY=****` — Jenkins Credentials masked the real key automatically.",
            "Fix this typo inside Jenkinsfile Studio and run a fresh build!"
          ]
        },
        {
          id: 13,
          status: "Passed",
          env: "STAGING",
          startedBy: "Sara Lind (Manual)",
          time: "Yesterday",
          duration: "1m 38s",
          stages: [
            { name: "Checkout SCM", status: "Passed", time: "5s" },
            { name: "Install & Build", status: "Passed", time: "33s" },
            { name: "Automated Tests", status: "Passed", time: "41s" },
            { name: "Archive Artifacts", status: "Passed", time: "8s" },
            { name: "Deploy Approval", status: "Passed", time: "11s" }
          ],
          console: `Started by user Sara Lind\nRunning on linux-docker-agent-01\nPASS: All 12 tests succeeded.\nPASS: Archived dist/ bundle.\nApproved by Sara Lind -> Deployed to Production.\nFinished: SUCCESS`,
          decoder: null
        }
      ]
    };
  }

  let core;

  function getLessons(state) {
    return [
      {
        id: "jk-l1",
        num: 1,
        title: "Read the Jenkins Dashboard & Open `shopflow-pipeline`",
        done: state.flags.openedJob,
        why: "The Jenkins Dashboard shows every automation job, its colored status orb (Green = Pass, Red = Fail), and weather health at a glance.",
        coachNext: "Look at the Jobs table on Dashboard and click `shopflow-pipeline` to open its Stage View.",
        steps: [
          "Inspect the Status orb and Weather Health on the Dashboard.",
          "Click `shopflow-pipeline` to enter the job's Stage View."
        ],
        go: () => {
          state.activeView = "dashboard";
          core.setSpotlight("#openShopflowJobBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l2",
        num: 2,
        title: "Diagnose Failed Build #14 in Stage View & Console Output",
        done: state.flags.inspectedFailure,
        why: "Stage View instantly pinpoints WHICH stage failed; clicking the red box opens Console Output so you see the exact typo or error.",
        coachNext: "In Stage View, click the red `Automated Tests` cell on Build #14 to inspect Console Output and the Plain-English Decoder.",
        steps: [
          "Open Stage View.",
          "Click the red `Automated Tests` box on Build #14.",
          "Read the Console Output and Plain-English Decoder to spot the `STAGNG` typo."
        ],
        go: () => {
          state.activeView = "stageview";
          core.setSpotlight("[data-stage-cell='14-2']");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l3",
        num: 3,
        title: "Inspect Controller vs. Agents and Jenkins Credentials",
        done: state.flags.checkedNodesAndCreds,
        why: "Understanding Agents (worker machines) and Credentials (secret vault) is essential to operating real Jenkins servers safely.",
        coachNext: "Open `Manage: Agents & Nodes` in the left menu (and check `Manage: Credentials`) to see how Jenkins delegates work and hides keys.",
        steps: [
          "Click `Manage: Agents & Nodes` in the left sidebar.",
          "See how the Controller assigns jobs to `linux-docker-agent-01` and `win-qa-agent-02`."
        ],
        go: () => {
          state.activeView = "agents";
          state.flags.checkedNodesAndCreds = true;
          core.setSpotlight("#jkJumpCredsBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l4",
        num: 4,
        title: "Decode & Fix the `Jenkinsfile` Typo",
        done: state.flags.fixedJenkinsfile,
        why: "In Pipeline-as-Code, fixing the `Jenkinsfile` fixes every future build permanently.",
        coachNext: "Open `Jenkinsfile Studio`, click 'Apply Guided Fix' (changes `STAGNG` -> `STAGING`), and click 'Save Jenkinsfile'.",
        steps: [
          "Open `Jenkinsfile Studio` in the sidebar.",
          "Click any block in the Plain-English Decoder to learn Declarative Pipeline syntax.",
          "Click 'Apply Guided Fix (1-Click Helper)' and click 'Save Jenkinsfile'."
        ],
        go: () => {
          state.activeView = "jenkinsfile";
          core.setSpotlight(hasJenkinsfileFix(state.jenkinsfileText) ? "#saveJkFileBtn" : "#jkGuidedFixBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l5",
        num: 5,
        title: "Trigger 'Build with Parameters' & Watch Stages Turn Green",
        done: state.flags.ranParamBuild,
        why: "Parameterized builds let testers and engineers choose target environments without touching pipeline code.",
        coachNext: "Click 'Build with Parameters' in the top right -> pick `STAGING` -> click 'Start Build' and watch the stages execute live!",
        steps: [
          "Click 'Build with Parameters' in the header.",
          "Keep `ENVIRONMENT = STAGING` and `RUN_TESTS = true`, then click 'Start Build'.",
          "Watch Stages 1 to 4 turn green and pause at the Stage 5 Approval Gate!"
        ],
        go: () => {
          state.activeView = "stageview";
          core.setSpotlight("#jkBuildParamBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l6",
        num: 6,
        title: "Approve the Paused Jenkins `input` Production Gate",
        done: state.flags.approvedInputGate,
        why: "Jenkins `input` steps protect Production by waiting for a real human to review Staging results before clicking Proceed.",
        coachNext: "In Stage View, click 'Proceed (Deploy to Production)' inside the yellow Approval Gate banner on your new build!",
        steps: [
          "Open Stage View after your fixed build reaches the amber 'Paused for Input' gate.",
          "Click 'Proceed (Deploy to Production)' to finish the release green!"
        ],
        go: () => {
          state.activeView = "stageview";
          const paused = state.builds.find((b) => b.status === "Paused");
          core.setSpotlight(paused ? "#jkProceedInputBtn" : "#jkBuildParamBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "jk-l7",
        num: 7,
        title: "Finish the 5-Question Jenkins Mastery Quiz",
        done: state.flags.completedQuiz,
        why: "A quick check locks in Jenkinsfile, Agents, Credentials, Post Actions, and Input Gates.",
        coachNext: "Click 'Glossary & Quiz' in the top bar -> switch to Quick Mastery Quiz -> answer all 5 questions.",
        steps: [
          "Click 'Glossary & Quiz' at the top right.",
          "Switch to 'Quick Mastery Quiz' and answer all 5 questions."
        ],
        go: () => core.openGlossaryModal("quiz")
      }
    ];
  }

  function renderSidebar(state) {
    const pausedBuild = state.builds.find((b) => b.status === "Paused");
    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = `
      <div class="sb-nav-section-label">Jenkins Views</div>
      <div class="sb-nav-item ${state.activeView === "dashboard" ? "active" : ""}" data-jv="dashboard"><span>Dashboard (All Jobs)</span></div>
      <div class="sb-nav-item ${state.activeView === "stageview" ? "active" : ""}" data-jv="stageview">
        <span>Stage View</span>
        ${pausedBuild ? `<span class="sb-badge warn">1 gate</span>` : ""}
      </div>
      <div class="sb-nav-item ${state.activeView === "console" ? "active" : ""}" data-jv="console"><span>Console Output (#${state.selectedBuildId})</span></div>
      <div class="sb-nav-item ${state.activeView === "jenkinsfile" ? "active" : ""}" data-jv="jenkinsfile"><span>Jenkinsfile Studio</span></div>

      <div class="sb-nav-section-label">Manage Jenkins</div>
      <div class="sb-nav-item ${state.activeView === "agents" ? "active" : ""}" data-jv="agents"><span>Agents &amp; Nodes</span><span class="sb-badge passed">${state.nodes.length}</span></div>
      <div class="sb-nav-item ${state.activeView === "credentials" ? "active" : ""}" data-jv="credentials"><span>Credentials Vault</span><span class="sb-badge neutral">${state.credentials.length}</span></div>

      <div class="sb-nav-section-label">Build History</div>
      ${state.builds.slice(0, 5).map((b) => `
        <div class="sb-nav-item" data-pick-build="${b.id}" style="font-size:12.5px;">
          <span class="sb-nav-item-left"><span class="jk-orb ${b.status.toLowerCase()}"></span><span>#${b.id} (${escapeHtml(b.env)})</span></span>
          <span style="font-size:11px;color:var(--sb-text-muted);">${escapeHtml(b.duration)}</span>
        </div>
      `).join("")}
    `;

    nav.querySelectorAll("[data-jv]").forEach((el) => {
      el.addEventListener("click", () => {
        core.clearSpotlight();
        state.activeView = el.dataset.jv;
        if (state.activeView === "agents" || state.activeView === "credentials") state.flags.checkedNodesAndCreds = true;
        core.closeMobileSidebar();
        core.saveState();
        core.render();
      });
    });

    nav.querySelectorAll("[data-pick-build]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedBuildId = Number(el.dataset.pickBuild);
        state.activeView = "console";
        if (state.selectedBuildId === 14) state.flags.inspectedFailure = true;
        core.closeMobileSidebar();
        core.saveState();
        core.render();
      });
    });
  }

  function renderHeader(state, title, subtitle) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>${title}</h1>
        <p>${subtitle}</p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn primary" id="jkBuildParamBtn">Build with Parameters</button>
      </div>
    `;
    document.getElementById("jkBuildParamBtn").addEventListener("click", () => openBuildParamModal(state));
  }

  function renderDashboard(state) {
    renderHeader(state, "Jenkins Dashboard", "Self-hosted CI/CD automation server &middot; All configured pipelines");
    const latest = state.builds[0];
    const passCount = state.builds.filter((b) => b.status === "Passed").length;
    const healthPct = Math.round((passCount / Math.max(1, state.builds.length)) * 100);

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Welcome to the Jenkins Dashboard!",
        "Each row below is a <strong>Jenkins Job</strong> (an automated pipeline). The colored dot shows if the last build Passed (Green), Failed (Red), or is Paused waiting for Approval (Amber). Click <strong>shopflow-pipeline</strong> to inspect its Stage View!",
        "Like a factory control screen showing whether each assembly line is running smoothly or needs attention."
      )}
      <div class="sb-table-wrap">
        <table class="sb-table">
          <thead><tr><th>Status</th><th>Weather Health</th><th>Job Name</th><th>Last Build</th><th>Duration</th><th>Action</th></tr></thead>
          <tbody>
            <tr>
              <td><span class="jk-orb ${latest.status.toLowerCase()}" title="${escapeHtml(latest.status)}"></span> <strong style="margin-left:6px;">${escapeHtml(latest.status)}</strong></td>
              <td><span class="sb-badge ${healthPct >= 60 ? "passed" : "warn"}">${healthPct}% (${healthPct >= 60 ? "Sunny" : "Cloudy"})</span></td>
              <td><button type="button" class="sb-btn sm soft" id="openShopflowJobBtn">shopflow-pipeline</button></td>
              <td>#${latest.id} (${escapeHtml(latest.time)})</td>
              <td>${escapeHtml(latest.duration)}</td>
              <td><button class="sb-btn sm primary" id="dashRunShopflowBtn">Build Now</button></td>
            </tr>
            <tr>
              <td><span class="jk-orb passed"></span> <strong style="margin-left:6px;">Passed</strong></td>
              <td><span class="sb-badge passed">100% (Sunny)</span></td>
              <td><strong>nightly-security-scan</strong></td>
              <td>#89 (Today 03:00)</td>
              <td>2m 11s</td>
              <td><span class="sb-badge neutral">Scheduled</span></td>
            </tr>
            <tr>
              <td><span class="jk-orb passed"></span> <strong style="margin-left:6px;">Passed</strong></td>
              <td><span class="sb-badge passed">95% (Sunny)</span></td>
              <td><strong>database-backup-job</strong></td>
              <td>#312 (Today 01:00)</td>
              <td>48s</td>
              <td><span class="sb-badge neutral">Scheduled</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
    document.getElementById("openShopflowJobBtn").addEventListener("click", () => {
      const first = !state.flags.openedJob;
      state.flags.openedJob = true;
      state.activeView = "stageview";
      core.clearSpotlight();
      core.saveState();
      if (first) core.showToast("Lesson 1 Complete! Opened shopflow-pipeline Stage View.", "success");
      core.render();
    });
    document.getElementById("dashRunShopflowBtn").addEventListener("click", () => openBuildParamModal(state));
  }

  function renderStageView(state) {
    renderHeader(state, `Pipeline Stage View ${core.termTip("Stage View")}`, "Job: shopflow-pipeline &middot; Click any colored stage cell to inspect its Console Output");
    const pausedBuild = state.builds.find((b) => b.status === "Paused");
    const stageCols = ["Checkout SCM", "Install & Build", "Automated Tests", "Archive Artifacts", "Deploy Approval"];

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "How to Read Jenkins Stage View:",
        "Each row is one Build (`#14`, `#13`...), and each column is a Stage from your `Jenkinsfile`. Click the red <strong>Automated Tests</strong> cell in Build #14 to open its Console Output!",
        "Like a relay race scorecard showing how fast each runner finished — and exactly who dropped the baton."
      )}

      ${pausedBuild ? `
        <div class="jk-input-gate">
          <div>
            <div style="font-weight:800;font-size:14.5px;">Build #${pausedBuild.id} is Paused at Input Gate ${core.termTip("Input Step (Approval Gate)")}</div>
            <div style="font-size:13px;margin-top:2px;">All automated tests passed and artifacts were archived. Do you approve deploying <strong>shopflow-web</strong> to Production?</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="sb-btn danger" id="jkAbortInputBtn">Abort</button>
            <button class="sb-btn success" id="jkProceedInputBtn">Proceed (Deploy to Production)</button>
          </div>
        </div>
      ` : ""}

      <div class="sb-card" style="overflow-x:auto;">
        <table class="jk-stage-matrix">
          <thead>
            <tr>
              <th style="width:130px;">Build</th>
              ${stageCols.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${state.builds.map((b) => `
              <tr>
                <td style="padding:8px;">
                  <div style="display:flex;align-items:center;gap:7px;">
                    <span class="jk-orb ${b.status.toLowerCase()}"></span>
                    <strong>#${b.id}</strong>
                  </div>
                  <div style="font-size:11.5px;color:var(--sb-text-secondary);">${escapeHtml(b.env)} &middot; ${escapeHtml(b.time)}</div>
                </td>
                ${b.stages.map((st, sIdx) => `
                  <td>
                    <div class="jk-stage-cell ${st.status.toLowerCase()}" data-stage-cell="${b.id}-${sIdx}" data-open-build="${b.id}">
                      <div>${escapeHtml(st.status)}</div>
                      <div style="font-size:11px;font-weight:500;opacity:0.85;">${escapeHtml(st.time)}</div>
                    </div>
                  </td>
                `).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-open-build]").forEach((cell) => {
      cell.addEventListener("click", () => {
        state.selectedBuildId = Number(cell.dataset.openBuild);
        state.activeView = "console";
        if (state.selectedBuildId === 14) {
          const first = !state.flags.inspectedFailure;
          state.flags.inspectedFailure = true;
          core.clearSpotlight();
          if (first) core.showToast("Lesson 2 Complete! Opened Console Output for Failed Build #14.", "success");
        }
        core.saveState();
        core.render();
      });
    });

    const proceedBtn = document.getElementById("jkProceedInputBtn");
    if (proceedBtn && pausedBuild) {
      proceedBtn.addEventListener("click", () => {
        pausedBuild.status = "Passed";
        pausedBuild.stages[4] = { name: "Deploy Approval", status: "Passed", time: "Approved" };
        pausedBuild.console += `\n\n[Pipeline] input -> Approved by You (Learner)!\n+ ./scripts/deploy-prod.sh\nPASS: Deployed shopflow-web to Production cleanly.\nFinished: SUCCESS`;
        const first = !state.flags.approvedInputGate;
        state.flags.approvedInputGate = true;
        core.clearSpotlight();
        core.saveState();
        core.showToast(first ? `Lesson 6 Complete! Build #${pausedBuild.id} deployed to Production.` : `Build #${pausedBuild.id} deployed!`, "success");
        core.render();
      });
    }

    const abortBtn = document.getElementById("jkAbortInputBtn");
    if (abortBtn && pausedBuild) {
      abortBtn.addEventListener("click", () => {
        pausedBuild.status = "Failed";
        pausedBuild.stages[4] = { name: "Deploy Approval", status: "Failed", time: "Aborted" };
        pausedBuild.console += `\n\n[Pipeline] input -> Aborted by user.\nFinished: ABORTED`;
        core.saveState();
        core.showToast(`Build #${pausedBuild.id} deployment aborted safely.`, "warn");
        core.render();
      });
    }
  }

  function renderConsole(state) {
    const b = state.builds.find((x) => x.id === state.selectedBuildId) || state.builds[0];
    renderHeader(state, `Console Output &mdash; Build #${b.id} ${core.termTip("Console Output")}`, `Status: ${b.status} &middot; Triggered by ${b.startedBy}`);
    const body = document.getElementById("viewBody");
    body.innerHTML = `
      <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button class="sb-btn sm" id="backStageBtn">&lt;- Back to Stage View</button>
        <span class="sb-badge ${b.status === "Passed" ? "passed" : b.status === "Paused" ? "warn" : "failed"}">${escapeHtml(b.status)}</span>
        <span style="font-size:12.5px;color:var(--sb-text-secondary);">Duration: ${escapeHtml(b.duration)} &middot; Env: ${escapeHtml(b.env)}</span>
      </div>
      ${state.coachMode && b.decoder ? `
        <div class="sb-decoder-box">
          <strong>Plain-English Console Decoder (How to Spot the Bug Fast):</strong>
          <ul>${b.decoder.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
        </div>
      ` : ""}
      <div class="sb-terminal" style="max-height:420px;">${formatLogsHtml(b.console)}</div>
    `;
    document.getElementById("backStageBtn").addEventListener("click", () => {
      state.activeView = "stageview";
      core.saveState();
      core.render();
    });
  }

  function renderJenkinsfile(state) {
    renderHeader(state, `Jenkinsfile Studio ${core.termTip("Jenkinsfile")}`, "Decode Declarative Pipeline syntax & fix the broken test command");
    const blk = JENKINSFILE_BLOCKS.find((b) => b.id === state.selectedBlockId) || JENKINSFILE_BLOCKS[0];
    const isFixed = hasJenkinsfileFix(state.jenkinsfileText);

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Fix the Jenkinsfile to Make Future Builds Turn Green!",
        "Look at line 12 in the editor below: <code>sh 'npm test -- --env=STAGNG'</code> has a typo! Click <strong>Apply Guided Fix</strong> (or fix `STAGNG` -> `STAGING` yourself), then click <strong>Save Jenkinsfile</strong>.",
        "Correcting a typo on the laminated kitchen recipe card so every future meal comes out right."
      )}

      <div class="sb-card" style="margin-bottom:15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <strong>Live Editable <code>Jenkinsfile</code> (main branch)</strong>
            <span class="sb-badge ${isFixed ? "passed" : "failed"}" style="margin-left:6px;">${isFixed ? "Valid Syntax (--env=STAGING)" : "Has Typo (--env=STAGNG)"}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${!isFixed ? `<button class="sb-btn primary" id="jkGuidedFixBtn">Apply Guided Fix (1-Click Helper)</button>` : ""}
            <button class="sb-btn success" id="saveJkFileBtn">Save Jenkinsfile</button>
          </div>
        </div>
        <textarea class="sb-code-textarea" id="jkFileEditor" spellcheck="false" style="min-height:240px;">${escapeHtml(state.jenkinsfileText)}</textarea>
      </div>

      <h3 style="font-size:15px;margin-bottom:10px;">Plain-English Jenkinsfile Decoder (Click any block)</h3>
      <div class="sb-two-col">
        <div class="sb-code-shell">
          <div class="sb-code-toolbar"><span>Declarative Pipeline Anatomy</span><span>Groovy DSL</span></div>
          ${JENKINSFILE_BLOCKS.map((b) => `
            <div class="sb-code-block-btn ${b.id === blk.id ? "active" : ""}" data-jk-blk="${b.id}">
              <div class="sb-block-tag">${escapeHtml(b.label)}</div>
              <div>${escapeHtml(b.code)}</div>
            </div>
          `).join("")}
        </div>
        <div class="sb-card">
          <div class="sb-kpi-label" style="margin-bottom:5px;">Plain-English Explanation</div>
          <h4 style="font-size:15.5px;color:var(--sb-accent);margin-bottom:9px;">${escapeHtml(blk.label)}</h4>
          <p style="margin-bottom:10px;"><strong>What it does:</strong> ${escapeHtml(blk.plain)}</p>
          <div class="term-popover-analogy" style="margin-bottom:10px;"><strong>Everyday Analogy:</strong> ${escapeHtml(blk.analogy)}</div>
          <div class="sb-decoder-box"><strong>Why teams use this:</strong> ${escapeHtml(blk.why)}</div>
        </div>
      </div>
    `;

    const fixBtn = document.getElementById("jkGuidedFixBtn");
    if (fixBtn) {
      fixBtn.addEventListener("click", () => {
        document.getElementById("jkFileEditor").value = FIXED_JENKINSFILE;
        core.setSpotlight("#saveJkFileBtn");
        core.showToast("Fixed 'STAGNG' -> 'STAGING'! Now click 'Save Jenkinsfile'.", "success");
      });
    }

    document.getElementById("saveJkFileBtn").addEventListener("click", () => {
      state.jenkinsfileText = document.getElementById("jkFileEditor").value;
      const fixedNow = hasJenkinsfileFix(state.jenkinsfileText);
      if (fixedNow) {
        const first = !state.flags.fixedJenkinsfile;
        state.flags.fixedJenkinsfile = true;
        core.clearSpotlight();
        core.showToast(first ? "Lesson 4 Complete! Jenkinsfile saved cleanly. Now trigger 'Build with Parameters'!" : "Jenkinsfile saved!", "success");
      } else {
        core.showToast("Saved, but the typo 'STAGNG' is still present! Try 'Apply Guided Fix'.", "warn");
      }
      core.saveState();
      core.render();
    });

    body.querySelectorAll("[data-jk-blk]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedBlockId = el.dataset.jkBlk;
        core.saveState();
        core.render();
      });
    });
  }

  function renderAgents(state) {
    state.flags.checkedNodesAndCreds = true;
    core.saveState();
    renderHeader(state, `Manage Jenkins: Agents &amp; Nodes ${core.termTip("Controller & Agent")}`, "How Jenkins splits work between the Manager (Controller) and Worker Computers (Agents)");
    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Why doesn't Jenkins run builds directly on its main server?",
        "If one bad script eats 100% CPU or crashes, you don't want the whole Jenkins dashboard to crash! So the <strong>Built-In Controller</strong> hands jobs off to separate <strong>Worker Agents</strong>.",
        "Like a restaurant manager standing at the counter handing orders to separate cooks at Grill Station and Salad Station.",
        `<button class="sb-btn sm primary" id="jkJumpCredsBtn">Inspect Credentials Vault -&gt;</button>`
      )}
      <div class="jk-node-grid">
        ${state.nodes.map((n) => `
          <div class="jk-node-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong>${escapeHtml(n.name)}</strong>
              <span class="sb-badge passed">${escapeHtml(n.status)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--sb-accent);font-weight:700;margin-bottom:6px;">${escapeHtml(n.role)}</div>
            <div style="font-size:12.5px;color:var(--sb-text-secondary);margin-bottom:6px;">OS: ${escapeHtml(n.os)} &middot; Executors: ${escapeHtml(n.executors)}</div>
            <p style="font-size:12.5px;">${escapeHtml(n.note)}</p>
          </div>
        `).join("")}
      </div>
    `;
    const jc = document.getElementById("jkJumpCredsBtn");
    if (jc) {
      jc.addEventListener("click", () => {
        state.activeView = "credentials";
        core.clearSpotlight();
        core.saveState();
        core.render();
      });
    }
  }

  function renderCredentials(state) {
    state.flags.checkedNodesAndCreds = true;
    core.saveState();
    renderHeader(state, `Manage Jenkins: Credentials Vault ${core.termTip("Jenkins Credentials")}`, "Encrypted passwords, API keys, and SSH keys referenced safely by ID in your Jenkinsfile");
    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "How Jenkins Hides Secrets:",
        "Your `Jenkinsfile` only mentions the harmless ID <code>credentials('shopflow-deploy-key')</code>. Jenkins injects the real password at runtime and replaces it with <code>****</code> if anything prints it to Console Output!"
      )}
      <div class="sb-table-wrap">
        <table class="sb-table">
          <thead><tr><th>Credential ID</th><th>Kind</th><th>Stored Secret</th><th>Description</th></tr></thead>
          <tbody>
            ${state.credentials.map((c) => `
              <tr>
                <td><code>${escapeHtml(c.id)}</code></td>
                <td><span class="sb-badge active">${escapeHtml(c.kind)}</span></td>
                <td><span class="sb-badge neutral">Encrypted (****)</span></td>
                <td style="font-size:12.5px;color:var(--sb-text-secondary);">${escapeHtml(c.description)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function openBuildParamModal(state) {
    const isFixed = hasJenkinsfileFix(state.jenkinsfileText);
    core.openModal(
      "Build with Parameters — shopflow-pipeline",
      `
        <p style="font-size:13px;color:var(--sb-text-secondary);margin-bottom:12px;">
          Choose your <strong>Build Parameters</strong> ${core.termTip("Build with Parameters")} below.
          ${isFixed
            ? "Your Jenkinsfile is fixed (<code>--env=STAGING</code>), so this build will pass Stages 1-4 and pause at the Production Approval Gate!"
            : "Note: Your Jenkinsfile still contains the <code>STAGNG</code> typo, so Stage 3 will fail until you fix it in Jenkinsfile Studio."
          }
        </p>
        <div class="sb-form-group">
          <label>ENVIRONMENT</label>
          <select id="bpEnv" class="sb-select"><option value="STAGING">STAGING</option><option value="TEST">TEST</option></select>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
          <input type="checkbox" id="bpTests" checked />
          <strong>RUN_TESTS (Run Automated QA Suite)</strong>
        </label>
      `,
      `<button class="sb-btn" id="cBp">Cancel</button><button class="sb-btn primary" id="goBp">Start Build</button>`
    );
    document.getElementById("cBp").addEventListener("click", core.closeModal);
    document.getElementById("goBp").addEventListener("click", () => {
      const env = document.getElementById("bpEnv").value;
      const runTests = document.getElementById("bpTests").checked;
      core.closeModal();
      runSimulatedBuild(state, env, runTests);
    });
  }

  function runSimulatedBuild(state, env, runTests) {
    const id = state.nextBuildId++;
    const fixed = hasJenkinsfileFix(state.jenkinsfileText) || !runTests;
    const b = {
      id,
      status: "Running",
      env,
      startedBy: "You (Build with Parameters)",
      time: "Just now",
      duration: "Running...",
      stages: [
        { name: "Checkout SCM", status: "Running", time: "..." },
        { name: "Install & Build", status: "Skipped", time: "-" },
        { name: "Automated Tests", status: "Skipped", time: "-" },
        { name: "Archive Artifacts", status: "Skipped", time: "-" },
        { name: "Deploy Approval", status: "Skipped", time: "-" }
      ],
      console: `Started by user You (Learner) with parameters: ENVIRONMENT=${env}, RUN_TESTS=${runTests}\nAllocated Agent: linux-docker-agent-01\n[Pipeline] stage (Checkout SCM)...`,
      decoder: null
    };
    state.builds.unshift(b);
    state.selectedBuildId = id;
    state.activeView = "stageview";
    core.render();
    core.showToast(`Started Build #${id} on linux-docker-agent-01...`);

    setTimeout(() => {
      b.stages[0] = { name: "Checkout SCM", status: "Passed", time: "5s" };
      b.stages[1] = { name: "Install & Build", status: "Passed", time: "29s" };
      b.stages[2] = { name: "Automated Tests", status: "Running", time: "..." };
      core.render();
    }, 900);

    setTimeout(() => {
      if (fixed) {
        b.stages[2] = { name: "Automated Tests", status: runTests ? "Passed" : "Skipped", time: runTests ? "36s" : "Skipped" };
        b.stages[3] = { name: "Archive Artifacts", status: "Passed", time: "7s" };
        b.stages[4] = { name: "Deploy Approval", status: "Paused", time: "Waiting" };
        b.status = "Paused";
        b.duration = "1m 17s";
        b.console += `\nPASS: Checkout SCM & Build succeeded.\n+ npm test -- --env=${env}\nMasking secret DEPLOY_API_KEY=****\nPASS: All 12 automated tests passed!\nPASS: Archived dist/ bundle.\n[Pipeline] input -> Paused waiting for human approval to deploy to Production...`;
        const first = !state.flags.ranParamBuild;
        state.flags.ranParamBuild = true;
        core.setSpotlight("#jkProceedInputBtn");
        core.saveState();
        core.showToast(first ? `Lesson 5 Complete! Build #${id} passed tests and is waiting at the Production Approval Gate!` : `Build #${id} waiting for Approval!`, "success");
      } else {
        b.stages[2] = { name: "Automated Tests", status: "Failed", time: "12s" };
        b.status = "Failed";
        b.duration = "46s";
        b.console += `\n+ npm test -- --env=STAGNG\nERROR: Unknown environment 'STAGNG'!\nERROR: script returned exit code 1\nFinished: FAILURE`;
        b.decoder = ["Your Jenkinsfile still has the typo `STAGNG`. Fix it in Jenkinsfile Studio first!"];
        core.saveState();
        core.showToast(`Build #${id} failed on Automated Tests (fix the Jenkinsfile typo first!).`, "warn");
      }
      core.render();
    }, 2000);
  }

  core = window.SandboxCore.create({
    storageKey: "jenkins_sandbox_v1",
    toolName: "Jenkins",
    introTitle: "Welcome to the Jenkins Interactive Sandbox",
    introSubtitle: "Practice how teams run self-hosted CI/CD pipelines using Jenkinsfiles, Stage View, Agents, Credentials, and Approval Gates.",
    introCards: [
      { title: "1. Jenkinsfile (Recipe)", text: "A Pipeline-as-Code file saved in Git listing every Stage (Build -> Test -> Deploy).", color: "#d33833" },
      { title: "2. Controller & Agents", text: "The Controller schedules jobs; separate Worker Agents run the heavy builds safely.", color: "#1d70b8" },
      { title: "3. Stage View & Console", text: "Color-coded build scoreboard where clicking any red box shows the exact error log.", color: "#1ea653" },
      { title: "4. Credentials & Input Gate", text: "Secrets stay masked as `****`, and Production pauses until a human clicks Proceed.", color: "#d9822b" }
    ],
    introMission: "Build #14 failed because of a typo in the Jenkinsfile. Follow the 7 short lessons at the bottom to diagnose Console Output, explore Agents & Credentials, fix the Jenkinsfile, run a parameterized build, and approve Production deploy!",
    terms: TERMS,
    quiz: QUIZ,
    createInitialState,
    getLessons,
    onRender: (state) => {
      renderSidebar(state);
      if (state.activeView === "dashboard") renderDashboard(state);
      else if (state.activeView === "stageview") renderStageView(state);
      else if (state.activeView === "console") renderConsole(state);
      else if (state.activeView === "jenkinsfile") renderJenkinsfile(state);
      else if (state.activeView === "agents") renderAgents(state);
      else renderCredentials(state);
    }
  });

  document.getElementById("logoHomeBtn").addEventListener("click", () => {
    core.getState().activeView = "dashboard";
    core.saveState();
    core.render();
  });

  core.start();
})();
