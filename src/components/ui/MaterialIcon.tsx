import { CSSProperties } from 'react'

interface MaterialIconProps {
  /** Material Symbols icon name (e.g. "dashboard", "settings", "close") */
  name: string
  /** Icon size in pixels — matches the old Lucide `size` prop */
  size?: number
  className?: string
  /** Additional inline styles (e.g. color) */
  style?: CSSProperties
  /** Use filled variant (FILL 1) */
  fill?: boolean
  /** Font weight (100-700). Default 400 matches Lucide strokeWidth ~1.8 */
  weight?: number
}

export function MaterialIcon({
  name,
  size = 20,
  className = '',
  style,
  fill = false,
  weight = 400,
}: MaterialIconProps) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={{
        fontSize: size,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' 24`,
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        ...style,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
