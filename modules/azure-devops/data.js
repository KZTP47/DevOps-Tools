(function () {
  "use strict";

  const TERMS = {
    "Sprint": {
      plain: "A short, fixed work cycle (usually 2 weeks) where a team picks a specific set of tasks to finish and test.",
      analogy: "Like a 2-week meal plan: instead of trying to cook every meal for the whole year at once, you plan just the next 2 weeks so work stays manageable.",
      realJob: "Teams hold a quick 15-minute Daily Standup looking at the Sprint Board to see what is New, Active, Resolved, or Blocked.",
      hub: "boards"
    },
    "User Story": {
      plain: "A plain-English description of a feature or improvement written from the user's point of view.",
      analogy: "Like an order ticket in a restaurant kitchen: it tells everyone WHAT the customer needs before anyone starts cooking (coding).",
      realJob: "Developers build the code from the User Story, and QA testers write Test Cases directly against its Acceptance Criteria.",
      hub: "boards"
    },
    "Acceptance Criteria": {
      plain: "A clear checklist inside a User Story that defines exactly what must work before the story can be called Done.",
      analogy: "Like a grading rubric from a teacher: there is no guessing about what counts as passing.",
      realJob: "Before testing starts, QA reads Acceptance Criteria carefully to spot missing edge cases (like empty fields or error messages).",
      hub: "boards"
    },
    "Area Path": {
      plain: "A folder-like label showing which team or part of the software owns a ticket (for example: ShopFlow\\Checkout).",
      analogy: "Like department signs in a hospital (Cardiology, Orthopedics) so every request reaches the right specialists.",
      realJob: "Large companies with 10+ teams share one Azure DevOps project and filter their Boards by Area Path.",
      hub: "boards"
    },
    "Iteration Path": {
      plain: "The exact Sprint or Release timeline that a Work Item is scheduled for (for example: ShopFlow\\Sprint 12).",
      analogy: "Like putting an appointment on a specific week in your calendar.",
      realJob: "Moving a ticket from Sprint 12 to Sprint 13 changes its Iteration Path and automatically moves it to next sprint's board.",
      hub: "boards"
    },
    "Branch": {
      plain: "An isolated copy of the codebase where you can safely make changes without touching the live main code.",
      analogy: "Like photocopying a master recipe page so you can scribble improvements on your copy without ruining the original book.",
      realJob: "Every bug fix or feature gets its own branch (such as feature/fix-optional-apartment) before being reviewed.",
      hub: "repos"
    },
    "Branch Policy": {
      plain: "Automated safety rules protecting important branches like main so nobody can accidentally push broken code straight to production.",
      analogy: "Like a bank vault that requires two keys and a security check before opening.",
      realJob: "Standard Azure DevOps policies require: a Pull Request, at least 1 reviewer approval, a linked Work Item, and a green CI build.",
      hub: "repos"
    },
    "Pull Request": {
      plain: "A formal request asking teammates to review your branch changes and approve merging them into main.",
      analogy: "Like asking an editor to proofread your draft chapter before printing it in the published book.",
      realJob: "Teammates inspect the red/green Diff lines, leave comments, verify automated tests passed, and click Approve.",
      hub: "repos"
    },
    "Diff": {
      plain: "A line-by-line comparison showing exactly what code was removed (red -) and what code was added (green +).",
      analogy: "Like 'Track Changes' in Word so reviewers do not have to reread the whole document to spot a 1-line edit.",
      realJob: "Reviewing diffs carefully catches bugs, leftover debug logs, and accidentally committed passwords before merge.",
      hub: "repos"
    },
    "Squash Merge": {
      plain: "A way of merging a Pull Request that combines 5 or 10 messy work-in-progress commits into one clean single commit on main.",
      analogy: "Like stapling all your rough scratch notes into one neat summary page before filing it in the cabinet.",
      realJob: "Most Azure DevOps teams default to Squash Commit so main history stays clean and easy to roll back.",
      hub: "repos"
    },
    "CI/CD Pipeline": {
      plain: "An automated robot workflow that runs every time code changes: installs dependencies, builds the app, runs tests, and deploys safely.",
      analogy: "Like an automated car factory inspection belt that checks brakes, lights, and engine on every car before it leaves the factory.",
      realJob: "CI (Continuous Integration) checks every PR; CD (Continuous Delivery) deploys verified builds to Staging and Production.",
      hub: "pipelines"
    },
    "YAML": {
      plain: "A simple, human-readable text format (using indentation) used in azure-pipelines.yml to tell Azure Pipelines what steps to run.",
      analogy: "Like a numbered cooking recipe written in plain text: Stage 1 prepare ingredients, Stage 2 bake, Stage 3 taste test.",
      realJob: "Because azure-pipelines.yml lives inside Git, pipeline changes are reviewed in Pull Requests just like application code.",
      hub: "pipelines"
    },
    "Variable Group": {
      plain: "A secure settings drawer in Pipelines > Library where passwords, API tokens, and environment URLs are stored safely outside Git.",
      analogy: "Like a locked key safe on the wall instead of taping your house keys to the front door.",
      realJob: "Secret variables are masked as ******** in logs and often linked directly to Azure Key Vault.",
      hub: "pipelines"
    },
    "JUnit XML": {
      plain: "A standard report file format that test tools (like Playwright, Pytest, Jest) output so Azure Pipelines can display pass/fail charts in the Tests tab.",
      analogy: "Like a standardized medical lab sheet that any doctor can immediately read.",
      realJob: "The task PublishTestResults@2 reads junit-results.xml even on failure thanks to condition: succeededOrFailed().",
      hub: "pipelines"
    },
    "Pipeline Artifact": {
      plain: "Files saved by a Pipeline run — such as the compiled web app package, screenshots, or a Playwright HTML report — so humans and release stages can use them.",
      analogy: "Like sealing the finished product and its inspection certificate inside a labeled box after it passes factory checks.",
      realJob: "When a nightly test fails, QA downloads the playwright-html-report artifact to inspect screenshots and traces.",
      hub: "artifacts"
    },
    "Requirement-based Suite": {
      plain: "A folder of Test Cases in Azure Test Plans automatically linked to a specific User Story on the Board.",
      analogy: "Like clipping the quality inspection checklist directly onto the customer order ticket.",
      realJob: "Gives instant traceability: managers can see whether every User Story in the Sprint has passing tests before release.",
      hub: "testplans"
    },
    "Approval Gate": {
      plain: "A deliberate pause in a Release Pipeline that waits for a real human (Tech Lead, QA, or Release Manager) to review Staging and click Approve before going to Production.",
      analogy: "Like air traffic control giving final clearance before a plane takes off, even after all automatic cockpit checks pass.",
      realJob: "Continuous Delivery uses Approval Gates so Staging deploys automatically, while Production requires conscious sign-off.",
      hub: "pipelines"
    },
    "Rollback": {
      plain: "Quickly re-deploying the previous known-good version of the software if a new Production release starts causing errors.",
      analogy: "Like pressing Undo on a live website so customers are safe while the team investigates the bug calmly.",
      realJob: "Because Artifacts keep immutable versioned builds (v1.4.1, v1.4.2), rolling back takes seconds instead of hours.",
      hub: "pipelines"
    },
    "Correlation ID": {
      plain: "A unique tracking code attached to a single API request so developers can find the exact crash log among millions of server logs.",
      analogy: "Like a FedEx package tracking number — instead of saying 'my package is lost', you give the exact ID and support finds it instantly.",
      realJob: "Always paste the correlationId from failed test responses into your Bug report. Developers love testers who do this.",
      hub: "pipelines"
    }
  };

  const YAML_BLOCKS = [
    {
      id: "trigger",
      label: "1. Triggers (When should this robot wake up?)",
      code: `trigger:
  branches:
    include:
      - main

schedules:
  - cron: "0 2 * * *"
    displayName: Nightly Full Regression
    branches:
      include:
        - main
    always: true`,
      plainEnglish: "Tells Azure DevOps WHEN to start running this pipeline automatically: (1) every time new code is merged into the main branch, AND (2) every night at 02:00 AM via a cron schedule.",
      analogy: "Like setting both a motion sensor (run whenever someone changes code) AND a daily 2 AM alarm clock.",
      whyItMatters: "You never have to remember to run tests manually. Bugs are caught minutes after a merge or overnight before the team arrives."
    },
    {
      id: "pool",
      label: "2. Pool & Variables (What computer runs it + where are secrets?)",
      code: `pool:
  vmImage: 'ubuntu-latest'

variables:
  - group: ShopFlow-Secrets   # Masked API keys & passwords from Library
  - name: TARGET_ENV
    value: 'STAGING'`,
      plainEnglish: "Requests a fresh temporary Linux cloud computer ('ubuntu-latest') from Microsoft, and loads secure secret values from the 'ShopFlow-Secrets' Variable Group in Pipelines > Library.",
      analogy: "Renting a clean kitchen workspace for 3 minutes and unlocking the secret spice safe only while cooking.",
      whyItMatters: "A brand-new VM prevents 'works on my laptop' excuses, and Variable Groups ensure passwords are NEVER committed to Git."
    },
    {
      id: "build",
      label: "3. Stage 1: Build & Static Checks (Fail Fast!)",
      code: `stages:
  - stage: BuildAndCheck
    displayName: '1. Install & Type Check'
    jobs:
      - job: BuildApp
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '20.x'
          - script: npm ci
            displayName: 'Install exact dependencies'
          - script: npx tsc --noEmit
            displayName: 'Check TypeScript for syntax/type errors'`,
      plainEnglish: "Installs Node.js 20, installs the exact locked software libraries (npm ci), and runs a fast TypeScript check to catch typos before slower browser tests even start.",
      analogy: "Spell-checking a document in 10 seconds before paying to print 1,000 copies.",
      whyItMatters: "Fast feedback saves time and cloud minutes. If code doesn't even compile, fail in 25 seconds instead of waiting 5 minutes."
    },
    {
      id: "test",
      label: "4. Stage 2: Automated Tests + Always Publish Results",
      code: `  - stage: AutomatedTests
    displayName: '2. Playwright E2E & API Tests'
    dependsOn: BuildAndCheck
    jobs:
      - job: RunPlaywright
        steps:
          - script: npx playwright test --project=chromium
            displayName: 'Run Checkout & Auth Tests'
            env:
              BASE_URL: $(STAGING_URL)
              API_KEY: $(CHECKOUT_API_KEY)
          - task: PublishTestResults@2
            condition: succeededOrFailed()
            displayName: 'Upload JUnit XML to ADO Tests Tab'
            inputs:
              testResultsFormat: 'JUnit'
              testResultsFiles: 'test-results/junit-results.xml'
          - task: PublishPipelineArtifact@1
            condition: succeededOrFailed()
            displayName: 'Save Playwright HTML Report & Traces'
            inputs:
              targetPath: 'playwright-report'
              artifact: 'playwright-html-report'`,
      plainEnglish: "Runs automated Playwright tests against Staging, then uploads the JUnit XML summary to Azure DevOps's Tests tab AND saves screenshots/traces as a downloadable Artifact.",
      analogy: "Running a crash-test robot and making sure the black-box flight recorder STILL saves its video even if the test crashes!",
      whyItMatters: "LOOK AT `condition: succeededOrFailed()`! Without that line, Azure stops immediately when a test fails and NEVER uploads your failure report. Senior DevOps engineers always check for this line."
    },
    {
      id: "deploy",
      label: "5. Stage 3: Package & Deploy to Staging",
      code: `  - stage: DeployStaging
    displayName: '3. Package & Deploy Staging'
    dependsOn: AutomatedTests
    condition: succeeded()
    jobs:
      - job: PublishBuild
        steps:
          - script: npm run build
            displayName: 'Compile versioned production bundle'
          - task: PublishPipelineArtifact@1
            inputs:
              targetPath: 'dist'
              artifact: 'shopflow-web-bundle'`,
      plainEnglish: "ONLY runs if ALL previous stages succeeded (`condition: succeeded()`). Compiles the final versioned web bundle and hands it off to the Release pipeline for Staging and Approval-gated Production deploy.",
      analogy: "Only boxing and shipping orders that passed every single quality check.",
      whyItMatters: "Guarantees broken code is physically blocked from ever reaching Staging or Production customers."
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      id: "q1",
      question: "Why do Azure DevOps teams lock the 'main' branch with Branch Policies instead of letting everyone edit it directly?",
      options: [
        "Because Azure DevOps charges extra money per commit on main.",
        "To protect the live codebase by requiring Pull Requests, peer review, linked Work Items, and passing CI checks before code is merged.",
        "Because Git only allows one developer to use the main branch at a time."
      ],
      correctIndex: 1,
      explanation: "Branch Policies act as automated guardrails. Working on a feature branch and merging via Pull Request ensures broken code is caught by teammates and CI pipelines before it affects customers."
    },
    {
      id: "q2",
      question: "In azure-pipelines.yml, why is `condition: succeededOrFailed()` critical on PublishTestResults@2 and PublishPipelineArtifact@1?",
      options: [
        "It makes the pipeline skip running tests on weekends.",
        "It ensures test results, stack traces, and Playwright HTML reports STILL upload even when a test fails.",
        "It automatically fixes failing unit tests."
      ],
      correctIndex: 1,
      explanation: "By default, Azure Pipelines skips remaining steps as soon as a step fails. Adding `condition: succeededOrFailed()` guarantees you still get your failure screenshots, JUnit results, and traces when you need them most!"
    },
    {
      id: "q3",
      question: "Where should database passwords, test user credentials, and API keys be stored in Azure DevOps?",
      options: [
        "Hardcoded inside tests/checkout.spec.ts so everyone can see them.",
        "In Pipelines > Library as masked Secret Variable Groups (or linked to Azure Key Vault).",
        "Inside the Sprint Board User Story description."
      ],
      correctIndex: 1,
      explanation: "Never commit secrets into Git repositories! Variable Groups in Pipelines > Library mask secret values in logs and safely inject them at runtime."
    },
    {
      id: "q4",
      question: "What is the main benefit of a Requirement-based Test Suite in Azure Test Plans?",
      options: [
        "It directly links Test Cases to a User Story, giving full traceability between requirements, test results, and Bugs.",
        "It deletes old Bugs automatically after 24 hours.",
        "It replaces the need for Git repositories."
      ],
      correctIndex: 0,
      explanation: "Traceability connects everything in Azure DevOps: User Story #101 -> Test Case #202 -> Bug -> Pull Request -> Pipeline Run. Anyone can see whether a feature is actually verified."
    },
    {
      id: "q5",
      question: "When an automated API test fails with HTTP 500 and returns a `correlationId`, why should you include that ID in your Bug report?",
      options: [
        "It is a random password required to log into Azure Boards.",
        "It lets backend developers instantly locate the exact server error log and stack trace for that failed request.",
        "It automatically deploys the fix to Production."
      ],
      correctIndex: 1,
      explanation: "Production and staging servers handle thousands of requests per minute. A correlationId works like a package tracking number that takes the developer straight to the exact crash."
    },
    {
      id: "q6",
      question: "What is the purpose of a Manual Approval Gate between Staging and Production in a Release Pipeline?",
      options: [
        "To slow teams down because automated tests are unreliable.",
        "To pause after Staging succeeds so a human can verify readiness and explicitly approve (or reject) deploying to live customers.",
        "To compile TypeScript code a second time."
      ],
      correctIndex: 1,
      explanation: "Continuous Delivery automates everything up to Staging and keeps a human Approval Gate before Production — and if something still goes wrong after deploy, versioned Artifacts allow an instant Rollback."
    }
  ];

  const FIXED_CHECKOUT_MAPPER = `// src/checkoutMapper.ts
// Maps incoming checkout form payloads to the Order Service DTO.

export interface CheckoutAddressInput {
  fullName: string;
  street: string;
  apartment?: string | null;
  city: string;
  postalCode: string;
}

export function mapShippingAddress(input: CheckoutAddressInput) {
  if (!input.street || !input.city) {
    throw new Error("Street and city are required fields");
  }

  // FIXED: Safely handle missing or null optional apartment field!
  const cleanApartment = (input.apartment ?? "").trim();

  return {
    recipient: input.fullName.trim(),
    line1: input.street.trim(),
    line2: cleanApartment,
    city: input.city.trim(),
    postalCode: input.postalCode.trim()
  };
}`;

  const BUGGY_CHECKOUT_MAPPER = `// src/checkoutMapper.ts
// Maps incoming checkout form payloads to the Order Service DTO.

export interface CheckoutAddressInput {
  fullName: string;
  street: string;
  apartment?: string | null;
  city: string;
  postalCode: string;
}

export function mapShippingAddress(input: CheckoutAddressInput) {
  if (!input.street || !input.city) {
    throw new Error("Street and city are required fields");
  }

  // BUG: Crashes with TypeError when optional 'apartment' is undefined/null!
  // Hint: Replace input.apartment.trim() with (input.apartment ?? "").trim()
  const cleanApartment = input.apartment.trim();

  return {
    recipient: input.fullName.trim(),
    line1: input.street.trim(),
    line2: cleanApartment,
    city: input.city.trim(),
    postalCode: input.postalCode.trim()
  };
}`;

  const AZURE_PIPELINES_YAML = YAML_BLOCKS.map((b) => b.code).join("\n\n");

  function createInitialState() {
    return {
      theme: "light",
      coachMode: true,
      introSeen: false,
      activeSection: "overview",
      overviewTab: "summary",
      boardsTab: "board",
      boardsFilterType: "ALL",
      reposTab: "files",
      pipelinesTab: "runs",
      testPlansTab: "define",
      selectedSuiteId: "suite-2",
      selectedBranch: "main",
      selectedFile: "src/checkoutMapper.ts",
      selectedPipelineRunId: 501,
      selectedStageIndex: 1,
      selectedPipelineTestIdx: 1,
      selectedYamlBlockId: "trigger",
      yamlBlocksRead: [],
      quizAnswers: {},
      flags: {
        movedOrCommentedStory: false,
        loggedBugFromTestRunner: false,
        committedToFeatureBranch: false,
        completedPullRequest: false,
        inspectedLibrary: false,
        inspectedYaml: false,
        loggedBugFromPipeline: false,
        triggeredAndApprovedRelease: false,
        completedQuiz: false
      },
      nextWorkItemId: 107,
      nextTestCaseId: 206,
      nextPrId: 105,
      nextPipelineRunId: 502,
      workItems: [
        {
          id: 101,
          type: "User Story",
          title: "Allow customers to complete checkout without an apartment number",
          state: "New",
          assignedTo: "You (Learner)",
          areaPath: "ShopFlow\\Checkout",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 1,
          severity: "",
          storyPoints: 3,
          tags: ["Checkout", "API", "Customer-Impact"],
          description: "Customers who live in houses do not have an apartment number. Right now, leaving the optional Apartment / Floor box blank crashes Checkout with an HTTP 500 error.",
          acceptanceCriteria: "1. Leaving 'apartment' empty or omitted on POST /api/checkout returns HTTP 201 Created.\n2. The order saves with an empty string ('') for line2 instead of crashing.\n3. Customers who DO enter an apartment number still see it on their order receipt.\n4. Automated Playwright checkout tests pass green in Azure Pipelines.",
          reproSteps: "",
          linkedIds: [102],
          linkedPrIds: [],
          comments: [
            {
              author: "Maya Chen (Product Owner)",
              date: "2026-11-30 09:15",
              text: "Support got 14 customer tickets about this today. Please move this to Active and verify the fix in Sprint 12!"
            }
          ]
        },
        {
          id: 102,
          type: "Task",
          title: "Fix null apartment crash in src/checkoutMapper.ts and verify Playwright test",
          state: "Active",
          assignedTo: "You (Learner)",
          areaPath: "ShopFlow\\Checkout",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 1,
          severity: "",
          storyPoints: 2,
          tags: ["TypeScript", "Playwright"],
          description: "Update mapShippingAddress() on a feature branch so undefined/null apartment values safely default to an empty string.",
          acceptanceCriteria: "Code merged via Pull Request with green Build Validation and passing Playwright regression run.",
          reproSteps: "",
          linkedIds: [101],
          linkedPrIds: [],
          comments: []
        },
        {
          id: 103,
          type: "Bug",
          title: "Mobile cookie banner covers the Pay Now button on small screens",
          state: "Active",
          assignedTo: "Sara Lind (Frontend)",
          areaPath: "ShopFlow\\WebUI",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 2,
          severity: "2 - High",
          storyPoints: 2,
          tags: ["UI", "Mobile"],
          description: "Found during manual exploratory check on mobile viewport (375x667).",
          acceptanceCriteria: "Pay Now button remains visible and clickable even before closing the cookie notice.",
          reproSteps: "1. Open ShopFlow Checkout on a 375px screen.\n2. Scroll to bottom without clicking Accept Cookies.\n3. Try clicking 'Pay Now' -> click is intercepted by the cookie banner.",
          linkedIds: [],
          linkedPrIds: [104],
          comments: [
            {
              author: "Sara Lind (Frontend)",
              date: "2026-11-30 14:20",
              text: "Pushed CSS z-index and bottom-padding fix in PR #104. Ready for review!"
            }
          ]
        },
        {
          id: 104,
          type: "User Story",
          title: "Add 10% welcome discount code (WELCOME10) to Shopping Cart",
          state: "Resolved",
          assignedTo: "Marcus Berg (Backend)",
          areaPath: "ShopFlow\\Promotions",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 2,
          severity: "",
          storyPoints: 5,
          tags: ["Cart", "Discount"],
          description: "First-time shoppers can type WELCOME10 in the cart to receive 10% off their order subtotal.",
          acceptanceCriteria: "1. Valid code WELCOME10 subtracts 10% immediately.\n2. Invalid code shows friendly inline error message.\n3. Cannot be stacked twice.",
          reproSteps: "",
          linkedIds: [],
          linkedPrIds: [],
          comments: []
        },
        {
          id: 105,
          type: "Task",
          title: "Configure PublishTestResults@2 and HTML report artifact in azure-pipelines.yml",
          state: "Closed",
          assignedTo: "You (Learner)",
          areaPath: "ShopFlow\\DevOps",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 1,
          severity: "",
          storyPoints: 2,
          tags: ["CI/CD", "YAML"],
          description: "Ensure Azure Pipelines displays Playwright JUnit results in the Tests tab and uploads traces on failure.",
          acceptanceCriteria: "Both publish tasks use condition: succeededOrFailed().",
          reproSteps: "",
          linkedIds: [],
          linkedPrIds: [],
          comments: []
        },
        {
          id: 106,
          type: "Bug",
          title: "Order History page times out when account has >500 orders",
          state: "Resolved",
          assignedTo: "Marcus Berg (Backend)",
          areaPath: "ShopFlow\\Database",
          iterationPath: "ShopFlow\\Sprint 12",
          priority: 1,
          severity: "1 - Critical",
          storyPoints: 3,
          tags: ["SQL", "Performance"],
          description: "Missing database index on (CustomerId, CreatedAt) caused 30-second timeouts for wholesale accounts.",
          acceptanceCriteria: "Page loads in under 500ms with 1,000 test orders in Staging.",
          reproSteps: "1. Log in as wholesale test account.\n2. Open Account -> Order History.\n3. Observe HTTP 504 Gateway Timeout.",
          linkedIds: [],
          linkedPrIds: [],
          comments: []
        }
      ],
      testSuites: [
        { id: "suite-1", name: "01 - Login & Cart Smoke Tests", type: "Static Suite", linkedStoryId: null },
        { id: "suite-2", name: "02 - Story #101: Optional Apartment Checkout", type: "Requirement-based Suite", linkedStoryId: 101 },
        { id: "suite-3", name: "03 - Nightly Automated Regression", type: "Query-based Suite", linkedStoryId: null }
      ],
      testCases: [
        {
          id: 201,
          suiteId: "suite-1",
          title: "Customer can sign in and see Shopping Cart",
          priority: 1,
          assignedTo: "You (Learner)",
          automationStatus: "Automated",
          automatedTestName: "tests/auth-cart.spec.ts > customer signs in",
          outcome: "Passed",
          steps: [
            { action: "Open https://staging.shopflow.demo/login", expected: "Login form loads cleanly with HTTP 200." },
            { action: "Sign in with test account demo_buyer@shopflow.demo", expected: "Browser redirects to /shop and displays user name in header." },
            { action: "Click 'Add to Cart' on Running Shoes", expected: "Cart badge updates from 0 to 1." }
          ]
        },
        {
          id: 202,
          suiteId: "suite-2",
          title: "Checkout succeeds when optional Apartment field is left blank",
          priority: 1,
          assignedTo: "You (Learner)",
          automationStatus: "Automated",
          automatedTestName: "tests/checkout.spec.ts > checkout without apartment",
          outcome: "Active",
          steps: [
            { action: "Add 1 item to cart and open Checkout page", expected: "Shipping Address form appears with Apartment marked '(Optional)'." },
            { action: "Enter Name, Street, City, and Postal Code — leave Apartment empty", expected: "Client form validation allows clicking 'Place Order'." },
            { action: "Click 'Place Order' and check confirmation screen", expected: "API returns HTTP 201 Created and shows Order Confirmation number (NOT a crash/500 error)." }
          ]
        },
        {
          id: 203,
          suiteId: "suite-2",
          title: "Checkout saves apartment number when customer enters one",
          priority: 2,
          assignedTo: "You (Learner)",
          automationStatus: "Automated",
          automatedTestName: "tests/checkout.spec.ts > checkout with apartment",
          outcome: "Passed",
          steps: [
            { action: "Fill out Checkout form including Apartment = 'Apt 4B'", expected: "Form accepts input cleanly." },
            { action: "Submit order and inspect receipt", expected: "Receipt shows 'Apt 4B' on address line 2." }
          ]
        },
        {
          id: 204,
          suiteId: "suite-3",
          title: "Discount code WELCOME10 applies 10% off subtotal",
          priority: 1,
          assignedTo: "You (Learner)",
          automationStatus: "Automated",
          automatedTestName: "tests/auth-cart.spec.ts > applies WELCOME10 discount",
          outcome: "Passed",
          steps: [
            { action: "Add a $100 item to Shopping Cart", expected: "Subtotal shows $100.00." },
            { action: "Type WELCOME10 into promo box and click Apply", expected: "Discount -$10.00 appears and total updates to $90.00." }
          ]
        },
        {
          id: 205,
          suiteId: "suite-3",
          title: "Invalid promo code shows clear error without crashing",
          priority: 2,
          assignedTo: "You (Learner)",
          automationStatus: "Planned",
          automatedTestName: "tests/auth-cart.spec.ts > rejects invalid promo code",
          outcome: "Passed",
          steps: [
            { action: "Enter 'FAKECODE99' in promo box and click Apply", expected: "Inline message says 'Promo code not recognized' and total stays unchanged." }
          ]
        }
      ],
      testRuns: [
        { id: 301, title: "Sprint 12 Smoke Check (Manual)", type: "Manual", date: "2026-11-30 13:10", passed: 2, failed: 0, total: 2, duration: "3m 40s" },
        { id: 302, title: "Pipeline #501 - Nightly Playwright Regression", type: "Automated (Playwright)", date: "2026-12-01 02:00", passed: 3, failed: 1, total: 4, duration: "2m 18s" }
      ],
      branches: ["main", "feature/fix-optional-apartment", "bugfix/cookie-banner-103"],
      branchPolicies: {
        requirePr: true,
        minReviewers: 1,
        requireLinkedWorkItem: true,
        requireBuildValidation: true
      },
      repoFiles: {
        "main": {
          "src/checkoutMapper.ts": BUGGY_CHECKOUT_MAPPER,
          "tests/checkout.spec.ts": `import { test, expect } from '@playwright/test';

test.describe('Story #101 - Checkout Address Mapping', () => {
  test('checkout with apartment number succeeds', async ({ request }) => {
    const res = await request.post('/api/checkout', {
      data: {
        fullName: 'Alex Rivera',
        street: '142 Oak Avenue',
        apartment: 'Apt 4B',
        city: 'Gothenburg',
        postalCode: '41101'
      }
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.shipping.line2).toBe('Apt 4B');
  });

  test('checkout without optional apartment does not return HTTP 500', async ({ request }) => {
    const res = await request.post('/api/checkout', {
      data: {
        fullName: 'Sam Taylor',
        street: '88 Pine Road',
        city: 'Stockholm',
        postalCode: '11122'
      }
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.shipping.line2).toBe('');
  });
});`,
          "tests/auth-cart.spec.ts": `import { test, expect } from '@playwright/test';

test.describe('ShopFlow Auth & Discount Codes', () => {
  test('customer signs in and adds item to cart', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('demo_buyer@shopflow.demo');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\\/shop/);
  });

  test('applies WELCOME10 discount code', async ({ page }) => {
    await page.goto('/cart');
    await page.getByPlaceholder('Promo code').fill('WELCOME10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByTestId('discount-amount')).toContainText('-10%');
  });
});`,
          "azure-pipelines.yml": AZURE_PIPELINES_YAML,
          "playwright.config.ts": `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://staging.shopflow.demo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]
});`
        },
        "feature/fix-optional-apartment": {
          "src/checkoutMapper.ts": BUGGY_CHECKOUT_MAPPER,
          "tests/checkout.spec.ts": `import { test, expect } from '@playwright/test';

test.describe('Story #101 - Checkout Address Mapping', () => {
  test('checkout with apartment number succeeds', async ({ request }) => {
    const res = await request.post('/api/checkout', {
      data: {
        fullName: 'Alex Rivera',
        street: '142 Oak Avenue',
        apartment: 'Apt 4B',
        city: 'Gothenburg',
        postalCode: '41101'
      }
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.shipping.line2).toBe('Apt 4B');
  });

  test('checkout without optional apartment does not return HTTP 500', async ({ request }) => {
    const res = await request.post('/api/checkout', {
      data: {
        fullName: 'Sam Taylor',
        street: '88 Pine Road',
        city: 'Stockholm',
        postalCode: '11122'
      }
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.shipping.line2).toBe('');
  });
});`,
          "tests/auth-cart.spec.ts": `import { test, expect } from '@playwright/test';

test.describe('ShopFlow Auth & Discount Codes', () => {
  test('customer signs in and adds item to cart', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('demo_buyer@shopflow.demo');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\\/shop/);
  });

  test('applies WELCOME10 discount code', async ({ page }) => {
    await page.goto('/cart');
    await page.getByPlaceholder('Promo code').fill('WELCOME10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByTestId('discount-amount')).toContainText('-10%');
  });
});`,
          "azure-pipelines.yml": AZURE_PIPELINES_YAML,
          "playwright.config.ts": `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://staging.shopflow.demo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }]
});`
        },
        "bugfix/cookie-banner-103": {
          "src/checkoutMapper.ts": BUGGY_CHECKOUT_MAPPER,
          "src/styles/cookie-banner.css": `.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 40;
}

.checkout-footer {
  padding-bottom: 84px; /* Prevents cookie banner overlap on 375px screens */
}`,
          "tests/checkout.spec.ts": `// Same as main`,
          "azure-pipelines.yml": AZURE_PIPELINES_YAML
        }
      },
      commits: [
        { hash: "a4f91c2", message: "Configure Playwright JUnit & Artifact upload in azure-pipelines.yml (#105)", author: "You (Learner)", branch: "main", date: "2026-11-29 15:42" },
        { hash: "7d3e8a1", message: "Add bottom padding to checkout footer so mobile cookie banner never hides Pay Now (#103)", author: "Sara Lind (Frontend)", branch: "bugfix/cookie-banner-103", date: "2026-11-30 14:18" },
        { hash: "8c21be0", message: "Create feature branch for optional apartment checkout fix (#101)", author: "You (Learner)", branch: "feature/fix-optional-apartment", date: "2026-12-01 08:30" }
      ],
      pullRequests: [
        {
          id: 104,
          title: "Fix mobile cookie banner overlapping Pay Now button",
          sourceBranch: "bugfix/cookie-banner-103",
          targetBranch: "main",
          author: "Sara Lind (Frontend)",
          status: "Active",
          description: "Added bottom spacing to the checkout footer and lowered cookie banner z-index so mobile customers can always tap Pay Now. Linked to Bug #103.",
          linkedWorkItemIds: [103],
          buildCheck: "Passed",
          approved: false,
          comments: [
            { author: "Erik Holm (Tech Lead)", date: "2026-11-30 14:40", text: "Clean CSS fix! Waiting on 1 reviewer approval before squash merge." }
          ],
          changedFiles: ["src/styles/cookie-banner.css"]
        }
      ],
      pipelineRuns: [
        {
          id: 501,
          pipelineName: "ShopFlow-CI-CD",
          branch: "main",
          commitMsg: "Nightly Scheduled Regression (02:00 AM)",
          trigger: "Scheduled",
          status: "Failed",
          startedAt: "2026-12-01 02:00",
          duration: "2m 18s",
          env: "STAGING",
          suite: "Full Regression",
          stages: [
            {
              name: "1. Install & Type Check",
              status: "Succeeded",
              duration: "29s",
              logs: `[02:00:04] Agent: ubuntu-latest (Azure Pipelines Hosted)\n[02:00:06] NodeTool@0 -> Node.js v20.18.0\n[02:00:08] Running: npm ci\n[02:00:25] added 142 packages in 17s\n[02:00:26] Running: npx tsc --noEmit\n[02:00:33] PASS: TypeScript type check completed with 0 errors.`
            },
            {
              name: "2. Playwright E2E & API",
              status: "Failed",
              duration: "1m 36s",
              logs: `[02:00:35] Running 4 tests using 4 workers (ENV=STAGING)\n[02:00:48]   PASS  [chromium] tests/auth-cart.spec.ts:4 > customer signs in (3.1s)\n[02:00:56]   PASS  [chromium] tests/auth-cart.spec.ts:12 > applies WELCOME10 discount (1.4s)\n[02:01:12]   PASS  [chromium] tests/checkout.spec.ts:4 > checkout with apartment number (2.2s)\n[02:01:28]   FAIL  [chromium] tests/checkout.spec.ts:19 > checkout without optional apartment does not return HTTP 500 (1.8s)\n[02:02:10] Summary: 1 failed, 3 passed (1m 36s)\n[02:02:11] ##[error]Process exited with code 1.`
            },
            {
              name: "3. Publish JUnit & Report",
              status: "Succeeded",
              duration: "13s",
              logs: `[02:02:13] Running PublishTestResults@2 (condition: succeededOrFailed())\n[02:02:17] Parsed test-results/junit-results.xml -> 3 Passed, 1 Failed.\n[02:02:20] Published Test Run #302 to Azure DevOps Tests tab.\n[02:02:25] Uploaded Pipeline Artifact 'playwright-html-report' (3.8 MB, includes trace.zip).`
            }
          ],
          testResults: [
            {
              name: "customer signs in and adds item to cart",
              file: "tests/auth-cart.spec.ts:4",
              status: "Passed",
              duration: "3.1s",
              error: "",
              stackTrace: "",
              plainBreakdown: []
            },
            {
              name: "checkout without optional apartment does not return HTTP 500",
              file: "tests/checkout.spec.ts:19",
              status: "Failed",
              duration: "1.8s",
              error: "Expected HTTP status 201 (Created), but server returned 500 (Internal Server Error)",
              stackTrace: `Error: expect(received).toBe(expected)

Expected: 201
Received: 500

Server Response Body:
{
  "error": "TypeError",
  "message": "Cannot read properties of undefined (reading 'trim') at mapShippingAddress (src/checkoutMapper.ts:19)",
  "correlationId": "corr-shop-501-a9f2"
}

    at /home/vsts/work/1/s/tests/checkout.spec.ts:28:26`,
              plainBreakdown: [
                "Expected 201 / Received 500: The test expected 'Order Created' (201), but the backend crashed (500).",
                "Cannot read properties of undefined (reading 'trim'): The code tried to trim spaces off 'apartment', even though the customer left it empty!",
                "File location: src/checkoutMapper.ts line 19 — tells the developer the exact line to fix.",
                "correlationId (corr-shop-501-a9f2): Include this tracking ID when filing the Bug!"
              ]
            },
            {
              name: "applies WELCOME10 discount code",
              file: "tests/auth-cart.spec.ts:12",
              status: "Passed",
              duration: "1.4s",
              error: "",
              stackTrace: "",
              plainBreakdown: []
            },
            {
              name: "checkout with apartment number succeeds",
              file: "tests/checkout.spec.ts:4",
              status: "Passed",
              duration: "2.2s",
              error: "",
              stackTrace: "",
              plainBreakdown: []
            }
          ]
        },
        {
          id: 500,
          pipelineName: "ShopFlow-CI-CD",
          branch: "bugfix/cookie-banner-103",
          commitMsg: "PR #104 Build Validation",
          trigger: "PR Validation",
          status: "Succeeded",
          startedAt: "2026-11-30 14:25",
          duration: "1m 42s",
          env: "STAGING",
          suite: "Smoke",
          stages: [
            { name: "1. Install & Type Check", status: "Succeeded", duration: "27s", logs: "PASS: npm ci & tsc completed with 0 errors." },
            { name: "2. Playwright Smoke Suite", status: "Succeeded", duration: "1m 04s", logs: "PASS: 3 smoke tests passed in 64s." },
            { name: "3. Publish JUnit & Report", status: "Succeeded", duration: "11s", logs: "PASS: Published JUnit XML and HTML report artifact." }
          ],
          testResults: [
            { name: "customer signs in and adds item to cart", file: "tests/auth-cart.spec.ts:4", status: "Passed", duration: "2.9s", error: "", stackTrace: "", plainBreakdown: [] },
            { name: "cookie banner does not obscure Pay Now button", file: "tests/checkout.spec.ts:35", status: "Passed", duration: "2.4s", error: "", stackTrace: "", plainBreakdown: [] },
            { name: "applies WELCOME10 discount code", file: "tests/auth-cart.spec.ts:12", status: "Passed", duration: "1.3s", error: "", stackTrace: "", plainBreakdown: [] }
          ]
        }
      ],
      variableGroups: [
        {
          id: "vg-secrets",
          name: "ShopFlow-Secrets",
          source: "Linked to Azure Key Vault (kv-shopflow-prod)",
          description: "Sensitive API keys and test credentials. Values are encrypted and masked as ******** in pipeline logs.",
          variables: [
            { name: "CHECKOUT_API_KEY", value: "sk_live_98a7f6d5c4b3", isSecret: true, note: "Payment & order creation token" },
            { name: "QA_TEST_PASSWORD", value: "SuperSecretQA#2026", isSecret: true, note: "Password for Playwright login test user" },
            { name: "DB_CONNECTION_STRING", value: "Server=sql.shopflow.internal;...", isSecret: true, note: "Read-only verification DB credentials" }
          ]
        },
        {
          id: "vg-config",
          name: "ShopFlow-Environments",
          source: "Azure Pipelines Library",
          description: "Non-secret configuration values shared across build and deployment stages.",
          variables: [
            { name: "STAGING_URL", value: "https://staging.shopflow.demo", isSecret: false, note: "Pre-production test website" },
            { name: "PROD_URL", value: "https://www.shopflow.demo", isSecret: false, note: "Live customer website" },
            { name: "NODE_VERSION", value: "20.x", isSecret: false, note: "Runtime version for CI agents" }
          ]
        }
      ],
      releases: {
        liveProdVersion: "v1.4.1",
        previousProdVersion: "v1.4.0",
        currentRelease: {
          version: "v1.4.2",
          sourceRunId: 500,
          createdAt: "2026-12-01 09:05",
          stagingStatus: "Succeeded",
          stagingTime: "2026-12-01 09:07",
          approvalStatus: "Awaiting", // Awaiting | Approved | Rejected
          approvedBy: "",
          prodStatus: "Pending", // Pending | Deploying | Succeeded | RolledBack
          prodTime: "",
          notes: "Includes checkout fixes & mobile cookie banner spacing update."
        },
        history: [
          { version: "v1.4.1", date: "2026-11-26 11:15", env: "Production", status: "Succeeded", deployedBy: "Erik Holm (Tech Lead)" },
          { version: "v1.4.0", date: "2026-11-19 16:40", env: "Production", status: "Succeeded", deployedBy: "Maya Chen (Product Owner)" }
        ]
      },
      artifacts: [
        {
          id: "art-1",
          name: "shopflow-web-bundle",
          version: "1.4.2-build.500",
          type: "Build Package (ZIP)",
          size: "14.6 MB",
          sourceRunId: 500,
          createdAt: "2026-11-30 14:27",
          contents: [
            "dist/index.html (4.2 KB)",
            "dist/assets/app.8f1a2.js (412 KB)",
            "dist/assets/checkout.3c9d1.js (68 KB)",
            "manifest.json (commit: 7d3e8a1, built on ubuntu-latest)"
          ]
        },
        {
          id: "art-2",
          name: "playwright-html-report",
          version: "run-501",
          type: "QA Test Evidence (HTML + Trace)",
          size: "3.8 MB",
          sourceRunId: 501,
          createdAt: "2026-12-01 02:02",
          contents: [
            "index.html (Interactive Playwright Report)",
            "data/checkout-without-apartment-failure.png (Failure Screenshot)",
            "data/trace.zip (Network + Console + DOM Snapshot)",
            "junit-results.xml (3 Passed, 1 Failed)"
          ]
        },
        {
          id: "art-3",
          name: "shopflow-web-bundle",
          version: "1.4.1-build.492",
          type: "Build Package (ZIP)",
          size: "14.4 MB",
          sourceRunId: 492,
          createdAt: "2026-11-26 11:02",
          contents: [
            "dist/index.html (4.1 KB)",
            "dist/assets/app.4a7e0.js (409 KB)",
            "manifest.json (Currently live on Production — Rollback target)"
          ]
        }
      ]
    };
  }

  window.ADO_SANDBOX_DATA = {
    TERMS,
    YAML_BLOCKS,
    QUIZ_QUESTIONS,
    BUGGY_CHECKOUT_MAPPER,
    FIXED_CHECKOUT_MAPPER,
    AZURE_PIPELINES_YAML,
    createInitialState
  };
})();
