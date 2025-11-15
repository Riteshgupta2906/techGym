import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const cycleId = parseInt(searchParams.get('cycleId'));
    
    if (!cycleId) {
      return NextResponse.json({ error: 'Cycle ID is required' }, { status: 400 });
    }
    
    const entries = await prisma.entry.findMany({
      where: { cycleId },
      include: { participant: true }
    });
    
    return NextResponse.json(entries);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch entries' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { participantId, day, cycleId, status } = await request.json();
    
    if (!participantId || !day || !cycleId || !status) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }
    
    const entry = await prisma.entry.upsert({
      where: {
        participantId_day_cycleId: {
          participantId,
          day,
          cycleId
        }
      },
      update: { status },
      create: {
        participantId,
        day,
        cycleId,
        status
      }
    });
    
    return NextResponse.json(entry);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save entry' }, { status: 500 });
  }
}
