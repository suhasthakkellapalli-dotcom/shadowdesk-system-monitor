# Learning ShadowDesk

## First walkthrough

1. Watch the CPU chart grow, pause updates, filter the top processes and resume.
2. Open public/app.js and trace the handler. app.py samples network counters around a CPU measurement. public/app.js waits for each response before scheduling another poll, updates cards and filters the process list locally.
3. Follow the data. No database. The tab keeps 60 CPU samples and the current top processes. The screenshot uses synthetic values after live checks.
4. Read test.cjs and change a sample input. Predict the result before running it.

## One-minute pitch

I built ShadowDesk to help users live CPU, memory and network activity from this machine. psutil reads Windows metrics. Python Flask exposes a read-only endpoint. JavaScript Canvas draws the CPU chart. app.py samples network counters around a CPU measurement. public/app.js waits for each response before scheduling another poll, updates cards and filters the process list locally. Network counters are cumulative. Divide the difference by elapsed monotonic seconds and 1024 to compute KiB/s. For a quick demo, here is what I would do. Watch the CPU chart grow, pause updates, filter the top processes and resume. I used browser automation to check the main workflow and a narrow screen. Short samples can miss bursts. Process names are sensitive. Any local client with access to the endpoint can read them. I would support longer sampling windows.

## Interview practice

### 1. What problem does it solve?

Live CPU, memory and network activity from this machine.

### 2. What would you show a first-time user?

Watch the CPU chart grow, pause updates, filter the top processes and resume.

### 3. What technologies did you choose?

psutil reads Windows metrics. Python Flask exposes a read-only endpoint. JavaScript Canvas draws the CPU chart.

### 4. Where do you start reading?

Start with public/index.html and locate the control for the demo. Find its event handler in public/app.js.

### 5. How does data move?

app.py samples network counters around a CPU measurement. public/app.js waits for each response before scheduling another poll, updates cards and filters the process list locally.

### 6. What gets stored?

No database. The tab keeps 60 CPU samples and the current top processes. The screenshot uses synthetic values after live checks.

### 7. How does the UI communicate?

GET /api/metrics returns cpu and ram percentages, free GiB, logical cores, down and up KiB/s and up to 12 processes with PID, name and resident MiB.

### 8. What was a tricky part?

Network counters are cumulative. Divide the difference by elapsed monotonic seconds and 1024 to compute KiB/s.

### 9. What is RSS?

Resident set size is the memory a process currently occupies in RAM, including shared pages.

### 10. Why a monotonic clock?

Elapsed intervals should not jump when the wall clock changes.

### 11. How do you cap memory?

Drop the oldest value when the array grows past 60 samples.

### 12. What happens after a request failure?

The UI marks readings stale and schedules another poll.

### 13. How would you reproduce the demo?

Watch the CPU chart grow, pause updates, filter the top processes and resume.

### 14. How do you test the interface?

Run node test.cjs. Playwright starts the app, drives Edge, checks for uncaught page errors and checks horizontal overflow at 390 pixels.

### 15. What is a limitation?

Short samples can miss bursts. Process names are sensitive. Any local client with access to the endpoint can read them.

### 16. What would you build next?

I would support longer sampling windows.


## Release walkthrough

Adjust the CPU warning threshold while monitoring or paused. The page recolors the last 60 samples and counts samples at or above the threshold. The threshold is local to this tab.
