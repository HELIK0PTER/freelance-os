import { Inbox } from 'lucide-react'

export function EmptyState({ message = 'Aucun élément trouvé' }: { message?: string }) {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
      <Inbox size={40} className="text-[var(--text-tertiary)] mb-3" strokeWidth={1.2} />
      <p className="text-[var(--text-secondary)]">{message}</p>
    </div>
  )
}
