  const { 
    Client, 
    GatewayIntentBits, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
  } = require('discord.js');

  const cron = require('node-cron');

const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send("Bot is running!");
});

app.listen(3000, () => {
  console.log("Web server đã chạy để giữ bot online!");
});


  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMembers
    ]
  });

  const TOKEN = process.env.TOKEN;

  const KHAI_BAO_CHANNEL = "1467352304544907471";
  const NHAC_NHO_CHANNEL = "1467354133601321202";

  const ROLE_XOM_CHUA = "1446122984690552942";

  let daDong = [];

  client.once('ready', async () => {
    console.log("Bot đã online!");

    const channel = client.channels.cache.get(KHAI_BAO_CHANNEL);

    const button = new ButtonBuilder()
      .setCustomId('dong_quy')
      .setLabel('ĐÃ ĐÓNG QUỸ')
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder().addComponents(button);

    await channel.send({
      content: "💰 Bấm nút bên dưới để xác nhận bạn đã đóng quỹ hôm nay:",
      components: [row]
    });
  });

  client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    if (interaction.customId === "dong_quy") {

      let userId = interaction.user.id;

      if (!daDong.includes(userId)) {
        daDong.push(userId);

        await interaction.reply({
          content: "✅ Bạn đã được ghi nhận đóng quỹ thành công!",
          ephemeral: true
        });

      } else {
        await interaction.reply({
          content: "⚠ Bạn đã xác nhận đóng quỹ rồi!",
          ephemeral: true
        });
      }
    }
  });

  async function guiThongBao() {
    const guild = client.guilds.cache.first();
    if (!guild) return;

    const channel = guild.channels.cache.get(NHAC_NHO_CHANNEL);
    if (!channel) return;

    const role = guild.roles.cache.get(ROLE_XOM_CHUA);
    if (!role) return;

    // Load toàn bộ member kể cả offline
    await guild.members.fetch();

    const chuaDong = guild.members.cache.filter(member =>
      member.roles.cache.has(ROLE_XOM_CHUA) &&
      !daDong.includes(member.id)
    );

    if (chuaDong.size === 0) {
      channel.send("✅ Tất cả thành viên đã đóng quỹ hôm nay!");
      return;
    }

    let danhSachTag = chuaDong.map(m => `<@${m.id}>`).join(" ");

    channel.send(`🔔 Nhắc đóng quỹ hôm nay:\n${danhSachTag}`);
  }

  // ===== CRON JOB =====

  // Nhắc lúc 13:00 mỗi ngày
  cron.schedule('0 13 * * *', () => {
    guiThongBao();
  }, {
    timezone: "Asia/Ho_Chi_Minh"
  });

  // Nhắc lúc 22:00 mỗi ngày
  cron.schedule('0 22 * * *', () => {
    guiThongBao();
  }, {
    timezone: "Asia/Ho_Chi_Minh"
  });

  // Reset danh sách lúc 0h mỗi ngày
  cron.schedule('0 0 * * *', () => {
    daDong = [];

    const guild = client.guilds.cache.first();

    if (guild) {
      const channel = guild.channels.cache.get(NHAC_NHO_CHANNEL);
      channel.send("🔄 Đã reset danh sách đóng quỹ cho ngày mới!");
    }
  }, {
    timezone: "Asia/Ho_Chi_Minh"
  });

  // ===== LỆNH TEST THỦ CÔNG =====

  client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === "!testcode") {
      await message.reply("🔁 Đang kiểm tra nhắc nhở ngay lập tức...");
      await guiThongBao();
    }
  });

  // ===== LOGIN BOT =====
  client.login(TOKEN);

