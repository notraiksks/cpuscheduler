import { SectionTitle } from '@/components/SectionTitle'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { colorOf } from '@/lib/processes'

function format(value) {
  return value.toFixed(2)
}

function Stat({ label, value, detail }) {
  return (
    <div className="flex-1 rounded-lg border px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground">{detail}</p>
    </div>
  )
}

export function MetricsPanel({ result, emptyMessage }) {
  return (
    <Card>
      <CardHeader>
        <SectionTitle
          number={4}
          title="Performance Metrics"
          description="TAT = Completion Time − Arrival Time · WT = Turnaround Time − Burst Time"
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {result ? (
          <Metrics result={result} />
        ) : (
          <div className="flex h-24 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Metrics({ result }) {
  const { rows, avgTurnaround, avgWaiting, totalTime, idleTime } = result
  const totalTurnaround = rows.reduce((sum, row) => sum + row.turnaround, 0)
  const totalWaiting = rows.reduce((sum, row) => sum + row.waiting, 0)

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Stat
          label="Average Turnaround Time"
          value={format(avgTurnaround)}
          detail={`${totalTurnaround} / ${rows.length} processes`}
        />
        <Stat
          label="Average Waiting Time"
          value={format(avgWaiting)}
          detail={`${totalWaiting} / ${rows.length} processes`}
        />
        <Stat
          label="Total Time"
          value={totalTime}
          detail={`including ${idleTime} unit${idleTime === 1 ? '' : 's'} idle`}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Process ID</TableHead>
            <TableHead>Arrival Time (AT)</TableHead>
            <TableHead>Burst Time (BT)</TableHead>
            <TableHead>Completion Time (CT)</TableHead>
            <TableHead>Turnaround Time (TAT)</TableHead>
            <TableHead>Waiting Time (WT)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="tabular-nums">
          {rows.map((row) => (
            <TableRow key={row.pid}>
              <TableCell>
                <span className="flex items-center gap-2 font-medium">
                  <span className="size-2.5 rounded-sm" style={{ background: colorOf(row.pid) }} />
                  {row.pid}
                </span>
              </TableCell>
              <TableCell>{row.arrival}</TableCell>
              <TableCell>{row.burst}</TableCell>
              <TableCell>{row.completion}</TableCell>
              <TableCell>{row.turnaround}</TableCell>
              <TableCell>{row.waiting}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter className="tabular-nums">
          <TableRow>
            <TableCell colSpan={4} className="font-semibold">
              Average
            </TableCell>
            <TableCell className="font-semibold">{format(avgTurnaround)}</TableCell>
            <TableCell className="font-semibold">{format(avgWaiting)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  )
}
