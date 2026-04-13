"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MaterialIcon } from "@/components/ui/MaterialIcon"
import { toast } from "sonner"

export function AuthButton() {
  const router = useRouter()
  const supabase = createClient()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user && user.email) {
          setUserEmail(user.email)
        }
      } catch (error) {
        console.error("Error fetching user:", error)
      } finally {
        setLoading(false)
      }
    }
    getUser()
  }, [])

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      toast.success("Déconnexion réussie")
      router.push("/login")
      router.refresh()
    } catch (error) {
      toast.error("Erreur lors de la déconnexion")
      console.error(error)
    }
  }

  // Obtenir les initiales
  const getInitials = () => {
    if (!userEmail) return "FR"
    return userEmail.substring(0, 2).toUpperCase()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-2.5 px-2 py-2 rounded-md hover:bg-[rgba(255,255,255,0.03)] transition-colors focus:outline-none focus:ring-1 focus:ring-[var(--border-strong)]">
          <div className="w-8 h-8 rounded-full glass flex flex-shrink-0 items-center justify-center text-xs font-medium text-[var(--text-secondary)]">
            {getInitials()}
          </div>
          <div className="flex flex-col items-start overflow-hidden">
            <span className="text-[13px] text-[var(--text-primary)] font-medium leading-tight truncate w-full text-left">
              {loading ? "Chargement..." : userEmail || "Freelancer"}
            </span>
            <span className="label-muted text-[10px]">Admin</span>
          </div>
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent
        align="start"
        side="top"
        sideOffset={8}
        className="w-[200px] glass-strong border border-[var(--glass-border)] text-[var(--text-primary)] shadow-lg"
      >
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
