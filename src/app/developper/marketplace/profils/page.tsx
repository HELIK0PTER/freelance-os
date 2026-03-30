import { getDeveloperProfiles } from '@/lib/actions/marketplace'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProfilFilters } from './profil-filters'

const ROLE_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  admin: { label: 'Admin',       color: 'rgba(167,139,250,0.9)', bgColor: 'var(--accent-purple)' },
  dev:   { label: 'Développeur', color: 'rgba(99,179,237,0.9)',  bgColor: 'var(--accent-blue)' },
  user:  { label: 'Utilisateur', color: 'rgba(255,159,10,0.9)',  bgColor: 'var(--accent-amber)' },
}

export default async function ProfilsPage() {
  let devs: Awaited<ReturnType<typeof getDeveloperProfiles>> = []

  try {
    devs = await getDeveloperProfiles()
  } catch (err) {
    console.error('[Profils Devs] Error:', err)
  }

  const totalDevs = devs.length
  const totalCollabs = devs.reduce((sum, p) =>
    sum + ((p.collaborations as unknown[])?.length ?? 0), 0)

  // Serialize for client component
  const serializedDevs = devs.map((dev) => {
    const roleConfig = ROLE_CONFIG[dev.role] ?? ROLE_CONFIG['user']
    const collabs = (dev.collaborations as Array<{ id: string; commission_rate: number | null }>) ?? []
    const offers = (dev.marketplace_offers as Array<{ id: string; skills_needed: string[] }> | undefined) ?? []
    const applications = (dev.offer_applications as Array<{ id: string }> | undefined) ?? []

    const avgCommission = collabs.length
      ? collabs.reduce((s, c) => s + (c.commission_rate ?? 0), 0) / collabs.length
      : null

    // Collecter les skills uniques depuis les offres publiées
    const allSkills = offers.flatMap((o) => o.skills_needed ?? [])
    const uniqueSkills = Array.from(new Set(allSkills))

    return {
      id: dev.id,
      full_name: dev.full_name,
      email: dev.email,
      avatar_url: dev.avatar_url,
      role: dev.role,
      roleLabel: roleConfig.label,
      roleColor: roleConfig.color,
      roleBgColor: roleConfig.bgColor,
      collabCount: collabs.length,
      offerCount: offers.length,
      applicationCount: applications.length,
      avgCommission,
      skills: uniqueSkills,
      memberSince: dev.created_at,
    }
  })

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Profils Développeurs"
        subtitle={`${totalDevs} profil${totalDevs > 1 ? 's' : ''} dans le réseau · ${totalCollabs} collaboration${totalCollabs > 1 ? 's' : ''}`}
        backHref="/developper/marketplace"
      />

      {devs.length === 0 ? (
        <EmptyState message="Aucun profil dans le réseau pour le moment." />
      ) : (
        <ProfilFilters devs={serializedDevs} />
      )}
    </div>
  )
}
