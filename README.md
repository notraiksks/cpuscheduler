# CPU Scheduling Simulator – Group 7

CS 3104N Operating Systems final term project by Raiken Lee Ladrera and Justin Rowdan Ramo.

Algorithms: FCFS (non-preemptive), SJF (non-preemptive), Round Robin (preemptive).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run demo     # console run of all three algorithms on the edge-case dataset
npm run check    # hand-computed cases + 2,000 random runs per algorithm
```

## Structure

```
src/
  App.jsx                    State: processes, algorithm, quantum, result
  lib/processes.js           Colors, random data, input validation
  lib/scheduler.js           Scheduling engine (FCFS, SJF, RR) – input/output contract documented inside
  components/
    Header.jsx
    ProcessTable.jsx         1. Process input table
    AlgorithmSettings.jsx    2. Algorithm + time quantum + Simulate
    GanttChart.jsx           3. Timeline, idle blocks, preemption markers
    MetricsPanel.jsx         4. CT / TAT / WT table and averages
    ui/                      shadcn/ui components
```

Stack: React + Vite, Tailwind CSS, shadcn/ui, lucide-react.
