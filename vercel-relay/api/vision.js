/**
 * N.E.X.A Vercel Relay — Vision processing
 * Downloads image from Telegram + calls Gemini on Vercel (not HF).
 */

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'X-Nexa-Relay-Secret, Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });

  const secret = process.env.NEXA_RELAY_SECRET;
  if (!secret || req.headers['x-nexa-relay-secret'] !== secret) {
    return res.status(403).json({ ok: false, error: 'Forbidden: Invalid or missing relay secret' });
  }

  const { file_path, bot_token, gemini_key, prompt, system_prompt } = req.body || {};
  if (!file_path || !bot_token || !gemini_key) {
    return res.status(400).json({ ok: false, error: 'Missing file_path, bot_token, or gemini_key' });
  }

  try {
    const imgUrl = `https://api.telegram.org/file/bot${bot_token}/${file_path}`;
    const imgResp = await fetch(imgUrl);
    if (!imgResp.ok) {
      return res.status(502).json({ ok: false, error: `Telegram download failed: ${imgResp.status}` });
    }

    const imgBytes = Buffer.from(await imgResp.arrayBuffer());
    const base64Image = imgBytes.toString('base64');
    let contentType = imgResp.headers.get('content-type') || 'image/jpeg';
    if (contentType.includes('application/octet-stream') || contentType.includes('application/json')) {
      contentType = file_path.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    }

    const geminiPrompt = prompt || 'Deskripsikan gambar ini secara detail dalam Bahasa Indonesia.';
    const sysPrompt = system_prompt || '';

    const models = [
      { id: 'gemini-3.6-flash', generationConfig: { temperature: 0.2, maxOutputTokens: 4096, thinkingConfig: { thinkingBudget: 0 } } },
      { id: 'gemini-3.5-flash-lite', generationConfig: { temperature: 0.2, maxOutputTokens: 4096 } },
    ];

    let lastErr = 'Unknown error';
    for (const model of models) {
      const payload = {
        ...(sysPrompt ? { systemInstruction: { parts: [{ text: sysPrompt }] } } : {}),
        contents: [{
          parts: [
            { text: geminiPrompt },
            { inlineData: { mimeType: contentType, data: base64Image } },
          ],
        }],
        generationConfig: model.generationConfig,
      };

      try {
        const geminiResp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': gemini_key,
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(7500),
          }
        );

        if (!geminiResp.ok) {
          const err = await geminiResp.text();
          lastErr = `${model.id} HTTP ${geminiResp.status}: ${err.substring(0, 180)}`;
          continue;
        }

        const geminiData = await geminiResp.json();
        const description = (geminiData.candidates?.[0]?.content?.parts || [])
          .map(p => p.text || '')
          .join('')
          .trim();
        if (!description) {
          lastErr = `${model.id} returned empty description`;
          continue;
        }

        return res.status(200).json({ ok: true, description });
      } catch (fetchErr) {
        lastErr = `${model.id} error: ${fetchErr.message}`;
      }
    }

    return res.status(502).json({ ok: false, error: `Gemini failed: ${lastErr}` });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
