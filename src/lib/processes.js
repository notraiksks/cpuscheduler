// Helpers for the process input table: colors, row creation, random data, validation.

export const MAX_PROCESSES = 10
export const MAX_TIME_VALUE = 100

// One color per process slot (P1 = index 0, P2 = index 1, ...).
export const PROCESS_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#f43f5e', // rose
  '#06b6d4', // cyan
  '#f97316', // orange
  '#84cc16', // lime
  '#ec4899', // pink
  '#14b8a6', // teal
]

export const ALGORITHMS = [
  {
    value: 'FCFS',
    label: 'FCFS (Non-preemptive)',
    summary: 'Runs processes in the order they arrive. Each one keeps the CPU until it finishes.',
  },
  {
    value: 'SJF',
    label: 'SJF (Non-preemptive)',
    summary:
      'When the CPU is free, picks the arrived process with the shortest burst time. It then runs to completion.',
  },
  {
    value: 'RR',
    label: 'Round Robin (Preemptive)',
    summary:
      'Each process runs for at most one time quantum, then goes to the back of the ready queue if it still has work left.',
  },
]

// Process IDs follow table order: row 0 is P1, row 1 is P2, ...
export function pidOf(index) {
  return `P${index + 1}`
}

export function colorOf(pid) {
  const index = Number(pid.slice(1)) - 1
  return PROCESS_COLORS[index % PROCESS_COLORS.length]
}

// `key` is only for React list rendering; it never changes when rows are deleted.
let nextKey = 1
export function createProcess(arrival = '', burst = '') {
  return { key: nextKey++, arrival: String(arrival), burst: String(burst) }
}

export const SAMPLE_PROCESSES = [
  [0, 5],
  [1, 3],
  [2, 1],
  [12, 2],
]

export function sampleProcesses() {
  return SAMPLE_PROCESSES.map(([arrival, burst]) => createProcess(arrival, burst))
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function randomProcesses(count = 5) {
  return Array.from({ length: count }, () =>
    createProcess(randomInt(0, 10), randomInt(1, 10)),
  )
}

// Returns an error message, or null if the value is valid.
export function validateInteger(value, min) {
  if (value.trim() === '') return 'Required'
  if (!/^\d+$/.test(value.trim())) return `Must be a whole number ≥ ${min}`
  const number = Number(value)
  if (number < min) return `Must be a whole number ≥ ${min}`
  if (number > MAX_TIME_VALUE) return `Must be ≤ ${MAX_TIME_VALUE}`
  return null
}

export function validateProcess(process) {
  return {
    arrival: validateInteger(process.arrival, 0),
    burst: validateInteger(process.burst, 1),
  }
}

// Converts the table rows (strings) into the numeric input the scheduler expects.
export function toSchedulerInput(processes) {
  return processes.map((process, index) => ({
    pid: pidOf(index),
    arrival: Number(process.arrival),
    burst: Number(process.burst),
  }))
}
