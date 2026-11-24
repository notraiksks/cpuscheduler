import { Play } from 'lucide-react'

import { SectionTitle } from '@/components/SectionTitle'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ALGORITHMS } from '@/lib/processes'

export function AlgorithmSettings({
  algorithm,
  quantum,
  quantumError,
  canSimulate,
  onAlgorithmChange,
  onQuantumChange,
  onSimulate,
}) {
  const selected = ALGORITHMS.find((option) => option.value === algorithm)

  return (
    <Card className="w-full lg:w-90 lg:shrink-0">
      <CardHeader>
        <SectionTitle
          number={2}
          title="Algorithm Settings"
          description="Choose a scheduling algorithm, then simulate."
        />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="algorithm">Algorithm</Label>
          <Select value={algorithm} onValueChange={onAlgorithmChange}>
            <SelectTrigger id="algorithm" className="h-9 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALGORITHMS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs leading-relaxed text-muted-foreground">{selected.summary}</p>
        </div>

        {algorithm === 'RR' && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="quantum">Time Quantum</Label>
            <Input
              id="quantum"
              inputMode="numeric"
              aria-invalid={Boolean(quantumError)}
              value={quantum}
              onChange={(event) => onQuantumChange(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && onSimulate()}
            />
            {quantumError && <span className="text-[11px] text-destructive">{quantumError}</span>}
          </div>
        )}

        <div className="rounded-lg bg-muted p-3 text-[11px] leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Tie-breaking:</span> equal arrival → lower
          PID first. SJF equal burst → earlier arrival, then lower PID. RR: new arrivals enter the
          queue before the preempted process.
        </div>

        <div className="mt-auto flex flex-col gap-2">
          <Button className="h-10" onClick={onSimulate} disabled={!canSimulate}>
            <Play /> Simulate
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            {canSimulate ? 'Tip: press Enter in any field to simulate.' : 'Fix the highlighted fields to enable Simulate.'}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
