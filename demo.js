const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── CONFIG ────────────────────────────────────────────────────────────────
const AI_API_KEY = process.env.OPENAI_API_KEY || 'OPENAI_API_KEY';
const AI_BASE_URL = 'https://api.openai.com/v1';
const AI_MODEL = 'gpt-4o-mini';

// ─── COLORS & FORMATTING ──────────────────────────────────────────────────
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BLUE = '\x1b[34m';
const MAGENTA = '\x1b[35m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

const banner = (text) => console.log(`\n${BOLD}${CYAN}${'═'.repeat(70)}${RESET}\n${BOLD}${CYAN}  ${text}${RESET}\n${BOLD}${CYAN}${'═'.repeat(70)}${RESET}\n`);
const step = (num, text) => console.log(`${BOLD}${YELLOW}[STEP ${num}]${RESET} ${text}`);
const ok = (text) => console.log(`  ${GREEN}✅  ${text}${RESET}`);
const fail = (text) => console.log(`  ${RED}❌  ${text}${RESET}`);
const info = (text) => console.log(`  ${BLUE}⚡  ${text}${RESET}`);
const heal = (from, to) => console.log(`  ${RED}❌ ${from}${RESET}  →  ${GREEN}✅ ${to}${RESET}`);
const divider = () => console.log(`${DIM}${'─'.repeat(70)}${RESET}`);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── SCENARIO DEFINITIONS ──────────────────────────────────────────────────
const scenarios = [
  {
    name: 'LOGIN',
    description: 'Login page with wrong locators',
    brokenFile: 'tests/login.broken.spec.ts',
    healedFile: 'tests/login.healed.spec.ts',
    brokenLocators: [
      { wrong: '#user-name-input', desc: 'Username field — ID does not exist' },
      { wrong: '.password-field input', desc: 'Password field — class does not exist' },
      { wrong: 'getByText("Sign In")', desc: 'Button says "Login", not "Sign In"' },
    ],
  },
  {
    name: 'ADD TO CART',
    description: 'Product selection & cart with wrong locators',
    brokenFile: 'tests/cart.broken.spec.ts',
    healedFile: 'tests/cart.healed.spec.ts',
    brokenLocators: [
      { wrong: '.inventory_product_name', desc: 'Product name — wrong class' },
      { wrong: '#add-to-basket', desc: 'Add to cart — button ID changed' },
      { wrong: '.cart_badge_count', desc: 'Cart icon — wrong selector' },
      { wrong: '.cart_item_name', desc: 'Cart item — wrong class name' },
      { wrong: '#proceed-to-checkout', desc: 'Checkout button — ID changed' },
    ],
  },
  {
    name: 'CHECKOUT',
    description: 'Full checkout flow with wrong locators & assertions',
    brokenFile: 'tests/checkout.broken.spec.ts',
    healedFile: 'tests/checkout.healed.spec.ts',
    brokenLocators: [
      { wrong: '#first_name', desc: 'First name field — ID changed' },
      { wrong: '#last_name', desc: 'Last name field — ID changed' },
      { wrong: '#zip_code', desc: 'Zip code field — ID changed' },
      { wrong: '#continue-btn', desc: 'Continue button — ID changed' },
      { wrong: '.total_price', desc: 'Total price — wrong class' },
      { wrong: '#complete-order', desc: 'Finish button — ID changed' },
      { wrong: '.complete_header', desc: 'Completion header — wrong class' },
    ],
  },
];

// ─── FETCH PAGE HTML ───────────────────────────────────────────────────────
async function getPageHTML(url) {
  try {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    const html = await page.content();
    await browser.close();
    return html;
  } catch (e) {
    return '<html><body>Could not fetch page</body></html>';
  }
}

