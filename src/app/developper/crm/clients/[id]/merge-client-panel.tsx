'use client'

import { useState, useTransition, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import { mergeClientsAction } from '@/lib/actions/clients'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { motion, AnimatePresence } from 'framer-motion'

type MergeableClient = {
  id: string
  name: string
  status: string | null
  type: string | null
  contacts: { id: string }[]
  projects: { id: string }[]
  finances: { id: string }[]
}

interface MergeClientPanelProps {
  currentClient: { id: string; name: string }
  allClients: MergeableClient[]
}

export function MergeClientPanel({ currentClient, allClients }: MergeClientPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<MergeableClient | null>(null)
  const [keepId, setKeepId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const otherClients = useMemo(
    () => allClients.filter((c) => c.id !== currentClient.id),
    [allClients, currentClient.id]
  )

  const filtered = useMemo(() => {
    if (!search.trim()) return otherClients
    const q = search.toLowerCase()
    return otherClients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.type ?? '').toLowerCase().includes(q)
    )
  }, [otherClients, search])

  const currentInList = allClients.find((c) => c.id === currentClient.id)

  function handleOpen() {
    setIsOpen(true)
    setSelected(null)
    setKeepId(null)
    setSearch('')
    setError(null)
  }

  function handleClose() {
    setIsOpen(false)
    setSelected(null)
    setKeepId(null)
    setSearch('')
    setError(null)
  }

  function handleConfirm() {
    if (!selected || !keepId) return
    const sourceId = keepId === currentClient.id ? selected.id : currentClient.id
    setError(null)

    startTransition(async () => {
      const result = await mergeClientsAction(sourceId, keepId)
      if (result.error) {
        setError(result.error)
      } else {
        handleClose()
        // Navigate to the kept client
        if (keepId === currentClient.id) {
          router.refresh()
        } else {
          router.push(`/developper/crm/clients/${keepId}`)
        }
      }
    })
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="btn-glass text-sm px-4 py-2 flex items-center gap-2 hover:bg-[rgba(99,179,237,0.1)] hover:border-[rgba(99,179,237,0.3)] transition-all"
      >
        <MaterialIcon name="merge" size={14} />
        Fusionner avec...
      </button>

      <SidePanel
        isOpen={isOpen}
        onClose={handleClose}
        title="Fusionner avec un client"
        footer={
          selected && keepId ? (
            <div className="flex items-center gap-3">
              <button
                onClick={handleConfirm}
                disabled={isPending}
                className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5 text-sm"
              >
                {isPending ? (
                  <MaterialIcon name="progress_activity" size={14} className="animate-spin" />
                ) : (
                  <MaterialIcon name="merge" size={14} />
                )}
                Confirmer la fusion
              </button>
              <button
                onClick={() => { setSelected(null); setKeepId(null) }}
                className="btn-glass px-4 py-2.5 text-sm"
              >
                Retour
              </button>
            </div>
          ) : undefined
        }
      >
        <AnimatePresence mode="wait">
          {!selected ? (
            /* Step 1: Search & Select */
            <motion.div
              key="select"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="space-y-4"
            >
              <p className="text-sm text-[var(--text-secondary)]">
                Sélectionnez le client à fusionner avec <strong>{currentClient.name}</strong>.
                Toutes les données (contacts, projets, finances) seront regroupées.
              </p>

              {/* Search */}
              <div className="relative">
                <MaterialIcon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher un client..."
                  className="glass-input w-full pl-9 pr-4 py-2.5 text-sm"
                  autoFocus
                />
              </div>

              {/* Client list */}
              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
                {filtered.length === 0 ? (
                  <p className="text-sm text-[var(--text-tertiary)] text-center py-6">
                    Aucun client trouvé
                  </p>
                ) : (
                  filtered.map((client) => (
                    <button
                      key={client.id}
                      onClick={() => { setSelected(client); setKeepId(currentClient.id) }}
                      className="w-full text-left p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-all group flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="glass rounded-lg p-2 shrink-0">
                          <MaterialIcon name="business" size={14} className="text-[var(--text-secondary)]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {client.name}
                          </p>
                          <div className="flex items-center gap-3 text-[10px] text-[var(--text-tertiary)] mt-0.5">
                            {client.type && <span>{client.type}</span>}
                            <span>{client.contacts.length} contacts</span>
                            <span>{client.projects.length} projets</span>
                          </div>
                        </div>
                      </div>
                      <MaterialIcon
                        name="arrow_forward"
                        size={14}
                        className="text-[var(--text-tertiary)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          ) : (
            /* Step 2: Confirm merge */
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="space-y-5"
            >
              {/* Warning */}
              <div className="flex items-start gap-3 p-3 rounded-lg bg-[rgba(255,159,10,0.06)] border border-[rgba(255,159,10,0.15)]">
                <MaterialIcon name="warning" size={16} className="text-[rgba(255,159,10,0.85)] shrink-0 mt-0.5" />
                <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                  La fusion est irréversible. Le client supprimé disparaîtra et toutes ses données
                  seront transférées au client conservé.
                </p>
              </div>

              {/* Merge preview */}
              <div className="space-y-3">
                <h3 className="label-muted">Aperçu de la fusion</h3>
                <div className="grid grid-cols-2 gap-3">
                  {/* Client A (current) */}
                  <div
                    onClick={() => setKeepId(currentClient.id)}
                    className={`glass-card p-4 cursor-pointer transition-all ${
                      keepId === currentClient.id
                        ? 'ring-2 ring-[rgba(52,211,153,0.6)] bg-[rgba(52,211,153,0.04)]'
                        : 'hover:bg-[var(--glass-bg-hover)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)] mb-2 truncate">{currentClient.name}</p>
                    <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="group" size={10} /> {currentInList?.contacts.length ?? 0} contacts
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="view_kanban" size={10} /> {currentInList?.projects.length ?? 0} projets
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="receipt" size={10} /> {currentInList?.finances.length ?? 0} finances
                      </div>
                    </div>
                    {keepId === currentClient.id && (
                      <span className="mt-2 inline-block text-[10px] font-medium text-[rgba(52,211,153,0.9)] bg-[rgba(52,211,153,0.1)] px-2 py-0.5 rounded-full">
                        Conservé
                      </span>
                    )}
                  </div>

                  {/* Client B (selected) */}
                  <div
                    onClick={() => setKeepId(selected.id)}
                    className={`glass-card p-4 cursor-pointer transition-all ${
                      keepId === selected.id
                        ? 'ring-2 ring-[rgba(52,211,153,0.6)] bg-[rgba(52,211,153,0.04)]'
                        : 'hover:bg-[var(--glass-bg-hover)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)] mb-2 truncate">{selected.name}</p>
                    <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="group" size={10} /> {selected.contacts.length} contacts
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="view_kanban" size={10} /> {selected.projects.length} projets
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="receipt" size={10} /> {selected.finances.length} finances
                      </div>
                    </div>
                    {keepId === selected.id && (
                      <span className="mt-2 inline-block text-[10px] font-medium text-[rgba(52,211,153,0.9)] bg-[rgba(52,211,153,0.1)] px-2 py-0.5 rounded-full">
                        Conservé
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-[var(--text-tertiary)] text-center">
                  Cliquez sur le client à conserver. L&apos;autre sera supprimé après transfert.
                </p>
              </div>

              {/* Summary */}
              {keepId && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="glass p-4 rounded-lg"
                >
                  <h3 className="label-muted mb-2">Résultat</h3>
                  <p className="text-sm text-[var(--text-primary)]">
                    <strong>{keepId === currentClient.id ? currentClient.name : selected.name}</strong> conservera son identité et recevra les données de{' '}
                    <strong>{keepId === currentClient.id ? selected.name : currentClient.name}</strong>.
                  </p>
                  <div className="mt-2 text-[11px] text-[var(--text-secondary)] space-y-0.5">
                    <p>
                      Total après fusion : {(currentInList?.contacts.length ?? 0) + selected.contacts.length} contacts,{' '}
                      {(currentInList?.projects.length ?? 0) + selected.projects.length} projets,{' '}
                      {(currentInList?.finances.length ?? 0) + selected.finances.length} finances
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Error */}
              {error && (
                <div className="p-3 rounded-lg bg-[rgba(168,56,54,0.08)] border border-[rgba(168,56,54,0.15)] text-sm text-[#a83836]">
                  {error}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </SidePanel>
    </>
  )
}
