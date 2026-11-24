import { useState } from 'react'

import { AlgorithmSettings } from '@/components/AlgorithmSettings'
import { GanttChart } from '@/components/GanttChart'
import { Header } from '@/components/Header'
import { MetricsPanel } from '@/components/MetricsPanel'
import { ProcessTable } from '@/components/ProcessTable'
import {
  ALGORITHMS,
  MAX_PROCESSES,
  createProcess,
  randomProcesses,
  sampleProcesses,
  toSchedulerInput,
  validateInteger,
  validateProcess,
} from '@/lib/processes'
import { simulate } from '@/lib/scheduler'

const DEFAULT_ALGORITHM = 'FCFS'
const DEFAULT_QUANTUM = '2'

function App() {
  const [processes, setProcesses] = useState(sampleProcesses)
  const [algorithm, setAlgorithm] = useState(DEFAULT_ALGORITHM)
  const [quantum, setQuantum] = useState(DEFAULT_QUANTUM)
  const [result, setResult] = useState(null)
  const [simulationError, setSimulationError] = useState(null)
  const [resultLabel, setResultLabel] = useState('')

  // Validation is recomputed on every render, so errors always match the current inputs.
  const errors = processes.map(validateProcess)
  const quantumError = algorithm === 'RR' ? validateInteger(quantum, 1) : null
  const hasErrors = quantumError !== null || errors.some((e) => e.arrival || e.burst)
  const canSimulate = processes.length > 0 && !hasErrors

  // Any change to the inputs makes the previous result outdated, so clear it.
  function clearResult() {
    setResult(null)
    setSimulationError(null)
  }

  function updateProcess(index, field, value) {
    setProcesses((current) =>
      current.map((process, i) => (i === index ? { ...process, [field]: value } : process)),
    )
    clearResult()
  }

  function addProcess() {
    if (processes.length >= MAX_PROCESSES) return
    setProcesses((current) => [...current, createProcess()])
    clearResult()
  }

  function removeProcess(index) {
    setProcesses((current) => current.filter((_, i) => i !== index))
    clearResult()
  }

  function randomize() {
    setProcesses(randomProcesses())
    clearResult()
  }

  function reset() {
    setProcesses(sampleProcesses())
    setAlgorithm(DEFAULT_ALGORITHM)
    setQuantum(DEFAULT_QUANTUM)
    clearResult()
  }

  function changeAlgorithm(value) {
    setAlgorithm(value)
    clearResult()
  }

  function changeQuantum(value) {
    setQuantum(value)
    clearResult()
  }

  function runSimulation() {
    if (!canSimulate) return
    const label = ALGORITHMS.find((option) => option.value === algorithm).label
    try {
      setResult(simulate(toSchedulerInput(processes), algorithm, Number(quantum)))
      setResultLabel(algorithm === 'RR' ? `Round Robin · q = ${quantum}` : label)
      setSimulationError(null)
    } catch (error) {
      setResult(null)
      setSimulationError(error.message)
    }
  }

  const emptyMessage = simulationError ?? 'Click “Simulate” to generate the results.'

  return (
    <div className="min-h-screen bg-muted/60">
      <Header />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          <ProcessTable
            processes={processes}
            errors={errors}
            onChange={updateProcess}
            onAdd={addProcess}
            onRemove={removeProcess}
            onRandom={randomize}
            onReset={reset}
            onSubmit={runSimulation}
          />
          <AlgorithmSettings
            algorithm={algorithm}
            quantum={quantum}
            quantumError={quantumError}
            canSimulate={canSimulate}
            onAlgorithmChange={changeAlgorithm}
            onQuantumChange={changeQuantum}
            onSimulate={runSimulation}
          />
        </div>
        <GanttChart result={result} label={resultLabel} emptyMessage={emptyMessage} />
        <MetricsPanel result={result} emptyMessage={emptyMessage} />
      </main>
    </div>
  )
}

export default App
