// Accuracy and edge-case checks for the scheduling engine (Progress Report No. 4).
// Run with: npm run check
//
// Part 1 compares the engine with completion times we worked out by hand.
// Part 2 runs many random process sets and checks rules that must always hold.

import { simulate } from '../src/lib/scheduler.js'

const ALGORITHMS = ['FCFS', 'SJF', 'RR']
let failures = 0

function report(ok, message) {
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${message}`)
}

// Builds [{ pid, arrival, burst }] from [[arrival, burst], ...] in table order.
function processSet(pairs) {
  return pairs.map(([arrival, burst], i) => ({ pid: `P${i + 1}`, arrival, burst }))
}

// --- Part 1: hand-computed cases ----------------------------------------------

const CASES = [
  {
    name: 'Idle gap: P1 finishes at 5, P2 arrives at 10',
    processes: processSet([[0, 5], [10, 3]]),
    quantum: 2,
    expected: { FCFS: [5, 13], SJF: [5, 13], RR: [5, 13] },
  },
  {
    name: 'Out-of-order arrivals in the table (P2 arrives first)',
    processes: processSet([[6, 2], [0, 3], [3, 4]]),
    quantum: 2,
    expected: { FCFS: [9, 3, 7], SJF: [9, 3, 7], RR: [9, 3, 7] },
  },
  {
    name: 'All arrive at 0 with equal bursts (lower PID wins the tie)',
    processes: processSet([[0, 2], [0, 2], [0, 2]]),
    quantum: 1,
    expected: { FCFS: [2, 4, 6], SJF: [2, 4, 6], RR: [4, 5, 6] },
  },
  {
    name: 'Single process that arrives late (CPU idle from 0 to 4)',
    processes: processSet([[4, 3]]),
    quantum: 2,
    expected: { FCFS: [7], SJF: [7], RR: [7] },
  },
  {
    name: 'SJF picks the shortest job, not the first one',
    processes: processSet([[0, 7], [1, 4], [2, 1], [3, 4]]),
    quantum: 3,
    expected: { FCFS: [7, 11, 12, 16], SJF: [7, 12, 8, 16], RR: [16, 14, 7, 15] },
  },
  {
    name: 'RR with a quantum larger than every burst behaves like FCFS',
    processes: processSet([[2, 6], [2, 3], [3, 2], [4, 2], [20, 3]]),
    quantum: 10,
    expected: { FCFS: [8, 11, 13, 15, 23], SJF: [15, 5, 7, 9, 23], RR: [8, 11, 13, 15, 23] },
  },
]

console.log('Part 1: manually computed completion times\n')
for (const testCase of CASES) {
  console.log(testCase.name)
  for (const algorithm of ALGORITHMS) {
    const result = simulate(testCase.processes, algorithm, testCase.quantum)
    const actual = result.rows.map((row) => row.completion)
    const ok = actual.join() === testCase.expected[algorithm].join()
    const label = algorithm === 'RR' ? `RR (q = ${testCase.quantum})` : algorithm
    report(ok, `${label.padEnd(10)} CT = [${actual.join(', ')}]`)
  }
  console.log()
}

// --- Part 2: rules that must hold for any input --------------------------------

// Returns a list of broken rules (empty when the result is consistent).
function checkInvariants(processes, result) {
  const problems = []
  const { timeline, rows } = result

  // The timeline starts at 0 and has no gaps or overlaps.
  let clock = 0
  for (const slice of timeline) {
    if (slice.start !== clock) problems.push(`gap or overlap at t = ${clock}`)
    if (slice.end <= slice.start) problems.push(`empty slice at t = ${slice.start}`)
    clock = slice.end
  }

  for (const process of processes) {
    const row = rows.find((r) => r.pid === process.pid)
    const slices = timeline.filter((slice) => slice.pid === process.pid)
    const cpuTime = slices.reduce((total, slice) => total + slice.end - slice.start, 0)

    if (cpuTime !== process.burst) problems.push(`${process.pid} ran ${cpuTime}, burst is ${process.burst}`)
    if (slices.some((slice) => slice.start < process.arrival)) problems.push(`${process.pid} ran before it arrived`)
    if (row.completion !== slices[slices.length - 1].end) problems.push(`${process.pid} completion time is wrong`)
    if (row.turnaround !== row.completion - row.arrival) problems.push(`${process.pid} TAT is wrong`)
    if (row.waiting !== row.turnaround - row.burst) problems.push(`${process.pid} WT is wrong`)
    if (row.waiting < 0) problems.push(`${process.pid} has negative waiting time`)
  }

  // The CPU is only idle when no process has arrived and still needs work.
  for (const slice of timeline.filter((s) => s.pid === null)) {
    const waiting = processes.some((p) => p.arrival <= slice.start && rows.find((r) => r.pid === p.pid).completion > slice.start)
    if (waiting) problems.push(`CPU idle at t = ${slice.start} while a process was ready`)
  }

  // Averages match the per-process values.
  const average = (field) => rows.reduce((total, row) => total + row[field], 0) / rows.length
  if (Math.abs(result.avgTurnaround - average('turnaround')) > 1e-9) problems.push('average TAT is wrong')
  if (Math.abs(result.avgWaiting - average('waiting')) > 1e-9) problems.push('average WT is wrong')

  return problems
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const RANDOM_RUNS = 2000
console.log(`Part 2: ${RANDOM_RUNS} random process sets per algorithm (1-10 processes, AT 0-30, BT 1-10, q 1-5)\n`)
for (const algorithm of ALGORITHMS) {
  let broken = 0
  let firstProblem = ''
  for (let run = 0; run < RANDOM_RUNS; run++) {
    const count = randomInt(1, 10)
    const processes = processSet(Array.from({ length: count }, () => [randomInt(0, 30), randomInt(1, 10)]))
    const quantum = randomInt(1, 5)
    const problems = checkInvariants(processes, simulate(processes, algorithm, quantum))
    if (problems.length > 0) {
      broken++
      if (!firstProblem) firstProblem = `${problems[0]} for ${JSON.stringify(processes)}, q = ${quantum}`
    }
  }
  report(broken === 0, `${algorithm.padEnd(4)} ${RANDOM_RUNS - broken}/${RANDOM_RUNS} runs consistent${firstProblem ? ` (first problem: ${firstProblem})` : ''}`)
}

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`)
process.exitCode = failures === 0 ? 0 : 1
