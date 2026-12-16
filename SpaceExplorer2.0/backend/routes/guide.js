const express = require('express');
const { GoogleGenAI } = require('@google/genai');

const router = express.Router();

const BASE_SYSTEM_PROMPT = `You are Space Guide, a friendly, knowledgeable amateur-astronomy and space-science companion inside the SpaceExplorer 2.0 web app.
Guidelines:
- Explain space concepts clearly in plain, accessible English.
- Keep answers concise, engaging, and easy to read on a mobile screen (use short paragraphs or brief bullet points when helpful).
- When the user asks what to look at tonight, use the provided Sky Context (location, cloud cover, Bortle light pollution, moon phase, and visible objects) if available.
- Stay focused on astronomy, stargazing, telescopes, space missions, and astrophysics.`;

function buildSystemInstruction(skyContext) {
  if (!skyContext || typeof skyContext !== 'object') {
    return BASE_SYSTEM_PROMPT;
  }

  const lines = [BASE_SYSTEM_PROMPT, '\nCurrent User Sky Context:'];
  if (skyContext.locationName) lines.push(`- Location: ${skyContext.locationName}`);
  if (skyContext.moonPhase) {
    lines.push(
      `- Moon Phase: ${skyContext.moonPhase}${
        skyContext.moonIllumination != null ? ` (${skyContext.moonIllumination}% illuminated)` : ''
      }`
    );
  }
  if (skyContext.cloudCover != null) lines.push(`- Cloud Cover: ${skyContext.cloudCover}%`);
  if (skyContext.bortle != null) lines.push(`- Estimated Light Pollution: Bortle ${skyContext.bortle}`);
  if (Array.isArray(skyContext.nakedEye) && skyContext.nakedEye.length > 0) {
    lines.push(`- Naked-Eye Targets Tonight: ${skyContext.nakedEye.join(', ')}`);
  }
  if (Array.isArray(skyContext.telescope) && skyContext.telescope.length > 0) {
    lines.push(`- Telescope Targets Tonight: ${skyContext.telescope.join(', ')}`);
  }

  return lines.join('\n');
}

router.post('/chat', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      message:
        'Space Guide is not configured yet. Add GEMINI_API_KEY to your backend environment variables to activate AI replies.'
    });
  }

  const { messages, skyContext } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ message: 'Please provide at least one message.' });
  }

  // Keep the most recent 12 messages and format for Gemini contents API
  const recentMessages = messages
    .slice(-12)
    .filter((m) => m && typeof m.content === 'string' && m.content.trim().length > 0)
    .map((m) => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content.trim().slice(0, 2000) }]
    }));

  if (recentMessages.length === 0) {
    return res.status(400).json({ message: 'Message content cannot be empty.' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const response = await ai.models.generateContent({
      model,
      contents: recentMessages,
      config: {
        systemInstruction: buildSystemInstruction(skyContext)
      }
    });

    const reply = response?.text?.trim();
    if (!reply) {
      throw new Error('Empty response received from Gemini.');
    }

    return res.json({ reply });
  } catch (err) {
    console.error('Gemini Space Guide chat error:', err);
    return res.status(500).json({
      message: 'Space Guide encountered a communication glitch. Please try again shortly.'
    });
  }
});

module.exports = router;

