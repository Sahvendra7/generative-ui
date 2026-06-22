import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }

  try {
    const { rows } = await pool.query('SELECT messages FROM conversations WHERE id = $1', [id]);
    if (rows.length === 0) {
      return NextResponse.json({ messages: [] });
    }
    return NextResponse.json({ messages: rows[0].messages });
  } catch (error) {
    console.error('Failed to fetch history:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { id, messages } = await req.json();

    if (!id || !messages) {
      return NextResponse.json({ error: 'Missing id or messages' }, { status: 400 });
    }

    await pool.query(
      `INSERT INTO conversations (id, messages) 
       VALUES ($1, $2::jsonb) 
       ON CONFLICT (id) DO UPDATE SET messages = EXCLUDED.messages, updated_at = CURRENT_TIMESTAMP`,
      [id, JSON.stringify(messages)]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to save history:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }

  try {
    await pool.query('DELETE FROM conversations WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to clear history:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
