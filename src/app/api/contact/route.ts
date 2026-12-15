import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendNotification } from '@/lib/notify';
import { verifyTurnstile } from '@/lib/turnstile';
import { leadSourceText } from '@/lib/lead-source';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { nom, email, sujet, message, attribution, turnstileToken } = body;

  if (!nom || !email || !message) {
    return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 });
  }

  const clientIp = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || undefined;
  if (!(await verifyTurnstile(turnstileToken, clientIp))) {
    return NextResponse.json({ error: 'Vérification anti-spam échouée' }, { status: 400 });
  }

  // Origine du visiteur (gclid / UTM / référent), capturée à son arrivée sur le site.
  const raw = (attribution && typeof attribution === 'object' ? attribution : {}) as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof raw[k] === 'string' && raw[k] ? (raw[k] as string).slice(0, max) : null);
  const a = {
    gclid: str('gclid', 300), gbraid: str('gbraid', 300), wbraid: str('wbraid', 300), fbclid: str('fbclid', 500),
    utm_source: str('utm_source', 200), utm_medium: str('utm_medium', 200), utm_campaign: str('utm_campaign', 200),
    utm_term: str('utm_term', 200), utm_content: str('utm_content', 200),
    landing_page: str('landing_page', 300), referrer: str('referrer', 300),
  };

  await pool.query(
    `INSERT INTO contacts (
       nom, email, sujet, message,
       gclid, gbraid, wbraid, fbclid, utm_source, utm_medium, utm_campaign, utm_term, utm_content, landing_page, referrer)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [
      nom, email, sujet || null, message,
      a.gclid, a.gbraid, a.wbraid, a.fbclid, a.utm_source, a.utm_medium, a.utm_campaign,
      a.utm_term, a.utm_content, a.landing_page, a.referrer,
    ]
  );

  await sendNotification(
    'Nouveau message de contact — Rmotion',
    [
      { label: 'Nom', value: nom },
      { label: 'Email', value: email },
      { label: 'Sujet', value: sujet || '—' },
      { label: 'Origine', value: leadSourceText(a) },
      { label: 'Message', value: message },
    ],
    email
  );

  return NextResponse.json({ success: true });
}
