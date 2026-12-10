'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyWsSocketError,
  recordProtocolErrorBurst,
  _resetProtocolErrorBuckets
} = require('../src/interfaces/bridge/gateway');

test('classifyWsSocketError distinguishes RFC 6455 WS_ERR_EXPECTED_MASK from server errors', () => {
  const maskErr = new RangeError('Invalid WebSocket frame: MASK must be set');
  maskErr.code = 'WS_ERR_EXPECTED_MASK';
  assert.deepEqual(classifyWsSocketError(maskErr), {
    kind: 'client_protocol',
    code: 'WS_ERR_EXPECTED_MASK',
    shouldTerminate: true
  });

  // Even without err.code, message fallback recognizes ws receiver framing errors
  const msgOnly = new RangeError('Invalid WebSocket frame: invalid opcode 12');
  assert.deepEqual(classifyWsSocketError(msgOnly), {
    kind: 'client_protocol',
    code: 'WS_ERR_PROTOCOL',
    shouldTerminate: true
  });

  const resetErr = new Error('read ECONNRESET');
  resetErr.code = 'ECONNRESET';
  assert.deepEqual(classifyWsSocketError(resetErr), {
    kind: 'transport_reset',
    code: 'ECONNRESET',
    shouldTerminate: true
  });

  const internalErr = new TypeError('Cannot read properties of undefined');
  assert.deepEqual(classifyWsSocketError(internalErr), {
    kind: 'server_error',
    code: 'UNKNOWN',
    shouldTerminate: false
  });
});

test('recordProtocolErrorBurst tracks sliding 5-minute window and escalates on burst >= 3', () => {
  _resetProtocolErrorBuckets();
  const t0 = 1_700_000_000_000;
  assert.equal(recordProtocolErrorBurst('mobile:WS_ERR_EXPECTED_MASK', t0), 1);
  assert.equal(recordProtocolErrorBurst('mobile:WS_ERR_EXPECTED_MASK', t0 + 10_000), 2);
  assert.equal(recordProtocolErrorBurst('mobile:WS_ERR_EXPECTED_MASK', t0 + 20_000), 3);

  // After > 5 minutes, old events expire and counter resets to 1
  assert.equal(recordProtocolErrorBurst('mobile:WS_ERR_EXPECTED_MASK', t0 + 6 * 60_000), 1);
  _resetProtocolErrorBuckets();
});

test('focusWindow live tool is declared and dispatches FOCUS_WINDOW to Windows Bridge', async () => {
  const { LIVE_TOOL_DECLARATIONS, executeLiveTool } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge/windows_bridge/client');

  const decl = LIVE_TOOL_DECLARATIONS.find(t => t.name === 'focusWindow');
  assert.ok(decl, 'focusWindow tool must be declared');
  assert.deepEqual(decl.parameters.required, ['target']);

  const origSend = windowsBridge.sendCommand;
  let captured = null;
  windowsBridge.sendCommand = async (action, payload) => {
    captured = { action, payload };
    return { success: true, message: "Berhasil beralih ke jendela 'Google Chrome'." };
  };
  try {
    const res = await executeLiveTool('focusWindow', { target: 'Chrome' });
    assert.equal(res.status, 'SUCCESS');
    assert.deepEqual(captured, { action: 'FOCUS_WINDOW', payload: { target: 'Chrome' } });

    const errRes = await executeLiveTool('focusWindow', { target: '   ' });
    assert.equal(errRes.status, 'ERROR');
  } finally {
    windowsBridge.sendCommand = origSend;
  }
});

