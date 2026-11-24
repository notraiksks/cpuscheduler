import { SectionTitle } from '@/components/SectionTitle'
import { Badge } from '@/components/ui/badge'
import { Card, CardAction, CardContent, CardHeader } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { colorOf } from '@/lib/processes'

// Converts a time value into a horizontal position (percent of the whole timeline).
function percent(time, totalTime) {
  return (time / totalTime) * 100
}

// A slice is a preemption point when its process still has work left after the slice ends.
function findPreemptions(timeline, rows) {
  const completion = Object.fromEntries(rows.map((row) => [row.pid, row.completion]))
  return timeline.filter((slice) => slice.pid !== null && slice.end < completion[slice.pid])
}

function EmptyState({ message }) {
  return (
    <div className="flex h-32 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      {message}
    </div>
  )
}

export function GanttChart({ result, label, emptyMessage }) {
  return (
    <Card>
      <CardHeader>
        <SectionTitle
          number={3}
          title="Gantt Chart"
          description="Execution timeline: color-coded process slices, idle CPU time, and preemption points."
        />
        {result && (
          <CardAction>
            <Badge variant="secondary">{label}</Badge>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {result ? <Timeline result={result} /> : <EmptyState message={emptyMessage} />}
      </CardContent>
    </Card>
  )
}

function Timeline({ result }) {
  const { timeline, rows, totalTime } = result
  const preemptions = findPreemptions(timeline, rows)
  const ticks = [...new Set([0, ...timeline.map((slice) => slice.end)])]
  const pids = rows.map((row) => row.pid)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        {/* Preemption markers */}
        <div className="relative h-4">
          {preemptions.map((slice) => (
            <span
              key={`${slice.pid}-${slice.end}`}
              className="absolute -translate-x-1/2 text-[10px] font-bold text-red-600"
              style={{ left: `${percent(slice.end, totalTime)}%` }}
            >
              ▼
            </span>
          ))}
        </div>

        {/* Process and idle slices */}
        <div className="flex h-14 overflow-hidden rounded-lg border">
          {timeline.map((slice) => {
            const isIdle = slice.pid === null
            const name = isIdle ? 'Idle' : slice.pid
            return (
              <Tooltip key={`${name}-${slice.start}`}>
                <TooltipTrigger asChild>
                  <div
                    className={
                      isIdle
                        ? 'flex min-w-0 flex-col items-center justify-center border-x border-dashed border-muted-foreground/50 bg-muted text-muted-foreground'
                        : 'flex min-w-0 flex-col items-center justify-center border-r-2 border-background text-white last:border-r-0'
                    }
                    style={{
                      width: `${percent(slice.end - slice.start, totalTime)}%`,
                      background: isIdle ? undefined : colorOf(slice.pid),
                    }}
                  >
                    <span className="truncate text-[13px] font-semibold">{name}</span>
                    <span className="truncate text-[10px] opacity-85">
                      {slice.start}–{slice.end}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  {name}: {slice.start} → {slice.end} ({slice.end - slice.start} unit
                  {slice.end - slice.start === 1 ? '' : 's'})
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>

        {/* Time axis */}
        <div className="relative h-4 text-[11px] text-muted-foreground">
          {ticks.map((time) => (
            <span
              key={time}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${percent(time, totalTime)}%` }}
            >
              {time}
            </span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        {pids.map((pid) => (
          <span key={pid} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: colorOf(pid) }} />
            {pid}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm border border-dashed border-muted-foreground/60 bg-muted" />
          Idle
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-red-600">▼</span>
          Preemption point
        </span>
      </div>
    </div>
  )
}
