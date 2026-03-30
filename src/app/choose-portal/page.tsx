import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ChooserCards } from './chooser-cards'

export default async function ChoosePortalPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Vérifier le rôle
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin' || profile?.role === 'dev'

  // Vérifier si l'utilisateur a un contact lié (accès portail)
  const { data: contact } = await supabase
    .from('contacts')
    .select('id')
    .or(`user_id.eq.${user.id},email.eq.${user.email ?? ''}`)
    .limit(1)
    .maybeSingle()

  const hasContact = contact !== null

  // Redirection automatique si un seul rôle
  if (isAdmin && !hasContact) redirect('/developper/dashboard')
  if (!isAdmin) redirect('/portal')

  // Admin + Contact → afficher le choix
  return <ChooserCards />
}
