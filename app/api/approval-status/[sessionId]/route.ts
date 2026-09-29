import { NextResponse } from 'next/server';
import { redis } from '@/app/lib/redis';

export async function GET(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  const rawData = await redis.get(`session:${sessionId}`);

  if (!rawData) {
    return NextResponse.json({ status: 'not_found' });
  }

  const session = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
  return NextResponse.json({ status: session.status });
}
