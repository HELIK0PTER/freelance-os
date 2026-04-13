import { MaterialIcon } from '@/components/ui/MaterialIcon'

export function EmptyState({ message = 'Aucun élément trouvé' }: { message?: string }) {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
      <MaterialIcon name="inbox" size={40} className="text-[var(--text-tertiary)] mb-3" />
      <p className="text-[var(--text-secondary)]">{message}</p>
    </div>
  )
}
