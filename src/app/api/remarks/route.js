import { NextResponse } from 'next/server';
import { generateRemarks } from '@/lib/remarksService';

// ──────────────────────────────────────────────────────────────────
// POST /api/remarks
// ──────────────────────────────────────────────────────────────────
export async function POST(request) {
  try {
    const { scores, answers } = await request.json();
    if (!scores || !answers) {
      return NextResponse.json({ message: 'Missing scores or answers data' }, { status: 400 });
    }

    const { stream, provider } = await generateRemarks(scores, answers);
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'x-remarks-provider': provider || 'AI'
      }
    });
  } catch (error) {
    console.error('Remarks API Error:', error);
    return NextResponse.json({ message: error.message || 'Server error generating remarks' }, { status: 500 });
  }
}
