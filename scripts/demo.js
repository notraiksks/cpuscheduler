// Console demo for the scheduling engine (Progress Reports No. 2 and 3).
// Run with: npm run demo

import { simulate } from '../src/lib/scheduler.js'

// Hard-coded test set covering the edge cases asked about in the defense:
//   - first arrival at t = 2 (CPU idle from 0 to 2)
//   - P1 and P2 arrive at the same time (arrival tie)
//   - P3 and P4 have the same burst time (SJF burst tie)
//   - P5 arrives long after everything finishes (idle gap)
//   - RR: P4 arrives at t = 4, exactly when P1's first quantum ends
const PROCESSES = [
  { pid: 'P1', arrival: 2, burst: 6 },
  { pid: 'P2', arrival: 2, burst: 3 },
  { pid: 'P3', arrival: 3, burst: 2 },
  { pid: 'P4', arrival: 4, burst: 2 },
  { pid: 'P5', arrival: 20, burst: 3 },
]

// Completion times worked out by hand, used to check the engine's output.
const EXPECTED_COMPLETION = {
  FCFS: { P1: 8, P2: 11, P3: 13, P4: 15, P5: 23 },
  SJF: { P1: 15, P2: 5, P3: 7, P4: 9, P5: 23 },
  RR: { P1: 15, P2: 13, P3: 8, P4: 10, P5: 23 },
}

const QUANTUM = 2

const TITLES = {
  FCFS: 'First-Come, First-Served (Non-preemptive)',
  SJF: 'Shortest Job First (Non-preemptive)',
  RR: `Round Robin (Preemptive), time quantum = ${QUANTUM}`,
}

function printTable(headers, rows) {
  const widths = headers.map((header, i) =>
    Math.max(header.length, ...rows.map((row) => String(row[i]).length)),
  )
  const line = (cells) => '| ' + cells.map((cell, i) => String(cell).padEnd(widths[i])).join(' | ') + ' |'
  const divider = '|' + widths.map((w) => '-'.repeat(w + 2)).join('|') + '|'
  console.log(line(headers))
  console.log(divider)
  rows.forEach((row) => console.log(line(row)))
}

function printGantt(timeline) {
  const names = timeline.map((slice) => slice.pid ?? 'Idle')
  const cells = timeline.map((slice, i) => ` ${names[i]} (${slice.start}-${slice.end}) `)
  console.log('|' + cells.join('|') + '|')
}

console.log('CPU Scheduling Simulator - Backend Test (Group 7)')
console.log('\nInput processes:')
printTable(
  ['PID', 'Arrival', 'Burst'],
  PROCESSES.map((p) => [p.pid, p.arrival, p.burst]),
)

for (const algorithm of ['FCFS', 'SJF', 'RR']) {
  const result = simulate(PROCESSES, algorithm, QUANTUM)

  console.log(`\n=== ${TITLES[algorithm]} ===`)
  console.log('\nGantt chart:')
  printGantt(result.timeline)

  console.log('\nResults:')
  printTable(
    ['PID', 'AT', 'BT', 'CT', 'TAT', 'WT'],
    result.rows.map((r) => [r.pid, r.arrival, r.burst, r.completion, r.turnaround, r.waiting]),
  )
  console.log(`Average Turnaround Time: ${result.avgTurnaround.toFixed(2)}`)
  console.log(`Average Waiting Time:    ${result.avgWaiting.toFixed(2)}`)
  console.log(`Total Time: ${result.totalTime} (idle: ${result.idleTime})`)

  const mismatches = result.rows.filter(
    (row) => row.completion !== EXPECTED_COMPLETION[algorithm][row.pid],
  )
  console.log(
    mismatches.length === 0
      ? 'Check: all completion times match the hand-computed values. PASS'
      : `Check: FAIL for ${mismatches.map((row) => row.pid).join(', ')}`,
  )
}
