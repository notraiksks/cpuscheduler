export function Header() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            CPU
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">CPU Scheduling Simulator</h1>
            <p className="text-xs text-muted-foreground">
              CS 3104N Operating Systems · Final Term Project
            </p>
          </div>
        </div>
        <div className="hidden text-right text-xs text-muted-foreground sm:block">
          <p className="font-semibold text-foreground">Group 7</p>
          <p>Raiken Lee Ladrera · Justin Rowdan Ramo</p>
        </div>
      </div>
    </header>
  )
}
