import ChatClient from './ChatClient';
import pool from '@/lib/db';
import { UIMessage } from 'ai';
import { headers } from 'next/headers';

// Disable caching for this route so history is always fresh on load
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export default async function Page() {
  const headersList = await headers();
  const sessionId = headersList.get('x-chat-session-id') || 'default-session';
  
  let initialMessages: UIMessage[] = [];

  try {
    const { rows } = await pool.query('SELECT messages FROM conversations WHERE id = $1', [sessionId]);
    if (rows.length > 0 && rows[0].messages) {
      initialMessages = rows[0].messages as UIMessage[];
    }
  } catch (error) {
    console.error('Failed to fetch initial history from DB:', error);
  }

  return <ChatClient initialMessages={initialMessages} sessionId={sessionId} />;
}