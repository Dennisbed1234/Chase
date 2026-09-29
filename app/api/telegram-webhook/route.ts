import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('Webhook payload received:', JSON.stringify(body));

    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const data = callbackQuery.data; // e.g., "approve_12345"
      const [action, sessionId] = data.split('_');

      if (sessionId) {
        const sessionKey = `session:${sessionId}`;
        const rawData = await redis.get(sessionKey);

        console.log(`Looking up key ${sessionKey}, found data:`, rawData);

        if (rawData) {
          // Parse safely whether it's already an object or a string
          let session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
          
          // Force status update
          session.status = action === 'approve' ? 'approved' : 'rejected';
          
          // Save back to Upstash Redis
          await redis.set(sessionKey, JSON.stringify(session), { ex: 3600 });
          console.log(`Successfully updated session ${sessionId} status to: ${session.status}`);
        } else {
          console.log(`CRITICAL: Session key ${sessionKey} does NOT exist in Redis!`);
        }

        // Acknowledge click to Telegram to clear loading state on button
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
    console.error('Webhook critical error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
