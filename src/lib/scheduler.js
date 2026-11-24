// Scheduling engine: FCFS, SJF (non-preemptive), Round Robin (preemptive).
//
// Input:
//   processes: [{ pid: 'P1', arrival: 0, burst: 5 }, ...]  (in table order)
//   algorithm: 'FCFS' | 'SJF' | 'RR'
//   quantum:   number (only used by RR)
//
// Output (what the Gantt chart and metrics table render):
//   {
//     timeline: [{ pid: 'P1', start: 0, end: 2 }, { pid: null, start: 9, end: 12 }, ...]
//               (pid: null marks an idle CPU interval)
//     rows: [{ pid, arrival, burst, completion, turnaround, waiting }, ...]  (in table order)
//     avgTurnaround: number,
//     avgWaiting: number,
//     totalTime: number,   // end time of the last slice
//     idleTime: number,    // sum of idle intervals
//   }
//
// Tie-breaking rules (see Progress Report No. 1):
//   FCFS - earlier arrival first; equal arrival -> lower PID.
//   SJF  - among arrived processes, shortest burst; equal burst -> earlier arrival -> lower PID.
//   RR   - processes arriving during a slice are enqueued before the preempted process.

export function simulate(processes, algorithm, quantum) {
  const procs = createProcesses(processes)

  let timeline
  if (algorithm === 'FCFS') timeline = fcfs(procs)
  else if (algorithm === 'SJF') timeline = sjf(procs)
  else if (algorithm === 'RR') timeline = roundRobin(procs, quantum)
  else throw new Error(`Unknown algorithm: ${algorithm}`)

  return buildResult(procs, timeline)
}

// --- Process representation -------------------------------------------------

// Each process is a plain object:
//   pid        'P1', 'P2', ...           (label shown in the UI)
//   index      0, 1, 2, ...              (table order; used for "lower PID first" ties)
//   arrival    arrival time
//   burst      total CPU burst time
//   remaining  CPU time still needed      (used by Round Robin)
//   completion time the process finished  (null until it finishes)
function createProcesses(input) {
  return input.map((process, index) => ({
    pid: process.pid,
    index,
    arrival: process.arrival,
    burst: process.burst,
    remaining: process.burst,
    completion: null,
  }))
}

// Comparator: earlier arrival first; equal arrival -> lower PID (table order).
function byArrival(a, b) {
  return a.arrival - b.arrival || a.index - b.index
}

// Comparator: shorter burst first; equal burst -> earlier arrival -> lower PID.
function byBurst(a, b) {
  return a.burst - b.burst || byArrival(a, b)
}

// Runs `process` on the CPU from `time` until it finishes, and records the slice.
// Returns the new current time. Used by both non-preemptive algorithms.
function runToCompletion(process, time, timeline) {
  const end = time + process.burst
  timeline.push({ pid: process.pid, start: time, end })
  process.remaining = 0
  process.completion = end
  return end
}

// Records an idle CPU interval from `time` until `until`. Returns the new current time.
function idleUntil(until, time, timeline) {
  timeline.push({ pid: null, start: time, end: until })
  return until
}

// --- FCFS (non-preemptive) ---------------------------------------------------

// The ready queue is the process list sorted by arrival time (FIFO order).
// Each process runs to completion in that order. If the CPU is free before the
// next process arrives, the gap is recorded as idle time.
function fcfs(processes) {
  const readyQueue = [...processes].sort(byArrival)
  const timeline = []
  let time = 0

  while (readyQueue.length > 0) {
    const process = readyQueue.shift()
    if (time < process.arrival) time = idleUntil(process.arrival, time, timeline)
    time = runToCompletion(process, time, timeline)
  }
  return timeline
}

// --- SJF (non-preemptive) ----------------------------------------------------

// `incoming` holds processes that have not arrived yet (sorted by arrival).
// `readyQueue` holds processes that have arrived and are waiting for the CPU.
// Each time the CPU becomes free, every process that has arrived by then is moved
// into the ready queue, and the one with the shortest burst runs to completion.
function sjf(processes) {
  const incoming = [...processes].sort(byArrival)
  const readyQueue = []
  const timeline = []
  let time = 0

  while (incoming.length > 0 || readyQueue.length > 0) {
    // Admit every process that has arrived by the current time.
    while (incoming.length > 0 && incoming[0].arrival <= time) {
      readyQueue.push(incoming.shift())
    }

    // Nothing is ready: the CPU stays idle until the next arrival.
    if (readyQueue.length === 0) {
      time = idleUntil(incoming[0].arrival, time, timeline)
      continue
    }

    readyQueue.sort(byBurst)
    const process = readyQueue.shift()
    time = runToCompletion(process, time, timeline)
  }
  return timeline
}

// --- Round Robin (preemptive) ------------------------------------------------

// The ready queue is a FIFO queue. The process at the front runs for at most one
// time quantum. When its slice ends:
//   1. every process that arrived during the slice (or exactly when it ended)
//      joins the back of the queue first, then
//   2. the preempted process (if it still has work left) joins the back after them.
// A process that finishes inside its slice gives up the CPU early.
function roundRobin(processes, quantum) {
  if (!Number.isInteger(quantum) || quantum < 1) {
    throw new Error('Round Robin needs a time quantum that is a whole number of at least 1.')
  }

  const incoming = [...processes].sort(byArrival)
  const readyQueue = []
  const timeline = []
  let time = 0

  // Moves every process that has arrived by the current time into the ready queue.
  function admitArrivals() {
    while (incoming.length > 0 && incoming[0].arrival <= time) {
      readyQueue.push(incoming.shift())
    }
  }

  while (incoming.length > 0 || readyQueue.length > 0) {
    admitArrivals()

    // Nothing is ready: the CPU stays idle until the next arrival.
    if (readyQueue.length === 0) {
      time = idleUntil(incoming[0].arrival, time, timeline)
      continue
    }

    const process = readyQueue.shift()
    const runFor = Math.min(quantum, process.remaining)
    recordSlice(process.pid, time, time + runFor, timeline)
    time += runFor
    process.remaining -= runFor

    // Arrivals during this slice are queued before the preempted process.
    admitArrivals()

    if (process.remaining > 0) readyQueue.push(process) // preempted: back of the queue
    else process.completion = time // finished
  }
  return timeline
}

// Adds a slice to the timeline. If the same process simply keeps the CPU (it was the
// only ready process when its quantum expired), the slice is merged with the previous
// one, because no context switch actually happened.
function recordSlice(pid, start, end, timeline) {
  const last = timeline[timeline.length - 1]
  if (last && last.pid === pid && last.end === start) last.end = end
  else timeline.push({ pid, start, end })
}

// --- Metrics -----------------------------------------------------------------

// TAT = Completion Time - Arrival Time
// WT  = Turnaround Time - Burst Time
function buildResult(processes, timeline) {
  const rows = processes.map((process) => {
    const turnaround = process.completion - process.arrival
    return {
      pid: process.pid,
      arrival: process.arrival,
      burst: process.burst,
      completion: process.completion,
      turnaround,
      waiting: turnaround - process.burst,
    }
  })

  const count = rows.length
  const sum = (field) => rows.reduce((total, row) => total + row[field], 0)
  const idleTime = timeline
    .filter((slice) => slice.pid === null)
    .reduce((total, slice) => total + (slice.end - slice.start), 0)

  return {
    timeline,
    rows,
    avgTurnaround: count > 0 ? sum('turnaround') / count : 0,
    avgWaiting: count > 0 ? sum('waiting') / count : 0,
    totalTime: timeline.length > 0 ? timeline[timeline.length - 1].end : 0,
    idleTime,
  }
}
