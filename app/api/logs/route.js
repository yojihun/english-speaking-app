import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/utils/storage';

export async function GET() {
    const db = readDb();
    return NextResponse.json(db.logs);
}

export async function POST(request) {
    const body = await request.json(); // Expected: { timestamp: ..., transcript: [...] }
    const db = readDb();

    // Add new session log to the top
    db.logs.unshift(body);
    writeDb(db);

    return NextResponse.json({ success: true, logs: db.logs });
}
