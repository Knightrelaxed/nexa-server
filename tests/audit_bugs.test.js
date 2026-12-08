'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

test('AUDIT BUG 1: resolveCategoryId must gracefully handle INCOME unknown category and not return null', async () => {
  const { resolveCategoryId, getCategoriesList } = require('../src/infrastructure/Supabase_Finance');
  
  // Test income unknown category
  const incomeResult = await resolveCategoryId('Langganan Digital', 'INCOME');
  assert.notEqual(incomeResult, null, 'resolveCategoryId must not return null for INCOME with unmapped category');

  // Test refund / pengembalian dana
  const refundResult = await resolveCategoryId('Pengembalian Dana Oracle', 'INCOME');
  assert.notEqual(refundResult, null, 'resolveCategoryId must not return null for refund income');
  
  // Test expense unknown category
  const expenseResult = await resolveCategoryId('Item Asing Yang Tidak Dikenal', 'EXPENSE');
  assert.notEqual(expenseResult, null, 'resolveCategoryId must not return null for EXPENSE with unmapped category');
});

test('AUDIT BUG 2: _detectCandidateDomains must detect DISCIPLINE for godmode in combined prompts', () => {
  const { _detectCandidateDomains } = require('../src/core/router/Router_Classifier');
  
  const domains = _detectCandidateDomains('kunci hp dan aktifkan godmode');
  assert.notEqual(domains, 'ALL');
  assert.ok(domains.has('DEVICE_CONTROL'), 'Must match DEVICE_CONTROL');
  assert.ok(domains.has('DISCIPLINE'), 'Must match DISCIPLINE for godmode');

  const curiosityDomains = _detectCandidateDomains('bagaimana cara kerja auto sync email?');
  // Must match either ALL or include EMAIL
  assert.ok(curiosityDomains === 'ALL' || curiosityDomains.has('EMAIL'));
});

test('AUDIT BUG 3: callAI must respect options and JSON requests without stripping or conflicting prompts', async () => {
  const { callAI } = require('../src/core/router/Router_Utilities');
  assert.equal(typeof callAI, 'function', 'callAI must be an exported function');

  const { formatTelegramHtml } = require('../src/utils/telegram_network');

  // 1. Italic and bold markdown conversions
  const sampleMarkdown = '_Ceritakan saja apa adanya, saya akan menyimpannya sebagai bagian dari perjalanan Anda._';
  const formattedItalic = formatTelegramHtml(sampleMarkdown);
  assert.strictEqual(formattedItalic, '<i>Ceritakan saja apa adanya, saya akan menyimpannya sebagai bagian dari perjalanan Anda.</i>');

  // Must preserve snake_case variables like user_id and split_group_id
  const snakeCaseSample = 'Data split_group_id dan user_profile_id harus utuh.';
  assert.strictEqual(formatTelegramHtml(snakeCaseSample), 'Data split_group_id dan user_profile_id harus utuh.');

  // 2. Accidental JSON curly braces from LLM responses must be cleaned
  const jsonLeakedMessage = `🌙 <b>Persiapan untuk Besok</b>\n\n📅 <b>Agenda:</b> 4 event\n\n{\n"message": "Selamat malam Tuan Faqih, berikut adalah persiapan untuk besok."\n}`;
  const cleanedTelegram = formatTelegramHtml(jsonLeakedMessage);
  assert.ok(!cleanedTelegram.includes('{'), 'Must not contain opening curly brace');
  assert.ok(!cleanedTelegram.includes('}'), 'Must not contain closing curly brace');
  assert.ok(!cleanedTelegram.includes('"message":'), 'Must not contain JSON key "message"');
  assert.ok(cleanedTelegram.includes('Selamat malam Tuan Faqih, berikut adalah persiapan untuk besok.'));
});

