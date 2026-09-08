# JongNa — เอกสารโครงการ

JongNa คือระบบจัดการห้องพักโรงแรมแบบโมโนเรโป ประกอบด้วย Fastify API, React/Vite frontend และ shared TypeScript types

## โครงสร้างโครงการ

| โฟลเดอร์ | หน้าที่ |
| --- | --- |
| `apps/backend` | Fastify API, Prisma และ Better Auth |
| `apps/web` | React/Vite frontend |
| `packages/shared` | Zod schemas และ TypeScript types ที่ใช้ร่วมกัน |

## เริ่มต้นใช้งาน

ติดตั้ง dependencies จาก root ของโครงการ:

```bash
bun install
```

กำหนด environment variables สำหรับ backend:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
WEB_ORIGIN=http://127.0.0.1:5173
PORT=4001
```

สำหรับ frontend สามารถกำหนด API origin ได้ (หากไม่ได้กำหนด จะใช้ `http://<hostname>:4001`):

```env
VITE_API_ORIGIN=http://127.0.0.1:4001
```

รันทั้ง workspace:

```bash
bun run dev
```

ตรวจสอบ production build:

```bash
bun run build
```

## สิทธิ์การใช้งาน

ไม่มี RBAC ในโครงการนี้

- ผู้เยี่ยมชมที่ยังไม่เข้าสู่ระบบ สามารถดู dashboard, รายการห้องพัก, ค้นหาห้อง และดูรายละเอียดห้องได้
- ผู้ใช้ที่เข้าสู่ระบบผ่าน Better Auth สามารถสร้าง แก้ไข และลบห้องพัก รวมถึงสร้างประเภทห้องได้
- Backend ตรวจสอบ Better Auth session สำหรับทุก request ที่เปลี่ยนแปลงข้อมูล (`POST`, `PATCH`, `DELETE`)

## API ห้องพัก

Base URL: `/api/rooms`

| Method | Route | การเข้าถึง | รายละเอียด |
| --- | --- | --- | --- |
| `GET` | `/` | สาธารณะ | รายการห้องพัก; รองรับ `page`, `pageSize`, `search` |
| `GET` | `/status` | สาธารณะ | จำนวนห้องทั้งหมด/ว่าง/ไม่ว่าง/กำลังทำความสะอาด |
| `GET` | `/types` | สาธารณะ | รายการประเภทห้อง |
| `GET` | `/:id` | สาธารณะ | รายละเอียดห้องพัก |
| `POST` | `/` | ต้องเข้าสู่ระบบ | สร้างห้องพัก |
| `PATCH` | `/:id` | ต้องเข้าสู่ระบบ | แก้ไขห้องพัก |
| `DELETE` | `/:id` | ต้องเข้าสู่ระบบ | ลบห้องพักแบบ soft delete |
| `POST` | `/types` | ต้องเข้าสู่ระบบ | สร้างประเภทห้อง |

การค้นหา `GET /api/rooms?search=...` ค้นหาแบบไม่สนตัวพิมพ์เล็ก/ใหญ่จากหมายเลขห้องหรือชื่อประเภทห้อง

## หน้าเว็บ

| Route | รายละเอียด |
| --- | --- |
| `/` | Dashboard พร้อมการ์ดสรุป ตารางห้องพัก และการจัดการห้องสำหรับผู้ใช้ที่เข้าสู่ระบบ |
| `/rooms` | Room grid พร้อมช่องค้นหาหมายเลขห้องหรือประเภทห้อง |
| `/login` | เข้าสู่ระบบด้วย Better Auth |
| `/register` | สมัครสมาชิกด้วย Better Auth |

## Shared types

`packages/shared/src/RoomSchema.ts` เป็นแหล่งข้อมูลกลางของ:

- `Room`, `RoomType`, `RoomPage`, `DashboardStats`
- `RoomInput`, `RoomUpdate`, `RoomTypeInput`
- `RoomStatus` และ Zod validation schemas

Backend แปลง Prisma data เป็น JSON-friendly DTOs ก่อนตอบ API และ frontend ใช้ types เดียวกันผ่าน `@jongna/shared`

## สีของส่วนติดต่อ

| สี | Hex |
| --- | --- |
| พื้นหลัง | `#F2EFE7` |
| สีรอง | `#C8DFDB` |
| สีเน้น | `#66A3BF` |
| สีหลัก | `#3368A0` |