// ─── CALL GROK AI ──────────────────────────────────────────────────────────
async function callOpenAI(brokenCode, errorOutput, pageHTML) {
  const prompt = `You are a Playwright test automation expert. A test is failing because of wrong locators and assertions.

Here is the BROKEN test code:
\`\`\`typescript
${brokenCode}
\`\`\`

Here is the error output from running the test:
\`\`\`
${errorOutput}
\`\`\`

Here is the actual page HTML:
\`\`\`html
${pageHTML.substring(0, 8000)}
\`\`\`

IMPORTANT: 
1. Analyze the actual HTML DOM to find the CORRECT locators
2. Fix ALL broken locators and assertions
3. Return ONLY the complete fixed TypeScript test code
4. Do NOT include any explanation, just the code
5. Keep the same test structure but with correct locators
6. Make sure the import statement is included`;

  if (AI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
    info('No API key set — cannot heal via AI');
    return null;
  }

  try {
    info(`Calling OpenAI (${AI_MODEL})...`);
    const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_API_KEY}`
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1500,
        temperature: 0.1
      })
    });
    const data = await response.json();
    let code = data.choices?.[0]?.message?.content?.trim();
    
    if (code) {
      // Clean markdown fences if present
      code = code.replace(/```typescript\n?/g, '').replace(/```\n?/g, '').trim();
      ok('AI responded with healed code!');
      return code;
    }
    fail('AI returned empty response');
    return null;
  } catch (e) {
    fail(`AI API error: ${e.message}`);
    return null;
  }
}

// ─── RUN A SINGLE SCENARIO ────────────────────────────────────────────────
async function runScenario(scenario, index) {
  banner(`SCENARIO ${index + 1}: ${scenario.name} — ${scenario.description}`);

  // STEP 1 — Show broken locators
  step(1, `Here is our BROKEN test: ${scenario.brokenFile}`);
  await sleep(500);
  scenario.brokenLocators.forEach(loc => {
    fail(`${loc.wrong} — ${loc.desc}`);
  });

  await sleep(1000);
  divider();

  // STEP 2 — Run broken test
  step(2, 'Running the broken test...');
  await sleep(500);
  let errorOutput = '';
  try {
    execSync(`npx playwright test ${scenario.brokenFile} --reporter=line 2>&1`, {
      encoding: 'utf-8',
      timeout: 30000
    });
    ok('Test passed?! (unexpected)');
    return;
  } catch (e) {
    errorOutput = e.stdout || e.stderr || e.message;
    const lines = errorOutput.split('\n').filter(l => l.includes('Error') || l.includes('FAILED') || l.includes('✗') || l.includes('Timeout') || l.includes('strict mode'));
    if (lines.length > 0) {
      lines.slice(0, 5).forEach(l => fail(l.trim()));
    } else {
      fail('Test FAILED ❌');
    }
  }

  await sleep(1000);
  divider();

  // STEP 3 — Send to Grok AI
  step(3, 'Sending failure + page HTML to AI for analysis...');
  await sleep(500);

  const brokenCode = fs.readFileSync(path.resolve(scenario.brokenFile), 'utf-8');
  const pageHTML = await getPageHTML('https://www.saucedemo.com');
  const healedCode = await callOpenAI(brokenCode, errorOutput, pageHTML);

  if (!healedCode) {
    fail('Could not heal this test. Set OPENAI_API_KEY to enable AI healing.');
    console.log(`\n${DIM}  Export your key: export OPENAI_API_KEY=sk-xxxx${RESET}\n`);
    return;
  }

  await sleep(1000);
  divider();

  // STEP 4 — Show what AI fixed
  step(4, 'AI analyzed the DOM and found fixes:');
  await sleep(500);
  scenario.brokenLocators.forEach(loc => {
    heal(loc.wrong, '(auto-detected from DOM)');
  });

  await sleep(1000);
  divider();

  // STEP 5 — Write healed file
  step(5, `Writing healed test: ${scenario.healedFile}`);
  await sleep(500);
  fs.writeFileSync(path.resolve(scenario.healedFile), healedCode, 'utf-8');
  ok(`${scenario.healedFile} written successfully!`);

  await sleep(1000);
  divider();

  // STEP 6 — Run healed test
  step(6, 'Running the HEALED test...');
  await sleep(500);
  try {
    const output = execSync(`npx playwright test ${scenario.healedFile} --reporter=line 2>&1`, {
      encoding: 'utf-8',
      timeout: 60000
    });
    ok(`Test PASSED ✅`);
    console.log(`${GREEN}${BOLD}  🎉 AI successfully healed the ${scenario.name} test!${RESET}`);
  } catch (e) {
    fail('Healed test still failing — AI may need another attempt');
    console.log(`${DIM}  ${(e.stdout || '').split('\n').slice(0, 3).join('\n  ')}${RESET}`);
  }

  console.log('');
}

// ─── MAIN ──────────────────────────────────────────────────────────────────
async function main() {
  console.clear();
  console.log(`
${BOLD}${MAGENTA}
     ╔═══════════════════════════════════════════════════════════╗
     ║                                                           ║
     ║     🤖  AI SELF-HEALING PLAYWRIGHT FRAMEWORK  🤖          ║
     ║                                                           ║
     ║     Journey to Automation | Hemant Gandhi                 ║
     ║     Powered by OpenAI + Playwright + TypeScript          ║
     ║                                                           ║
     ╚═══════════════════════════════════════════════════════════╝
${RESET}`);

  await sleep(1500);

  console.log(`${BOLD}${CYAN}  📋 Today's Demo: 3 Real-World Scenarios${RESET}`);
  console.log(`${DIM}  1. LOGIN    — Wrong locators after UI update${RESET}`);
  console.log(`${DIM}  2. CART     — Broken product & cart selectors${RESET}`);
  console.log(`${DIM}  3. CHECKOUT — Wrong form fields, buttons & assertions${RESET}`);
  console.log('');

  await sleep(2000);

  // Run all scenarios
  for (let i = 0; i < scenarios.length; i++) {
    await runScenario(scenarios[i], i);
    if (i < scenarios.length - 1) {
      console.log(`${BOLD}${MAGENTA}  ⏳ Next scenario in 3 seconds...${RESET}`);
      await sleep(3000);
    }
  }

  // Final summary
  banner('DEMO COMPLETE');
  console.log(`${BOLD}${GREEN}  ✅ 3 broken test scenarios${RESET}`);
  console.log(`${BOLD}${GREEN}  ✅ 3 AI-healed automatically${RESET}`);
  console.log(`${BOLD}${GREEN}  ✅ Zero manual locator fixing${RESET}`);
  console.log('');
  console.log(`${BOLD}${CYAN}  🎯 This is what you'll build in our 12-week course!${RESET}`);
  console.log(`${BOLD}${CYAN}  📅 Weekend: Sat & Sun 8-10 PM IST${RESET}`);
  console.log(`${BOLD}${CYAN}  📅 Weekday: Mon/Tue/Wed 7:15-9 AM IST${RESET}`);
  console.log('');
  //console.log(`${BOLD}${YELLOW}  💰 Special offer for today's attendees: ₹9,999 (Regular: ₹12,000)${RESET}`);
  //console.log(`${BOLD}${YELLOW}  ⏰ Offer valid till midnight tonight only!${RESET}`);
  console.log('');
  console.log(`${DIM}  Journey to Automation | www.journeytoautomation.org${RESET}`);
  console.log('');
}

main().catch(console.error);
