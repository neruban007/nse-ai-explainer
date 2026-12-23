# NSE AI Explainer

Enter an NSE stock symbol such as `RELIANCE` to view three months of candlesticks, a price summary, up to five recent news headlines, and an optional AI explanation.

The React and TypeScript frontend uses Lightweight Charts. The FastAPI backend retrieves price history from the NSE Bhavcopy MCP service and headlines from Google News RSS. AI summaries are generated from the price summary and headlines and may contain errors.

## Run locally on Windows

Use Python 3.12, Node.js 22.12+ and npm. Run both terminals from the repository root.

### 1. Start the API

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

Check [API health](http://127.0.0.1:8000/) or open the [interactive API docs](http://127.0.0.1:8000/docs). A stock request uses `GET /api/stock/RELIANCE`. Market data and news require internet access.

### 2. Start the frontend

```powershell
npm ci --prefix frontend
npm run dev --prefix frontend
```

Open [localhost:5173](http://localhost:5173). Keep both terminals running.

## Optional AI configuration

Copy `backend/.env.example` to `backend/.env` if you do not already have one. Set the following values and restart the API.

| Variable | Purpose |
| --- | --- |
| LLM_BASE_URL | OpenAI-compatible API endpoint, including the provider's API version path |
| LLM_API_KEY | Private provider key. Leave empty to skip AI requests |
| LLM_MODEL | Provider model ID. Defaults to `auto:fast` |

Choose a model that accepts JSON output and `reasoning_effort=none`. Keep keys on the backend. Never put secrets in a Vite variable.

## Production and AWS Amplify Hosting

Use these Amplify build settings when connecting the repository.

| Setting | Value |
| --- | --- |
| Root directory | Repository root (leave the subdirectory blank) |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 22.12 or newer in the 22.x series |

The root install script installs frontend dependencies including build tools. The build writes both `frontend/dist` and `dist`. Hosts that use `amplify.yml` build directly in `frontend` and publish `frontend/dist`.

1. Host the Python API separately using `python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000` behind HTTPS. Configure the AI settings on the server if needed. Restrict requests and set usage limits before exposing a paid AI endpoint.
2. Connect the repository's `main` branch to Amplify Hosting. Set `VITE_API_BASE_URL` to the HTTPS origin of the backend without `/api`, then build. If omitted, production requests use the frontend origin and require an API proxy.
3. Set `FRONTEND_ORIGIN` on the backend to the exact Amplify site origin including `https://`. Restart the API and check a stock lookup.

The Amplify build does not provision the Python service.
