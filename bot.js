const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");
const { joinVoiceChannel, VoiceConnectionStatus, getVoiceConnection } = require("@discordjs/voice");
const { WebSocketServer } = require("ws");

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;
const WS_PORT = Number(process.env.WS_PORT ?? 8765);

if (!Number.isInteger(WS_PORT) || WS_PORT < 1 || WS_PORT > 65535) {
  throw new Error("WS_PORT must be an integer between 1 and 65535.");
}

if (!BOT_TOKEN) {
  throw new Error("DISCORD_BOT_TOKEN is missing. Add it to the .env file.");
}

if (!DISCORD_GUILD_ID || !/^\d{17,20}$/.test(DISCORD_GUILD_ID)) {
  throw new Error("DISCORD_GUILD_ID is missing or invalid. Add the Discord server ID to the .env file.");
}

// 1. กำหนดรายการ Slash Commands ที่จะให้แสดงเมื่อพิมพ์ /
const commands = [
  new SlashCommandBuilder()
    .setName("join")
    .setDescription("เรียกบอทเข้าห้องเสียง"),

  new SlashCommandBuilder()
    .setName("leave")
    .setDescription("สั่งให้บอทออกจากห้องเสียง"),

  new SlashCommandBuilder()
    .setName("shutdown")
    .setDescription("ปิดการทำงานของระบบบอททั้งหมด (เฉพาะแอดมิน)")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild) // ซ่อน/ล็อกคำสั่งนี้สำหรับคนไม่มีสิทธิ์ Manage Server
];

// สร้าง WebSocket Server รอรับการเชื่อมต่อจาก Foundry VTT
const wss = new WebSocketServer({ port: WS_PORT });
wss.on("listening", () => {
  console.log(`WebSocket Bridge เปิดทำงานที่ ws://localhost:${WS_PORT}`);
});
wss.on("connection", (socket) => {
  console.log("มี Foundry VTT เชื่อมต่อกับ WebSocket แล้ว");
  socket.on("close", () => {
    console.log("Foundry VTT ตัดการเชื่อมต่อจาก WebSocket แล้ว");
  });
  socket.on("error", (error) => {
    console.error("WebSocket client เกิดข้อผิดพลาด:", error);
  });
});
wss.on("error", (error) => {
  console.error("WebSocket Server เกิดข้อผิดพลาด:", error);
});

function broadcastToFoundry(payload) {
  const message = JSON.stringify(payload);
  let recipientCount = 0;
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
      recipientCount += 1;
    }
  });
  return recipientCount;
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// 2. ส่งรายชื่อคำสั่งไปลงทะเบียนกับ Discord ทันทีที่บอทออนไลน์
client.once("clientReady", async () => {
  console.log(`Discord Bot ออนไลน์ในชื่อ ${client.user.tag}`);

  try {
    const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);
    await rest.put(
      Routes.applicationGuildCommands(client.user.id, DISCORD_GUILD_ID),
      { body: commands.map((cmd) => cmd.toJSON()) }
    );
    console.log("ลงทะเบียน Slash Commands สำเร็จ");
  } catch (error) {
    console.error("ลงทะเบียน Slash Commands ไม่สำเร็จ:", error);
  }
});
client.on("error", (error) => {
  console.error("Discord Client เกิดข้อผิดพลาด:", error);
});

// 3. รับคำสั่งเมื่อมีคนกดใช้งาน Slash Command
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand() || !interaction.guild) return;
  console.log(`ได้รับคำสั่ง /${interaction.commandName}`);

  // คำสั่ง /join
  if (interaction.commandName === "join") {
    const voiceChannel = interaction.member?.voice?.channel;
    if (!voiceChannel) {
      console.log("ปฏิเสธคำสั่ง /join: ผู้ใช้ไม่ได้อยู่ในห้องเสียง");
      return interaction.reply({
        content: "กรุณาเข้าห้องเสียง (Voice Channel) ก่อนใช้คำสั่ง `/join`",
        ephemeral: true
      });
    }

    const connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId: voiceChannel.guild.id,
      adapterCreator: voiceChannel.guild.voiceAdapterCreator,
      selfDeaf: false,
      selfMute: true
    });

    connection.on(VoiceConnectionStatus.Ready, () => {
      console.log(`บอทเชื่อมต่อห้องเสียง ${voiceChannel.name} สำเร็จ`);
      const receiver = connection.receiver;

      receiver.speaking.on("start", (userId) => {
        const recipientCount = broadcastToFoundry({
          type: "SPEAKING_UPDATE",
          discordId: userId,
          speaking: true
        });
        console.log(`ส่งสถานะเริ่มพูดไปยัง ${recipientCount} WebSocket client(s)`);
      });

      receiver.speaking.on("end", (userId) => {
        const recipientCount = broadcastToFoundry({
          type: "SPEAKING_UPDATE",
          discordId: userId,
          speaking: false
        });
        console.log(`ส่งสถานะหยุดพูดไปยัง ${recipientCount} WebSocket client(s)`);
      });
    });
    connection.on("error", (error) => {
      console.error("Voice Connection เกิดข้อผิดพลาด:", error);
    });

    return interaction.reply(`เชื่อมต่อห้องเสียง **${voiceChannel.name}** สำเร็จ!`);
  }

  // คำสั่ง /leave
  if (interaction.commandName === "leave") {
    const connection = getVoiceConnection(interaction.guild.id);
    if (!connection) {
      console.log("ไม่สามารถทำคำสั่ง /leave ได้: บอทไม่ได้อยู่ในห้องเสียง");
      return interaction.reply({
        content: "ตอนนี้บอทไม่ได้อยู่ในห้องเสียง",
        ephemeral: true
      });
    }

    connection.destroy();
    console.log("บอทออกจากห้องเสียงแล้ว");
    return interaction.reply("ออกจากห้องเสียงเรียบร้อยแล้ว (พิมพ์ `/join` เพื่อเรียกใหม่ได้ตลอด)");
  }

  // คำสั่ง /shutdown
  if (interaction.commandName === "shutdown") {
    console.log("ได้รับคำสั่งปิดระบบ กำลังปิด WebSocket และ Discord Client");
    await interaction.reply("กำลังปิดระบบ...");
    const connection = getVoiceConnection(interaction.guild.id);
    if (connection) {
      connection.destroy();
    }

    wss.close();
    client.destroy();
    process.exit(0);
  }
});

client.login(BOT_TOKEN).catch((error) => {
  console.error("Discord login failed:", error.message);
  process.exitCode = 1;
});