'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { importProspectsFromCSV } from '@/lib/actions/prospect-import'
import { TYPE_TO_SOURCE } from './constants'
import { motion, AnimatePresence } from 'framer-motion'

interface CampaignToolsProps {
  campaignId: string
  campaignType: string | null
}

// ── Copy Card ────────────────────────────────────────────────────────────────

function CopyCard({ title, content }: { title: string; content: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass rounded-xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-primary)]">{title}</span>
        <button
          onClick={handleCopy}
          className="btn-glass p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          title="Copier"
        >
          {copied ? <MaterialIcon name="check" size={13} className="text-[rgba(52,211,153,0.9)]" /> : <MaterialIcon name="content_copy" size={13} />}
        </button>
      </div>
      <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
        {content}
      </p>
    </div>
  )
}

// ── Templates by Type ────────────────────────────────────────────────────────

function TypeTemplates({ type }: { type: string | null }) {
  switch (type) {
    case 'cold-email':
      return (
        <div className="space-y-3">
          <CopyCard
            title="Email d'introduction"
            content={`Bonjour {nom},

Je me permets de vous contacter car j'ai remarqué que {entreprise} pourrait bénéficier d'une solution sur mesure pour [problème spécifique].

En tant que développeur freelance spécialisé en applications web, j'ai accompagné des entreprises similaires à la vôtre dans [résultat concret].

Seriez-vous disponible pour un échange de 15 minutes cette semaine ?

Cordialement`}
          />
          <CopyCard
            title="Email de relance (J+5)"
            content={`Bonjour {nom},

Je me permets de revenir vers vous suite à mon précédent message.

Je comprends que votre emploi du temps est chargé — je voulais simplement m'assurer que mon message n'était pas passé inaperçu.

Si le timing n'est pas bon, n'hésitez pas à me le dire. Je serai ravi d'échanger quand cela vous conviendra.

Bonne journée`}
          />
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Conseils</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Personnalisez chaque email avec un détail spécifique</li>
              <li>- Envoyez entre 8h-10h ou 14h-16h en semaine</li>
              <li>- Limitez à 3 relances maximum par prospect</li>
              <li>- Objet court et intrigant (pas de &quot;Offre commerciale&quot;)</li>
            </ul>
          </div>
        </div>
      )

    case 'cold-call':
      return (
        <div className="space-y-3">
          <CopyCard
            title="Script d'appel"
            content={`1. ACCROCHE (10 sec)
"Bonjour {nom}, c'est [votre nom]. Je vous appelle car j'ai vu que {entreprise} [observation spécifique]. Est-ce que je vous dérange ?"

2. PITCH (30 sec)
"Je suis développeur freelance et j'aide les entreprises comme la vôtre à [bénéfice principal]. Par exemple, j'ai récemment [preuve sociale]."

3. QUALIFICATION
"Est-ce que [problème] est un sujet pour vous en ce moment ?"

4. NEXT STEP
"Parfait — est-ce qu'on pourrait se caler un créneau de 20 minutes cette semaine pour en discuter plus en détail ?"`}
          />
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Conseils</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Appelez entre 10h-12h (meilleur taux de réponse)</li>
              <li>- Souriez en parlant — ça s&apos;entend</li>
              <li>- Préparez 2-3 questions ouvertes</li>
              <li>- Notez immédiatement le résultat dans les notes du prospect</li>
            </ul>
          </div>
        </div>
      )

    case 'linkedin':
      return (
        <div className="space-y-3">
          <CopyCard
            title="Demande de connexion"
            content={`Bonjour {nom},

J'ai vu votre profil et votre parcours chez {entreprise} m'a interpellé. Je travaille avec des entreprises similaires sur des sujets de développement web/SaaS.

Au plaisir d'échanger !`}
          />
          <CopyCard
            title="Message de suivi (après connexion)"
            content={`Merci d'avoir accepté ma demande, {nom} !

Je suis développeur freelance spécialisé en [domaine]. J'ai accompagné des entreprises comme [référence] sur [type de projet].

Est-ce que {entreprise} a des projets tech en cours ou à venir ? Je serais ravi d'en discuter.`}
          />
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Conseils</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Max 20 demandes de connexion par jour</li>
              <li>- Personnalisez TOUJOURS le message d&apos;invitation</li>
              <li>- Attendez 2-3 jours après l&apos;acceptation avant le pitch</li>
              <li>- Commentez leurs posts avant d&apos;envoyer un message</li>
            </ul>
          </div>
        </div>
      )

    case 'malt':
      return (
        <div className="space-y-3">
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Approche Malt</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Optimisez votre profil avec des mots-clés sectoriels</li>
              <li>- Répondez aux missions dans l&apos;heure (algorithme de ranking)</li>
              <li>- Ajoutez des cas d&apos;usage concrets dans votre description</li>
              <li>- Demandez des recommandations à vos clients existants</li>
              <li>- Ciblez les missions récurrentes (+ de chances de conversion)</li>
            </ul>
          </div>
        </div>
      )

    case 'reseau-social':
      return (
        <div className="space-y-3">
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Stratégie réseaux sociaux</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Publiez du contenu technique régulièrement (1-2x/semaine)</li>
              <li>- Partagez des retours d&apos;expérience projets (sans divulguer de données client)</li>
              <li>- Engagez dans les conversations de votre niche</li>
              <li>- Suivez les hashtags pertinents et interagissez</li>
              <li>- DM uniquement après avoir interagi publiquement</li>
            </ul>
          </div>
        </div>
      )

    case 'evenement':
    case 'salon':
      return (
        <div className="space-y-3">
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">
              {type === 'salon' ? 'Stratégie salon' : 'Stratégie événement'}
            </span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Préparez un pitch de 30 secondes clair et mémorable</li>
              <li>- Prenez les cartes de visite et notez un détail au dos</li>
              <li>- Relancez dans les 48h (le contact est encore frais)</li>
              <li>- Importez votre liste de participants via CSV ci-dessous</li>
              <li>- Ajoutez la source &quot;{type === 'salon' ? 'Salon' : 'Événement'}&quot; pour le tracking</li>
            </ul>
          </div>
        </div>
      )

    case 'referral':
      return (
        <div className="space-y-3">
          <CopyCard
            title="Message au référent"
            content={`Bonjour {nom},

Merci beaucoup pour la mise en relation avec {prospect}. Je vais le/la contacter de votre part.

Si vous avez d'autres contacts qui pourraient avoir besoin de [service], n'hésitez pas — je serai ravi de vous tenir au courant de l'avancement.`}
          />
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Conseils bouche-à-oreille</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Notez le nom du référent dans les notes du prospect</li>
              <li>- Remerciez systématiquement le référent (même si ça ne convertit pas)</li>
              <li>- Proposez un programme de parrainage simple</li>
              <li>- Les prospects référés convertissent 3-5x mieux</li>
            </ul>
          </div>
        </div>
      )

    case 'site-web':
      return (
        <div className="space-y-3">
          <div className="glass rounded-xl p-3">
            <span className="label-muted block mb-2">Leads entrants (site web)</span>
            <ul className="text-xs text-[var(--text-secondary)] space-y-1">
              <li>- Répondez dans l&apos;heure (taux de conversion +7x vs 24h)</li>
              <li>- Les leads entrants sont les plus qualifiés — priorisez-les</li>
              <li>- Optimisez votre SEO pour les requêtes &quot;développeur freelance + [niche]&quot;</li>
              <li>- Ajoutez un formulaire de contact clair avec champ &quot;budget&quot;</li>
              <li>- Les prospects sont automatiquement ajoutés via le portail</li>
            </ul>
          </div>
        </div>
      )

    default:
      return (
        <div className="glass rounded-xl p-3">
          <span className="label-muted block mb-2">Conseils généraux</span>
          <ul className="text-xs text-[var(--text-secondary)] space-y-1">
            <li>- Définissez votre ICP (Ideal Customer Profile) avant de prospecter</li>
            <li>- Personnalisez chaque approche — pas de message générique</li>
            <li>- Trackez vos taux de réponse pour optimiser votre approche</li>
            <li>- Relancez systématiquement (80% des ventes se font après le 5e contact)</li>
          </ul>
        </div>
      )
  }
}

