export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}

export function SectionHeading({ title }: { title: string }) {
  return (
    <div className="mx-auto mb-8 flex max-w-3xl flex-col gap-2 border-b border-border pb-4 text-center">
      <h2 className="text-balance text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h2>
    </div>
  )
}