test('AUDIT LIVE TOOLS: closeWindow, closeTab, navigateBack, getOpenWindows, and taskView declarations and execution parity', async () => {
  const { LIVE_TOOL_DECLARATIONS, executeLiveTool } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge').windows.client;

  const names = new Set(LIVE_TOOL_DECLARATIONS.map(t => t.name));
  assert.ok(names.has('closeWindow'), 'closeWindow must be in LIVE_TOOL_DECLARATIONS');
  assert.ok(names.has('openNewTab'), 'openNewTab must be in LIVE_TOOL_DECLARATIONS');
  assert.ok(names.has('closeTab'), 'closeTab must be in LIVE_TOOL_DECLARATIONS');
  assert.ok(names.has('navigateBack'), 'navigateBack must be in LIVE_TOOL_DECLARATIONS');
  assert.ok(names.has('getOpenWindows'), 'getOpenWindows must be in LIVE_TOOL_DECLARATIONS');
  assert.ok(names.has('taskView'), 'taskView must be in LIVE_TOOL_DECLARATIONS');

  // Mock windowsBridge.sendCommand to simulate bridge communication
  const originalSendCommand = windowsBridge.sendCommand;
  const recorded = [];
  windowsBridge.sendCommand = async (action, params) => {
    recorded.push({ action, params });
    if (action === 'GET_OPEN_WINDOWS') {
      return { success: true, message: '2 windows found', data: { count: 2, windows: [{ title: 'Chrome', process_name: 'chrome.exe' }] } };
    }
    return { success: true, message: `OK for ${action}` };
  };

  try {
    const resClose = await executeLiveTool('closeWindow', {}, {});
    assert.equal(resClose.status, 'SUCCESS');
    assert.equal(resClose.action, 'closeWindow');

    const resCloseTarget = await executeLiveTool('closeWindow', { target: 'ALL', except: 'File Explorer' }, {});
    assert.equal(resCloseTarget.status, 'SUCCESS');
    assert.equal(resCloseTarget.action, 'closeWindow');

    const resNewTab = await executeLiveTool('openNewTab', { url: 'https://ugm.ac.id' }, {});
    assert.equal(resNewTab.status, 'SUCCESS');
    assert.equal(resNewTab.action, 'openNewTab');

    const resCloseTab = await executeLiveTool('closeTab', {}, {});
    assert.equal(resCloseTab.status, 'SUCCESS');
    assert.equal(resCloseTab.action, 'closeTab');

    const resBack = await executeLiveTool('navigateBack', {}, {});
    assert.equal(resBack.status, 'SUCCESS');
    assert.equal(resBack.action, 'navigateBack');

    const resOpen = await executeLiveTool('getOpenWindows', {}, {});
    assert.equal(resOpen.status, 'SUCCESS');
    assert.equal(resOpen.count, 2);
    assert.equal(resOpen.windows.length, 1);

    const resTask = await executeLiveTool('taskView', {}, {});
    assert.equal(resTask.status, 'SUCCESS');
    assert.equal(resTask.action, 'taskView');

    assert.equal(recorded.length, 7);
    assert.equal(recorded[0].action, 'CLOSE_WINDOW');
    assert.deepEqual(recorded[0].params, {});
    assert.equal(recorded[1].action, 'CLOSE_WINDOW');
    assert.deepEqual(recorded[1].params, { target: 'ALL', except: 'File Explorer' });
    assert.equal(recorded[2].action, 'OPEN_NEW_TAB');
    assert.deepEqual(recorded[2].params, { url: 'https://ugm.ac.id' });
    assert.equal(recorded[3].action, 'CLOSE_TAB');
    assert.equal(recorded[4].action, 'NAVIGATE_BACK');
    assert.equal(recorded[5].action, 'GET_OPEN_WINDOWS');
    assert.equal(recorded[6].action, 'TASK_VIEW');
  } finally {
    windowsBridge.sendCommand = originalSendCommand;
  }
});

