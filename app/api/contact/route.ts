import { NextRequest, NextResponse } from 'next/server';
import { ResendEmailService } from '@/lib/email-service';

const emailService = new ResendEmailService();

// Rate limiting: in-memory store. NOTE: this is per server instance. On serverless
// platforms each instance has its own map, so limits are best-effort only.
const rateLimit = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count++;
  return false;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateBody(body: unknown): { valid: true; data: { name: string; email: string; message: string } } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request.' };
  }

  const { name, email, message } = body as Record<string, unknown>;

  if (!name || typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 100) {
    return { valid: false, error: 'Please check your name.' };
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return { valid: false, error: 'Please check your email.' };
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 5000) {
    return { valid: false, error: 'Please check your message.' };
  }

  return {
    valid: true,
    data: {
      name: name.trim().replace(/[\r\n]+/g, ' '),
      email: email.trim(),
      message: message.trim(),
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    // Prefer platform-set headers (not client-spoofable on Vercel/Cloudflare)
    const ip = request.headers.get('x-real-ip') ||
               request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
               request.headers.get('cf-connecting-ip') ||
               request.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ||
               'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);

    // Honeypot: bots fill the hidden `company` field. Pretend success.
    if (body && typeof body === 'object' && String((body as Record<string, unknown>).company ?? '').trim() !== '') {
      return NextResponse.json({ success: true, message: 'Email sent successfully' }, { status: 200 });
    }

    const validation = validateBody(body);

    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const result = await emailService.sendContactEmail(validation.data);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Failed to send email. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Email sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Contact API error');
    return NextResponse.json(
      { success: false, error: 'Failed to send email. Please try again.' },
      { status: 500 }
    );
  }
}
