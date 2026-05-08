# Self-Healing Playwright Demo
### Journey to Automation | Instructor: Hemant Gandhi

---

## Demo Flow (10 minutes on screen)

```
BROKEN TEST (wrong locators)
        ↓
  Playwright runs → FAILS ❌
        ↓
  AI (Grok) gets: failure + page HTML
        ↓
  AI fixes all 3 locators automatically
        ↓
  Healed test written to disk
        ↓
  Playwright runs → PASSES ✅
```

---

## Setup (One Time — 5 minutes)

### 1. Install dependencies
```bash
cd self-healing-demo
npm install
npx playwright install chromium
```

### 2. Add your Grok API key
```bash
# Option A — Environment variable (recommended)
export GROK_API_KEY=xai-hIjK4bEpvOB5h5Yvt0zAlJfE8NPW2rTCE5DVTZMXTb0OrqP5I5tBP2dVmZmOq4RPgS9Y0AfY7GinaGkb

# Option B — Edit demo.js line 34
const GROK_API_KEY = 'xai-hIjK4bEpvOB5h5Yvt0zAlJfE8NPW2rTCE5DVTZMXTb0OrqP5I5tBP2dVmZmOq4RPgS9Y0AfY7GinaGkb';
```

> Get Grok API key from: https://console.x.ai

---

## Run the Demo

### Full automated demo (recommended for live session)
```bash
node demo.js
```

### Run broken test manually (show failure first)
```bash
npx playwright test tests/login.broken.spec.ts
```

### Run healed test manually (show pass after)
```bash
npx playwright test tests/login.healed.spec.ts
```

---

## What Students See

```
[STEP 1] Here is our BROKEN test with wrong locators
  ❌  Locator #user-name-input — DOES NOT EXIST
  ❌  Locator .password-field input — DOES NOT EXIST
  ❌  getByText("Sign In") — Button says "Login"

[STEP 2] Running the broken test...
  ✗  login to saucedemo    FAILED

[STEP 3] Sending failure + page HTML to Grok AI...
  ⚡  Calling Grok API (grok-3-mini)...

[STEP 4] Grok AI analyzed the DOM...
  ❌ #user-name-input  →  ✅ #user-name
  ❌ .password-field   →  ✅ #password
  ❌ Sign In button    →  ✅ #login-button

[STEP 5] Writing healed test file automatically...
  ✅  tests/login.healed.spec.ts written

[STEP 6] Running healed test...
  ✓  login to saucedemo    PASSED ✅
```

---

## Talking Points During Demo

1. **"Yeh broken test hai"** — locators purane hain, app update ho gayi
2. **"Normally QA engineer manually fix karta"** — time waste
3. **"Ab AI ko dete hain"** — failure + page HTML
4. **"AI DOM analyze karta hai"** — khud sahi locator dhundta hai
5. **"Test file automatic update"** — zero manual effort
6. **"Pehli run mein pass"** — yahi hai self-healing

---

## Files Structure
```
self-healing-demo/
├── demo.js                      ← Main demo runner
├── playwright.config.ts         ← Playwright config
├── package.json
├── README.md                    ← This file
└── tests/
    ├── login.broken.spec.ts     ← Broken test (show this first)
    └── login.healed.spec.ts     ← AI healed test (auto-generated)
```

---

**Journey to Automation** | Weekend: Sat & Sun 8-10 PM IST | Weekday: Mon/Tue/Wed 7:15-9 AM IST