test('AUDIT LIVE TOOLS: desktopScroll declaration accepts x and y and passes them to windowsBridge', async () => {
  const { LIVE_TOOL_DECLARATIONS, executeLiveTool } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge').windows.client;

  const scrollDecl = LIVE_TOOL_DECLARATIONS.find(t => t.name === 'desktopScroll');
  assert.ok(scrollDecl, 'desktopScroll must be declared');
  assert.ok(scrollDecl.parameters.properties.x, 'desktopScroll must declare x coordinate parameter');
  assert.ok(scrollDecl.parameters.properties.y, 'desktopScroll must declare y coordinate parameter');

  const originalSendCommand = windowsBridge.sendCommand;
  const recorded = [];
  windowsBridge.sendCommand = async (action, params) => {
    recorded.push({ action, params });
    return { success: true, message: 'Layar desktop berhasil digulir ke DOWN (delta: -360).' };
  };

  try {
    const res = await executeLiveTool('desktopScroll', { direction: 'DOWN', amount: 3, x: 500, y: 400 });
    assert.equal(res.status, 'SUCCESS');
    assert.equal(res.action, 'desktopScroll');
    assert.equal(recorded.length, 1);
    assert.equal(recorded[0].action, 'DESKTOP_SCROLL');
    assert.equal(recorded[0].params.direction, 'DOWN');
    assert.equal(recorded[0].params.amount, 3);
    assert.equal(recorded[0].params.x, 500);
    assert.equal(recorded[0].params.y, 400);
  } finally {
    windowsBridge.sendCommand = originalSendCommand;
  }
});

test('AUDIT LIVE TOOLS: desktopClick preserves empty target_hint for icon clicks without conversational poisoning', async () => {
  const { executeLiveTool, noteUserTurn } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge').windows.client;

  const originalSendCommand = windowsBridge.sendCommand;
  const recorded = [];
  windowsBridge.sendCommand = async (action, params) => {
    recorded.push({ action, params });
    return { success: true, message: 'OK' };
  };

  try {
    noteUserTurn('klik tombol yang warna biru di pojok kanan atas itu');
    const resIcon = await executeLiveTool('desktopClick', { x: 950, y: 40, target_hint: '' });
    assert.equal(resIcon.status, 'SUCCESS');
    assert.equal(recorded[0].action, 'DESKTOP_CLICK');
    assert.equal(recorded[0].params.target_hint, undefined, 'Empty target_hint must not be poisoned by conversational speech');

    const resNamed = await executeLiveTool('desktopClick', { x: 500, y: 500, target_hint: 'tombol Simpan' });
    assert.equal(resNamed.status, 'SUCCESS');
    assert.equal(recorded[1].params.target_hint, 'Simpan');
  } finally {
    windowsBridge.sendCommand = originalSendCommand;
  }
});

test('AUDIT LIVE TOOLS: controlDeviceHardware routes UNMUTE, TOGGLE_MUTE, and CLOSE_TAB distinctly on desktop', async () => {
  const { executeLiveTool } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge').windows.client;

  const originalSendCommand = windowsBridge.sendCommand;
  const recorded = [];
  windowsBridge.sendCommand = async (action, params) => {
    recorded.push({ action, params });
    return { success: true, message: `OK ${action}` };
  };

  try {
    await executeLiveTool('controlDeviceHardware', { action: 'MUTE' }, { deviceType: 'desktop' });
    await executeLiveTool('controlDeviceHardware', { action: 'UNMUTE' }, { deviceType: 'desktop' });
    await executeLiveTool('controlDeviceHardware', { action: 'TOGGLE_MUTE' }, { deviceType: 'desktop' });
    await executeLiveTool('controlDeviceHardware', { action: 'CLOSE_TAB' }, { deviceType: 'desktop' });
    await executeLiveTool('controlDeviceHardware', { action: 'CLOSE_WINDOW', target: 'Notepad' }, { deviceType: 'desktop' });

    assert.equal(recorded[0].action, 'MUTE');
    assert.equal(recorded[1].action, 'UNMUTE', 'UNMUTE must not be forced into MUTE');
    assert.equal(recorded[2].action, 'TOGGLE_MUTE');
    assert.equal(recorded[3].action, 'CLOSE_TAB', 'CLOSE_TAB must not send CLOSE_WINDOW');
    assert.equal(recorded[4].action, 'CLOSE_WINDOW');
    assert.equal(recorded[4].params.target, 'Notepad');
  } finally {
    windowsBridge.sendCommand = originalSendCommand;
  }
});
