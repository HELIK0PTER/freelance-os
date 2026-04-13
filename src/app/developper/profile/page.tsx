import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { getProfile, getProfileStats } from '@/lib/actions/profile'
import { ProfileForm } from './profile-form'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
  }).format(new Date(date))
}

function getInitials(name: string | null, email: string | null): string {
  if (name) {
    const parts = name.trim().split(' ')
    return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
  }
  return email?.substring(0, 2).toUpperCase() ?? 'FR'
}

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const [profile, stats] = await Promise.all([getProfile(), getProfileStats()])

  const initials = getInitials(profile?.full_name ?? null, user?.email ?? null)

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <PageHeader title="Mon profil" subtitle="Informations personnelles et statistiques" />

      {/* Avatar + identité */}
      <div className="glass-card p-6 flex items-center gap-6">
        {profile?.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatar_url}
            alt="Avatar"
            className="w-20 h-20 rounded-full object-cover border-2 border-[var(--glass-border)]"
          />
        ) : (
          <div
            className="w-20 h-20 rounded-full glass flex items-center justify-center text-2xl font-semibold text-[var(--text-secondary)] flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, rgba(99,179,237,0.2) 0%, rgba(167,139,250,0.15) 100%)',
            }}
          >
            {initials}
          </div>
        )}

        <div className="space-y-1 min-w-0">
          <h2 className="heading-display text-[20px] truncate">
            {profile?.full_name ?? user?.email ?? 'Freelancer'}
          </h2>
          <p className="text-[var(--text-secondary)] text-[13px]">{user?.email}</p>
          <div className="flex items-center gap-2 pt-1">
            <span
              className="badge-glass text-[10px] flex items-center gap-1.5 px-2.5 py-1"
              style={{
                background: profile?.role === 'admin'
                  ? 'rgba(167,139,250,0.12)'
                  : 'rgba(255,255,255,0.08)',
              }}
            >
              <MaterialIcon name="shield" size={9} />
              {profile?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
            </span>
            {profile?.created_at && (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Membre depuis le {formatDate(profile.created_at)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Projets gérés',   value: stats.projects,       icon: 'view_kanban', color: 'rgba(99,179,237,0.15)' },
          { label: 'Collaborations',  value: stats.collaborations,  icon: 'group',        color: 'rgba(167,139,250,0.12)' },
          { label: 'Tickets assignés',value: stats.tickets,         icon: 'confirmation_number',       color: 'rgba(52,211,153,0.12)' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="glass-card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: color }}>
              <MaterialIcon name={icon} size={15} className="text-[var(--text-secondary)]" />
            </div>
            <div>
              <span className="label-muted block">{label}</span>
              <span className="heading-display text-[20px]">{value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Édition du profil */}
      <div className="glass-card p-6">
        <h2 className="heading-section text-[14px] mb-5">Modifier les informations</h2>
        <ProfileForm
          fullName={profile?.full_name ?? null}
          avatarUrl={profile?.avatar_url ?? null}
        />
      </div>
    </div>
  )
}
