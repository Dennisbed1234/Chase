import { NextResponse } from 'next/server';
import { sessions } from '../../step1/route';

export async function GET(
  request: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;
  const session = sessions[sessionId];

  if (!session) {
    return NextResponse.json({ status: 'not_found' });
  }

  return NextResponse.json({ status: session.status });
}
