'use client'

import { MaterialIcon } from '@/components/ui/MaterialIcon'

export function ExternalWebsiteLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(ev) => ev.stopPropagation()}
      className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
    >
      <MaterialIcon name="open_in_new" size={13} />
    </a>
  )
}
