
import { put } from '@vercel/blob';
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function POST(request) {
    const { searchParams } = new URL(request.url);
    const fanClub = searchParams.get('fanClub');
    const caption = searchParams.get('caption');

    if (!request.body || !fanClub) {
        return NextResponse.json({ error: 'Missing file or fan club' }, { status: 400 });
    }

    try {
        // 1. Upload to Vercel Blob
        const filename = searchParams.get('filename') || 'upload';
        const blob = await put(filename, request.body, {
            access: 'public',
        });

        // 2. Save metadata to Vercel Postgres
        await sql`
      INSERT INTO posts (url, caption, fan_club, status)
      VALUES (${blob.url}, ${caption}, ${fanClub}, 'pending');
    `;

        return NextResponse.json(blob);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}
