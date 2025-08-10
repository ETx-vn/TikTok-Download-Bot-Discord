const { AttachmentBuilder, Events } = require('discord.js');
const fetch = require('node-fetch');

module.exports = async (client) => {
    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot) return;

        const tiktokUrlRegex = /https?:\/\/(?:vm|vt)\.tiktok\.com\/([\w-]+)/gi;
        const urls = message.content.match(tiktokUrlRegex);

        if (!urls?.length) return;

        //await message.suppressEmbeds(true).catch(console.error);

        for (const url of urls) {
            try {
                const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`; // rate limit 1s
                const apiResponse = await fetch(apiUrl);
                const { data , code } = await apiResponse.json();

                if (code !== 0 || !data) {
                    await message.reply({ content: `[TikTok](${url})`, allowedMentions: { repliedUser: false } });
                    continue;
                }

                const title = data.title;
                const images = data.images;
                const play = data.play;
                const hdplay = data.hdplay;
                const mimeType = data.mime_type;
                const videoUrl = hdplay || play;

                if (images?.length) {
                    const attachments = images.slice(0, 10).map((img, i) => new AttachmentBuilder(img, { name: `tiktok_image_${i + 1}.jpg` }));
                    await message.reply({ files: attachments, allowedMentions: { repliedUser: false } });
                } else if (videoUrl && mimeType !== 'audio_mpeg') {
                    const replyContent = `${title || ''}\n-# ↪ [TikTok ↗](${videoUrl})`;
                    await message.reply({ content: replyContent, allowedMentions: { repliedUser: false } });
                }
            } catch (error) {
                //console.error();
                await message.reply({ content: `\`\`\`${error.message}\`\`\``, allowedMentions: { repliedUser: false } });
            }
        }
    });
};