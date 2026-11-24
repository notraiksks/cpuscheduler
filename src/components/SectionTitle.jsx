import { CardDescription, CardTitle } from '@/components/ui/card'

// Numbered card heading used by every dashboard section (matches the wireframe).
export function SectionTitle({ number, title, description }) {
  return (
    <div className="flex flex-col gap-1">
      <CardTitle className="flex items-center gap-2 text-base font-semibold">
        <span className="flex size-5.5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
          {number}
        </span>
        {title}
      </CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
    </div>
  )
}
