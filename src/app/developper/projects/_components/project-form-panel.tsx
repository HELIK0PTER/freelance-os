'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createProjectAction, updateProjectAction } from '@/lib/actions/projects'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface ProjectData {
  id: string
  name: string
  client_id: string | null
  status: string | null
  budget: number | null
  billing_type: string | null
  bucket: string | null
  is_saas: boolean | null
  mvp_date: string | null
  mep_date: string | null
}

interface ProjectFormPanelProps {
  defaultBucket?: 'ideas' | 'active' | 'archived'
  project?: ProjectData
  isOpen?: boolean
  onClose?: () => void
}

export function ProjectFormPanel({ defaultBucket, project, isOpen, onClose }: ProjectFormPanelProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const isEditing = !!project
  const open = isEditing ? (isOpen ?? false) : internalOpen
  const handleClose = isEditing ? (onClose ?? (() => {})) : () => setInternalOpen(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = isEditing
      ? await updateProjectAction(project.id, formData)
      : await createProjectAction(formData)
    if ('error' in result && result.error) {
      setError(typeof result.error === 'string' ? result.error : isEditing ? 'Erreur lors de la modification' : 'Erreur lors de la création')
    } else {
      handleClose()
      router.refresh()
    }
  }

  return (
    <>
      {!isEditing && (
        <button onClick={() => setInternalOpen(true)} className="btn-glass px-4 py-2 flex items-center gap-2 group">
          <MaterialIcon name="add" size={16} className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
          <span>Nouveau Projet</span>
        </button>
      )}

      <SidePanel
        isOpen={open}
        onClose={handleClose}
        title={isEditing ? 'Modifier le projet' : 'Nouveau projet'}
        error={error}
        formId="project-form"
        submitLabel={isEditing ? 'Enregistrer' : 'Créer le projet'}
      >
        <form id="project-form" key={project?.id ?? 'create'} onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Nom du projet *</label>
            <input name="name" required className="glass-input" placeholder="Ex: Refonte Site E-commerce" defaultValue={project?.name ?? ''} />
          </div>

          <div>
            <label className="label-muted block mb-1.5">Client associé (Optionnel)</label>
            <input name="client_id" className="glass-input" placeholder="L'ID du client (à venir : liste déroulante)" defaultValue={project?.client_id ?? ''} />
            <p className="text-[10px] opacity-60 mt-1">Laissez vide pour un projet personnel.</p>
          </div>

          <div>
            <label className="label-muted block mb-1.5">Statut</label>
            <Select name="status" defaultValue={project?.status ?? 'Pourparlers'}>
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                <SelectItem value="Pourparlers">Pourparlers</SelectItem>
                <SelectItem value="En cours">En cours</SelectItem>
                <SelectItem value="En attente">En attente / Bloqué</SelectItem>
                <SelectItem value="Terminé">Terminé</SelectItem>
                <SelectItem value="Annulé">Annulé</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-muted block mb-1.5">Budget (€)</label>
              <input name="budget" type="number" step="0.01" className="glass-input" placeholder="Ex: 5000" defaultValue={project?.budget?.toString() ?? ''} />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Facturation</label>
              <Select name="billing_type" defaultValue={project?.billing_type ?? 'Forfait'}>
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Typologie" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="Forfait">Forfait</SelectItem>
                  <SelectItem value="TJM / Régie">TJM / Régie</SelectItem>
                  <SelectItem value="Abonnement">Abonnement / Récurrent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-muted block mb-1.5">Bucket</label>
              <Select name="bucket" defaultValue={project?.bucket ?? defaultBucket ?? 'active'}>
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Bucket..." />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="ideas">Idées / R&D</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="archived">Archivé</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1.5">Mode SaaS</label>
              <Select name="is_saas" defaultValue={project?.is_saas ? 'true' : 'false'}>
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="SaaS ?" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="false">Non</SelectItem>
                  <SelectItem value="true">Oui — quota 5 tickets</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-muted block mb-1.5">Date MVP</label>
              <input name="mvp_date" type="date" className="glass-input" defaultValue={project?.mvp_date ?? ''} />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Date MEP finale</label>
              <input name="mep_date" type="date" className="glass-input" defaultValue={project?.mep_date ?? ''} />
            </div>
          </div>
        </form>
      </SidePanel>
    </>
  )
}
