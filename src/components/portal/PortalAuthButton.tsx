'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { toast } from 'sonner'

export function PortalAuthButton() {
  const router = useRouter()
  const supabase = createClient()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setUserEmail(user.email)
      setLoading(false)
    })
  }, [])

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      toast.error('Erreur lors de la déconnexion')
      return
    }
    toast.success('Déconnexion réussie')
    router.push('/login')
    router.refresh()
  }

  // Pas de compte → ne rien afficher
  if (!loading && !userEmail) return null

  const initials = userEmail ? userEmail.substring(0, 2).toUpperCase() : 'CL'

  if (loading) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[rgba(0,0,0,0.04)] transition-colors focus:outline-none focus:ring-1 focus:ring-[var(--glass-border-strong)]">
          <div className="w-7 h-7 rounded-full glass flex items-center justify-center text-[11px] font-medium text-[var(--text-secondary)]">
            {initials}
          </div>
          <div className="hidden sm:flex flex-col items-start">
            <span className="text-[12px] text-[var(--text-primary)] font-medium leading-tight max-w-[140px] truncate">
              {loading ? '…' : (userEmail ?? 'Client')}
            </span>
            <span className="text-[10px] text-[var(--text-tertiary)]">Client</span>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[200px] bg-[var(--surface-base)] border-[var(--glass-border)] text-[var(--text-primary)] shadow-lg"
      >
        <DropdownMenuLabel className="font-medium text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">
          Mon Compte
        </DropdownMenuLabel>

        <DropdownMenuItem
          className="cursor-pointer gap-2 py-2 focus:bg-[rgba(0,0,0,0.04)] focus:text-[var(--text-primary)] transition-colors rounded-sm"
          onClick={() => router.push('/portal/profile')}
        >
          <MaterialIcon name="person" size={16} className="text-[var(--text-secondary)]" />
          <span>Mon profil</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-[var(--glass-border)] my-1" />

        <DropdownMenuItem
          className="cursor-pointer gap-2 py-2 text-red-500 focus:bg-red-500/10 focus:text-red-500 transition-colors rounded-sm"
          onClick={handleSignOut}
        >
          <MaterialIcon name="logout" size={16} />
          <span>Déconnexion</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
