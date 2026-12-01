(function () {
  "use strict";

  const { escapeHtml, nowStamp } = window.SandboxCore;

  const TERMS = {
    "REST API": {
      plain: "A structured way for apps (like a website or phone app) to talk to a backend server using simple web addresses (URLs) and JSON data.",
      analogy: "Like a restaurant waiter taking your order to the kitchen and bringing back your food.",
      realJob: "QA testers and backend developers use Postman every day to test APIs directly before the frontend UI is even built!"
    },
    "HTTP Methods (GET/POST/PUT/DELETE)": {
      plain: "The action verb telling the server what you want: GET = Read data, POST = Create new data, PUT = Update existing data, DELETE = Remove data.",
      analogy: "GET = 'Show me the menu', POST = 'Place a new order', PUT = 'Change my drink to tea', DELETE = 'Cancel my order'.",
      realJob: "Also called CRUD (Create, Read, Update, Delete)."
    },
    "HTTP Status Code": {
      plain: "A 3-digit number returned by the server summarizing what happened: 200 OK / 201 Created = Success! 400 = Bad input, 401 = Login required, 404 = Not found, 500 = Server crash.",
      analogy: "Like a traffic light: 2xx = Green (Success!), 4xx = Yellow (Check your request), 5xx = Red (Server broke!).",
      realJob: "Never only look at the JSON body — always assert the exact HTTP Status Code in your API tests."
    },
    "Query Parameters": {
      plain: "Optional key=value filters attached after `?` at the end of a URL (like `/products?category=shoes`) to narrow down results.",
      analogy: "Like asking a librarian for books, then adding '?topic=space' so you don't get every book in the building.",
      realJob: "Used everywhere for search, pagination (`?page=2`), and filtering."
    },
    "JSON Body": {
      plain: "A clean text format using curly braces `{ \"name\": \"Boots\", \"price\": 120 }` used to send structured data in POST and PUT requests.",
      analogy: "Like filling out a neat labeled order slip instead of shouting random words.",
      realJob: "Always make sure quotes are double quotes (`\"\"`) and there is no trailing comma, or the server returns `400 Bad Request`."
    },
    "Bearer Token (Authorization)": {
      plain: "A digital pass (`Authorization: Bearer sf_tok_...`) given to you after logging in so protected endpoints know who you are.",
      analogy: "Like showing your concert wristband at the VIP door — without it, the guard replies `401 Unauthorized`!",
      realJob: "In Postman, teams save the token into `{{authToken}}` once after login and reuse it across every private endpoint."
    },
    "Environment Variables ({{baseUrl}})": {
      plain: "Reusable placeholders wrapped in double curly braces like `{{baseUrl}}` so switching from Staging to Production takes 1 click instead of editing 50 URLs.",
      analogy: "Like saving 'Home' in your GPS instead of typing the full street address every single time.",
      realJob: "Separate `Staging` and `Production` environments prevent accidentally sending test POST/DELETE requests to live customers."
    },
    "Postman Tests (pm.test)": {
      plain: "Short JavaScript checks in the Tests tab (`pm.expect(pm.response.code).to.eql(200)`) that automatically verify every response and run inside CI via Newman.",
      analogy: "Like an automated proofreader stamping PASS or FAIL on every server reply.",
      realJob: "Collections with `pm.test` checks can be exported and run automatically inside GitHub Actions, Jenkins, or Azure Pipelines!"
    }
  };

  const STATUS_PLAIN = {
    200: "200 OK — Everything worked! The server understood your request and sent back the data.",
    201: "201 Created — Success! The server created and saved your brand-new record in the database.",
    400: "400 Bad Request — The server could not accept your input (for example, invalid JSON or missing required fields like 'name' or 'price').",
    401: "401 Unauthorized — Stop! This endpoint is private and requires a valid Bearer Token from Login.",
    404: "404 Not Found — The server checked the database, and no item with that ID exists."
  };

  const QUIZ = [
    {
      id: "pm1",
      question: "Which HTTP Method should you use to CREATE a brand-new product in a REST API?",
      options: ["GET", "POST", "DELETE"],
      correctIndex: 1,
      explanation: "POST creates new resources (usually returning `201 Created`), whereas GET reads data and DELETE removes data."
    },
    {
      id: "pm2",
      question: "A private endpoint (`GET /api/v1/orders`) replies with `401 Unauthorized`. What does that mean?",
      options: [
        "The server crashed completely.",
        "You must log in first and include a valid Authorization Bearer Token in your request.",
        "The internet cable is unplugged."
      ],
      correctIndex: 1,
      explanation: "401 Unauthorized means authentication is missing or invalid — like arriving at a VIP door without showing your wristband."
    },
    {
      id: "pm3",
      question: "What does `?category=shoes` at the end of `/api/v1/products?category=shoes` do?",
      options: [
        "It deletes all shoes from the database.",
        "It sends a Query Parameter telling the API to filter and return only shoes.",
        "It changes your password."
      ],
      correctIndex: 1,
      explanation: "Query Parameters appear after `?` in the URL and let you filter, search, or sort results cleanly."
    },
    {
      id: "pm4",
      question: "Why do API teams use `{{baseUrl}}` Environment Variables in Postman instead of hardcoding `https://staging.shopflow.demo` everywhere?",
      options: [
        "So you can switch all 50 requests between Local, Staging, and Production with one dropdown click.",
        "Because Postman forbids typing `https://`.",
        "To make JSON responses slower."
      ],
      correctIndex: 0,
      explanation: "Environments keep URLs and tokens reusable and prevent human copy-paste errors."
    },
    {
      id: "pm5",
      question: "What does the Postman `Tests` tab (`pm.test(...)`) allow QA engineers to do?",
      options: [
        "Automatically verify status codes, JSON fields, and speed on every request — and run the entire Collection in CI/CD!",
        "Design CSS animations.",
        "Install Windows updates."
      ],
      correctIndex: 0,
      explanation: "Automated `pm.test` assertions turn manual Postman exploration into repeatable regression suites."
    }
  ];

  function createInitialState() {
    return {
      theme: "light",
      coachMode: true,
      introSeen: false,
      sidebarMode: "collections", // collections | environments | history
      activeEnv: "Staging",
      selectedReqId: "req-get-products",
      reqTab: "params", // params | auth | headers | body | tests
      respTab: "body", // body | tests
      environments: {
        Staging: {
          baseUrl: "https://staging.shopflow.demo",
          authToken: "",
          envLabel: "Safe Pre-Production Testing"
        },
        Production: {
          baseUrl: "https://api.shopflow.demo",
          authToken: "",
          envLabel: "Live Store API (Read-Only Demo)"
        }
      },
      dbProducts: [
        { id: 1, name: "CloudRun Sneakers", category: "shoes", price: 119, inStock: true },
        { id: 2, name: "Nordic Rain Jacket", category: "jackets", price: 165, inStock: true },
        { id: 3, name: "TrailGrip Hiking Boots", category: "shoes", price: 149, inStock: true }
      ],
      nextProductId: 4,
      dbOrders: [
        { orderId: "ORD-501", customer: "Alex Rivera", total: 119, status: "Shipped" },
        { orderId: "ORD-502", customer: "Sam Taylor", total: 165, status: "Processing" }
      ],
      requests: [
        {
          id: "req-get-products",
          name: "1. Get All Products",
          method: "GET",
          url: "{{baseUrl}}/api/v1/products",
          paramKey: "",
          paramVal: "",
          authType: "none",
          authTokenInput: "",
          body: "",
          tests: [
            { id: "t-200", label: "Status code is 200", code: "pm.test('Status code is 200', () => pm.expect(pm.response.code).to.eql(200));", enabled: true }
          ]
        },
        {
          id: "req-post-product",
          name: "2. Create New Product",
          method: "POST",
          url: "{{baseUrl}}/api/v1/products",
          paramKey: "",
          paramVal: "",
          authType: "none",
          authTokenInput: "",
          body: `{\n  "name": "Winter Wool Beanie",\n  "category": "accessories",\n  "price": 29\n}`,
          tests: [
            { id: "t-201", label: "Status code is 201 Created", code: "pm.test('Status is 201 Created', () => pm.expect(pm.response.code).to.eql(201));", enabled: true }
          ]
        },
        {
          id: "req-login",
          name: "3. Login (Get Bearer Token)",
          method: "POST",
          url: "{{baseUrl}}/api/v1/auth/login",
          paramKey: "",
          paramVal: "",
          authType: "none",
          authTokenInput: "",
          body: `{\n  "email": "learner@shopflow.demo",\n  "password": "demo-password"\n}`,
          tests: [
            { id: "t-tok", label: "Response includes authToken", code: "pm.test('Returns access token', () => pm.expect(json.token).to.be.ok);", enabled: true }
          ]
        },
        {
          id: "req-get-orders",
          name: "4. Get Private Orders (Auth)",
          method: "GET",
          url: "{{baseUrl}}/api/v1/orders",
          paramKey: "",
          paramVal: "",
          authType: "none",
          authTokenInput: "{{authToken}}",
          body: "",
          tests: [
            { id: "t-200-ord", label: "Status code is 200", code: "pm.test('Authorized 200 OK', () => pm.expect(pm.response.code).to.eql(200));", enabled: true }
          ]
        },
        {
          id: "req-get-404",
          name: "5. Missing Product (404 Test)",
          method: "GET",
          url: "{{baseUrl}}/api/v1/products/999",
          paramKey: "",
          paramVal: "",
          authType: "none",
          authTokenInput: "",
          body: "",
          tests: [
            { id: "t-404", label: "Status code is 404 Not Found", code: "pm.test('Missing ID returns 404', () => pm.expect(pm.response.code).to.eql(404));", enabled: true }
          ]
        }
      ],
      lastResponse: null,
      history: [],
      quizAnswers: {},
      flags: {
        sentFirstGet: false,
        usedQueryParam: false,
        createdProductPost: false,
        unlockedPrivateOrders: false,
        switchedEnvironment: false,
        ranCollectionOrTests: false,
        completedQuiz: false
      }
    };
  }

  let core;

  function getSelectedReq(state) {
    return state.requests.find((r) => r.id === state.selectedReqId) || state.requests[0];
  }

  function resolveVars(state, str) {
    const env = state.environments[state.activeEnv] || state.environments.Staging;
    return String(str || "")
      .replace(/\{\{baseUrl\}\}/g, env.baseUrl)
      .replace(/\{\{authToken\}\}/g, env.authToken || "");
  }

  function executeRequest(state, req, silent) {
    let url = resolveVars(state, req.url);
    if (req.paramKey && req.paramVal && !url.includes("?")) {
      url += `?${encodeURIComponent(req.paramKey)}=${encodeURIComponent(req.paramVal)}`;
    }
    const method = req.method;
    const pathPart = url.replace(/^https?:\/\/[^/]+/i, "");
    const [pathname, queryStr] = pathPart.split("?");
    const params = new URLSearchParams(queryStr || "");
    const timeMs = 22 + Math.floor(Math.random() * 40);

    let status = 200;
    let statusText = "OK";
    let json = {};

    if (method === "GET" && pathname === "/api/v1/products") {
      const cat = (params.get("category") || "").toLowerCase();
      const filtered = cat ? state.dbProducts.filter((p) => p.category.toLowerCase() === cat) : state.dbProducts;
      json = {
        environment: state.activeEnv,
        count: filtered.length,
        filter: cat || "none",
        products: filtered
      };
      if (!silent) {
        if (!state.flags.sentFirstGet) {
          state.flags.sentFirstGet = true;
          core.showToast("Lesson 1 Complete! Your GET request returned 200 OK with live JSON products.", "success");
        }
        if (cat) {
          const firstParam = !state.flags.usedQueryParam;
          state.flags.usedQueryParam = true;
          if (firstParam) core.showToast(`Lesson 2 Complete! Query param ?category=${cat} filtered the API response.`, "success");
        }
      }
    } else if (method === "GET" && pathname.startsWith("/api/v1/products/")) {
      const idNum = Number(pathname.split("/").pop());
      const found = state.dbProducts.find((p) => p.id === idNum);
      if (found) {
        json = found;
      } else {
        status = 404;
        statusText = "Not Found";
        json = { error: "NotFound", message: `Product with id ${idNum} does not exist.` };
      }
    } else if (method === "POST" && pathname === "/api/v1/products") {
      try {
        const parsed = JSON.parse(req.body || "{}");
        if (!parsed.name || typeof parsed.price !== "number") {
          status = 400;
          statusText = "Bad Request";
          json = { error: "ValidationError", message: "JSON body must include string 'name' and number 'price'." };
        } else {
          const created = {
            id: state.nextProductId++,
            name: String(parsed.name),
            category: String(parsed.category || "general"),
            price: Number(parsed.price),
            inStock: true
          };
          state.dbProducts.push(created);
          status = 201;
          statusText = "Created";
          json = { message: "Product saved to ShopFlow database!", product: created };
          if (!silent) {
            const firstPost = !state.flags.createdProductPost;
            state.flags.createdProductPost = true;
            if (firstPost) core.showToast("Lesson 3 Complete! Created a brand-new product (HTTP 201 Created)!", "success");
          }
        }
      } catch (err) {
        status = 400;
        statusText = "Bad Request";
        json = { error: "InvalidJSON", message: "Check your JSON syntax (use double quotes around keys and strings)." };
      }
    } else if (method === "POST" && pathname === "/api/v1/auth/login") {
      const token = "sf_tok_live_9821a7c4";
      state.environments.Staging.authToken = token;
      state.environments.Production.authToken = token;
      status = 200;
      statusText = "OK";
      json = {
        message: "Login successful! Token auto-saved to {{authToken}} environment variable.",
        token,
        expiresIn: "3600s"
      };
      if (!silent) core.showToast("Logged in! Token saved to {{authToken}} — now try GET Private Orders with Bearer Auth!", "success");
    } else if (method === "GET" && pathname === "/api/v1/orders") {
      const resolvedTok = resolveVars(state, req.authTokenInput);
      const hasValidAuth = req.authType === "bearer" && resolvedTok && resolvedTok.startsWith("sf_tok_");
      if (!hasValidAuth) {
        status = 401;
        statusText = "Unauthorized";
        json = {
          error: "Unauthorized",
          message: "Missing or invalid Bearer Token! Run '3. Login' first, then switch Authorization tab to Bearer Token."
        };
      } else {
        status = 200;
        statusText = "OK";
        json = {
          authorizedAs: "learner@shopflow.demo",
          orderCount: state.dbOrders.length,
          orders: state.dbOrders
        };
        if (!silent) {
          const firstAuth = !state.flags.unlockedPrivateOrders;
          state.flags.unlockedPrivateOrders = true;
          if (firstAuth) core.showToast("Lesson 4 Complete! Bearer Token unlocked the protected Orders API (200 OK)!", "success");
        }
      }
    } else if (method === "DELETE" && pathname.startsWith("/api/v1/products/")) {
      const idNum = Number(pathname.split("/").pop());
      const idx = state.dbProducts.findIndex((p) => p.id === idNum);
      if (idx >= 0) {
        const removed = state.dbProducts.splice(idx, 1)[0];
        json = { message: "Product deleted", deleted: removed };
      } else {
        status = 404;
        statusText = "Not Found";
        json = { error: "NotFound", message: `Product #${idNum} not found.` };
      }
    } else {
      status = 404;
      statusText = "Not Found";
      json = { error: "RouteNotFound", message: `No mock endpoint matched ${method} ${pathname}` };
    }

    // Evaluate automated Postman tests
    const testResults = (req.tests || []).filter((t) => t.enabled).map((t) => {
      let passed = true;
      if (t.id === "t-200" || t.id === "t-200-ord") passed = status === 200;
      else if (t.id === "t-201") passed = status === 201;
      else if (t.id === "t-404") passed = status === 404;
      else if (t.id === "t-tok") passed = Boolean(json.token);
      else if (t.id === "t-fast") passed = timeMs < 200;
      else if (t.id === "t-json") passed = typeof json === "object";
      return { label: t.label, passed };
    });

    const bodyText = JSON.stringify(json, null, 2);
    const resp = {
      method,
      resolvedUrl: url,
      status,
      statusText,
      timeMs,
      sizeBytes: bodyText.length,
      bodyText,
      testResults,
      timestamp: nowStamp()
    };

    if (!silent) {
      state.lastResponse = resp;
      state.history.unshift({ method, url, status, time: nowStamp() });
      if (state.history.length > 15) state.history.pop();
      core.clearSpotlight();
      core.saveState();
      core.render();
    }
    return resp;
  }

  function getLessons(state) {
    return [
      {
        id: "pm-l1",
        num: 1,
        title: "Send Your First `GET` Request & Read `200 OK` JSON",
        done: state.flags.sentFirstGet,
        why: "GET requests safely ask an API server to show you data — the easiest first step in API testing.",
        coachNext: "Make sure `1. Get All Products` is selected, then click the orange **Send** button and read the green `200 OK` response below!",
        steps: [
          "Select `1. Get All Products` in the left Collection.",
          "Click the bright orange **Send** button.",
          "Inspect the `200 OK` status badge and Pretty JSON products list."
        ],
        go: () => {
          state.sidebarMode = "collections";
          state.selectedReqId = "req-get-products";
          state.reqTab = "params";
          core.setSpotlight("#pmSendBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l2",
        num: 2,
        title: "Filter Results Using Query Parameters (`?category=shoes`)",
        done: state.flags.usedQueryParam,
        why: "Query Parameters let you ask an API for specific items without downloading thousands of unrelated records.",
        coachNext: "In the **Params** tab of `1. Get All Products`, click 'Fill Guided Param (category=shoes)', then click **Send**!",
        steps: [
          "Open the **Params** tab on `1. Get All Products`.",
          "Click 'Fill Guided Param (category=shoes)' (or type Key=`category`, Value=`shoes`).",
          "Click **Send** and verify only shoes come back!"
        ],
        go: () => {
          state.sidebarMode = "collections";
          state.selectedReqId = "req-get-products";
          state.reqTab = "params";
          core.setSpotlight("#pmFillParamBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l3",
        num: 3,
        title: "Create a New Product with `POST` and a JSON Body",
        done: state.flags.createdProductPost,
        why: "POST requests send JSON data to create new records and normally respond with `201 Created`.",
        coachNext: "Select `2. Create New Product` in the sidebar, view its JSON in the **Body** tab, and click **Send** to receive `201 Created`!",
        steps: [
          "Select `2. Create New Product` in the left Collection.",
          "Inspect the JSON inside the **Body** tab.",
          "Click **Send** to create the product live (`201 Created`)!"
        ],
        go: () => {
          state.sidebarMode = "collections";
          state.selectedReqId = "req-post-product";
          state.reqTab = "body";
          core.setSpotlight("#pmSendBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l4",
        num: 4,
        title: "Unlock a Protected API (`401 Unauthorized` -> Bearer Token)",
        done: state.flags.unlockedPrivateOrders,
        why: "Private APIs block anonymous visitors with `401 Unauthorized` until you log in and attach a Bearer Token.",
        coachNext: !state.environments[state.activeEnv].authToken
          ? "First select `3. Login (Get Bearer Token)` and click **Send** to get your VIP token!"
          : "Now select `4. Get Private Orders (Auth)` -> open **Authorization** -> click 'Use Bearer Token ({{authToken}})' -> click **Send**!",
        steps: [
          "Select `3. Login (Get Bearer Token)` and click **Send** (auto-saves `{{authToken}}`).",
          "Select `4. Get Private Orders (Auth)` and open the **Authorization** tab.",
          "Select `Bearer Token` (or click 'Apply Guided Bearer Auth') and click **Send** to get `200 OK`!"
        ],
        go: () => {
          state.sidebarMode = "collections";
          if (!state.environments[state.activeEnv].authToken) {
            state.selectedReqId = "req-login";
            state.reqTab = "body";
            core.setSpotlight("#pmSendBtn");
          } else {
            state.selectedReqId = "req-get-orders";
            state.reqTab = "auth";
            core.setSpotlight("#pmApplyBearerBtn");
          }
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l5",
        num: 5,
        title: "Switch Postman Environments (`Staging` <-> `Production`)",
        done: state.flags.switchedEnvironment,
        why: "Using `{{baseUrl}}` lets you aim the exact same API requests at Staging or Production in one click.",
        coachNext: "Use the Environment dropdown in the top right (currently `" + state.activeEnv + "`) to switch between Staging and Production!",
        steps: [
          "Click the Environment dropdown in the top bar (next to Coach: ON).",
          "Switch between `Staging` and `Production` and notice how `{{baseUrl}}` resolves automatically!"
        ],
        go: () => {
          state.sidebarMode = "environments";
          core.setSpotlight("#pmEnvTopSelect");
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l6",
        num: 6,
        title: "Run Automated API Tests with the Collection Runner",
        done: state.flags.ranCollectionOrTests,
        why: "QA engineers run entire Collections with `pm.test(...)` checks in 1 second to verify every endpoint before release.",
        coachNext: "Click the **Run Collection** button in the top header to execute all 5 API requests and automated assertions at once!",
        steps: [
          "Click **Run Collection** in the header.",
          "Inspect the automated PASS/FAIL summary for every endpoint in your ShopFlow Collection!"
        ],
        go: () => {
          state.sidebarMode = "collections";
          core.setSpotlight("#pmRunCollectionBtn");
          core.saveState();
          core.render();
        }
      },
      {
        id: "pm-l7",
        num: 7,
        title: "Finish the 5-Question Postman & API Mastery Quiz",
        done: state.flags.completedQuiz,
        why: "Reviewing HTTP Methods, Status Codes, Auth Tokens, and Variables makes API testing second nature.",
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
    const envSelect = document.getElementById("pmEnvTopSelect");
    envSelect.innerHTML = Object.keys(state.environments)
      .map((name) => `<option value="${escapeHtml(name)}" ${name === state.activeEnv ? "selected" : ""}>Env: ${escapeHtml(name)}</option>`)
      .join("");

    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = `
      <div style="display:flex;gap:4px;padding:6px 10px;border-bottom:1px solid var(--sb-border);">
        <button class="sb-btn sm ${state.sidebarMode === "collections" ? "primary" : ""}" style="flex:1;padding:4px 4px;font-size:11px;" data-smode="collections">Collections</button>
        <button class="sb-btn sm ${state.sidebarMode === "environments" ? "primary" : ""}" style="flex:1;padding:4px 4px;font-size:11px;" data-smode="environments">Envs</button>
        <button class="sb-btn sm ${state.sidebarMode === "history" ? "primary" : ""}" style="flex:1;padding:4px 4px;font-size:11px;" data-smode="history">History</button>
      </div>
      ${state.sidebarMode === "collections" ? `
        <div class="sb-nav-section-label">ShopFlow API Collection</div>
        ${state.requests.map((r) => `
          <div class="sb-nav-item ${r.id === state.selectedReqId ? "active" : ""}" data-pick-req="${r.id}" style="padding:8px 12px;font-size:12.5px;">
            <span class="sb-nav-item-left" style="gap:6px;">
              <span class="pm-method ${r.method}">${r.method}</span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(r.name)}</span>
            </span>
          </div>
        `).join("")}
      ` : state.sidebarMode === "environments" ? `
        <div class="sb-nav-section-label">Environment Variables</div>
        ${Object.keys(state.environments).map((envName) => {
          const e = state.environments[envName];
          return `
            <div style="padding:10px 12px;border-bottom:1px solid var(--sb-border);font-size:12px;">
              <div style="font-weight:800;margin-bottom:4px;">${escapeHtml(envName)} ${envName === state.activeEnv ? `<span class="sb-badge active">Active</span>` : ""}</div>
              <div><code>{{baseUrl}}</code> = <span style="color:var(--sb-text-secondary);">${escapeHtml(e.baseUrl)}</span></div>
              <div style="margin-top:3px;"><code>{{authToken}}</code> = <span style="color:var(--sb-text-secondary);">${e.authToken ? "sf_tok_**** (Saved)" : "(Empty - run Login)"}</span></div>
            </div>
          `;
        }).join("")}
      ` : `
        <div class="sb-nav-section-label">Recent Requests (${state.history.length})</div>
        ${state.history.length ? state.history.map((h) => `
          <div style="padding:7px 12px;border-bottom:1px solid var(--sb-border);font-size:11.5px;">
            <span class="pm-method ${h.method}">${h.method}</span>
            <span class="sb-badge ${h.status < 300 ? "passed" : "failed"}" style="font-size:10.5px;">${h.status}</span>
            <div style="color:var(--sb-text-secondary);font-family:var(--sb-font-mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">${escapeHtml(h.url)}</div>
          </div>
        `).join("") : `<div style="padding:12px;font-size:12px;color:var(--sb-text-muted);">No requests sent yet. Click Send!</div>`}
      `}
    `;

    nav.querySelectorAll("[data-smode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sidebarMode = btn.dataset.smode;
        core.saveState();
        core.render();
      });
    });

    nav.querySelectorAll("[data-pick-req]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedReqId = el.dataset.pickReq;
        state.lastResponse = null;
        core.clearSpotlight();
        core.closeMobileSidebar();
        core.saveState();
        core.render();
      });
    });
  }

  function renderMain(state) {
    const req = getSelectedReq(state);
    const resolvedPreview = resolveVars(state, req.url) + (req.paramKey && req.paramVal ? `?${req.paramKey}=${req.paramVal}` : "");

    document.getElementById("viewHeader").innerHTML = `
      <div>
        <h1>${escapeHtml(req.name)} ${core.termTip("REST API")}</h1>
        <p>Resolved URL (${escapeHtml(state.activeEnv)}): <code>${escapeHtml(resolvedPreview)}</code></p>
      </div>
      <div class="sb-view-actions">
        <button class="sb-btn soft" id="pmRunCollectionBtn">Run Collection (All 5 APIs)</button>
      </div>
    `;
    document.getElementById("pmRunCollectionBtn").addEventListener("click", () => openCollectionRunner(state));

    const body = document.getElementById("viewBody");
    const resp = state.lastResponse;

    body.innerHTML = `
      ${core.coachBanner(
        "Postman = Your API Testing Notepad!",
        `Pick a Method ${core.termTip("HTTP Methods (GET/POST/PUT/DELETE)")}, check the URL (notice <code>{{baseUrl}}</code> ${core.termTip("Environment Variables ({{baseUrl}})")}), and press orange <strong>Send</strong> to talk directly to the live simulated ShopFlow backend!`,
        "Like talking straight to the restaurant waiter: GET asks for the menu, POST places a new order, and Bearer Auth shows your VIP wristband."
      )}

      <!-- REQUEST BAR -->
      <div class="sb-card" style="margin-bottom:14px;">
        <div class="pm-request-bar">
          <select id="pmMethodSelect" class="sb-select" style="font-weight:800;font-family:var(--sb-font-mono);">
            ${["GET", "POST", "PUT", "DELETE"].map((m) => `<option value="${m}" ${req.method === m ? "selected" : ""}>${m}</option>`).join("")}
          </select>
          <input id="pmUrlInput" class="sb-input pm-url-input" value="${escapeHtml(req.url)}" />
          <button class="sb-btn primary pm-send-btn" id="pmSendBtn">Send</button>
        </div>

        <div class="sb-tabs">
          <div class="sb-tab ${state.reqTab === "params" ? "active" : ""}" data-reqtab="params">Params ${req.paramKey ? "(1)" : ""}</div>
          <div class="sb-tab ${state.reqTab === "auth" ? "active" : ""}" data-reqtab="auth">Authorization ${req.authType === "bearer" ? "(Bearer)" : ""}</div>
          <div class="sb-tab ${state.reqTab === "headers" ? "active" : ""}" data-reqtab="headers">Headers (2)</div>
          <div class="sb-tab ${state.reqTab === "body" ? "active" : ""}" data-reqtab="body">Body (JSON)</div>
          <div class="sb-tab ${state.reqTab === "tests" ? "active" : ""}" data-reqtab="tests">Tests (${(req.tests || []).filter((t) => t.enabled).length})</div>
        </div>

        ${state.reqTab === "params" ? `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
            <span style="font-size:12.5px;color:var(--sb-text-secondary);">Query Parameters ${core.termTip("Query Parameters")} attach automatically as <code>?key=value</code>.</span>
            <button type="button" class="sb-btn sm soft" id="pmFillParamBtn">Fill Guided Param (category=shoes)</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;">
            <input id="pmParamKey" class="sb-input" placeholder="Key (e.g. category)" value="${escapeHtml(req.paramKey || "")}" />
            <input id="pmParamVal" class="sb-input" placeholder="Value (e.g. shoes)" value="${escapeHtml(req.paramVal || "")}" />
            <button class="sb-btn sm" id="pmClearParamBtn">Clear</button>
          </div>
        ` : state.reqTab === "auth" ? `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <span style="font-size:12.5px;color:var(--sb-text-secondary);">Authorization ${core.termTip("Bearer Token (Authorization)")} sends your login pass to private endpoints.</span>
            <button type="button" class="sb-btn sm primary" id="pmApplyBearerBtn">Apply Guided Bearer Auth ({{authToken}})</button>
          </div>
          <div style="display:grid;grid-template-columns:200px 1fr;gap:10px;align-items:end;">
            <div class="sb-form-group" style="margin-bottom:0;">
              <label>Auth Type</label>
              <select id="pmAuthType" class="sb-select">
                <option value="none" ${req.authType === "none" ? "selected" : ""}>No Auth</option>
                <option value="bearer" ${req.authType === "bearer" ? "selected" : ""}>Bearer Token</option>
              </select>
            </div>
            <div class="sb-form-group" style="margin-bottom:0;">
              <label>Token Value</label>
              <input id="pmAuthToken" class="sb-input" style="font-family:var(--sb-font-mono);" value="${escapeHtml(req.authTokenInput || "{{authToken}}")}" ${req.authType === "none" ? "disabled" : ""} />
            </div>
          </div>
        ` : state.reqTab === "headers" ? `
          <div class="sb-table-wrap">
            <table class="sb-table">
              <thead><tr><th>Header Key</th><th>Value</th><th>Why Postman Sends It</th></tr></thead>
              <tbody>
                <tr><td><code>Content-Type</code></td><td><code>application/json</code></td><td style="font-size:12px;color:var(--sb-text-secondary);">Tells the server our request body is JSON</td></tr>
                <tr><td><code>Accept</code></td><td><code>application/json</code></td><td style="font-size:12px;color:var(--sb-text-secondary);">Asks the server to reply in JSON format</td></tr>
                ${req.authType === "bearer" ? `<tr><td><code>Authorization</code></td><td><code>Bearer ${escapeHtml(resolveVars(state, req.authTokenInput) ? "sf_tok_****" : "(empty)")}</code></td><td style="font-size:12px;color:var(--sb-text-secondary);">Auto-generated from Authorization tab</td></tr>` : ""}
              </tbody>
            </table>
          </div>
        ` : state.reqTab === "body" ? `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
            <span style="font-size:12.5px;color:var(--sb-text-secondary);">Raw JSON Body ${core.termTip("JSON Body")} (used for POST and PUT requests)</span>
            <button type="button" class="sb-btn sm soft" id="pmFillBodyBtn">Fill Valid Product JSON</button>
          </div>
          <textarea id="pmBodyEditor" class="sb-code-textarea" style="min-height:130px;" spellcheck="false" placeholder="{ }">${escapeHtml(req.body || "")}</textarea>
        ` : `
          <div class="sb-two-col">
            <div>
              <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">Active Automated Checks ${core.termTip("Postman Tests (pm.test)")}</div>
              ${(req.tests || []).map((t) => `
                <div style="padding:8px 10px;border:1px solid var(--sb-border);border-radius:5px;margin-bottom:6px;background:var(--sb-bg-surface-alt);font-family:var(--sb-font-mono);font-size:12px;">
                  ${escapeHtml(t.code)}
                </div>
              `).join("")}
            </div>
            <div>
              <div style="font-size:12.5px;font-weight:700;margin-bottom:8px;">1-Click Postman Test Snippets:</div>
              <div class="pm-snippet-list">
                <button type="button" class="pm-snippet-btn" data-add-snip="t-fast">+ Assert response time &lt; 200ms</button>
                <button type="button" class="pm-snippet-btn" data-add-snip="t-json">+ Assert response is valid JSON</button>
              </div>
            </div>
          </div>
        `}
      </div>

      <!-- RESPONSE PANEL -->
      <div class="sb-card">
        <h3 style="font-size:15px;margin-bottom:10px;">Response ${core.termTip("HTTP Status Code")}</h3>
        ${resp ? `
          <div class="pm-response-meta">
            <span class="sb-badge ${resp.status < 300 ? "passed" : resp.status < 500 ? "warn" : "failed"}" style="font-size:13px;padding:4px 11px;">
              Status: ${resp.status} ${escapeHtml(resp.statusText)}
            </span>
            <span>Time: <strong>${resp.timeMs} ms</strong></span>
            <span>Size: <strong>${resp.sizeBytes} B</strong></span>
            <span style="color:var(--sb-text-secondary);">${escapeHtml(resp.method)} <code>${escapeHtml(resp.resolvedUrl)}</code></span>
          </div>

          ${state.coachMode && STATUS_PLAIN[resp.status] ? `
            <div class="sb-decoder-box ${resp.status < 300 ? "good" : ""}">
              <strong>Plain-English Status Decoder:</strong> ${escapeHtml(STATUS_PLAIN[resp.status])}
            </div>
          ` : ""}

          <div class="sb-tabs">
            <div class="sb-tab ${state.respTab === "body" ? "active" : ""}" data-resptab="body">Pretty JSON Body</div>
            <div class="sb-tab ${state.respTab === "tests" ? "active" : ""}" data-resptab="tests">Test Results (${resp.testResults.filter((x) => x.passed).length}/${resp.testResults.length} PASS)</div>
          </div>

          ${state.respTab === "body" ? `
            <div class="sb-terminal" style="max-height:260px;">${escapeHtml(resp.bodyText)}</div>
          ` : `
            ${resp.testResults.map((tr) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 11px;border:1px solid var(--sb-border);border-radius:5px;margin-bottom:6px;">
                <strong>${escapeHtml(tr.label)}</strong>
                <span class="sb-badge ${tr.passed ? "passed" : "failed"}">${tr.passed ? "PASS" : "FAIL"}</span>
              </div>
            `).join("")}
          `}
        ` : `
          <p style="font-size:13.5px;color:var(--sb-text-secondary);padding:16px 0;">
            Click the bright orange <strong>Send</strong> button above to send this request to the ShopFlow REST API and inspect the live response!
          </p>
        `}
      </div>
    `;

    // Bind Request Controls
    document.getElementById("pmMethodSelect").addEventListener("change", (e) => {
      req.method = e.target.value;
      core.saveState();
      core.render();
    });
    document.getElementById("pmUrlInput").addEventListener("input", (e) => {
      req.url = e.target.value;
      core.saveState();
    });
    document.getElementById("pmSendBtn").addEventListener("click", () => executeRequest(state, req, false));

    body.querySelectorAll("[data-reqtab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.reqTab = t.dataset.reqtab;
        core.saveState();
        core.render();
      });
    });
    body.querySelectorAll("[data-resptab]").forEach((t) => {
      t.addEventListener("click", () => {
        state.respTab = t.dataset.resptab;
        core.saveState();
        core.render();
      });
    });

    const pk = document.getElementById("pmParamKey");
    const pv = document.getElementById("pmParamVal");
    if (pk) pk.addEventListener("input", (e) => { req.paramKey = e.target.value; core.saveState(); });
    if (pv) pv.addEventListener("input", (e) => { req.paramVal = e.target.value; core.saveState(); });

    const fillParam = document.getElementById("pmFillParamBtn");
    if (fillParam) {
      fillParam.addEventListener("click", () => {
        req.paramKey = "category";
        req.paramVal = "shoes";
        core.setSpotlight("#pmSendBtn");
        core.saveState();
        core.showToast("Added Query Param `category = shoes`! Now click Send.", "success");
        core.render();
      });
    }
    const clearParam = document.getElementById("pmClearParamBtn");
    if (clearParam) {
      clearParam.addEventListener("click", () => {
        req.paramKey = "";
        req.paramVal = "";
        core.saveState();
        core.render();
      });
    }

    const authType = document.getElementById("pmAuthType");
    const authTok = document.getElementById("pmAuthToken");
    if (authType) authType.addEventListener("change", (e) => { req.authType = e.target.value; core.saveState(); core.render(); });
    if (authTok) authTok.addEventListener("input", (e) => { req.authTokenInput = e.target.value; core.saveState(); });

    const applyBearer = document.getElementById("pmApplyBearerBtn");
    if (applyBearer) {
      applyBearer.addEventListener("click", () => {
        req.authType = "bearer";
        req.authTokenInput = "{{authToken}}";
        core.setSpotlight("#pmSendBtn");
        core.saveState();
        core.showToast("Set Authorization to Bearer Token (`{{authToken}}`)! Click Send now.", "success");
        core.render();
      });
    }

    const bodyEd = document.getElementById("pmBodyEditor");
    if (bodyEd) bodyEd.addEventListener("input", (e) => { req.body = e.target.value; core.saveState(); });

    const fillBody = document.getElementById("pmFillBodyBtn");
    if (fillBody) {
      fillBody.addEventListener("click", () => {
        req.body = `{\n  "name": "Trail Runner Cap",\n  "category": "accessories",\n  "price": 24\n}`;
        core.setSpotlight("#pmSendBtn");
        core.saveState();
        core.showToast("Filled valid JSON body! Click Send to create it.", "success");
        core.render();
      });
    }

    body.querySelectorAll("[data-add-snip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.addSnip;
        req.tests = req.tests || [];
        if (!req.tests.some((t) => t.id === sid)) {
          req.tests.push(
            sid === "t-fast"
              ? { id: "t-fast", label: "Response time < 200ms", code: "pm.test('Fast response < 200ms', () => pm.expect(pm.response.responseTime).to.be.below(200));", enabled: true }
              : { id: "t-json", label: "Response is valid JSON", code: "pm.test('Valid JSON object', () => pm.response.to.be.json);", enabled: true }
          );
          core.saveState();
          core.showToast("Added automated test snippet! Click Send to run it.", "success");
          core.render();
        }
      });
    });
  }

  function openCollectionRunner(state) {
    // Run login first silently if needed so collection demo can show realistic results
    const results = state.requests.map((r) => {
      const out = executeRequest(state, r, true);
      return { name: r.name, method: r.method, status: out.status, timeMs: out.timeMs, tests: out.testResults };
    });
    const first = !state.flags.ranCollectionOrTests;
    state.flags.ranCollectionOrTests = true;
    core.clearSpotlight();
    core.saveState();

    const totalChecks = results.reduce((acc, r) => acc + r.tests.length, 0);
    const passedChecks = results.reduce((acc, r) => acc + r.tests.filter((t) => t.passed).length, 0);

    core.openModal(
      `Collection Runner — ShopFlow API (${passedChecks}/${totalChecks} Assertions Passed)`,
      `
        <p style="font-size:13px;color:var(--sb-text-secondary);margin-bottom:12px;">
          In real QA pipelines, Postman Collections run automatically via <strong>Newman</strong> CLI to verify every endpoint in seconds!
        </p>
        <div class="sb-table-wrap">
          <table class="sb-table">
            <thead><tr><th>Method</th><th>Request</th><th>Status</th><th>Time</th><th>Automated Assertions</th></tr></thead>
            <tbody>
              ${results.map((r) => `
                <tr>
                  <td><span class="pm-method ${r.method}">${r.method}</span></td>
                  <td><strong>${escapeHtml(r.name)}</strong></td>
                  <td><span class="sb-badge ${r.status < 300 || r.status === 404 ? "passed" : "warn"}">${r.status}</span></td>
                  <td>${r.timeMs} ms</td>
                  <td>${r.tests.map((t) => `<span class="sb-badge ${t.passed ? "passed" : "failed"}" style="margin-right:4px;">${t.passed ? "PASS" : "FAIL"}: ${escapeHtml(t.label)}</span>`).join("")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `,
      `<button class="sb-btn primary" id="closeRunnerBtn">Done</button>`,
      true
    );
    document.getElementById("closeRunnerBtn").addEventListener("click", () => {
      core.closeModal();
      if (first) core.showToast("Lesson 6 Complete! Executed the entire Postman API Collection.", "success");
      core.render();
    });
  }

  document.getElementById("pmEnvTopSelect").addEventListener("change", (e) => {
    const s = core.getState();
    s.activeEnv = e.target.value;
    const first = !s.flags.switchedEnvironment;
    s.flags.switchedEnvironment = true;
    core.clearSpotlight();
    core.saveState();
    core.showToast(
      first
        ? `Lesson 5 Complete! Switched {{baseUrl}} to ${s.activeEnv} (${s.environments[s.activeEnv].baseUrl}).`
        : `Active Environment: ${s.activeEnv}`,
      "success"
    );
    core.render();
  });

  core = window.SandboxCore.create({
    storageKey: "postman_sandbox_v1",
    toolName: "Postman",
    introTitle: "Welcome to the Postman Interactive Sandbox",
    introSubtitle: "Practice talking directly to a live simulated REST API — test GET, POST, Query Params, Bearer Auth, Environments, and Automated Tests!",
    introCards: [
      { title: "1. HTTP Methods", text: "GET reads data, POST creates data, PUT updates data, DELETE removes data.", color: "#0f8a4b" },
      { title: "2. Status Codes", text: "200/201 = Success! 401 = Need Login Token, 404 = Not Found, 500 = Server Crash.", color: "#ff6c37" },
      { title: "3. Environments ({{baseUrl}})", text: "Switch all endpoints between Staging and Production in 1 click.", color: "#1d63ed" },
      { title: "4. Automated Tests", text: "Run `pm.test` checks across your whole Collection in seconds.", color: "#b7791f" }
    ],
    introMission: "Follow the 7 short lessons at the bottom: fetch products with GET, filter with ?category=shoes, create a product with POST, unlock a 401 private endpoint using Login + Bearer Token, switch Environments, and run the Collection Runner!",
    terms: TERMS,
    quiz: QUIZ,
    createInitialState,
    getLessons,
    onRender: (state) => {
      renderSidebar(state);
      renderMain(state);
    }
  });

  document.getElementById("logoHomeBtn").addEventListener("click", () => {
    const s = core.getState();
    s.sidebarMode = "collections";
    s.selectedReqId = "req-get-products";
    core.saveState();
    core.render();
  });

  core.start();
})();
