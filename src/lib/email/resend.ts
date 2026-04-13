import { Resend } from 'resend'

let _resend: Resend | null = null
function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY)
  return _resend
}

const FROM = 'Freelance OS <notifications@freelance-os.local>'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? ''

// ── Helpers ──────────────────────────────────────────────────────────────────

function baseTemplate(title: string, body: string): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
           background: #f9f9fb; margin: 0; padding: 0; color: rgba(0,0,0,0.88); }
    .container { max-width: 560px; margin: 32px auto; background: #fff;
                 border-radius: 16px; overflow: hidden;
                 box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, rgba(99,179,237,0.15) 0%, rgba(167,139,250,0.10) 100%);
              padding: 28px 32px; border-bottom: 1px solid rgba(0,0,0,0.06); }
    .header h1 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -0.02em; }
    .header p { margin: 4px 0 0; font-size: 12px; color: rgba(0,0,0,0.45); }
    .body { padding: 28px 32px; font-size: 14px; line-height: 1.6; }
    .field { margin-bottom: 16px; }
    .field label { display: block; font-size: 11px; font-weight: 600;
                   text-transform: uppercase; letter-spacing: 0.06em;
                   color: rgba(0,0,0,0.40); margin-bottom: 4px; }
    .field p { margin: 0; padding: 10px 14px; background: rgba(0,0,0,0.03);
               border-radius: 8px; font-size: 13px; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px;
             font-size: 11px; font-weight: 600; }
    .badge-blue   { background: rgba(99,179,237,0.15); color: rgba(0,100,180,0.9); }
    .badge-green  { background: rgba(52,211,153,0.15); color: rgba(0,140,90,0.9); }
    .badge-amber  { background: rgba(251,191,36,0.15); color: rgba(160,100,0,0.9); }
    .footer { padding: 16px 32px; border-top: 1px solid rgba(0,0,0,0.06);
              font-size: 11px; color: rgba(0,0,0,0.35); text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${title}</h1>
      <p>Freelance OS · Notification automatique</p>
    </div>
    <div class="body">${body}</div>
    <div class="footer">Ce message a été envoyé automatiquement par Freelance OS.</div>
  </div>
</body>
</html>
`
}

// ── Email functions ───────────────────────────────────────────────────────────

export async function sendNewLeadEmail(lead: {
  name: string
  email?: string | null
  company?: string | null
  notes?: string | null
  estimated_budget?: string | null
}) {
  if (!ADMIN_EMAIL) return

  const body = `
    <p>Un nouveau lead vient d'être ajouté au CRM.</p>
    <div class="field"><label>Nom</label><p>${lead.name}</p></div>
    ${lead.email ? `<div class="field"><label>Email</label><p>${lead.email}</p></div>` : ''}
    ${lead.company ? `<div class="field"><label>Entreprise</label><p>${lead.company}</p></div>` : ''}
    ${lead.estimated_budget ? `<div class="field"><label>Budget estimé</label><p>${lead.estimated_budget}</p></div>` : ''}
    ${lead.notes ? `<div class="field"><label>Notes</label><p>${lead.notes}</p></div>` : ''}
    <span class="badge badge-blue">Nouveau lead</span>
  `

  await getResend()?.emails.send({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `🎯 Nouveau lead : ${lead.name}${lead.company ? ` (${lead.company})` : ''}`,
    html: baseTemplate('Nouveau lead entrant', body),
  })
}

export async function sendTicketResolvedEmail(ticket: {
  title: string
  contactEmail: string
  contactName: string
  projectName?: string | null
}) {
  const body = `
    <p>Bonjour ${ticket.contactName},</p>
    <p>Votre ticket a été résolu. Vous pouvez le consulter depuis votre portail client.</p>
    <div class="field"><label>Ticket</label><p>${ticket.title}</p></div>
    ${ticket.projectName ? `<div class="field"><label>Projet</label><p>${ticket.projectName}</p></div>` : ''}
    <span class="badge badge-green">Terminé</span>
  `

  await getResend()?.emails.send({
    from: FROM,
    to: ticket.contactEmail,
    subject: `✅ Ticket résolu : ${ticket.title}`,
    html: baseTemplate('Ticket résolu', body),
  })
}

export async function sendProjectCededEmail(data: {
  projectName: string
  commissionRate: number
  proposerEmail: string
  receiverEmail: string
}) {
  const body = `
    <p>Un devis/projet vous a été proposé en cession sur la marketplace Freelance OS.</p>
    <div class="field"><label>Projet</label><p>${data.projectName}</p></div>
    <div class="field"><label>Commission apporteur</label><p>${data.commissionRate}%</p></div>
    <div class="field"><label>Proposé par</label><p>${data.proposerEmail}</p></div>
    <p>Connectez-vous à votre espace pour accepter ou refuser cette proposition.</p>
    <span class="badge badge-amber">En attente d'acceptation</span>
  `

  await getResend()?.emails.send({
    from: FROM,
    to: data.receiverEmail,
    subject: `📦 Projet cédé : ${data.projectName}`,
    html: baseTemplate('Cession de projet', body),
  })
}
