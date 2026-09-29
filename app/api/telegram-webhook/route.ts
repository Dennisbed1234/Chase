import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('Webhook received payload:', JSON.stringify(body));

    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const data = callbackQuery.data; // e.g., "approve_12345" or "reject_12345"
      const [action, sessionId] = data.split('_');

      if (sessionId) {
        const sessionKey = `session:${sessionId}`;
        const rawData = await redis.get(sessionKey);

        if (rawData) {
          const session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
          
          // Update status
          session.status = action === 'approve' ? 'approved' : 'rejected';
          
          // Save back to Redis with expiry
          await redis.set(sessionKey, JSON.stringify(session), { ex: 3600 });
          console.log(`Session ${sessionId} updated successfully to: ${session.status}`);
        } else {
          console.log(`Session key not found in Redis: ${sessionKey}`);
        }

        // Acknowledge the button click back to Telegram
        await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            callback_query_id: callbackQuery.id,
            text: `Successfully ${action}d!`,
          }),
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Telegram webhook error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
