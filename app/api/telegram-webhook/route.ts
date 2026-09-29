import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis'; // Adjust path to your redis client

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const data = callbackQuery.data; // e.g., "approve_12345" or "reject_12345"
      const [action, sessionId] = data.split('_');

      if (sessionId) {
        // Update status in Redis
        if (action === 'approve') {
          await redis.set(`session:${sessionId}:status`, 'approved');
        } else if (action === 'reject') {
          await redis.set(`session:${sessionId}:status`, 'rejected');
        }

        // Acknowledge the button click to Telegram to remove the loading spinner on the button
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
