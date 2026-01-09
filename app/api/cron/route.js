
import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import TelegramBot from 'node-telegram-bot-api';

export async function GET(request) {
    // Verify Cron (Optional: verify Authorization header if strict security needed, 
    // but Vercel protects cron routes usually if configured correctly or we can check header)

    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
        return NextResponse.json({ error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set' }, { status: 500 });
    }

    const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);
    const chatId = process.env.TELEGRAM_CHAT_ID;

    try {
        // 1. Get pending posts
        const { rows } = await sql`
      SELECT * FROM posts WHERE status = 'pending' ORDER BY fan_club, created_at;
    `;

        if (rows.length === 0) {
            return NextResponse.json({ message: 'No pending posts' });
        }

        // 2. Send posts to Telegram
        for (const post of rows) {
            const message = `📢 **Fan Club: ${post.fan_club}**\n\n📝 ${post.caption || 'No caption'}`;

            // Send photo/video based on URL extension or just try sendPhoto/sendVideo
            // Simplification: We'll assume photo for now or try to detect. 
            // Vercel Blob URLs usually end with extension.

            const fileExtension = post.url.split('.').pop().toLowerCase();
            const isVideo = ['mp4', 'mov', 'avi'].includes(fileExtension);

            try {
                if (isVideo) {
                    await bot.sendVideo(chatId, post.url, { caption: message });
                } else {
                    await bot.sendPhoto(chatId, post.url, { caption: message });
                }

                // 3. Mark as sent
                await sql`
          UPDATE posts SET status = 'sent' WHERE id = ${post.id};
        `;
            } catch (sendError) {
                console.error(`Failed to send post ${post.id}:`, sendError);
                // Continue to next post even if one fails
            }
        }

        return NextResponse.json({ message: `Processed ${rows.length} posts` });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Cron job failed' }, { status: 500 });
    }
}
