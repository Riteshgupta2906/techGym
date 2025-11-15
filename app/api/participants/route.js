import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const participants = await prisma.participant.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(participants);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch participants' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name } = await request.json();
    
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    
    const participant = await prisma.participant.create({
      data: { name: name.trim() }
    });
    
    return NextResponse.json(participant);
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Participant already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create participant' }, { status: 500 });
  }
}
