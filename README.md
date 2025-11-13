# Agentic Excel Filler

Search the web for each row's query and auto-fill up to 38 custom fields in your Excel using regex-based extraction.

## Quick start

1. Install deps and build

```bash
npm install
npm run build
npm start
```

2. Set environment

- Create `.env` (or configure on Vercel) with:

```
SERPAPI_KEY=your_serpapi_key_here
```

3. Use the app

- Open `http://localhost:3000`
- Download the template (includes a `query` column and 38 fields)
- Configure your 38 fields with regex in the Fields JSON editor
- Upload your Excel and run the agent
- A new `filled.xlsx` will download automatically

## Excel format

- Required: first sheet with a `query` column (string per row)
- Optional: any additional columns are preserved
- Output sheet name: `Results`

## Field configuration (regex)

Provide an array of objects in the editor:

```json
[
  { "name": "field1", "pattern": "Email:\\s*([\\w.-]+@[^\\s]+)", "flags": "i" },
  { "name": "field2", "pattern": "Phone:\\s*(\\+?[0-9][0-9\\s().-]{6,})", "flags": "i" }
]
```

- `name`: output column name
- `pattern`: JavaScript regex; use capturing groups to refine the extracted value
- `flags`: optional; defaults to `i`
- Leave `pattern` empty to skip a field

Tip: Test patterns with a small sample first. The agent scans top N search results and extracts the first match per field.

## Search provider

- SerpAPI (Google) is supported
- Set `SERPAPI_KEY` in your environment
- Adjust "Number of search results" in the UI (1–10). More is slower but can improve coverage.

## Deployment (Vercel)

- Set `SERPAPI_KEY` as a Vercel project environment variable
- Deploy as a standard Next.js App Router project

## Notes

- The agent fetches pages and parses visible text (scripts/styles removed)
- Extraction is regex-based (no external LLM required)
- Respect destination websites' terms of service and rate limits
