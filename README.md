# Project Bunny — Discord Voice Bridge

## English

Project Bunny is a Discord bot that joins a voice channel and sends speaker
activity updates to a WebSocket server for a Foundry VTT integration. It does
not forward or record voice audio.

### Features

- `/join` makes the bot join the voice channel you are currently in.
- `/leave` makes the bot leave its voice channel.
- `/shutdown` stops the bot and its WebSocket server. This command is limited
  to members with the Discord **Manage Server** permission.
- Speaker activity is broadcast as `SPEAKING_UPDATE` WebSocket messages.

### Requirements

- Node.js `22.12.0` or newer (an active or maintenance LTS release is
  recommended).
- A Discord account allowed to create an application and add bots to your
  server.
- A Discord server where you have permission to manage integrations.

### 1. Create the Discord application and bot

1. Open the [Discord Developer Portal](https://discord.com/developers/applications)
   and choose **New Application**.
2. Give the application a name, such as **Project Bunny**.
3. Open its **Bot** page and add a bot if one has not been created yet.
4. On the Bot page, copy or reset the bot token. Treat this token like a
   password. Do not share it or put it in this repository.

### 2. Invite the bot to your Discord server

1. In the Developer Portal, open **OAuth2 → URL Generator**.
2. Select these **Scopes**:
   - `bot`
   - `applications.commands`
3. Under **Bot Permissions**, select:
   - **View Channels**
   - **Connect**
4. Copy the generated URL and open it in a browser.
5. Choose the server and authorize the bot. Your Discord account must have
   permission to manage the server and add integrations.

The bot does not need the Administrator permission. If a voice channel has
custom permission overrides, make sure the bot can view and connect to that
channel.

### 3. Get the server ID

1. In Discord, open **User Settings → Advanced** and turn on **Developer Mode**.
2. Right-click the target server and choose **Copy Server ID**.

The bot registers its slash commands for the server ID in `.env`. The bot must
be invited to that same server. This project currently registers commands for
one configured server.

### 4. Configure the environment

In the project folder, create a file named `.env` with:

```env
DISCORD_BOT_TOKEN=PASTE_YOUR_BOT_TOKEN_HERE
DISCORD_GUILD_ID=PASTE_YOUR_SERVER_ID_HERE
WS_PORT=8765
```

Replace the first two values with your bot token and server ID. Use the
numeric server ID, with no angle brackets. `WS_PORT` is optional; if omitted,
the bot uses port `8765`.

The `.env` file is ignored by Git. Never commit or publish it. If the token is
ever exposed, reset it on the Bot page in the Developer Portal and update
`.env`.

### 5. Install dependencies and start the bot

Run these commands from the project folder:

```sh
npm ci
node bot.js
```

Keep the terminal or process running while you use the bot. On startup, it
logs the WebSocket port and signs in to Discord. Once the bot is online, it
registers `/join`, `/leave`, and `/shutdown` for the configured server. Press
`Ctrl+C` in the terminal to stop it normally.

### 6. Use the bot

- Join a Discord voice channel, then run `/join`. The bot joins the same
  channel. It joins self-muted and not self-deafened so it can observe
  speaking activity without sending audio.
- Run `/leave` to disconnect it from voice. The bot process and WebSocket
  server continue running.
- Run `/shutdown` to stop the bot process and close the WebSocket server.
  Only members with **Manage Server** can use this command.

### Foundry VTT / WebSocket connection

The bot broadcasts JSON messages when someone starts or stops speaking. A
message has this shape:

```json
{
  "type": "SPEAKING_UPDATE",
  "discordId": "DISCORD_USER_ID",
  "speaking": true
}
```

When speaking stops, `speaking` is `false`. The WebSocket port is `8765` by
default. If Foundry and the bot run on the same machine, the connection
address is `ws://localhost:8765`. If they run on different machines, use the
bot machine's reachable LAN address, for example
`ws://192.168.1.20:8765`, and allow that port through the host firewall as
needed.

The current WebSocket server uses unencrypted `ws://` and has no
authentication. Do not expose port `8765` directly to the public internet.
For a remote or HTTPS-hosted Foundry installation, use a secured network
configuration and a TLS-terminating `wss://` proxy; TLS and authentication
are not configured by this bot.

### Troubleshooting

- **`DISCORD_BOT_TOKEN is missing`** — Check that `.env` is in the same
  folder as `bot.js`, and that the token is assigned to
  `DISCORD_BOT_TOKEN`.
- **Server ID is missing or invalid** — Copy the server ID with Developer
  Mode enabled and set it as `DISCORD_GUILD_ID`.
- **Slash commands do not appear** — Confirm the bot is online, was invited
  with both required OAuth2 scopes, and is in the server whose ID is in
  `.env`. Check the terminal for a command-registration error.
- **The bot cannot join a voice channel** — Make sure the person using
  `/join` is already in that channel and the bot has **View Channels** and
  **Connect** permissions there.
- **The WebSocket port cannot be opened** — Check whether another process is
  using the port, then choose another value for `WS_PORT` and use the same
  port in the Foundry connection settings.
- **Node.js version error** — Install Node.js `22.12.0` or newer, then run
  `npm ci` again.

---

## ภาษาไทย

Project Bunny คือบอท Discord ที่เข้าห้องเสียงและส่งสถานะการพูดของสมาชิกไปยัง
WebSocket เพื่อใช้เชื่อมต่อกับ Foundry VTT บอท **ไม่ได้ส่งต่อหรือบันทึกเสียงพูด**

### ความสามารถ

- `/join` ให้บอทเข้าห้องเสียงเดียวกับผู้ใช้คำสั่ง
- `/leave` ให้บอทออกจากห้องเสียง
- `/shutdown` ปิดโปรเซสบอทและ WebSocket ใช้ได้เฉพาะสมาชิกที่มีสิทธิ์
  **Manage Server**
- ส่งข้อความ WebSocket ชนิด `SPEAKING_UPDATE` เมื่อสมาชิกเริ่มหรือหยุดพูด

### สิ่งที่ต้องมี

- Node.js เวอร์ชัน `22.12.0` ขึ้นไป (แนะนำรุ่น LTS ที่ยังได้รับการดูแล)
- บัญชี Discord ที่สร้างแอปพลิเคชันและเพิ่มบอทเข้าเซิร์ฟเวอร์ได้
- สิทธิ์จัดการเซิร์ฟเวอร์หรือเพิ่ม integration

### 1. สร้างแอปพลิเคชันและบอทใน Discord

1. เปิด [Discord Developer Portal](https://discord.com/developers/applications)
   แล้วเลือก **New Application**
2. ตั้งชื่อแอป เช่น **Project Bunny**
3. เปิดหน้า **Bot** แล้วสร้างบอท หากยังไม่มีบอท
4. คัดลอกหรือรีเซ็ต Bot Token ในหน้า Bot แล้วเก็บไว้เป็นความลับ
   ห้ามส่งให้ผู้อื่นหรือใส่ไว้ใน GitHub

### 2. เชิญบอทเข้าเซิร์ฟเวอร์ Discord

1. ใน Developer Portal เปิด **OAuth2 → URL Generator**
2. เลือก **Scopes**:
   - `bot`
   - `applications.commands`
3. ใน **Bot Permissions** เลือก:
   - **View Channels**
   - **Connect**
4. คัดลอก URL ที่สร้างขึ้น แล้วเปิดในเบราว์เซอร์
5. เลือกเซิร์ฟเวอร์และกดยืนยัน บัญชี Discord ที่ใช้ต้องมีสิทธิ์จัดการ
   เซิร์ฟเวอร์และเพิ่ม integration

ไม่จำเป็นต้องให้สิทธิ์ Administrator หากห้องเสียงมีการตั้ง permission
แยกต่างหาก ให้ตรวจว่าบอทมองเห็นและเชื่อมต่อห้องนั้นได้

### 3. คัดลอก Server ID

1. ใน Discord เปิด **User Settings → Advanced** แล้วเปิด **Developer Mode**
2. คลิกขวาที่เซิร์ฟเวอร์เป้าหมาย แล้วเลือก **Copy Server ID**

บอทจะลงทะเบียน Slash Commands ให้กับ Server ID ที่กำหนดใน `.env` ดังนั้นต้อง
เชิญบอทเข้าเซิร์ฟเวอร์เดียวกัน ปัจจุบันโปรเจกต์นี้ตั้งค่า Server ID ได้หนึ่งเซิร์ฟเวอร์

### 4. ตั้งค่าไฟล์ `.env`

สร้างไฟล์ชื่อ `.env` ในโฟลเดอร์เดียวกับโปรเจกต์ แล้วใส่:

```env
DISCORD_BOT_TOKEN=วาง_BOT_TOKEN_ตรงนี้
DISCORD_GUILD_ID=วาง_SERVER_ID_ตรงนี้
WS_PORT=8765
```

แทนค่าบรรทัดแรกด้วย Bot Token และบรรทัดที่สองด้วย Server ID ซึ่งเป็นตัวเลข
ไม่ต้องใส่วงเล็บมุม `WS_PORT` เป็นค่าทางเลือก หากไม่กำหนดจะใช้พอร์ต `8765`

ไฟล์ `.env` ถูกตั้งค่าให้ Git ไม่ติดตาม ห้าม commit หรือเผยแพร่ไฟล์นี้ หาก
Token รั่ว ให้รีเซ็ต Token ในหน้า Bot ของ Developer Portal แล้วแก้ค่าใน `.env`

### 5. ติดตั้งและเปิดบอท

เปิด Terminal หรือ PowerShell ในโฟลเดอร์โปรเจกต์ แล้วรัน:

```sh
npm ci
node bot.js
```

ต้องเปิดโปรเซสนี้ค้างไว้ขณะใช้บอท เมื่อเริ่มทำงาน บอทจะแสดงพอร์ต WebSocket
และเชื่อมต่อ Discord จากนั้นจะลงทะเบียนคำสั่ง `/join`, `/leave` และ
`/shutdown` ให้กับเซิร์ฟเวอร์ที่ตั้งค่าไว้ หากต้องการหยุดตามปกติ กด
`Ctrl+C` ใน Terminal

### 6. ใช้งานบอท

- เข้าห้องเสียงก่อน แล้วใช้ `/join` บอทจะเข้าห้องเดียวกัน โดยปิดไมค์ของตัวเอง
  และไม่ปิดการรับเสียง เพื่อสังเกตสถานะการพูด โดยไม่ได้ส่งเสียงออกไป
- ใช้ `/leave` เพื่อให้บอทออกจากห้องเสียง แต่โปรเซสบอทและ WebSocket จะยังทำงาน
- ใช้ `/shutdown` เพื่อปิดโปรเซสบอทและ WebSocket คำสั่งนี้จำกัดไว้สำหรับสมาชิก
  ที่มีสิทธิ์ **Manage Server**

### การเชื่อมต่อ Foundry VTT / WebSocket

เมื่อสมาชิกเริ่มหรือหยุดพูด บอทจะส่งข้อความ JSON ในรูปแบบนี้:

```json
{
  "type": "SPEAKING_UPDATE",
  "discordId": "DISCORD_USER_ID",
  "speaking": true
}
```

เมื่อหยุดพูด ค่า `speaking` จะเป็น `false` พอร์ตเริ่มต้นคือ `8765` หาก Foundry
และบอทอยู่เครื่องเดียวกัน ให้เชื่อมต่อที่ `ws://localhost:8765` หากอยู่คนละเครื่อง
ให้ใช้ IP ภายในเครือข่ายของเครื่องที่เปิดบอท เช่น
`ws://192.168.1.20:8765` และอนุญาตพอร์ตดังกล่าวใน Firewall ตามความจำเป็น

WebSocket ปัจจุบันใช้ `ws://` ที่ไม่มีการเข้ารหัสและไม่มีการยืนยันตัวตน
**อย่าเปิดพอร์ต 8765 สู่ Internet โดยตรง** หาก Foundry อยู่ภายนอกเครือข่าย
หรือเปิดผ่าน HTTPS ควรใช้เครือข่ายที่ปลอดภัยและ reverse proxy แบบ TLS
(`wss://`) ทั้งนี้โปรเจกต์บอทยังไม่ได้ตั้งค่า TLS หรือการยืนยันตัวตนไว้ให้

### วิธีแก้ปัญหาเบื้องต้น

- **`DISCORD_BOT_TOKEN is missing`** — ตรวจว่าไฟล์ `.env` อยู่โฟลเดอร์เดียวกับ
  `bot.js` และกำหนดค่า `DISCORD_BOT_TOKEN` แล้ว
- **ไม่พบหรือ Server ID ไม่ถูกต้อง** — เปิด Developer Mode แล้วคัดลอก Server ID
  ใหม่ จากนั้นกำหนดให้กับ `DISCORD_GUILD_ID`
- **ไม่เห็น Slash Commands** — ตรวจว่าบอทออนไลน์ ถูกเชิญด้วย OAuth2 scopes
  ทั้งสองรายการ และอยู่ในเซิร์ฟเวอร์ที่ตรงกับ ID ใน `.env` ตรวจข้อความผิดพลาด
  เรื่องลงทะเบียนคำสั่งใน Terminal ด้วย
- **บอทเข้าห้องเสียงไม่ได้** — ผู้ใช้ต้องอยู่ในห้องเสียงก่อนสั่ง `/join` และ
  บอทต้องมีสิทธิ์ **View Channels** กับ **Connect** ในห้องนั้น
- **เปิดพอร์ต WebSocket ไม่ได้** — ตรวจว่ามีโปรเซสอื่นใช้พอร์ตอยู่หรือไม่
  หากเปลี่ยน `WS_PORT` ต้องเปลี่ยนพอร์ตในค่าการเชื่อมต่อ Foundry ให้ตรงกัน
- **Node.js เวอร์ชันไม่รองรับ** — ติดตั้ง Node.js `22.12.0` ขึ้นไป แล้วรัน
  `npm ci` อีกครั้ง