test('Fase 1-4: desktopClick rich failure payload, inspectScreenElements, controlBridgeUi, and getRecentDiagnostics', async () => {
  const { LIVE_TOOL_DECLARATIONS, executeLiveTool } = require('../src/core/Live_Tool_Registry');
  const windowsBridge = require('../src/interfaces/bridge/windows_bridge/client');

  assert.ok(LIVE_TOOL_DECLARATIONS.find(t => t.name === 'inspectScreenElements'));
  assert.ok(LIVE_TOOL_DECLARATIONS.find(t => t.name === 'controlBridgeUi'));
  assert.ok(LIVE_TOOL_DECLARATIONS.find(t => t.name === 'getRecentDiagnostics'));

  const origSend = windowsBridge.sendCommand;
  const calls = [];
  windowsBridge.sendCommand = async (action, payload) => {
    calls.push({ action, payload });
    if (action === 'DESKTOP_CLICK') {
      return {
        success: false,
        message: "Petunjuk target 'Settings' tidak cocok.",
        data: {
          error: 'TARGET_HINT_MISMATCH',
          active_window: { title: 'N.E.X.A Pulse Monitor', process: 'chrome.exe' },
          nearby_controls: [{ kind: 'Button', name: 'Controls', x: 67.4, y: 416.2 }],
          suggested_action: 'Gunakan nama & koordinat dari nearby_controls.'
        }
      };
    }
    if (action === 'INSPECT_SCREEN_ELEMENTS') {
      return {
        success: true,
        message: 'Terdeteksi 1 elemen.',
        data: {
          active_window: { title: 'N.E.X.A Pulse Monitor', process: 'chrome.exe' },
          is_own_window: false,
          count: 1,
          elements: [{ kind: 'Text', name: 'Invalid WebSocket frame: MASK must be set', x: 315.0, y: 192.5 }]
        }
      };
    }
    if (action === 'BRIDGE_UI_CONTROL') {
      return { success: true, message: 'Panel Settings Nexa Bridge berhasil dibuka.' };
    }
    if (action === 'GET_RECENT_DIAGNOSTICS') {
      return {
        success: true,
        message: 'Riwayat 1 aksi otomasi terakhir (1 gagal, 0 berhasil).',
        data: {
          count: 1,
          failure_count: 1,
          entries: [{ age_sec: 2, action: 'DESKTOP_CLICK', ok: false, error_code: 'TARGET_HINT_MISMATCH', hint: 'Settings' }]
        }
      };
    }
    return { success: true };
  };

  try {
    // Fase 1: Rich failure payload propagated to Gemini Live
    const clickFail = await executeLiveTool('desktopClick', { x: 835, y: 40, target_hint: 'Settings' });
    assert.equal(clickFail.status, 'FAILED');
    assert.equal(clickFail.error, 'TARGET_HINT_MISMATCH');
    assert.deepEqual(clickFail.active_window, { title: 'N.E.X.A Pulse Monitor', process: 'chrome.exe' });
    assert.equal(clickFail.nearby_controls.length, 1);
    assert.equal(clickFail.nearby_controls[0].name, 'Controls');
    assert.ok(clickFail.suggested_action.includes('nearby_controls'));

    // Fase 2: inspectScreenElements dispatches cleanly
    const inspected = await executeLiveTool('inspectScreenElements', {
      query: 'WebSocket',
      region: 'top',
      max_items: 99
    });
    assert.equal(inspected.status, 'SUCCESS');
    assert.equal(inspected.count, 1);
    assert.equal(inspected.elements[0].name, 'Invalid WebSocket frame: MASK must be set');
    assert.deepEqual(calls[1], {
      action: 'INSPECT_SCREEN_ELEMENTS',
      payload: { query: 'WebSocket', region: 'TOP', max_items: 30 }
    });

    // Fase 3: controlBridgeUi allows safe actions and rejects forbidden ones before hitting bridge
    const uiOk = await executeLiveTool('controlBridgeUi', { action: 'OPEN_SETTINGS' });
    assert.equal(uiOk.status, 'SUCCESS');
    assert.deepEqual(calls[2], {
      action: 'BRIDGE_UI_CONTROL',
      payload: { ui_action: 'OPEN_SETTINGS' }
    });

    const uiBlocked = await executeLiveTool('controlBridgeUi', { action: 'DISARM' });
    assert.equal(uiBlocked.status, 'ERROR');
    assert.equal(calls.length, 3, 'Blocked UI action must never reach Windows Bridge');

    // Fase 4: getRecentDiagnostics clamps limit and forwards redacted ring buffer entries
    const diag = await executeLiveTool('getRecentDiagnostics', { limit: 99, only_failures: true });
    assert.equal(diag.status, 'SUCCESS');
    assert.equal(diag.count, 1);
    assert.equal(diag.failure_count, 1);
    assert.equal(diag.entries[0].error_code, 'TARGET_HINT_MISMATCH');
    assert.deepEqual(calls[3], {
      action: 'GET_RECENT_DIAGNOSTICS',
      payload: { limit: 10, only_failures: true }
    });
  } finally {
    windowsBridge.sendCommand = origSend;
  }
});
