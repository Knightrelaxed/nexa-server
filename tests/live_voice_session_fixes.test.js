'use strict';

// Regression tests for 2026-12-11 Windows Bridge + VPS Live Voice issues:
// 1. Cross-frame split desktopClick -> desktopTypeText race guard
// 2. Sliding-window peak RMS preserves real short ASR chunks ("Close.", "Lagi.", "Yo.")
// 3. Google serverContent.interrupted without recent user vocal RMS still resyncs turn state

const test = require('node:test');
const assert = require('node:assert/strict');
const WebSocket = require('ws');

const { LiveVoiceSession } = require('../src/core/Live_Voice_Engine');
const windowsBridge = require('../src/interfaces/bridge/windows_bridge/client');
const supabaseMemories = require('../src/infrastructure/Supabase_Memories');

function makeDesktopSession(t) {
  t.mock.method(supabaseMemories, 'saveChatMemory', async () => {});

  const sentToClient = [];
  const sentToGoogle = [];

  const mockClientWs = {
    readyState: WebSocket.OPEN,
    deviceType: 'desktop',
    send: (raw) => sentToClient.push(JSON.parse(raw))
  };

  const mockGoogleWs = {
    readyState: WebSocket.OPEN,
    send: (raw) => sentToGoogle.push(JSON.parse(raw)),
    close: () => {}
  };

  const session = new LiveVoiceSession('test_desktop_fixes', mockClientWs);
  session.isActive = true;
  session.isSetupComplete = true;
  session.googleWs = mockGoogleWs;
  session.close = async () => {
    session.isActive = false;
    session.isClosed = true;
  };
  t.after(() => {
    if (session._toolSafetyTimer) {
      clearTimeout(session._toolSafetyTimer);
      session._toolSafetyTimer = null;
    }
    if (session._assistantSpeechDecayTimer) {
      clearTimeout(session._assistantSpeechDecayTimer);
      session._assistantSpeechDecayTimer = null;
    }
  });

  return { session, sentToClient, sentToGoogle };
}

test('split-frame desktopClick failure blocks trailing desktopTypeText until focus/shortcut succeeds', async (t) => {
  const { session, sentToGoogle } = makeDesktopSession(t);

  const dispatchedCommands = [];
  t.mock.method(windowsBridge, 'sendCommand', async (action, params) => {
    dispatchedCommands.push({ action, params });
    if (action === 'DESKTOP_CLICK') {
      // Simulate slow click timeout / UIA occlusion failure (~30ms)
      await new Promise((r) => setTimeout(r, 30));
      return { success: false, message: 'Elemen terhalang (OCCLUDED_IN_PAGE)' };
    }
    if (action === 'DESKTOP_PRESS_KEY') {
      return { success: true, message: 'CTRL+F ditekan' };
    }
    return { success: true, message: 'OK' };
  });

  // Fire TWO separate single-call msg.toolCall packets 2ms apart (split-frame race!)
  const clickPromise = session._handleGoogleMessage(JSON.stringify({
    toolCall: {
      functionCalls: [{
        id: 'call_click_1',
        name: 'desktopClick',
        args: { x: 232, y: 135, target_hint: 'Search or start a new chat' }
      }]
    }
  }));

  await new Promise((r) => setTimeout(r, 2));

  const typePromise = session._handleGoogleMessage(JSON.stringify({
    toolCall: {
      functionCalls: [{
        id: 'call_type_1',
        name: 'desktopTypeText',
        args: { text: 'SASTRA ARAB UGM AKTIF', press_enter: true }
      }]
    }
  }));

  await Promise.all([clickPromise, typePromise]);

  // Verify DESKTOP_TYPE_TEXT was NEVER dispatched to Windows Bridge!
  const sentTypes = dispatchedCommands.filter((c) => c.action === 'DESKTOP_TYPE_TEXT');
  assert.equal(sentTypes.length, 0, 'Trailing desktopTypeText must be skipped when prior desktopClick failed');

  const typeToolResponse = sentToGoogle
    .flatMap((m) => m.toolResponse?.functionResponses || [])
    .find((r) => r.id === 'call_type_1');
  assert.equal(typeToolResponse?.response?.output?.status, 'SKIPPED');

  // Now recover via keyboard shortcut CTRL+F, then type again -> must succeed!
  await session._handleGoogleMessage(JSON.stringify({
    toolCall: {
      functionCalls: [{ id: 'call_key_1', name: 'desktopPressKey', args: { key: 'CTRL+F' } }]
    }
  }));
  await session._handleGoogleMessage(JSON.stringify({
    toolCall: {
      functionCalls: [{ id: 'call_type_2', name: 'desktopTypeText', args: { text: 'SASTRA ARAB UGM AKTIF', press_enter: true } }]
    }
  }));

  const sentTypesAfterCtrlF = dispatchedCommands.filter((c) => c.action === 'DESKTOP_TYPE_TEXT');
  assert.equal(sentTypesAfterCtrlF.length, 1, 'desktopTypeText must execute cleanly after CTRL+F succeeds');
});

