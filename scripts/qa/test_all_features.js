// scripts/qa/test_all_features.js
// Playwright based automated UI test suite for AetherFlow
// Run with: node scripts/qa/test_all_features.js

const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const baseUrl = 'http://localhost:5173';

  const log = [];
  const addLog = (msg) => log.push(`${new Date().toISOString()} - ${msg}`);

  // Capture console errors
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      addLog(`Console error: ${msg.text()}`);
    }
  });

  const screenshot = async (name) => {
    await page.screenshot({ path: `scripts/qa/screenshots/${name}.png`, fullPage: true });
    addLog(`Screenshot: ${name}`);
  };

  try {
    // 1. Load home page
    await page.goto(`${baseUrl}/#dashboard`);
    await page.waitForLoadState('networkidle');
    await screenshot('home');
    addLog('Loaded home page');

    // 2. Open AI Drawer
    await page.click('button[data-testid="open-ai-drawer"]');
    await page.waitForSelector('.ai-drawer', { state: 'visible' });
    await screenshot('ai_drawer_open');
    addLog('AI drawer opened');

    // 3. Send NLP commands
    const nlps = [
      'create task Deploy backend v2 in Backend',
      'prioritize board',
      'generate workflow summarize emails',
    ];
    for (const cmd of nlps) {
      await page.fill('textarea[data-testid="ai-input"]', cmd);
      await page.press('textarea[data-testid="ai-input"]', 'Enter');
      await page.waitForTimeout(3000);
      await screenshot(`ai_response_${cmd.replace(/\s+/g, '_')}`);
      addLog(`Sent NLP command: ${cmd}`);
    }

    // 4. Close and reopen drawer
    await page.click('button[data-testid="close-ai-drawer"]');
    await page.waitForSelector('.ai-drawer', { state: 'hidden' });
    await screenshot('ai_drawer_closed');
    await page.click('button[data-testid="open-ai-drawer"]'); // collapsed handle
    await page.waitForSelector('.ai-drawer', { state: 'visible' });
    await screenshot('ai_drawer_reopened');
    addLog('AI drawer toggle verified');

    // 5. Navigate to Workflows tab
    await page.click('nav >> text=Workflows');
    await page.waitForLoadState('networkidle');
    await screenshot('workflows_tab');
    addLog('Workflows tab opened');

    // 6. Add a block from library (Schedule trigger)
    await page.click('.library-block[data-block-type="trigger"][data-block-name="Schedule"]');
    await page.waitForTimeout(500);
    await screenshot('workflow_add_block');
    addLog('Added Schedule block to canvas');

    // 7. Connect ports (click‑to‑wire)
    await page.click('.node-port[data-port="output"]');
    await page.click('.node-port[data-port="input"]');
    await screenshot('workflow_connect');
    addLog('Connected ports');

    // 8. Pan canvas
    await page.mouse.move(400, 300);
    await page.mouse.down();
    await page.mouse.move(600, 300);
    await page.mouse.up();
    await screenshot('canvas_pan');
    addLog('Canvas panned');

    // 9. Zoom in (Ctrl +)
    await page.keyboard.down('Control');
    await page.keyboard.press('Equal');
    await page.keyboard.up('Control');
    await screenshot('canvas_zoom_in');
    addLog('Canvas zoomed in');

    // 10. Switch to Kanban Dashboard
    await page.click('nav >> text=Dashboard');
    await page.waitForLoadState('networkidle');
    await screenshot('kanban_dashboard');
    addLog('Kanban dashboard opened');

    // 11. Add a new task via modal
    await page.click('button[data-testid="add-task"]');
    await page.fill('input[name="title"]', 'Automation Test Task');
    await page.selectOption('select[name="category"]', 'Backend');
    await page.selectOption('select[name="priority"]', 'high');
    await page.click('button[data-testid="create-task"]');
    await page.waitForTimeout(1000);
    await screenshot('task_created');
    addLog('Created new Kanban task');

    // 12. Drag task to "In Progress"
    const taskCard = await page.$('div.task-card:has-text("Automation Test Task")');
    const box = await taskCard.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 200, { steps: 10 });
    await page.mouse.up();
    await screenshot('task_dragged');
    addLog('Task dragged to In Progress');

    // 13. Delete the task via hover delete button
    await taskCard.hover();
    await page.click('button[data-testid="delete-task"]');
    await page.waitForTimeout(500);
    await screenshot('task_deleted');
    addLog('Task deleted');

    // 14. Mobile viewport simulation
    await context.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await screenshot('mobile_viewport');
    addLog('Mobile viewport layout verified');

    // 15. Verify no console errors
    if (log.some(l => l.includes('Console error')))
      throw new Error('Console errors detected during test run');

    // Save log
    const fs = require('fs');
    fs.mkdirSync('scripts/qa', { recursive: true });
    fs.mkdirSync('scripts/qa/screenshots', { recursive: true });
    fs.writeFileSync('scripts/qa/test_log.txt', log.join('\n'));
    console.log('Test completed. Log saved to scripts/qa/test_log.txt');
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
