# BG Discord Bot

บอท Discord สำหรับจัดเตรียม workspace ในเซิร์ฟเวอร์ โดยสร้าง roles, หมวดหมู่, ห้องข้อความ และห้องเสียงตาม config พร้อมคำสั่งจัดการ roles และ channels

## สิ่งที่ต้องมี

- [Bun](https://bun.sh/) 1.x
- Node.js 22 ขึ้นไป
- Discord application และ bot token จาก Discord Developer Portal

## ติดตั้งและตั้งค่า

ติดตั้ง dependencies:

```bash
bun install
```

สร้างไฟล์ `.env` ที่ root ของโปรเจกต์:

```env
DISCORD_TOKEN=ใส่บอทโทเคนที่นี่
DISCORD_CLIENT_ID=ใส่แอปพลิเคชันไอดีที่นี่
DISCORD_GUILD_ID=ใส่เซิร์ฟเวอร์ไอดีสำหรับทดสอบ
JIRA_BASE_URL=https://your-site.atlassian.net
JIRA_EMAIL=อีเมลบัญชี Jira
JIRA_API_TOKEN=Jira API token
# JIRA_ISSUE_TYPE=Task
```

`DISCORD_GUILD_ID` เป็นตัวเลือก แนะนำให้ใส่ระหว่างพัฒนาเพื่อ register slash commands ในเซิร์ฟเวอร์ทดสอบ ถ้าไม่ใส่ บอทจะ register commands แบบ global

## สิทธิ์ของบอท

ตอนเชิญบอทเข้าเซิร์ฟเวอร์ ให้เปิด scopes `bot` และ `applications.commands` และให้สิทธิ์:

- `Manage Roles` สำหรับสร้างและลบ roles
- `Manage Channels` สำหรับสร้างและลบหมวดหมู่และ channels
- `Send Messages` และ `Embed Links` ใน channel ที่ใช้ประกาศ task

ผู้ใช้ที่เรียก `/setup` ต้องมี `Manage Server` ส่วน role ของบอทควรอยู่สูงกว่า roles ที่ต้องการจัดการ

สำหรับ Jira Cloud ให้ใช้ base URL, อีเมล และ API token ของบัญชีที่มีสิทธิ์ดู project และสร้าง issue ใน Jira project เปลี่ยน `JIRA_ISSUE_TYPE` ได้ถ้า project ใช้ชื่อ issue type อื่นนอกจาก `Task` บัญชีนี้เป็นบัญชีที่ Jira จะบันทึกเป็นผู้สร้าง issue

## รันโปรเจกต์

โหมดพัฒนา:

```bash
bun run dev
```

ตรวจ TypeScript และ build:

```bash
bun run build
```

รัน build ที่สร้างไว้:

```bash
bun run start
```

## รันด้วย Docker Compose

สร้างไฟล์ `.env` ตามตัวอย่างด้านบน แล้ว build และเริ่มบอท:

```bash
docker compose up --build -d
```

ดู log:

```bash
docker compose logs -f bot
```

หยุดบอท:

```bash
docker compose down
```

Compose จะส่งค่าจาก `.env` เข้า container โดยไฟล์ `.env` จะไม่ถูก copy เข้า image

จัดรูปแบบและตรวจรูปแบบโค้ด:

```bash
bun run format
bun run format:check
```

## คำสั่ง Discord

| คำสั่ง | การทำงาน | สิทธิ์ผู้ใช้ |
| --- | --- | --- |
| `/setup` | สร้าง roles, categories และ channels ที่กำหนดใน config | Manage Server |
| `/roles list` | แสดง roles ในเซิร์ฟเวอร์ | Manage Roles |
| `/roles create name:<ชื่อ> color:<#RRGGBB>` | สร้าง role; สีเป็นตัวเลือก | Manage Roles |
| `/roles delete name:<ชื่อ>` | ลบ role ตามชื่อ | Manage Roles |
| `/channels list` | แสดง channels | Manage Channels |
| `/channels create name:<ชื่อ> type:<text/voice>` | สร้างห้องข้อความหรือห้องเสียง | Manage Channels |
| `/channels delete name:<ชื่อ>` | ลบ channel ตามชื่อ | Manage Channels |
| `/jira-task` | เลือก Jira project แล้วกรอกชื่องานและรายละเอียดแบบส่วนตัว | Send Messages |

การเลือก project และกรอกแบบฟอร์ม Jira จะเห็นเฉพาะผู้ใช้ที่เริ่มคำสั่ง เมื่อสร้าง issue สำเร็จ บอทจะโพสต์ embed ที่มีชื่องาน, รายละเอียด, project และลิงก์ Jira ลง channel ที่เรียกคำสั่ง ทุกคนที่เห็น channel จะเห็นประกาศนี้

ค่า workspace ถูกแยกไว้ใต้ `src/config/`: `roles.ts` เก็บ role config, `categories/` เก็บ config ของแต่ละหมวด, `customers/` เก็บ type และรายชื่อลูกค้า และ `workspace.ts` รวมรายการทั้งหมดให้ `/setup` ใช้ โดย category แต่ละไฟล์ระบุชื่อหมวด, roles ที่เข้าถึงได้, `channels` สำหรับห้องข้อความ และ `voiceChannels` สำหรับห้องเสียง

`/setup` ทำงานแบบ upsert: ถ้าพบ role, category หรือ channel ที่ตรงกับ config จะอัปเดต resource เดิม; ถ้าไม่พบจึงสร้างใหม่ การเปลี่ยนชื่อให้ใส่ชื่อเดิมใน `previousNames` เพื่อให้ระบบหาแล้ว rename ของเดิมได้ เช่น:

```ts
roles: [{ name: 'Cloud & Infrastructure', previousNames: ['Cloud Team'] }],
categories: [
  {
    name: '☁️ CLOUD & INFRASTRUCTURE',
    previousNames: ['CLOUD & INFRASTRUCTURE'],
    access: ['Cloud & Infrastructure', 'Management'],
    channels: [
      { name: '💬-team-chat', previousNames: ['💬-cloud-chat'], topic: 'คุยงานของทีม' },
    ],
    voiceChannels: [{ name: '🔊-team-voice', userLimit: 10 }],
  },
],
```

การตั้งค่าที่ระบุใน config จะถูก sync ให้ตรงทุกครั้งที่รัน `/setup` ส่วน resource ที่เอาออกจาก config จะไม่ถูกลบโดยอัตโนมัติ

## โครงสร้างโปรเจกต์

```text
src/
├── commands/             # Slash commands
├── config/
│   ├── categories/       # Config แยกตาม category/team
│   ├── customers/        # Type และรายชื่อลูกค้า
│   ├── roles.ts          # Workspace roles
│   └── workspace.ts      # รวม config สำหรับ /setup
├── events/               # Discord ready และ interaction handlers
├── services/             # การสร้างและจัดการ roles/channels
└── index.ts              # จุดเริ่มต้นของบอท
```
