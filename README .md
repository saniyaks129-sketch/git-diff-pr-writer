# Git Diff → PR Description Generator

## The Problem
Every time I completed a feature branch, I struggled to write thorough pull request descriptions, often resulting in single-line summaries like "fixed stuff". My team lead consistently requested more detailed context about changes, reasons, and areas requiring review. I spent 15-20 minutes drafting each PR manually.

## What It Does
This tool accepts a raw `git diff` output as input, passes it through an AI pipeline on the backend, and outputs a formatted Markdown PR description containing a Summary of Changes, Reasons for Changes, and key Areas to Review.

## AI Integration
- **API Provider:** OpenRouter
- **Model Name:** `openai/gpt-4o-mini`
- **Location:** `backend/server.js` inside the `/api/generate-pr` POST route handler.
- **Function:** Takes raw code diff string and transforms it into structured PR Markdown documentation.

## What I Intentionally Excluded
1. **GitHub OAuth / User Authentication:** Omitted because this tool is designed for instant stateless usage without sign-in overhead.
2. **Database Persistence:** Excluded PR history storage because PR descriptions are copied directly into GitHub upon generation; long-term storage added unnecessary complexity.

## Monthly Cost Calculation
- **Model:** `openai/gpt-4o-mini`
- **Input Rate:** $0.15 per 1,000,000 tokens
- **Output Rate:** $0.60 per 1,000,000 tokens
- **Average Tokens per Call:** ~600 input tokens + ~400 output tokens
- **Cost per Call:** 
  - Input: (600 / 1,000,000) × $0.15 = $0.000090
  - Output: (400 / 1,000,000) × $0.60 = $0.000240
  - Total per call = $0.000090 + $0.000240 = $0.000330
- **Expected Calls / Month:** 300 calls
- **Monthly Total:** 300 × $0.000330 = $0.099 (~$0.10/month)

## Live Deployment
- **Frontend URL:** https://frabjous-bonbon-1212da.netlify.app
- **Backend URL:** https://git-diff-pr-writer.onrender.com