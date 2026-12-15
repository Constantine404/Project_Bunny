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
- An existing Discord bot that is already in the target server.
- The bot token and target server ID.

This repository contains source code only. It assumes the Discord bot and its
server access have already been set up.

### Server ID

1. In Discord, open **User Settings → Advanced** and turn on **Developer Mode**.
2. Right-click the target server and choose **Copy Server ID**.

The bot registers its slash commands for the server ID in `.env`. The bot must
already be in that server. This project currently registers commands for one
configured server.

### Configure the environment

In the project folder, create a file named `.env` with:

```env
DISCORD_BOT_TOKEN=PASTE_YOUR_BOT_TOKEN_HERE
DISCORD_GUILD_ID=PASTE_YOUR_SERVER_ID_HERE
WS_PORT=8765
# Optional; required only when using the Cloudflare Tunnel profile.
CLOUDFLARE_TUNNEL_TOKEN=PASTE_YOUR_CLOUDFLARE_TUNNEL_TOKEN_HERE
```

Replace the first two values with your bot token and server ID. Use the
numeric server ID, with no angle brackets. `WS_PORT` is optional; if omitted,
the bot uses port `8765`. `CLOUDFLARE_TUNNEL_TOKEN` is only needed if you use
the Cloudflare Tunnel profile; keep it private and do not commit `.env`.

The `.env` file is ignored by Git. Never commit or publish it. If the token is
ever exposed, reset it on the Bot page in the Developer Portal and update
`.env`.

### Run with Docker

Install Docker Desktop (or Docker Engine with the Compose plugin), then create
the `.env` file above. Build and start the bot from the project folder:

```powershell
docker compose up --build -d
docker compose logs -f
```

The logs show startup, Discord command registration and use, voice connection
changes, Foundry WebSocket connections, and speaker-status broadcasts. Errors
from Discord, voice, or WebSocket connections are also written to the logs.

The WebSocket bridge is available at `ws://localhost:8765` by default. If you
set a custom `WS_PORT`, Compose publishes that port instead. Stop the container
with `docker compose down`; after an unexpected failure, Docker retries it up
to five times. The `.env` file is passed into the container and excluded from
the image.

The published WebSocket port may be reachable from other machines on your
network. Do not expose it directly to the public internet; see the security
note in the Foundry VTT / WebSocket section.

### Test with a Cloudflare Tunnel

Create a Named Tunnel in the Cloudflare Zero Trust dashboard, copy its tunnel
token, and add it as `CLOUDFLARE_TUNNEL_TOKEN` in `.env`. Configure a
Public Hostname for the tunnel to point to `http://bot:8765` (or
`http://bot:<your-WS_PORT>` if you changed the port). Then start the optional
Cloudflare Tunnel profile:

```powershell
docker compose --profile tunnel up --build -d
docker compose logs -f cloudflared
```

Connect your WebSocket client to the hostname configured in Cloudflare using
`wss://`, for example `wss://foundry.example.com`. Stop the tunnel with
`docker compose --profile tunnel down` when finished.

The hostname is publicly reachable, and this WebSocket server has no
authentication. Use a test hostname and share it carefully. The tunnel does
not add authentication to the WebSocket server. Treat the tunnel token like a
password; do not commit it or share it in chat.

### Use the bot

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
- **Slash commands do not appear** — Confirm the bot is online and is in the
  server whose ID is in `.env`; check the terminal for a
  command-registration error.
- **The bot cannot join a voice channel** — Make sure the person using
  `/join` is already in that channel and the bot has **View Channels** and
  **Connect** permissions there.
- **The WebSocket port cannot be opened** — Check whether another process is
  using the port, then choose another value for `WS_PORT` and use the same
  port in the Foundry connection settings.
- **Node.js version error** — Confirm the server is running Node.js
  `22.12.0` or newer.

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
- มี Discord Bot ที่เพิ่มเข้าเซิร์ฟเวอร์เป้าหมายไว้แล้ว
- มี Bot Token และ Server ID ของเซิร์ฟเวอร์เป้าหมาย

Repository นี้มีเฉพาะไฟล์ซอร์สโค้ด โดยถือว่าตั้งค่าบอท Discord และสิทธิ์เข้า
เซิร์ฟเวอร์ไว้เรียบร้อยแล้ว

### Server ID

1. ใน Discord เปิด **User Settings → Advanced** แล้วเปิด **Developer Mode**
2. คลิกขวาที่เซิร์ฟเวอร์เป้าหมาย แล้วเลือก **Copy Server ID**

บอทจะลงทะเบียน Slash Commands ให้กับ Server ID ที่กำหนดใน `.env` บอทต้องอยู่ใน
เซิร์ฟเวอร์นั้นอยู่แล้ว ปัจจุบันโปรเจกต์นี้ตั้งค่า Server ID ได้หนึ่งเซิร์ฟเวอร์

### ตั้งค่าไฟล์ `.env`

สร้างไฟล์ชื่อ `.env` ในโฟลเดอร์เดียวกับโปรเจกต์ แล้วใส่:

