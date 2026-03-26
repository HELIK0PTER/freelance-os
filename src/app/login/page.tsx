'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) throw error
      
      toast.success('Connexion réussie')
      router.push('/dashboard')
      router.refresh()
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de la connexion')
    } finally {
      setLoading(false)
    }
  }

  const handleAdminDevLogin = async () => {
    setLoading(true)
    try {
      // Pour ce bypass en mode dev, vous devez créer un utilisateur 
      // admin@freelance-os.local (mot de passe: admin) dans l'interface Auth Supabase.
      const { error } = await supabase.auth.signInWithPassword({
        email: 'admin@freelance-os.local',
        password: 'admin', 
      })
      
      if (error) throw error
      
      toast.success('Connecté en tant qu\'administrateur (Dev)')
      router.push('/dashboard')
      router.refresh()
    } catch (error: unknown) {
      toast.error("Vérifiez que le profil admin existe. Avez-vous lancé 'pnpm db:reset' ?")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg border-muted">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">Connexion</CardTitle>
          <CardDescription>
            Entrez vos identifiants pour accéder à votre espace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@exemple.com" 
                  className="pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2 text-left">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="password" 
                  type="password" 
                  className="pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
          
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex flex-col items-center justify-center gap-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
                  Zone de développement
                </p>
                <Button 
                  variant="outline" 
                  className="w-full border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-600 dark:hover:bg-red-950/30 flex items-center justify-center gap-2 transition-colors" 
                  onClick={handleAdminDevLogin}
                  disabled={loading}
                >
                  <ShieldAlert className="h-4 w-4" />
                  Connexion Admin (Dev Bypass)
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
