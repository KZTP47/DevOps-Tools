(function () {
  "use strict";

  const { escapeHtml, nowStamp, formatLogsHtml } = window.SandboxCore;

  const TERMS = {
    "Dockerfile": {
      plain: "A simple text recipe file that tells Docker step-by-step how to package your app and all its required libraries into an Image.",
      analogy: "Like a written cooking recipe listing ingredients (`FROM`) and steps (`COPY`, `RUN`, `CMD`).",
      realJob: "Every containerized project keeps a `Dockerfile` in Git so CI/CD pipelines can build identical images every time."
    },
    "Docker Image": {
      plain: "A read-only, packaged template containing your app code, Node/Python runtime, and settings — ready to start anywhere.",
      analogy: "Like a sealed frozen meal box in the supermarket: it isn't hot yet, and you can make 100 identical dinners from the same box design.",
      realJob: "Images are tagged with versions (like `shopflow-app:1.0`) and pushed to registries like Docker Hub or Azure Container Registry."
    },
    "Docker Container": {
      plain: "A live, running copy started from an Image. You can start, stop, inspect logs, or delete a container without changing the Image.",
      analogy: "Like heating up that frozen meal on your plate — it is actually running and serving food right now!",
      realJob: "If a container crashes or gets messy, teams simply delete it and spin up a clean replacement from the same Image in 1 second."
    },
    "Port Mapping (-p 8080:3000)": {
      plain: "Connects a door on YOUR computer (`8080`) to the door inside the container (`3000`) so your web browser can open `http://localhost:8080`.",
      analogy: "Like connecting a hallway door (8080) to the restaurant's kitchen window (3000) so orders can pass through.",
      realJob: "Always read `-p HOST:CONTAINER` left-to-right: left is your browser port, right is the port the app listens on inside the container."
    },
    "Docker Volume": {
      plain: "A safe storage folder kept OUTSIDE the container so important data (like database orders) survives even if the container is stopped or deleted.",
      analogy: "Like plugging a USB memory stick into a rented laptop — if you return the laptop, your photos are still safe on the USB stick!",
      realJob: "Databases like PostgreSQL and MySQL ALWAYS mount a Volume (such as `pg_data:/var/lib/postgresql/data`)."
    },
    "Docker Compose": {
      plain: "A tool that reads `docker-compose.yml` to start, connect, and stop MULTIPLE containers together (like Web App + Database) with one single command: `docker compose up -d`.",
      analogy: "Like turning on a whole home theater (TV + Speakers + Console) with one universal remote button.",
      realJob: "Developers run `docker compose up -d` on Day 1 of a new job to boot the entire company's app locally in 10 seconds."
    },
    "Layer Caching": {
      plain: "Docker saves each Dockerfile step as a reusable layer. Copying `package.json` and running `npm ci` BEFORE copying source code makes rebuilds 10x faster!",
      analogy: "Like pre-making pizza dough in advance so you only have to swap toppings when a customer changes their mind.",
      realJob: "Good Dockerfiles order slow rarely-changing steps first so CI pipelines stay super fast."
    }
  };

  const DOCKERFILE_BLOCKS = [
    {
      id: "from",
      label: "1. `FROM node:20-alpine` — Pick the starting base box",
      code: `FROM node:20-alpine`,
      plain: "Starts from a tiny, official Linux + Node.js 20 image (`alpine` is a super lightweight 45 MB Linux!).",
      analogy: "Buying a ready-made pizza crust instead of growing wheat from scratch.",
      why: "Small `alpine` images download fast and have fewer security risks."
    },
    {
      id: "workdir",
      label: "2. `WORKDIR /app` — Create & enter the app folder",
      code: `WORKDIR /app`,
      plain: "Creates the `/app` folder inside the container and makes it our current working directory for all following lines.",
      analogy: "Clearing a clean spot on the kitchen counter before setting down bowls.",
      why: "Keeps your app neatly organized instead of dumping files into Linux root `/`."
    },
    {
      id: "deps",
      label: "3. `COPY package*.json` & `RUN npm ci` — Fast Layer Caching!",
      code: `COPY package*.json ./
RUN npm ci --omit=dev`,
      plain: "Copies ONLY the library list (`package.json`) first and installs packages. If you later change your app code, Docker reuses this cached layer instantly!",
      analogy: "Keeping your pantry stocked so you don't drive to the grocery store every time you tweak a sauce.",
      why: "Saves minutes on every rebuild thanks to Docker Layer Caching."
    },
    {
      id: "copycmd",
      label: "4. `COPY . .`, `EXPOSE 3000`, `CMD` — Add code & start command",
      code: `COPY . .
EXPOSE 3000
CMD ["npm", "start"]`,
      plain: "Copies your ShopFlow app code into the box, documents that the app listens on container port `3000`, and sets the default startup command (`npm start`).",
      analogy: "Putting the dish in the oven and sticking a label on the box: 'Heat at 3000 when ready to serve.'",
      why: "`RUN` happens while BUILDING the Image; `CMD` happens when STARTING a Container."
    }
  ];

  const COMPOSE_YAML = `services:
  shopflow-web:
    image: shopflow-app:1.0
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://shop:secret@postgres-db:5432/shopflow
    depends_on:
      - postgres-db

  postgres-db:
    image: postgres:16-alpine
    volumes:
      - pg_shopflow_data:/var/lib/postgresql/data

volumes:
  pg_shopflow_data:`;

  const QUIZ = [
    {
      id: "dk1",
      question: "What is the easiest way to tell the difference between a Docker Image and a Docker Container?",
      options: [
        "An Image is a read-only packaged blueprint (frozen meal box), while a Container is a live running instance started from that Image.",
        "An Image is only for photos (JPG/PNG), while a Container is for databases.",
        "They are completely identical words."
      ],
      correctIndex: 0,
      explanation: "One Docker Image (like `shopflow-app:1.0`) can be used to launch 1, 5, or 100 identical running Containers."
    },
    {
      id: "dk2",
      question: "What does `-p 8080:3000` mean in `docker run -d -p 8080:3000 shopflow-app:1.0`?",
      options: [
        "Wait 8080 seconds before running 3000 tests.",
        "Connect port 8080 on YOUR computer (`localhost:8080`) to port 3000 inside the running container.",
        "Delete 8080 files from port 3000."
      ],
      correctIndex: 1,
      explanation: "Port mapping is always HOST_PORT:CONTAINER_PORT — opening `http://localhost:8080` in your browser routes traffic into the container's port 3000."
    },
    {
      id: "dk3",
      question: "Why should a database container (like PostgreSQL) ALWAYS use a Docker Volume?",
      options: [
        "To make the container speakers louder.",
        "So customer data stays safely stored OUTSIDE the container and survives even if the container is deleted or upgraded.",
        "Because Docker refuses to install Linux without a Volume."
      ],
      correctIndex: 1,
      explanation: "Files inside a container disappear when the container is deleted. A Docker Volume persists data safely across restarts and upgrades."
    },
    {
      id: "dk4",
      question: "In a Dockerfile, why do engineers `COPY package.json` and `RUN npm ci` BEFORE `COPY . .`?",
      options: [
        "To take advantage of Layer Caching — so editing source code does not force re-downloading all packages every build.",
        "Because Docker deletes `package.json` if it comes last.",
        "Only for visual decoration."
      ],
      correctIndex: 0,
      explanation: "Docker caches unchanged layers from top to bottom. Putting `npm ci` before app code keeps rebuilds super fast."
    },
    {
      id: "dk5",
      question: "What problem does `docker compose up -d` solve?",
      options: [
        "It replaces the need for Git.",
        "It starts and connects multiple containers (such as a web app + database + volume) together using one `docker-compose.yml` file.",
        "It writes JavaScript code automatically."
      ],
      correctIndex: 1,
      explanation: "Docker Compose orchestrates multi-container stacks locally with one simple command instead of running long manual `docker run` commands."
    }
  ];

  function createInitialState() {
    return {
      theme: "light",
      coachMode: true,
      introSeen: false,
      activeView: "dockerfile", // containers | images | dockerfile | volumes | compose | terminal
      selectedDfBlock: "from",
      dfBlocksRead: [],
      buildCount: 0,
      buildLog: "Click 'Build Image' above to watch Docker build shopflow-app:1.0 layer by layer!",
      volumeRecords: [
        { id: "ORD-1001", item: "Running Shoes", savedAt: "Stored safely on pg_shopflow_data volume" }
      ],
      composeRunning: false,
      terminalHistory: [
        { cmd: "docker --version", out: "Docker version 27.3.1, build ce12230 (Safe Local Sandbox Ready!)" }
      ],
      quizAnswers: {},
      flags: {
        decodedDockerfile: false,
        builtImage: false,
        ranAndPreviewed: false,
        usedLogsOrTerminal: false,
        testedVolumeOrStop: false,
        ranComposeUp: false,
        completedQuiz: false
      },
      images: [
        { id: "img-node", repo: "node", tag: "20-alpine", size: "132 MB", created: "2 weeks ago", layers: 4 },
        { id: "img-pg", repo: "postgres", tag: "16-alpine", size: "244 MB", created: "2 weeks ago", layers: 8 }
      ],
      containers: [
        {
          id: "c-901a",
          name: "sample-nginx-welcome",
          image: "nginx:alpine",
          status: "Exited",
          hostPort: 8081,
          containerPort: 80,
          created: "Yesterday",
          logs: "[2026-11-30 14:01] nginx: ready for start up\n[2026-11-30 14:15] Received SIGTERM -> Container stopped cleanly (Exit 0)."
        }
      ]
    };
  }

  let core;

  function getLessons(state) {
    return [
      {
        id: "dk-l1",
        num: 1,
        title: "Decode a Real `Dockerfile` (The Container Recipe)",
        done: state.flags.decodedDockerfile,
        why: "Understanding `FROM`, `WORKDIR`, `COPY`, `RUN`, `EXPOSE`, and `CMD` demystifies every Dockerfile you will ever see.",
        coachNext: "In Dockerfile Studio, click at least 2 blocks on the left to read their plain-English explanations.",
        steps: [
          "Open `Dockerfile Studio`.",
          "Click at least 2 sections (`FROM`, `WORKDIR`, `COPY/RUN`, `CMD`) to read how Docker builds an Image."
        ],
        go: () => {
          state.activeView = "dockerfile";
          core.setSpotlight("[data-df-blk='deps']");
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l2",
        num: 2,
        title: "Build Your First Docker Image (`shopflow-app:1.0`)",
        done: state.flags.builtImage,
        why: "`docker build` turns a `Dockerfile` recipe into a portable, reusable Image ready to run on any machine.",
        coachNext: "Click 'Build Image (docker build -t shopflow-app:1.0 .)' and watch all 6 layers complete!",
        steps: [
          "In `Dockerfile Studio`, click 'Build Image (docker build -t shopflow-app:1.0 .)'.",
          "Watch Steps [1/6] through [6/6] succeed and appear in your Images list!"
        ],
        go: () => {
          state.activeView = "dockerfile";
          core.setSpotlight("#dkBuildImgBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l3",
        num: 3,
        title: "Run a Container with Port Mapping (`8080:3000`) & Preview It!",
        done: state.flags.ranAndPreviewed,
        why: "Starting a container from your Image with `-p 8080:3000` brings your website live on `localhost:8080`.",
        coachNext: state.containers.some((c) => c.image === "shopflow-app:1.0" && c.status === "Running")
          ? "Now click 'Open localhost:8080 Preview' on your running shopflow container!"
          : "Open `Images` -> click 'Run Container' on `shopflow-app:1.0` (Port 8080:3000) -> then click 'Open localhost:8080 Preview'!",
        steps: [
          "Go to `Images` and click 'Run Container' next to `shopflow-app:1.0`.",
          "Map Host Port `8080` -> Container Port `3000` and click Start Container.",
          "In `Containers`, click 'Open localhost:8080 Preview' to see your containerized store live!"
        ],
        go: () => {
          const runningShop = state.containers.find((c) => c.image === "shopflow-app:1.0" && c.status === "Running");
          if (runningShop) {
            state.activeView = "containers";
            core.setSpotlight(`[data-preview-c='${runningShop.id}']`);
          } else {
            state.activeView = "images";
            const img = state.images.find((i) => i.repo === "shopflow-app");
            core.setSpotlight(img ? `[data-run-img='${img.id}']` : "#dkBuildImgBtn");
            if (!img) state.activeView = "dockerfile";
          }
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l4",
        num: 4,
        title: "Inspect Container Logs & Try a Real Docker CLI Command",
        done: state.flags.usedLogsOrTerminal,
        why: "In real DevOps work, `docker ps` and `docker logs` are the #1 commands you use every single day to check running apps.",
        coachNext: "Open `Docker Terminal` and click a 1-click command chip like `docker ps -a` or `docker images` (or type it yourself!).",
        steps: [
          "Open `Docker Terminal` in the left menu.",
          "Click any command chip (such as `docker ps -a`) or type a command and press Run."
        ],
        go: () => {
          state.activeView = "terminal";
          core.setSpotlight("[data-cli-chip='docker ps -a']");
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l5",
        num: 5,
        title: "Test Persistent Storage with Docker Volumes",
        done: state.flags.testedVolumeOrStop,
        why: "Containers are temporary — Volumes keep database records safe even when a container is deleted and replaced!",
        coachNext: "Open `Volumes` and click 'Save New Order & Recreate DB Container' to watch the data survive!",
        steps: [
          "Open `Volumes` in the left menu.",
          "Click 'Save New Order & Recreate DB Container' and watch your data stay 100% safe."
        ],
        go: () => {
          state.activeView = "volumes";
          core.setSpotlight("#dkTestVolumeBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l6",
        num: 6,
        title: "Boot a Full Multi-Container Stack with Docker Compose",
        done: state.flags.ranComposeUp,
        why: "Real apps have both a Web App AND a Database. `docker compose up -d` starts and networks them together with one click!",
        coachNext: "Open `Docker Compose` and click 'Run: docker compose up -d' to boot both `shopflow-web` and `postgres-db` together!",
        steps: [
          "Open `Docker Compose` in the left menu.",
          "Inspect `docker-compose.yml` showing both services.",
          "Click 'Run: docker compose up -d' and watch both boxes light up green!"
        ],
        go: () => {
          state.activeView = "compose";
          core.setSpotlight("#dkComposeUpBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "dk-l7",
        num: 7,
        title: "Finish the 5-Question Docker Mastery Quiz",
        done: state.flags.completedQuiz,
        why: "Quick review locks in Image vs. Container, Port Mapping, Volumes, Caching, and Compose.",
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
    const runningCount = state.containers.filter((c) => c.status === "Running").length;
    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = `
      <div class="sb-nav-section-label">Docker Desktop</div>
      <div class="sb-nav-item ${state.activeView === "containers" ? "active" : ""}" data-dv="containers">
        <span>Containers</span>
        <span class="sb-badge ${runningCount ? "passed" : "neutral"}">${runningCount} running</span>
      </div>
      <div class="sb-nav-item ${state.activeView === "images" ? "active" : ""}" data-dv="images">
        <span>Images</span>
        <span class="sb-badge neutral">${state.images.length}</span>
      </div>
      <div class="sb-nav-item ${state.activeView === "volumes" ? "active" : ""}" data-dv="volumes">
        <span>Volumes</span>
        <span class="sb-badge neutral">1</span>
      </div>
      <div class="sb-nav-section-label">Build &amp; Compose</div>
      <div class="sb-nav-item ${state.activeView === "dockerfile" ? "active" : ""}" data-dv="dockerfile"><span>Dockerfile Studio</span></div>
      <div class="sb-nav-item ${state.activeView === "compose" ? "active" : ""}" data-dv="compose">
        <span>Docker Compose</span>
        <span class="sb-badge ${state.composeRunning ? "passed" : "neutral"}">${state.composeRunning ? "Up" : "Down"}</span>
      </div>
      <div class="sb-nav-item ${state.activeView === "terminal" ? "active" : ""}" data-dv="terminal"><span>Docker CLI Terminal</span></div>
    `;
    nav.querySelectorAll("[data-dv]").forEach((el) => {
      el.addEventListener("click", () => {
        core.clearSpotlight();
        state.activeView = el.dataset.dv;
        core.closeMobileSidebar();
        core.saveState();
        core.render();
      });
    });
  }

  function buildShopflowImage(state) {
    state.buildCount += 1;
    const cached = state.buildCount > 1;
    state.buildLog = `[+] Building shopflow-app:1.0 (build #${state.buildCount})
 => [1/6] FROM docker.io/library/node:20-alpine              ${cached ? "CACHED (0.0s)" : "DONE (1.4s)"}
 => [2/6] WORKDIR /app                                       ${cached ? "CACHED (0.0s)" : "DONE (0.1s)"}
 => [3/6] COPY package*.json ./                              ${cached ? "CACHED (0.0s)" : "DONE (0.1s)"}
 => [4/6] RUN npm ci --omit=dev                              ${cached ? "CACHED (0.0s) <-- Fast Layer Cache!" : "DONE (4.2s)"}
 => [5/6] COPY . .                                           DONE (0.2s)
 => [6/6] EXPOSE 3000 & CMD ["npm", "start"]                 DONE (0.1s)
PASS: Successfully tagged shopflow-app:1.0 (158 MB)!`;

    if (!state.images.some((i) => i.repo === "shopflow-app" && i.tag === "1.0")) {
      state.images.unshift({
        id: "img-shopflow",
        repo: "shopflow-app",
        tag: "1.0",
        size: "158 MB",
        created: "Just now",
        layers: 6
      });
    }
    const first = !state.flags.builtImage;
    state.flags.builtImage = true;
    core.clearSpotlight();
    core.saveState();
    core.showToast(
      first
        ? "Lesson 2 Complete! Built Image `shopflow-app:1.0`. Next: run it as a Container!"
        : "Rebuilt `shopflow-app:1.0` super fast using Layer Caching!",
      "success"
    );
    core.render();
  }

  function startContainer(state, imgName, containerName, hostPort, containerPort) {
    const id = "c-" + Math.random().toString(16).slice(2, 6);
    const existing = state.containers.find((c) => c.name === containerName);
    if (existing) {
      existing.status = "Running";
      existing.logs += `\n[${nowStamp()}] Container restarted cleanly on port ${containerPort} (mapped to localhost:${hostPort}).`;
      core.saveState();
      return existing;
    }
    const c = {
      id,
      name: containerName,
      image: imgName,
      status: "Running",
      hostPort: Number(hostPort),
      containerPort: Number(containerPort),
      created: "Just now",
      logs: `[${nowStamp()}] Starting container ${containerName} from image ${imgName}...\n[${nowStamp()}] Node.js v20.18.0 initialized inside isolated Linux container.\n[${nowStamp()}] PASS: ShopFlow server listening on internal port ${containerPort} -> reachable at http://localhost:${hostPort}!`
    };
    state.containers.unshift(c);
    core.saveState();
    return c;
  }

  function renderDockerfile(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Dockerfile Studio ${core.termTip("Dockerfile")}</h1>
        <p>Decode each line in plain English and build your own Docker Image ${core.termTip("Layer Caching")}</p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn primary" id="dkBuildImgBtn">Build Image (docker build -t shopflow-app:1.0 .)</button>
      </div>
    `;
    document.getElementById("dkBuildImgBtn").addEventListener("click", () => buildShopflowImage(state));

    const blk = DOCKERFILE_BLOCKS.find((b) => b.id === state.selectedDfBlock) || DOCKERFILE_BLOCKS[0];
    if (!state.dfBlocksRead.includes(blk.id)) {
      state.dfBlocksRead.push(blk.id);
      if (state.dfBlocksRead.length >= 2) state.flags.decodedDockerfile = true;
      core.saveState();
    }

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Recipe -> Frozen Box -> Hot Meal!",
        `A <strong>Dockerfile</strong> is the recipe. Click any section below to understand what it does (${state.dfBlocksRead.length}/${DOCKERFILE_BLOCKS.length} read), then click <strong>Build Image</strong> to create <code>shopflow-app:1.0</code>!`,
        "Once you build the Image once, try clicking Build Image a SECOND time to see Docker's super-fast Layer Caching in action!"
      )}
      <div class="sb-two-col" style="margin-bottom:15px;">
        <div class="sb-code-shell">
          <div class="sb-code-toolbar"><span>Dockerfile (Click any section to decode it)</span><span>6 Build Layers</span></div>
          ${DOCKERFILE_BLOCKS.map((b) => `
            <div class="sb-code-block-btn ${b.id === blk.id ? "active" : ""}" data-df-blk="${b.id}">
              <div class="sb-block-tag">${escapeHtml(b.label)} ${state.dfBlocksRead.includes(b.id) ? "(Read)" : ""}</div>
              <div>${escapeHtml(b.code)}</div>
            </div>
          `).join("")}
        </div>
        <div class="sb-card">
          <div class="sb-kpi-label" style="margin-bottom:5px;">Plain-English Translator</div>
          <h3 style="font-size:16px;color:var(--sb-accent);margin-bottom:10px;">${escapeHtml(blk.label)}</h3>
          <p style="margin-bottom:10px;"><strong>What it does:</strong> ${escapeHtml(blk.plain)}</p>
          <div class="term-popover-analogy" style="margin-bottom:10px;"><strong>Everyday Analogy:</strong> ${escapeHtml(blk.analogy)}</div>
          <div class="sb-decoder-box"><strong>Why it matters:</strong> ${escapeHtml(blk.why)}</div>
        </div>
      </div>

      <div class="sb-card">
        <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;color:var(--sb-text-secondary);">Docker Build Output</div>
        <div class="sb-terminal">${formatLogsHtml(state.buildLog)}</div>
      </div>
    `;

    body.querySelectorAll("[data-df-blk]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedDfBlock = el.dataset.dfBlk;
        if (!state.dfBlocksRead.includes(el.dataset.dfBlk)) state.dfBlocksRead.push(el.dataset.dfBlk);
        const wasDone = state.flags.decodedDockerfile;
        if (state.dfBlocksRead.length >= 2) {
          state.flags.decodedDockerfile = true;
          if (!wasDone) {
            core.clearSpotlight();
            core.showToast("Lesson 1 Complete! You decoded the Dockerfile recipe.", "success");
          }
        }
        core.saveState();
        core.render();
      });
    });
  }

  function renderImages(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Docker Images ${core.termTip("Docker Image")}</h1>
        <p>Read-only packaged blueprints saved locally — click <strong>Run Container</strong> to start one live!</p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn primary" id="imgGoBuildBtn">Build New Image -&gt;</button>
      </div>
    `;
    document.getElementById("imgGoBuildBtn").addEventListener("click", () => {
      state.activeView = "dockerfile";
      core.saveState();
      core.render();
    });

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Images = Blueprints (Not Running Yet!)",
        "Images sit quietly on disk until you click <strong>Run Container</strong>. You can run 1 or 10 separate Containers from the exact same Image!",
        "Like cookie cutters sitting in a drawer until you stamp cookies out with them."
      )}
      <div class="sb-table-wrap">
        <table class="sb-table">
          <thead><tr><th>Repository</th><th>Tag</th><th>Layers</th><th>Size</th><th>Created</th><th>Action</th></tr></thead>
          <tbody>
            ${state.images.map((img) => `
              <tr>
                <td><strong>${escapeHtml(img.repo)}</strong></td>
                <td><code>${escapeHtml(img.tag)}</code></td>
                <td>${img.layers} layers</td>
                <td>${escapeHtml(img.size)}</td>
                <td>${escapeHtml(img.created)}</td>
                <td><button class="sb-btn sm primary" data-run-img="${img.id}">Run Container</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-run-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const img = state.images.find((i) => i.id === btn.dataset.runImg);
        if (img) openRunContainerModal(state, img);
      });
    });
  }

  function openRunContainerModal(state, img) {
    const defaultName = img.repo === "shopflow-app" ? "shopflow-web" : `${img.repo}-box`;
    const defaultPort = img.repo === "shopflow-app" ? "8080" : "5432";
    const internalPort = img.repo === "shopflow-app" ? "3000" : "5432";

    core.openModal(
      `Run Container from ${img.repo}:${img.tag}`,
      `
        <p style="font-size:13px;color:var(--sb-text-secondary);margin-bottom:12px;">
          Choose a friendly Container Name and map a Host Port ${core.termTip("Port Mapping (-p 8080:3000)")} so your browser can reach the app inside!
        </p>
        <div class="sb-form-group"><label>Container Name (--name)</label><input class="sb-input" id="rcName" value="${escapeHtml(defaultName)}" /></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="sb-form-group"><label>Host Port (Your Browser)</label><input class="sb-input" id="rcHostPort" value="${defaultPort}" /></div>
          <div class="sb-form-group"><label>Container Port (Inside Box)</label><input class="sb-input" id="rcContPort" value="${internalPort}" /></div>
        </div>
        <div style="font-family:var(--sb-font-mono);font-size:12px;background:var(--sb-bg-surface-alt);padding:8px 10px;border-radius:5px;border:1px solid var(--sb-border);">
          Equivalent CLI command: <strong>docker run -d -p ${defaultPort}:${internalPort} --name ${defaultName} ${img.repo}:${img.tag}</strong>
        </div>
      `,
      `<button class="sb-btn" id="cRc">Cancel</button><button class="sb-btn primary" id="goRc">Start Container</button>`
    );
    document.getElementById("cRc").addEventListener("click", core.closeModal);
    document.getElementById("goRc").addEventListener("click", () => {
      const name = document.getElementById("rcName").value.trim().replace(/\s+/g, "-") || defaultName;
      const hp = document.getElementById("rcHostPort").value.trim() || defaultPort;
      const cp = document.getElementById("rcContPort").value.trim() || internalPort;
      const created = startContainer(state, `${img.repo}:${img.tag}`, name, hp, cp);
      state.activeView = "containers";
      core.setSpotlight(`[data-preview-c='${created.id}']`);
      core.saveState();
      core.closeModal();
      core.showToast(`Started container '${name}' on localhost:${hp}! Click 'Open Preview' to visit it.`, "success");
      core.render();
    });
  }

  function renderContainers(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Docker Containers ${core.termTip("Docker Container")}</h1>
        <p>Live isolated boxes started from your Images &middot; Click <strong>Open Preview</strong> to test Port Mapping ${core.termTip("Port Mapping (-p 8080:3000)")}</p>
      </div>
    `;
    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Play with Start, Stop & Port Preview!",
        "Try clicking <strong>Open Preview</strong> while a container is <strong>Running</strong>, then click <strong>Stop</strong> and click Preview again to see why Port Mapping + Running Containers matter!"
      )}
      <div class="sb-table-wrap">
        <table class="sb-table">
          <thead><tr><th>Status</th><th>Container Name</th><th>Image</th><th>Port Mapping</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.containers.map((c) => `
              <tr>
                <td><span class="sb-badge ${c.status === "Running" ? "passed" : "neutral"}">${escapeHtml(c.status)}</span></td>
                <td><strong>${escapeHtml(c.name)}</strong><div style="font-size:11.5px;color:var(--sb-text-muted);font-family:var(--sb-font-mono);">${escapeHtml(c.id)}</div></td>
                <td><code>${escapeHtml(c.image)}</code></td>
                <td><code>localhost:${c.hostPort} -&gt; ${c.containerPort}</code></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="sb-btn sm soft" data-preview-c="${c.id}">Open localhost:${c.hostPort} Preview</button>
                    <button class="sb-btn sm" data-logs-c="${c.id}">Logs</button>
                    ${c.status === "Running"
                      ? `<button class="sb-btn sm danger" data-stop-c="${c.id}">Stop</button>`
                      : `<button class="sb-btn sm success" data-start-c="${c.id}">Start</button>`
                    }
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-preview-c]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.containers.find((x) => x.id === btn.dataset.previewC);
        if (!c) return;
        const isUp = c.status === "Running";
        if (isUp && c.image.includes("shopflow")) {
          const first = !state.flags.ranAndPreviewed;
          state.flags.ranAndPreviewed = true;
          core.clearSpotlight();
          core.saveState();
          if (first) core.showToast("Lesson 3 Complete! Your containerized website responded on localhost:" + c.hostPort + "!", "success");
          core.render();
        }
        core.openModal(
          `Simulated Browser Preview: http://localhost:${c.hostPort}`,
          `
            <div class="dk-preview-frame">
              <div class="dk-preview-bar">
                <span>http://localhost:${c.hostPort}</span>
                <span class="sb-badge ${isUp ? "passed" : "failed"}">${isUp ? "HTTP 200 OK" : "ERR_CONNECTION_REFUSED"}</span>
              </div>
              <div style="padding:20px;">
                ${isUp ? `
                  <h3 style="color:var(--sb-success);margin-bottom:6px;">Container '${escapeHtml(c.name)}' is LIVE!</h3>
                  <p style="font-size:13.5px;margin-bottom:10px;">Your browser connected to Host Port <code>${c.hostPort}</code>, and Docker routed it cleanly into Container Port <code>${c.containerPort}</code> running <code>${escapeHtml(c.image)}</code>.</p>
                  <div class="sb-decoder-box good"><strong>Why this is awesome:</strong> Every teammate who runs this exact Docker image sees the exact same app — zero 'works on my machine' bugs!</div>
                ` : `
                  <h3 style="color:var(--sb-danger);margin-bottom:6px;">Cannot Reach http://localhost:${c.hostPort}</h3>
                  <p style="font-size:13.5px;">Container <strong>${escapeHtml(c.name)}</strong> is currently <strong>Exited (Stopped)</strong>. Click <strong>Start</strong> on the container and try opening this preview again!</p>
                `}
              </div>
            </div>
          `,
          `<button class="sb-btn primary" id="cPrevBtn">Close Preview</button>`
        );
        document.getElementById("cPrevBtn").addEventListener("click", core.closeModal);
      });
    });

    body.querySelectorAll("[data-logs-c]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.containers.find((x) => x.id === btn.dataset.logsC);
        if (!c) return;
        state.flags.usedLogsOrTerminal = true;
        core.saveState();
        core.openModal(
          `Container Logs: docker logs ${c.name}`,
          `<div class="sb-terminal">${formatLogsHtml(c.logs)}</div>`,
          `<button class="sb-btn primary" id="cLogBtn">Close</button>`
        );
        document.getElementById("cLogBtn").addEventListener("click", core.closeModal);
        core.render();
      });
    });

    body.querySelectorAll("[data-stop-c]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.containers.find((x) => x.id === btn.dataset.stopC);
        if (!c) return;
        c.status = "Exited";
        c.logs += `\n[${nowStamp()}] Received docker stop -> Exited cleanly (code 0).`;
        core.saveState();
        core.showToast(`Stopped container ${c.name}.`);
        core.render();
      });
    });

    body.querySelectorAll("[data-start-c]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.containers.find((x) => x.id === btn.dataset.startC);
        if (!c) return;
        c.status = "Running";
        c.logs += `\n[${nowStamp()}] PASS: Started container ${c.name} on port ${c.hostPort}:${c.containerPort}.`;
        core.saveState();
        core.showToast(`Started container ${c.name}!`, "success");
        core.render();
      });
    });
  }

  function renderVolumes(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Docker Volumes ${core.termTip("Docker Volume")}</h1>
        <p>Safe persistent storage mounted outside containers so database records are never lost</p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn primary" id="dkTestVolumeBtn">Save New Order &amp; Recreate DB Container</button>
      </div>
    `;
    document.getElementById("dkTestVolumeBtn").addEventListener("click", () => {
      const nextNum = 1001 + state.volumeRecords.length;
      state.volumeRecords.push({
        id: "ORD-" + nextNum,
        item: "Winter Jacket (Persisted across container delete!)",
        savedAt: nowStamp()
      });
      const first = !state.flags.testedVolumeOrStop;
      state.flags.testedVolumeOrStop = true;
      core.clearSpotlight();
      core.saveState();
      core.showToast(
        first
          ? `Lesson 5 Complete! Deleted & recreated postgres-db, and Order ORD-${nextNum} stayed 100% safe on the Volume!`
          : `Order ORD-${nextNum} persisted safely on pg_shopflow_data!`,
        "success"
      );
      core.render();
    });

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "The #1 Docker Mistake Beginners Make:",
        "If you save database records INSIDE a container without a Volume, deleting the container erases ALL your data! Mounting the Volume <code>pg_shopflow_data</code> keeps records safely on disk.",
        "Like keeping your photos on a USB stick instead of on a temporary library computer."
      )}
      <div class="sb-card" style="margin-bottom:14px;">
        <h3 style="font-size:15px;margin-bottom:8px;">Volume: <code>pg_shopflow_data</code> -&gt; Mounted at <code>/var/lib/postgresql/data</code></h3>
        <div class="sb-table-wrap">
          <table class="sb-table">
            <thead><tr><th>Order ID</th><th>Saved Database Record</th><th>Timestamp</th></tr></thead>
            <tbody>
              ${state.volumeRecords.map((r) => `
                <tr><td><strong>${escapeHtml(r.id)}</strong></td><td>${escapeHtml(r.item)}</td><td>${escapeHtml(r.savedAt)}</td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCompose(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Docker Compose ${core.termTip("Docker Compose")}</h1>
        <p>Start and wire up multiple containers (Web App + Database + Volume) with ONE command</p>
      </div>
      <div class="sb-view-actions">
        ${state.composeRunning
          ? `<button class="sb-btn danger" id="dkComposeDownBtn">Run: docker compose down</button>`
          : `<button class="sb-btn primary" id="dkComposeUpBtn">Run: docker compose up -d</button>`
        }
      </div>
    `;

    const upBtn = document.getElementById("dkComposeUpBtn");
    if (upBtn) {
      upBtn.addEventListener("click", () => {
        state.composeRunning = true;
        startContainer(state, "shopflow-app:1.0", "compose-shopflow-web", 8080, 3000);
        startContainer(state, "postgres:16-alpine", "compose-postgres-db", 5432, 5432);
        const first = !state.flags.ranComposeUp;
        state.flags.ranComposeUp = true;
        core.clearSpotlight();
        core.saveState();
        core.showToast(
          first
            ? "Lesson 6 Complete! `docker compose up -d` started BOTH shopflow-web and postgres-db connected together!"
            : "Compose stack is UP!",
          "success"
        );
        core.render();
      });
    }

    const downBtn = document.getElementById("dkComposeDownBtn");
    if (downBtn) {
      downBtn.addEventListener("click", () => {
        state.composeRunning = false;
        state.containers.forEach((c) => {
          if (c.name.startsWith("compose-")) c.status = "Exited";
        });
        core.saveState();
        core.showToast("Stopped Compose stack (`docker compose down`). Volumes stayed intact!");
        core.render();
      });
    }

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "Why Real Teams Love `docker-compose.yml`:",
        "Instead of remembering two long `docker run` commands, one file starts `shopflow-web` AND `postgres-db` on the same private network so `shopflow-web` can talk directly to `postgres-db:5432`!"
      )}

      <div class="dk-compose-diagram">
        <div class="dk-service-box ${state.composeRunning ? "running" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Service 1: shopflow-web</strong>
            <span class="sb-badge ${state.composeRunning ? "passed" : "neutral"}">${state.composeRunning ? "Running" : "Stopped"}</span>
          </div>
          <div style="font-size:12.5px;color:var(--sb-text-secondary);">Image: <code>shopflow-app:1.0</code><br/>Port: <code>localhost:8080 -&gt; 3000</code></div>
        </div>
        <div style="text-align:center;font-weight:800;font-size:12px;color:var(--sb-accent);">
          &lt;-- Private Network --&gt;<br/><code>shopflow-net</code>
        </div>
        <div class="dk-service-box ${state.composeRunning ? "running" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong>Service 2: postgres-db</strong>
            <span class="sb-badge ${state.composeRunning ? "passed" : "neutral"}">${state.composeRunning ? "Running" : "Stopped"}</span>
          </div>
          <div style="font-size:12.5px;color:var(--sb-text-secondary);">Image: <code>postgres:16-alpine</code><br/>Volume: <code>pg_shopflow_data</code></div>
        </div>
      </div>

      <div class="sb-code-shell">
        <div class="sb-code-toolbar"><span>docker-compose.yml</span><span>Multi-Container Stack Definition</span></div>
        <pre style="padding:14px;font-family:var(--sb-font-mono);font-size:12.5px;overflow-x:auto;line-height:1.55;">${escapeHtml(COMPOSE_YAML)}</pre>
      </div>
    `;
  }

  function executeCli(state, rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    let out = "";
    const low = cmd.toLowerCase();

    if (low === "help") {
      out = "Available commands:\n  docker ps            (list running containers)\n  docker ps -a         (list ALL containers)\n  docker images        (list local images)\n  docker build -t shopflow-app:1.0 .\n  docker run -d -p 8080:3000 --name shopflow-web shopflow-app:1.0\n  docker logs shopflow-web\n  docker compose up -d";
    } else if (low === "docker ps" || low === "docker ps -a") {
      const list = low.includes("-a") ? state.containers : state.containers.filter((c) => c.status === "Running");
      out = "CONTAINER ID   IMAGE                  STATUS      PORTS\n" +
        (list.length ? list.map((c) => `${c.id.padEnd(14)} ${c.image.padEnd(22)} ${c.status.padEnd(11)} 0.0.0.0:${c.hostPort}->${c.containerPort}/tcp  (${c.name})`).join("\n") : "(No running containers — try `docker ps -a` or start one!)");
    } else if (low === "docker images") {
      out = "REPOSITORY     TAG         SIZE\n" +
        state.images.map((i) => `${i.repo.padEnd(14)} ${i.tag.padEnd(11)} ${i.size}`).join("\n");
    } else if (low.startsWith("docker build")) {
      buildShopflowImage(state);
      out = state.buildLog;
    } else if (low.startsWith("docker run")) {
      const c = startContainer(state, "shopflow-app:1.0", "shopflow-web", 8080, 3000);
      out = `PASS: Started container ${c.id} (${c.name}) listening at http://localhost:8080 -> 3000.`;
    } else if (low.startsWith("docker logs")) {
      const target = state.containers[0];
      out = target ? target.logs : "No containers found yet.";
    } else if (low.startsWith("docker compose up")) {
      state.composeRunning = true;
      startContainer(state, "shopflow-app:1.0", "compose-shopflow-web", 8080, 3000);
      startContainer(state, "postgres:16-alpine", "compose-postgres-db", 5432, 5432);
      state.flags.ranComposeUp = true;
      out = "PASS: Created network shopflow-net\nPASS: Started compose-postgres-db\nPASS: Started compose-shopflow-web (http://localhost:8080)";
    } else {
      out = `Simulated shell: '${cmd}' is not recognized. Type 'help' or click one of the blue command chips above!`;
    }

    state.terminalHistory.push({ cmd, out });
    const first = !state.flags.usedLogsOrTerminal;
    state.flags.usedLogsOrTerminal = true;
    core.clearSpotlight();
    core.saveState();
    if (first) core.showToast("Lesson 4 Complete! You ran a real Docker CLI command.", "success");
    core.render();
  }

  function renderTerminal(state) {
    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>Interactive Docker CLI Terminal</h1>
        <p>Synced live with Docker Desktop GUI &middot; Click any starter command chip or type your own!</p>
      </div>
    `;
    const chips = [
      "docker ps -a",
      "docker images",
      "docker build -t shopflow-app:1.0 .",
      "docker run -d -p 8080:3000 --name shopflow-web shopflow-app:1.0",
      "docker logs shopflow-web",
      "docker compose up -d"
    ];

    const body = document.getElementById("viewBody");
    body.innerHTML = `
      ${core.coachBanner(
        "No Typing Pressure — Click Any Command Chip!",
        "Every button below runs the exact real Docker CLI command that senior DevOps engineers type at work, and immediately updates your Containers & Images tabs."
      )}
      <div class="sb-card">
        <div style="font-size:12px;font-weight:800;color:var(--sb-text-secondary);margin-bottom:7px;">1-Click Real Docker Commands:</div>
        <div class="dk-cli-chips">
          ${chips.map((ch) => `<button type="button" class="dk-chip" data-cli-chip="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join("")}
        </div>
        <div class="sb-terminal" style="min-height:240px;max-height:340px;">${state.terminalHistory.map((h) => `<span class="log-info">$ ${escapeHtml(h.cmd)}</span>\n${formatLogsHtml(h.out)}`).join("\n\n")}</div>
        <div class="dk-cli-input-row">
          <input id="dkCliInput" class="sb-input" placeholder="Type a docker command (e.g. docker ps -a) and press Enter..." />
          <button class="sb-btn primary" id="dkCliRunBtn">Run</button>
        </div>
      </div>
    `;

    body.querySelectorAll("[data-cli-chip]").forEach((btn) => {
      btn.addEventListener("click", () => executeCli(state, btn.dataset.cliChip));
    });
    document.getElementById("dkCliRunBtn").addEventListener("click", () => {
      executeCli(state, document.getElementById("dkCliInput").value);
    });
    document.getElementById("dkCliInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") executeCli(state, e.target.value);
    });
  }

  core = window.SandboxCore.create({
    storageKey: "docker_sandbox_v1",
    toolName: "Docker",
    introTitle: "Welcome to the Docker Interactive Sandbox",
    introSubtitle: "Learn how software teams package apps into portable containers that run identically on every computer.",
    introCards: [
      { title: "1. Dockerfile = Recipe", text: "A short text list of steps showing how to build your app box.", color: "#1d63ed" },
      { title: "2. Image = Frozen Meal Box", text: "A saved, reusable package (`shopflow-app:1.0`) ready to run anywhere.", color: "#0db7ed" },
      { title: "3. Container = Hot Running Meal", text: "A live running copy connected to your browser via Port Mapping (`8080:3000`).", color: "#137333" },
      { title: "4. Volumes & Compose", text: "Volumes protect database data safely; Compose starts Web + DB together with 1 click!", color: "#a65c00" }
    ],
    introMission: "Follow the 7 short lessons at the bottom: decode a Dockerfile, build your own Image, run it as a Container, open its live localhost:8080 preview, test real CLI commands, protect data with a Volume, and launch a full stack with Docker Compose!",
    terms: TERMS,
    quiz: QUIZ,
    createInitialState,
    getLessons,
    onRender: (state) => {
      renderSidebar(state);
      if (state.activeView === "dockerfile") renderDockerfile(state);
      else if (state.activeView === "images") renderImages(state);
      else if (state.activeView === "containers") renderContainers(state);
      else if (state.activeView === "volumes") renderVolumes(state);
      else if (state.activeView === "compose") renderCompose(state);
      else renderTerminal(state);
    }
  });

  document.getElementById("logoHomeBtn").addEventListener("click", () => {
    core.getState().activeView = "dockerfile";
    core.saveState();
    core.render();
  });

  core.start();
})();
