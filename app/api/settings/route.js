import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/utils/storage';

export async function GET() {
    const db = readDb();
    return NextResponse.json(db.settings);
}

export async function POST(request) {
    const body = await request.json();
    const db = readDb();

    db.settings = { ...db.settings, ...body };
    writeDb(db);

    return NextResponse.json(db.settings);
}