test('sliding peak RMS preserves async single-word ASR ("Close.", "Lagi.") while still blocking silence phantoms', async (t) => {
  const { session, sentToClient } = makeDesktopSession(t);

  // 1. User speaks strongly (amplitude ~3000 PCM16 -> RMS ~3000)
  const loudBuf = Buffer.alloc(3200);
  for (let i = 0; i < 1600; i += 1) {
    loudBuf.writeInt16LE(3000, i * 2);
  }
  session.handleIncomingClientAudio(loudBuf.toString('base64'));

  // 2. Mic drops back to quiet ambient noise (RMS: 4) before Google emits delayed inputTranscription
  const quietBuf = Buffer.alloc(3200);
  for (let i = 0; i < 1600; i += 1) {
    quietBuf.writeInt16LE(4, i * 2);
  }
  session.handleIncomingClientAudio(quietBuf.toString('base64'));

  await session._handleGoogleMessage(JSON.stringify({
    serverContent: { inputTranscription: { text: 'Close.' } }
  }));

  assert.equal(session._userTranscriptBuf.trim(), 'Close.', 'Real 1-word command arriving after speech ended must NOT be dropped');
  assert.ok(
    sentToClient.some((m) => m.type === 'CALL_STATUS_UPDATE' && m.user_transcript === 'Close.'),
    'Transcript update for "Close." must reach client'
  );

  // 3. Fresh quiet-only session -> noise phantom token must still be suppressed
  const { session: quietSession } = makeDesktopSession(t);
  quietSession.handleIncomingClientAudio(quietBuf.toString('base64'));
  await quietSession._handleGoogleMessage(JSON.stringify({
    serverContent: { inputTranscription: { text: 'Lagi.' } }
  }));
  assert.equal(quietSession._userTranscriptBuf.trim(), '', 'Unvoiced low-RMS 1-word noise chunk must remain suppressed');
});

test('Google serverContent.interrupted without user vocal energy still resets state instead of silently stalling', async (t) => {
  const { session, sentToClient } = makeDesktopSession(t);

  session.isAssistantSpeaking = true;
  session.isExecutingTool = true;
  session.currentTurnAssistantText = 'Teksnya terlihat lengkap dan tidak';

  // Feed purely quiet frame (RMS: 2)
  const quietBuf = Buffer.alloc(3200);
  for (let i = 0; i < 1600; i += 1) quietBuf.writeInt16LE(2, i * 2);
  session.handleIncomingClientAudio(quietBuf.toString('base64'));

  await session._handleGoogleMessage(JSON.stringify({
    serverContent: { interrupted: true }
  }));

  assert.equal(session.isAssistantSpeaking, false, 'isAssistantSpeaking must reset to false');
  assert.equal(session.isExecutingTool, false, 'isExecutingTool must reset to false');
  assert.equal(session.interactionStatus, 'IDLE');
  assert.ok(
    sentToClient.some((m) => m.type === 'CALL_AUDIO_INTERRUPTED'),
    'Client must receive CALL_AUDIO_INTERRUPTED when Google cuts turn'
  );
  assert.ok(
    sentToClient.some((m) => m.type === 'CALL_STATUS_UPDATE' && m.status === 'LISTENING'),
    'Client status must revert cleanly to LISTENING'
  );
  assert.ok(
    session.turnHistory.some((h) => h.role === 'assistant' && h.text.includes('terpotong jaringan/VAD server')),
    'Interrupted assistant fragment must be recorded clearly in turnHistory'
  );
});
