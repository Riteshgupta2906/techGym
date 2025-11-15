import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateStats } from '@/lib/scoring';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const cycleId = parseInt(searchParams.get('cycleId'));
    
    if (!cycleId) {
      return NextResponse.json({ error: 'Cycle ID is required' }, { status: 400 });
    }
    
    const participants = await prisma.participant.findMany({
      include: {
        entries: {
          where: { cycleId },
          orderBy: { day: 'asc' }
        }
      }
    });
    
    const scoreboard = participants.map(participant => {
      const stats = calculateStats(participant.entries);
      return {
        id: participant.id,
        name: participant.name,
        ...stats
      };
    });
    
    // Sort by final score descending
    scoreboard.sort((a, b) => b.finalScore - a.finalScore);
    
    // Add ranks
    scoreboard.forEach((item, index) => {
      item.rank = index + 1;
    });
    
    return NextResponse.json(scoreboard);
  } catch (error) {
    console.error('Scoreboard error:', error);
    return NextResponse.json({ error: 'Failed to fetch scoreboard' }, { status: 500 });
  }
}