// ── Type Icon for header ─────────────────────────────────────────────────────

function TypeHeaderIcon({ type }: { type: string | null }) {
  const cls = "text-[var(--text-secondary)]"
  switch (type) {
    case 'cold-email':    return <MaterialIcon name="mark_email_read" size={16} className={cls} />
    case 'cold-call':     return <MaterialIcon name="phone" size={16} className={cls} />
    case 'linkedin':      return <MaterialIcon name="chat" size={16} className={cls} />
    case 'malt':          return <MaterialIcon name="work" size={16} className={cls} />
    case 'reseau-social': return <MaterialIcon name="share" size={16} className={cls} />
    case 'evenement':     return <MaterialIcon name="calendar_today" size={16} className={cls} />
    case 'salon':         return <MaterialIcon name="group" size={16} className={cls} />
    case 'referral':      return <MaterialIcon name="person_add" size={16} className={cls} />
    case 'site-web':      return <MaterialIcon name="language" size={16} className={cls} />
    default:              return <MaterialIcon name="bolt" size={16} className={cls} />
  }
}

// ── CSV Parser ───────────────────────────────────────────────────────────────

type ParsedRow = { name: string; email?: string; company?: string }

function parseCSV(text: string): ParsedRow[] {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []

  // Auto-detect delimiter
  const firstLine = lines[0]
  const semicolons = (firstLine.match(/;/g) || []).length
  const commas = (firstLine.match(/,/g) || []).length
  const delimiter = semicolons > commas ? ';' : ','

  const headers = firstLine.split(delimiter).map((h) => h.trim().toLowerCase().replace(/^["']|["']$/g, ''))

  // Map columns flexibly
  const nameIdx = headers.findIndex((h) => ['nom', 'name', 'prenom', 'prénom', 'contact'].includes(h))
  const emailIdx = headers.findIndex((h) => ['email', 'mail', 'e-mail', 'courriel', 'adresse email'].includes(h))
  const companyIdx = headers.findIndex((h) => ['entreprise', 'company', 'societe', 'société', 'organisation', 'org'].includes(h))

  if (nameIdx === -1) return []

  const rows: ParsedRow[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''))
    const name = cols[nameIdx]?.trim()
    if (!name) continue

    rows.push({
      name,
      email: emailIdx >= 0 ? cols[emailIdx]?.trim() || undefined : undefined,
      company: companyIdx >= 0 ? cols[companyIdx]?.trim() || undefined : undefined,
    })
  }

  return rows
}

// ── CSV Import Section ───────────────────────────────────────────────────────

function CSVImportSection({ campaignId, campaignType }: { campaignId: string; campaignType: string | null }) {
  const [preview, setPreview] = useState<ParsedRow[] | null>(null)
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<{ success?: boolean; count?: number; error?: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setResult(null)

    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const rows = parseCSV(text)
      setPreview(rows.length > 0 ? rows : null)
      if (rows.length === 0) {
        setResult({ error: 'Impossible de parser le fichier. Vérifiez que la première ligne contient les en-têtes (nom, email, entreprise).' })
      }
    }
    reader.readAsText(file, 'UTF-8')
  }

  async function handleImport() {
    if (!preview || preview.length === 0) return
    setImporting(true)
    setResult(null)

    const source = TYPE_TO_SOURCE[campaignType ?? ''] ?? undefined
    const res = await importProspectsFromCSV({
      campaign_id: campaignId,
      source,
      rows: preview,
    })

    setImporting(false)
    setResult(res)
    if (res.success) {
      setPreview(null)
      if (fileRef.current) fileRef.current.value = ''
      router.refresh()
    }
  }

  function handleClear() {
    setPreview(null)
    setResult(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      {/* Dropzone */}
      <label className="glass rounded-xl p-6 border-2 border-dashed border-[var(--glass-border)] hover:border-[rgba(99,179,237,0.3)] cursor-pointer flex flex-col items-center gap-2 transition-colors">
        <MaterialIcon name="upload" size={20} className="text-[var(--text-tertiary)]" />
        <span className="text-sm text-[var(--text-secondary)]">Cliquez ou déposez un fichier CSV</span>
        <span className="text-[10px] text-[var(--text-tertiary)]">Colonnes attendues : nom, email, entreprise (séparateur , ou ;)</span>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.tsv,.txt"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      {/* Preview */}
      <AnimatePresence>
        {preview && preview.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="description" size={14} className="text-[var(--text-secondary)]" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">Aperçu</span>
                  <span className="badge-glass text-[10px]">{preview.length} prospect{preview.length > 1 ? 's' : ''}</span>
                </div>
                <button onClick={handleClear} className="btn-glass text-xs py-1 px-2">
                  Supprimer
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-[var(--text-tertiary)] border-b border-[var(--glass-border)]">
                      <th className="text-left py-1.5 pr-3 font-medium">Nom</th>
                      <th className="text-left py-1.5 pr-3 font-medium">Email</th>
                      <th className="text-left py-1.5 font-medium">Entreprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.slice(0, 5).map((row, i) => (
                      <tr key={i} className="border-b border-[var(--glass-border)] last:border-0">
                        <td className="py-1.5 pr-3 text-[var(--text-primary)]">{row.name}</td>
                        <td className="py-1.5 pr-3 text-[var(--text-secondary)]">{row.email ?? '—'}</td>
                        <td className="py-1.5 text-[var(--text-secondary)]">{row.company ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 5 && (
                  <p className="text-[10px] text-[var(--text-tertiary)] mt-1.5">
                    ... et {preview.length - 5} autre{preview.length - 5 > 1 ? 's' : ''}
                  </p>
                )}
              </div>

              <button
                onClick={handleImport}
                disabled={importing}
                className="btn-glass btn-primary w-full"
              >
                {importing ? 'Import en cours...' : `Importer ${preview.length} prospect${preview.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Result */}
      {result?.success && (
        <div className="p-3 rounded-lg bg-[rgba(52,211,153,0.1)] border border-[rgba(52,211,153,0.2)] text-[rgba(52,211,153,0.9)] text-sm">
          {result.count} prospect{(result.count ?? 0) > 1 ? 's' : ''} importé{(result.count ?? 0) > 1 ? 's' : ''} avec succès
        </div>
      )}
      {result?.error && (
        <div className="p-3 rounded-lg bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-[rgba(248,113,113,0.9)] text-sm">
          {result.error}
        </div>
      )}
    </div>
  )
}

// ── Integrations Placeholder ─────────────────────────────────────────────────

function IntegrationsSection() {
  const services = [
    { icon: 'language', name: 'Hunter.io', desc: 'Recherche d\'emails par nom de domaine' },
    { icon: 'search', name: 'Apollo.io', desc: 'Base de données prospection B2B (275M+ contacts)' },
    { icon: 'phone', name: 'Lusha', desc: 'Enrichissement de numéros de téléphone' },
  ]

  return (
    <div className="space-y-3">
      {services.map((svc) => (
        <div key={svc.name} className="glass rounded-xl p-4 flex items-center gap-4 opacity-60">
          <div className="glass rounded-lg p-2.5 flex-shrink-0">
            <MaterialIcon name={svc.icon} size={16} className="text-[var(--text-secondary)]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-[var(--text-primary)]">{svc.name}</span>
              <span className="badge-glass text-[9px] text-[var(--text-tertiary)]">Bientôt</span>
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">{svc.desc}</p>
          </div>
          <button className="btn-glass text-xs py-1.5 px-3 opacity-50 cursor-not-allowed" disabled>
            Configurer
          </button>
        </div>
      ))}
      <p className="text-[10px] text-[var(--text-tertiary)] text-center pt-1">
        Ces intégrations nécessitent une clé API. La configuration sera disponible dans une prochaine mise à jour.
      </p>
    </div>
  )
}

// ── Main Component ───────────────────────────────────────────────────────────

export function CampaignTools({ campaignId, campaignType }: CampaignToolsProps) {
  return (
    <div className="space-y-6">
      {/* Section A: Templates */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <TypeHeaderIcon type={campaignType} />
          <h2 className="heading-section">
            Outils — {TYPE_TO_SOURCE[campaignType ?? ''] ?? 'Campagne'}
          </h2>
        </div>
        <TypeTemplates type={campaignType} />
      </div>

      {/* Section B: CSV Import */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <MaterialIcon name="upload" size={16} className="text-[var(--text-secondary)]" />
          <h2 className="heading-section">Importer des prospects (CSV)</h2>
        </div>
        <CSVImportSection campaignId={campaignId} campaignType={campaignType} />
      </div>

      {/* Section C: Integrations */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <MaterialIcon name="bolt" size={16} className="text-[var(--text-secondary)]" />
          <h2 className="heading-section">Enrichissement & intégrations</h2>
        </div>
        <IntegrationsSection />
      </div>
    </div>
  )
}
