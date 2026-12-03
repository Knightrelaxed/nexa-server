'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { LIVE_TOOL_DECLARATIONS, executeLiveTool } = require('../src/core/Live_Tool_Registry');
const bridge = require('../src/interfaces/bridge');

test('Multi-Device Tools: All 8 desktop automation and cognitive tools are declared', () => {
  const toolNames = LIVE_TOOL_DECLARATIONS.map(t => t.name);

  const expectedTools = [
    'desktopClick',
    'desktopScroll',
    'desktopTypeText',
    'desktopPressKey',
    'highlightElement',
    'pointCursor',
    'clearHighlights',
    'escalateToDeepThinking'
  ];

  for (const name of expectedTools) {
    assert.ok(toolNames.includes(name), `LIVE_TOOL_DECLARATIONS must include '${name}'`);
    const decl = LIVE_TOOL_DECLARATIONS.find(t => t.name === name);
    assert.ok(decl.description, `'${name}' must have a descriptive documentation string`);
    assert.ok(decl.parameters, `'${name}' must define parameters schema`);
  }
});

test('Desktop Automation Tools: desktopClick parameter validation', async () => {
  // Invalid coordinates
  const resInvalid = await executeLiveTool('desktopClick', { x: -10, y: 500 });
  assert.equal(resInvalid.status, 'ERROR');

  const resNan = await executeLiveTool('desktopClick', { x: 'abc', y: 500 });
  assert.equal(resNan.status, 'ERROR');
});

test('Desktop Automation Tools: highlightElement parameter validation', async () => {
  const resInvalid = await executeLiveTool('highlightElement', { ymin: 1200, xmin: 0, ymax: 500, xmax: 500 });
  assert.equal(resInvalid.status, 'ERROR');
});

test('Cognitive Tools: escalateToDeepThinking returns Extended Thinking status', async () => {
  const res = await executeLiveTool('escalateToDeepThinking', {
    reason: 'Analisis gramatikal teks Arab klasik dan dialektika retorika.',
    context: 'Surat Al-Baqarah ayat 255'
  });

  assert.equal(res.status, 'SUCCESS');
  assert.equal(res.action, 'escalateToDeepThinking');
  assert.equal(res.mode, 'DEEP_THINKING_ACTIVE');
  assert.equal(res.model, 'models/gemini-4-live');
  assert.equal(res.thinkingLevel, 'high');
});

