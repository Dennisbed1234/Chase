import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> | { sessionId: string } }
) {
  try {
    // Await params to safely support Next.js App Router requirements
    const resolvedParams = await params;
    const sessionId = resolvedParams?.sessionId;

    if (!sessionId) {
      return NextResponse.json({ status: 'not_found' });
    }

    const rawData = await redis.get(`session:${sessionId}`);

    if (!rawData) {
      return NextResponse.json({ status: 'not_found' });
    }

    const session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    
    // Ensure we always return a valid status string ('pending', 'approved', 'rejected')
    const status = session.status || 'pending';

    return NextResponse.json({ status });
  } catch (error) {
    console.error('Error fetching approval status:', error);
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
