export default function PortalPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="heading-display text-[28px]">Portail Client</h1>
      <p className="text-[var(--text-secondary)]">
        Bienvenue sur votre espace client. Connectez-vous pour accéder à vos projets et tickets.
      </p>
      <div className="glass-card p-6">
        <span className="label-muted">Accès</span>
        <p className="mt-2 text-[var(--text-secondary)]">
          Un lien de connexion vous sera envoyé par email.
        </p>
      </div>
    </div>
  )
}