test('Live Voice Engine: defaults to Gemini 4 Live model configuration', () => {
  const { LIVE_MODELS, LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
  assert.equal(LIVE_MODELS.TIER_1_SPEED, 'models/gemini-4-live');
  assert.equal(LIVE_MODELS.TIER_DEEP_THINK, 'models/gemini-4-live');

  const session = new LiveVoiceSession('test_gemini_4_live', null);
  assert.equal(session.currentModel, 'models/gemini-4-live');
});

test('Device Clients: multi-device sendCommand handles offline routing cleanly', async () => {
  // When no device is connected, sendCommand returns OFFLINE status cleanly without throwing
  const resMobile = await bridge.mobile.client.sendCommand('flashlight.on', {});
  assert.equal(resMobile.success, false);
  assert.equal(resMobile.status, 'OFFLINE');

  const resDesktop = await bridge.windows.client.sendCommand('DESKTOP_CLICK', { x: 500, y: 500 });
  assert.equal(resDesktop.success, false);
  assert.equal(resDesktop.status, 'OFFLINE');
  assert.match(resDesktop.message, /desktop bridge is offline/i);
});

test('Device Clients: isConnected supports device-specific checks', () => {
  assert.equal(bridge.windows.client.isConnected(), false);
  assert.equal(bridge.mobile.client.isConnected(), false);
  assert.equal(bridge.isWindowsConnected(), false);
  assert.equal(bridge.isMobileConnected(), false);
});

test('Bridge Subsystem: exports full modular interface structure', () => {
  assert.ok(bridge.gateway, 'gateway must be defined');
  assert.ok(bridge.mobile, 'mobile submodule must be defined');
  assert.ok(bridge.mobile.client, 'mobile.client must be defined');
  assert.ok(bridge.mobile.adapter, 'mobile.adapter must be defined');
  assert.ok(bridge.windows, 'windows submodule must be defined');
  assert.ok(bridge.windows.client, 'windows.client must be defined');
  assert.ok(bridge.windows.adapter, 'windows.adapter must be defined');

  assert.equal(typeof bridge.initWebSocket, 'function');
  assert.equal(typeof bridge.closeWebSocket, 'function');
  assert.equal(typeof bridge.isMobileConnected, 'function');
  assert.equal(typeof bridge.isWindowsConnected, 'function');
  assert.equal(typeof bridge.getConnectedDevices, 'function');

  assert.deepEqual(bridge.getConnectedDevices(), []);
  assert.equal(bridge.isMobileConnected(), false);
  assert.equal(bridge.isWindowsConnected(), false);
});

test('Bridge Gateway: resolveDeviceType correctly detects headers and query params', () => {
  const { resolveDeviceType } = bridge.gateway;

  // Header detection
  assert.equal(resolveDeviceType({ headers: { 'x-device-type': 'windows' }, url: '/ws' }), 'desktop');
  assert.equal(resolveDeviceType({ headers: { 'x-device-type': 'desktop' }, url: '/ws' }), 'desktop');
  assert.equal(resolveDeviceType({ headers: { 'x-device-type': 'thinkpad' }, url: '/ws' }), 'desktop');
  assert.equal(resolveDeviceType({ headers: { 'x-device-type': 'android' }, url: '/ws' }), 'mobile');

  // Query parameter detection
  assert.equal(resolveDeviceType({ headers: {}, url: '/ws?device=windows' }), 'desktop');
  assert.equal(resolveDeviceType({ headers: {}, url: '/ws?device_type=desktop' }), 'desktop');
  assert.equal(resolveDeviceType({ headers: {}, url: '/ws?device_type=mobile' }), 'mobile');

  // Default fallback
  assert.equal(resolveDeviceType({ headers: {}, url: '/ws' }), 'mobile');
});

test('Windows Bridge Adapter: high-level methods return clean offline status', async () => {
  const adapter = bridge.windows.adapter;

  const resClick = await adapter.click(100, 200);
  assert.equal(resClick.success, false);
  assert.equal(resClick.status, 'OFFLINE');

  const resScroll = await adapter.scroll(0, -3);
  assert.equal(resScroll.success, false);
  assert.equal(resScroll.status, 'OFFLINE');

  const resType = await adapter.typeText('Hello Nexa');
  assert.equal(resType.success, false);
  assert.equal(resType.status, 'OFFLINE');

  const resKey = await adapter.pressKey('ENTER');
  assert.equal(resKey.success, false);
  assert.equal(resKey.status, 'OFFLINE');

  const resHl = await adapter.highlightElement({ ymin: 100, xmin: 100, ymax: 200, xmax: 200 });
  assert.equal(resHl.success, false);
  assert.equal(resHl.status, 'OFFLINE');

  const resPt = await adapter.pointCursor(500, 500);
  assert.equal(resPt.success, false);
  assert.equal(resPt.status, 'OFFLINE');

  const resClr = await adapter.clearHighlights();
  assert.equal(resClr.success, false);
  assert.equal(resClr.status, 'OFFLINE');

  assert.equal(adapter.isConnected(), false);
  assert.equal(adapter.isOnline(), false);
  const snap = adapter.getSnapshot();
  assert.equal(snap.is_online, false);

  // New Desktop Intent Helpers
  const resLaunch = await adapter.launchApp('chrome');
  assert.equal(resLaunch.success, false);
  assert.equal(resLaunch.status, 'OFFLINE');

  const resVol = await adapter.setVolume(70);
  assert.equal(resVol.success, false);
  assert.equal(resVol.status, 'OFFLINE');

  const resMute = await adapter.mute();
  assert.equal(resMute.success, false);
  assert.equal(resMute.status, 'OFFLINE');

  const resLock = await adapter.lockScreen();
  assert.equal(resLock.success, false);
  assert.equal(resLock.status, 'OFFLINE');

  const resBat = await adapter.getBatteryStatus();
  assert.equal(resBat.success, false);
  assert.equal(resBat.status, 'OFFLINE');

  const resDesk = await adapter.showDesktop();
  assert.equal(resDesk.success, false);
  assert.equal(resDesk.status, 'OFFLINE');

  const resShot = await adapter.takeScreenshot();
  assert.equal(resShot.success, false);
  assert.equal(resShot.status, 'OFFLINE');
});

test('Mobile Adapter: methods are exposed and functional', () => {
  const adapter = bridge.mobile.adapter;
  assert.equal(typeof adapter.execute, 'function');
  assert.equal(typeof adapter.toggleFlashlight, 'function');
  assert.equal(typeof adapter.simulateIncomingCall, 'function');
  assert.equal(typeof adapter.isScreenActive, 'function');
  assert.equal(typeof adapter.getSnapshot, 'function');
});

test('Desktop Hardware Intent Routing: controlDeviceHardware routes to Windows Bridge on desktop calls', async () => {
  // Launch app routing
  const resApp = await executeLiveTool('controlDeviceHardware', { action: 'LAUNCH_APP', appName: 'Chrome' }, { deviceType: 'desktop' });
  assert.equal(resApp.status, 'FAILED');
  assert.match(resApp.message, /offline|gagal/i);

  // Volume control routing
  const resVol = await executeLiveTool('controlDeviceHardware', { action: 'SET_VOLUME', volumeLevel: 75 }, { deviceType: 'desktop' });
  assert.equal(resVol.status, 'FAILED');

  // Mute control routing
  const resMute = await executeLiveTool('controlDeviceHardware', { action: 'MUTE' }, { deviceType: 'desktop' });
  assert.equal(resMute.status, 'FAILED');

  // System metrics routing
  const resMetrics = await executeLiveTool('controlDeviceHardware', { action: 'SYSTEM_METRICS' }, { deviceType: 'desktop' });
  assert.equal(resMetrics.status, 'FAILED');
});

test('Bridge Gateway: Real WebSocket text JSON frame routing (Regression Test for buffer/text misclassification)', async () => {
  const http = require('http');
  const WebSocket = require('ws');
  const env = require('../src/config/env');

  const secret = String(env.NEXA_DEVICE_SECRET || env.NEXA_BRIDGE_SECRET || 'test-secret').trim();
  env.NEXA_DEVICE_SECRET = secret;

  // Create temporary HTTP server
  const server = http.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  bridge.gateway.initWebSocket(server);

  try {
    // 1. Verify unauthorized connection rejected
    const unauthWs = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    const unauthRejected = await new Promise(resolve => {
      unauthWs.on('error', () => resolve(true));
      unauthWs.on('unexpected-response', (req, res) => {
        resolve(res.statusCode === 401);
      });
      setTimeout(() => resolve(false), 2000);
    });
    assert.equal(unauthRejected, true, 'Unauthenticated connection must be rejected with 401');

    // 2. Connect authorized client
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws?device=android`, {
      headers: {
        Authorization: `Bearer ${secret}`
      }
    });

    await new Promise((resolve, reject) => {
      ws.on('open', resolve);
      ws.on('error', reject);
    });

    assert.equal(bridge.mobile.client.isConnected(), true, 'Mobile client should be connected');

    // 3. Send text JSON frame: PING -> Expect PONG (Must NOT be swallowed as binary audio!)
    const pongPromise = new Promise(resolve => {
      ws.on('message', (data, isBinary) => {
        try {
          const msg = JSON.parse(data.toString());
          if (msg.type === 'PONG') {
            resolve(msg);
          }
        } catch (_) {}
      });
    });

    ws.send(JSON.stringify({ type: 'PING' }));

    const pong = await Promise.race([
      pongPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('PING timed out - text frame swallowed as audio!')), 3000))
    ]);

    assert.ok(pong, 'Should receive PONG response');
    assert.equal(pong.type, 'PONG');

    // 4. Send CALL_EVENT text frame — must reach mobileClient.handleMessage, not be swallowed as audio
    //    We verify routing by checking that adapter.handleIncomingCallEvent gets triggered
    //    by sending a CALL_EVENT and watching for the CALL_LIVE_READY or log from startLiveSession
    const callEventPromise = new Promise(resolve => {
      const onMsg = (data) => {
        try {
          const msg = JSON.parse(data.toString());
          // The adapter triggers startLiveSession which sends CALL_STATUS_UPDATE then CALL_LIVE_READY
          if (msg.type === 'CALL_STATUS_UPDATE' || msg.type === 'CALL_LIVE_READY') {
            ws.removeListener('message', onMsg);
            resolve(msg);
          }
        } catch (_) {}
      };
      ws.on('message', onMsg);
    });

    ws.send(JSON.stringify({
      type: 'CALL_EVENT',
      event: 'CALL_ACCEPTED',
      command_id: `TEST_CALL_${Date.now()}`
    }));

    const callResponse = await Promise.race([
      callEventPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error(
        'CALL_EVENT swallowed as audio! startLiveSession never triggered. This is the root cause of NEXA not speaking.'
      )), 5000))
    ]);

    assert.ok(callResponse, 'Should receive CALL_STATUS_UPDATE or CALL_LIVE_READY after CALL_ACCEPTED');
    assert.ok(
      callResponse.type === 'CALL_STATUS_UPDATE' || callResponse.type === 'CALL_LIVE_READY',
      `Expected CALL_STATUS_UPDATE or CALL_LIVE_READY, got: ${callResponse.type}`
    );

    // Clean up: close live session
    try {
      const liveVoice = require('../src/core/Live_Voice_Engine');
      liveVoice.closeAllLiveSessions();
    } catch (_) {}

    // Clean up client
    ws.close();
    await new Promise(r => setTimeout(r, 200));
  } finally {
    bridge.gateway.closeWebSocket();
    await new Promise(resolve => server.close(resolve));
  }
});

test('Live Voice Engine: handleClientVideoStart, handleClientVideoStop, and frame auto-start synchronization', () => {
  const { LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
  const session = new LiveVoiceSession('TEST_VISION_SESSION', null);

  try {
    // Initially screen sharing should be inactive
    assert.equal(session.isScreenSharingActive, false);

    // Explicit start event
    session.handleClientVideoStart();
    assert.equal(session.isScreenSharingActive, true);

    // Explicit stop event
    session.handleClientVideoStop();
    assert.equal(session.isScreenSharingActive, false);
    assert.equal(session.latestVisualFrame, null);
    assert.equal(session.latestVisualTimestamp, 0);

    // Frame arrival while stopped must automatically invoke handleClientVideoStart
    session.handleIncomingClientVideoFrame('dummy_jpeg_base64');
    assert.equal(session.isScreenSharingActive, true);
    assert.equal(session.latestVisualFrame, 'dummy_jpeg_base64');
    assert.ok(session.latestVisualTimestamp > 0);
  } finally {
    session.close();
  }
});

test('Live Voice Engine: captures sessionResumptionUpdate.newHandle and resets on model failover', async () => {
  const { LIVE_MODELS, LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
  const session = new LiveVoiceSession('TEST_RESUMPTION', null);

  try {
    await session._handleGoogleMessage(Buffer.from(JSON.stringify({
      sessionResumptionUpdate: { newHandle: 'handle_v4_abc123', resumable: true }
    })));
    assert.equal(session._resumptionHandle, 'handle_v4_abc123');

    // Non-resumable updates must not clobber a valid handle
    await session._handleGoogleMessage(Buffer.from(JSON.stringify({
      sessionResumptionUpdate: { newHandle: 'handle_invalid', resumable: false }
    })));
    assert.equal(session._resumptionHandle, 'handle_v4_abc123');

    // Simulate failover switching from TIER_1_SPEED to TIER_2_MARATHON on attempt >= 3
    session.isActive = true;
    session.reconnectAttempts = 2;
    session._connectGoogleWs = async () => {};
    await session._handleFailover(1006, 'test failover');
    assert.equal(session.currentModel, LIVE_MODELS.TIER_2_MARATHON);
    assert.equal(session._resumptionHandle, null);
  } finally {
    session.close();
  }
});

test('Live Voice Engine: gates LISTENING status while interactionStatus is IN_PROGRESS', async () => {
  const { LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
  const sent = [];
  const fakeClientWs = {
    deviceType: 'mobile',
    readyState: 1,
    send: (raw) => sent.push(JSON.parse(raw))
  };
  const session = new LiveVoiceSession('TEST_INTERACTION_STATUS', fakeClientWs);

  try {
    // Filler turn ends while background reasoning/tool is still IN_PROGRESS
    await session._handleGoogleMessage(Buffer.from(JSON.stringify({
      serverContent: { turnComplete: true, interactionStatus: 'IN_PROGRESS' }
    })));
    assert.equal(session.interactionStatus, 'IN_PROGRESS');
    const statusesDuringWork = sent.filter(m => m.type === 'CALL_STATUS_UPDATE').map(m => m.status).filter(Boolean);
    assert.deepEqual(statusesDuringWork, ['PROCESSING']);

    // Final synthesis completes with interactionStatus IDLE
    sent.length = 0;
    await session._handleGoogleMessage(Buffer.from(JSON.stringify({
      serverContent: { turnComplete: true, interactionStatus: 'IDLE' }
    })));
    assert.equal(session.interactionStatus, 'IDLE');
    const statusesAfterDone = sent.filter(m => m.type === 'CALL_STATUS_UPDATE').map(m => m.status).filter(Boolean);
    assert.deepEqual(statusesAfterDone, ['LISTENING']);
  } finally {
    session.close();
  }
});

test('Live Voice Engine: dispatches screen share notices via contextUpdate preserving base prompt', () => {
  const { LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
  const googleSent = [];
  const session = new LiveVoiceSession('TEST_CONTEXT_UPDATE', { deviceType: 'desktop', readyState: 1, send: () => {} });

  try {
    session.isSetupComplete = true;
    session._baseSystemPrompt = 'BASE_NEXA_PROMPT';
    session.googleWs = {
      readyState: 1,
      send: (raw) => googleSent.push(JSON.parse(raw)),
      close: () => {}
    };

    session.handleClientVideoStart();
    assert.equal(googleSent.length, 1);
    assert.ok(googleSent[0].contextUpdate, 'Must send contextUpdate instead of clientContent');
    assert.ok(googleSent[0].contextUpdate.systemInstruction.parts[0].text.startsWith('BASE_NEXA_PROMPT'));
    assert.match(googleSent[0].contextUpdate.systemInstruction.parts[0].text, /AKTIF/);

    session.handleClientVideoStop();
    assert.equal(googleSent.length, 2);
    assert.ok(googleSent[1].contextUpdate);
    assert.ok(googleSent[1].contextUpdate.systemInstruction.parts[0].text.startsWith('BASE_NEXA_PROMPT'));
    assert.match(googleSent[1].contextUpdate.systemInstruction.parts[0].text, /dimatikan/);
  } finally {
    session.close();
  }
});

test('Live Voice Engine: resolveThinkingLevel defaults safely across desktop and mobile', () => {
  const { resolveThinkingLevel } = require('../src/core/Live_Voice_Engine');
  assert.equal(resolveThinkingLevel({ deviceType: 'desktop' }), 'minimal');
  assert.equal(resolveThinkingLevel({ deviceType: 'mobile' }), 'minimal');
  assert.equal(resolveThinkingLevel(null), 'minimal');
});
