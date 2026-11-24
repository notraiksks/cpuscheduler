import { Plus, RotateCcw, Shuffle, X } from 'lucide-react'

import { SectionTitle } from '@/components/SectionTitle'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MAX_PROCESSES, colorOf, pidOf } from '@/lib/processes'

function NumberField({ value, error, onChange, onEnter, label }) {
  return (
    <div className="flex flex-col gap-1">
      <Input
        inputMode="numeric"
        aria-label={label}
        aria-invalid={Boolean(error)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && onEnter()}
        className="w-28"
      />
      {error && <span className="text-[11px] text-destructive">{error}</span>}
    </div>
  )
}

export function ProcessTable({
  processes,
  errors,
  onChange,
  onAdd,
  onRemove,
  onRandom,
  onReset,
  onSubmit,
}) {
  return (
    <Card className="flex-1">
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          number={1}
          title="Process Input Table"
          description={`Enter Arrival Time and CPU Burst Time. Whole numbers only (arrival ≥ 0, burst ≥ 1). Up to ${MAX_PROCESSES} processes.`}
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={onAdd} disabled={processes.length >= MAX_PROCESSES}>
            <Plus /> Add Process
          </Button>
          <Button variant="outline" onClick={onRandom}>
            <Shuffle /> Random
          </Button>
          <Button variant="outline" onClick={onReset}>
            <RotateCcw /> Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">Process ID</TableHead>
              <TableHead>Arrival Time</TableHead>
              <TableHead>Burst Time</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {processes.map((process, index) => {
              const pid = pidOf(index)
              return (
                <TableRow key={process.key} className="align-top">
                  <TableCell className="pt-4">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="size-2.5 rounded-sm" style={{ background: colorOf(pid) }} />
                      {pid}
                    </span>
                  </TableCell>
                  <TableCell>
                    <NumberField
                      label={`${pid} arrival time`}
                      value={process.arrival}
                      error={errors[index].arrival}
                      onChange={(value) => onChange(index, 'arrival', value)}
                      onEnter={onSubmit}
                    />
                  </TableCell>
                  <TableCell>
                    <NumberField
                      label={`${pid} burst time`}
                      value={process.burst}
                      error={errors[index].burst}
                      onChange={(value) => onChange(index, 'burst', value)}
                      onEnter={onSubmit}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${pid}`}
                      onClick={() => onRemove(index)}
                      className="text-muted-foreground"
                    >
                      <X />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
            {processes.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                  No processes yet. Click “Add Process” or “Random” to start.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
