'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { ProjectFormPanel, type ProjectData } from '../_components/project-form-panel'

interface ProjectEditButtonProps {
  project: ProjectData
}

export function ProjectEditButton({ project }: ProjectEditButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="btn-glass px-3 py-1.5 flex items-center gap-2 text-xs group"
        title="Modifier le projet"
      >
        <MaterialIcon name="edit" size={12} className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
        <span>Modifier</span>
      </button>

      <ProjectFormPanel
        project={project}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}
