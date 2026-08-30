require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Endpoint (For Render testing)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Root Route
app.get('/', (req, res) => {
  res.send('PR Writer Backend API is running!');
});

// PR Generation Endpoint
app.post('/api/generate-pr', async (req, res) => {
  try {
    const { gitDiff } = req.body;

    if (!gitDiff || !gitDiff.trim()) {
      return res.status(400).json({ error: 'Please paste a git diff first.' });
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
            content: 'You are a Senior Engineer. Given a git diff, write a clean Pull Request description including: ## Summary, ## Key Changes, and ## Testing Notes.'
          },
          {
            role: 'user',
            content: `Generate a detailed PR description for the following git diff:\n\n${gitDiff}`
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to generate PR description from AI service.');
    }

    const resultText = data.choices?.[0]?.message?.content || 'No output generated.';
    res.json({ result: resultText });

  } catch (err) {
    console.error('Error generating PR:', err.message);
    res.status(500).json({ error: err.message || 'Server processing error' });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});