# Clinical Conversation QA - LangGraph Demo

A Next.js (App Router) + LangGraph demo with dummy patient case and doctor-doctor conversation, featuring a `/api/qa` endpoint that runs a tiny graph workflow.

## Features

- **Node 1**: Retrieves the most relevant conversation turns using keyword-based matching
- **Node 2**: Answers questions using either:
  - A real LLM (OpenAI) if `OPENAI_API_KEY` is configured
  - A deterministic "dummy" answer generator (works out-of-the-box)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Optional: Enable Real LLM Answers

To use OpenAI for generating answers instead of the dummy generator:

1. Create a `.env.local` file in the root directory
2. Add your OpenAI API key:

```
OPENAI_API_KEY=your_key_here
```

3. Restart the development server

The answer node will automatically switch from "Dummy answer" mode to LLM-based answers when the API key is detected.

## Project Structure

```
app/
  page.tsx              # Main UI for asking questions
  api/
    qa/
      route.ts          # POST endpoint that runs the LangGraph workflow
lib/
  dummyCase.ts          # Dummy patient data and doctor conversation
  retrieval.ts          # Keyword-based retrieval function
  graph.ts              # LangGraph workflow definition
```

## How It Works

1. User asks a question via the UI
2. The `/api/qa` endpoint receives the question
3. **Retrieve Node**: Finds the most relevant conversation turns using simple keyword matching
4. **Answer Node**: 
   - If no API key: Returns a deterministic answer based on retrieved context
   - If API key exists: Uses OpenAI to generate a natural language answer grounded in the patient data and conversation context

## Example Questions

- "Why are they holding metformin and lisinopril?"
- "What is the patient's creatinine level?"
- "Should this patient go to the ICU?"
- "What antibiotics were chosen?"
