import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const cycle = await prisma.cycle.findFirst({
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json(cycle);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch cycle' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { startDate } = await request.json();
    
    if (!startDate) {
      return NextResponse.json({ error: 'Start date is required' }, { status: 400 });
    }
    
    const cycle = await prisma.cycle.create({
      data: { startDate: new Date(startDate) }
    });
    
    return NextResponse.json(cycle);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create cycle' }, { status: 500 });
  }
}
