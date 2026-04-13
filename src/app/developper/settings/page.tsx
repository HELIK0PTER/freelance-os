import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { NotificationsForm } from './notifications-form'
import { PasswordForm } from './password-form'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="glass-card p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl glass flex items-center justify-center flex-shrink-0 mt-0.5">
          <MaterialIcon name={icon} size={15} className="text-[var(--text-secondary)]" />
        </div>
        <div>
          <h2 className="heading-section text-[14px]">{title}</h2>
          <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">{description}</p>
        </div>
      </div>
      <div className="border-t border-[rgba(0,0,0,0.04)] pt-5">{children}</div>
    </div>
  )
}

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Read notification prefs from user_metadata (set client-side via supabase.auth.updateUser)
  const notifPrefs = (user?.user_metadata?.notification_prefs as Record<string, boolean>) ?? {}

  const initialPrefs = {
    new_lead:        notifPrefs.new_lead        ?? true,
    ticket_resolved: notifPrefs.ticket_resolved ?? true,
    project_ceded:   notifPrefs.project_ceded   ?? true,
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <PageHeader title="Paramètres" subtitle="Préférences et sécurité du compte" />

      {/* Compte */}
      <Section
        icon="info"
        title="Informations du compte"
        description="Données associées à votre session"
      >
        <div className="space-y-3">
          {[
            { label: 'Email', value: user?.email ?? '—' },
            { label: 'ID utilisateur', value: user?.id ? `${user.id.slice(0, 8)}…` : '—' },
            {
              label: 'Dernière connexion',
              value: user?.last_sign_in_at
                ? new Intl.DateTimeFormat('fr-FR', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  }).format(new Date(user.last_sign_in_at))
                : '—',
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center justify-between py-2.5 border-b border-[rgba(0,0,0,0.04)] last:border-0"
            >
              <span className="label-muted">{label}</span>
              <span className="text-[13px] text-[var(--text-primary)] font-mono tabular-nums">
                {value}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* Notifications */}
      <Section
        icon="notifications"
        title="Notifications par email"
        description="Contrôlez quels événements déclenchent un email automatique"
      >
        <NotificationsForm initial={initialPrefs} />
      </Section>

      {/* Sécurité */}
      <Section
        icon="shield"
        title="Sécurité"
        description="Modifier votre mot de passe de connexion"
      >
        <PasswordForm />
      </Section>
    </div>
  )
}
