import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export async function GET(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const rawData = await redis.get(`session:${sessionId}`);

    if (!rawData) {
      return NextResponse.json({ status: 'not_found' });
    }

    const session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    return NextResponse.json({ status: session.status });
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
