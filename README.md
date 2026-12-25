# ShadowDesk · System pulse

Live CPU, memory and network activity from this machine.

## Try this feature

Adjust the CPU warning threshold while monitoring or paused. The page recolors the last 60 samples and counts samples at or above the threshold. The threshold is local to this tab.

## Quick demonstration

Watch the CPU chart grow, pause updates, filter the top processes and resume.

![Example session](preview.png)

## Run locally

Open PowerShell in this folder. Use Python 3.13. On an already configured Desktop, double-click Run.cmd. No environment variables are required.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python app.py
```

Open http://127.0.0.1:4318 and stop the process with Ctrl+C. Keep this learning application local.

## Architecture and features

psutil reads Windows metrics. Python Flask exposes a read-only endpoint. JavaScript Canvas draws the CPU chart.

app.py samples network counters around a CPU measurement. public/app.js waits for each response before scheduling another poll, updates cards and filters the process list locally.

- public/index.html defines controls and labels.
- public/style.css handles responsive cards and narrow screens.
- public/app.js handles user events, results and failures.
- test.cjs drives the browser and regenerates preview.png during the demo.

### Data model

No database. The tab keeps 60 CPU samples and the current top processes. The screenshot uses synthetic values after live checks.

### API

GET /api/metrics returns cpu and ram percentages, free GiB, logical cores, down and up KiB/s and up to 12 processes with PID, name and resident MiB.

### Engineering decisions

Network counters are cumulative. Divide the difference by elapsed monotonic seconds and 1024 to compute KiB/s.

## Tests

Install Node 24 and Microsoft Edge. Stop the app first. Use the same terminal and runtime environment as above.

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.1
node test.cjs
```

## Limitations and next steps

Short samples can miss bursts. Process names are sensitive. Any local client with access to the endpoint can read them. I would support longer sampling windows.

See [interview guide](INTERVIEW.md).