```env
DISCORD_BOT_TOKEN=วาง_BOT_TOKEN_ตรงนี้
DISCORD_GUILD_ID=วาง_SERVER_ID_ตรงนี้
WS_PORT=8765
# ไม่บังคับ; จำเป็นเฉพาะเมื่อใช้ Cloudflare Tunnel profile
CLOUDFLARE_TUNNEL_TOKEN=วาง_CLOUDFLARE_TUNNEL_TOKEN_ตรงนี้
```

แทนค่าบรรทัดแรกด้วย Bot Token และบรรทัดที่สองด้วย Server ID ซึ่งเป็นตัวเลข
ไม่ต้องใส่วงเล็บมุม `WS_PORT` เป็นค่าทางเลือก หากไม่กำหนดจะใช้พอร์ต `8765`
ส่วน `CLOUDFLARE_TUNNEL_TOKEN` ใช้เฉพาะเมื่อต้องการเปิด Cloudflare Tunnel
ห้าม commit ไฟล์ `.env` หรือเปิดเผย Token

ไฟล์ `.env` ถูกตั้งค่าให้ Git ไม่ติดตาม ห้าม commit หรือเผยแพร่ไฟล์นี้ หาก
Token รั่ว ให้รีเซ็ต Token ในหน้า Bot ของ Developer Portal แล้วแก้ค่าใน `.env`

### ใช้งานด้วย Docker

ติดตั้ง Docker Desktop (หรือ Docker Engine พร้อม Compose plugin) แล้วสร้าง
ไฟล์ `.env` ตามตัวอย่างด้านบน จากโฟลเดอร์โปรเจกต์ให้ Build และเริ่มบอท:

```powershell
docker compose up --build -d
docker compose logs -f
```

Log จะแสดงสถานะเริ่มระบบ การลงทะเบียนและใช้งานคำสั่ง Discord การเชื่อมต่อห้องเสียง
การเชื่อมต่อ Foundry ผ่าน WebSocket และการส่งสถานะการพูด รวมถึงข้อผิดพลาดจาก
Discord, voice และ WebSocket

ค่าเริ่มต้น WebSocket จะเชื่อมต่อได้ที่ `ws://localhost:8765` หากกำหนด
`WS_PORT` เอง Compose จะเปิดพอร์ตนั้นแทน ใช้ `docker compose down` เพื่อหยุด
Container หากโปรเซสล้มเหลว Docker จะลองเริ่มใหม่ได้สูงสุดห้าครั้ง ไฟล์ `.env`
จะถูกส่งเข้า Container โดยไม่ถูกนำไปรวมใน Image

พอร์ต WebSocket ที่เปิดอาจเข้าถึงได้จากเครื่องอื่นในเครือข่าย
ห้ามเปิดพอร์ตนี้สู่ Internet โดยตรง อ่านคำเตือนด้านความปลอดภัยในหัวข้อ
การเชื่อมต่อ Foundry VTT / WebSocket

### ทดสอบผ่าน Cloudflare Tunnel

สร้าง Named Tunnel ใน Cloudflare Zero Trust Dashboard แล้วคัดลอก Tunnel Token
ไปใส่ใน `.env` ที่ `CLOUDFLARE_TUNNEL_TOKEN` จากนั้นตั้งค่า Public Hostname
ของ Tunnel ให้ชี้ไปที่ `http://bot:8765` (หรือ `http://bot:<WS_PORT>` หาก
เปลี่ยนพอร์ต) แล้วเปิด Tunnel profile:

```powershell
docker compose --profile tunnel up --build -d
docker compose logs -f cloudflared
```

ให้ WebSocket client เชื่อมต่อด้วย Hostname ที่ตั้งค่าไว้ใน Cloudflare โดยใช้
`wss://` เช่น `wss://foundry.example.com` เมื่อทดสอบเสร็จให้หยุด Tunnel ด้วย
`docker compose --profile tunnel down`

Hostname นี้เข้าถึงได้แบบสาธารณะ และ WebSocket ไม่มีระบบยืนยันตัวตน
ควรใช้ Hostname สำหรับทดสอบและระมัดระวังในการแชร์ URL Tunnel ไม่ได้เพิ่ม
ระบบยืนยันตัวตนให้ WebSocket เก็บ Tunnel Token เป็นความลับ ห้าม commit หรือ
ส่ง Token ในแชต

### ใช้งานบอท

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
- **ไม่เห็น Slash Commands** — ตรวจว่าบอทออนไลน์และอยู่ในเซิร์ฟเวอร์ที่ตรงกับ ID
  ใน `.env` ตรวจข้อความผิดพลาดเรื่องลงทะเบียนคำสั่งใน Terminal ด้วย
- **บอทเข้าห้องเสียงไม่ได้** — ผู้ใช้ต้องอยู่ในห้องเสียงก่อนสั่ง `/join` และ
  บอทต้องมีสิทธิ์ **View Channels** กับ **Connect** ในห้องนั้น
- **เปิดพอร์ต WebSocket ไม่ได้** — ตรวจว่ามีโปรเซสอื่นใช้พอร์ตอยู่หรือไม่
  หากเปลี่ยน `WS_PORT` ต้องเปลี่ยนพอร์ตในค่าการเชื่อมต่อ Foundry ให้ตรงกัน
- **Node.js เวอร์ชันไม่รองรับ** — ตรวจว่าเซิร์ฟเวอร์ใช้ Node.js
  `22.12.0` ขึ้นไป
