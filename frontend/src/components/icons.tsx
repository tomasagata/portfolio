import type { ReactNode } from 'react'

// Stroke icons on a 24-unit grid. They inherit `currentColor`, so set the colour with CSS.

type IconProps = { className?: string; size?: number; strokeWidth?: number }

function Icon({
  className,
  size = 16,
  strokeWidth = 2,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const ArrowUpRight = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M7 17L17 7M8 7h9v9" />
  </Icon>
)

export const ArrowRight = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
)

export const ArrowLeft = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
)

export const Target = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="0.6" fill="currentColor" />
  </Icon>
)

export const ChatBubble = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 5h16v11H9l-5 4z" />
  </Icon>
)

export const Download = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Icon>
)

export const Close = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)

export const Expand = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </Icon>
)

export const Check = (p: IconProps) => (
  <Icon strokeWidth={2.4} {...p}>
    <path d="M5 12l5 5 9-10" />
  </Icon>
)

/** "Adjacent" marker in the fit report. */
export const Wave = (p: IconProps) => (
  <Icon strokeWidth={2.4} {...p}>
    <path d="M5 13.5c2.2-3 4.6-3 7-1.5s4.8 1.5 7-1.5" />
  </Icon>
)

/** "Gap" marker in the fit report. */
export const DashedCircle = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />
  </Icon>
)

export const LinkIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1" />
  </Icon>
)

export const Paperclip = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
  </Icon>
)

export const Degree = (p: IconProps) => (
  <Icon strokeWidth={1.8} {...p}>
    <path d="M15 12h-5" />
    <path d="M15 8h-5" />
    <path d="M19 17V5a2 2 0 0 0-2-2H4" />
    <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
  </Icon>
)

export const Award = (p: IconProps) => (
  <Icon strokeWidth={1.8} {...p}>
    <circle cx="12" cy="9" r="6" />
    <path d="M8.5 13.9L7 22l5-3 5 3-1.5-8.1" />
  </Icon>
)

export const CheckSquare = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M9 11l3 3 8-8" />
    <path d="M20 12v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1h11" />
  </Icon>
)

export const Printer = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 9V4h10v5M7 17H5v-6h14v6h-2M7 14h10v6H7z" />
  </Icon>
)
