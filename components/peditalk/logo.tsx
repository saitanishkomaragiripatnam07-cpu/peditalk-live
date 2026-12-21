import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-9 shrink-0', className)}
      aria-hidden="true"
    >
      <rect width="512" height="512" rx="120" fill="#059669" />
      <rect x="16" y="16" width="480" height="480" rx="106" stroke="#34D399" strokeOpacity="0.35" strokeWidth="4" />
      <path
        d="M136 168C136 141.49 157.49 120 184 120H328C354.51 120 376 141.49 376 168V280C376 306.51 354.51 328 328 328H236L176 384V328H184C157.49 328 136 306.51 136 280V168Z"
        fill="#FAF8F5"
      />
      <path
        d="M178 228H214L234 184L266 268L288 214H334"
        stroke="#059669"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="348" cy="156" r="18" fill="#F97316" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">
        Pedi<span className="text-primary">Talk</span>
      </span>
    </span>
  )
}
