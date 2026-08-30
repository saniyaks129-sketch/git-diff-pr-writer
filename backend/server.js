require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Health Check Route (Required for Render deployment checks)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// AI Generation Endpoint
app.post('/api/generate-pr', async (req, res) => {
  try {
    const { gitDiff } = req.body;

    if (!gitDiff || !gitDiff.trim()) {
      return res.status(400).json({ error: 'Git diff string is required.' });
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a Senior Software Engineer. Given a git diff, generate a clear, professional PR description containing three sections: ## Summary of Changes, ## Why, and ## What to Review.'
          },
          {
            role: 'user',
            content: `Generate PR description for this diff:\n\n${gitDiff}`
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to communicate with AI API');
    }

    const prDescription = data.choices[0].message.content;
    res.json({ result: prDescription });

  } catch (error) {
    console.error('Server AI Error:', error.message);
    res.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});