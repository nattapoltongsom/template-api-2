## 1. What Changed
<!-- สรุปสั้น ๆ ว่าเพิ่มหรือแก้ไขอะไร (สั่ง AI สรุปตาม docs/guides/pr-review.md ได้เลย) -->

## 2. Impact on Existing Project & Endpoints
- **Endpoints Added / Updated:** `...`
- **Existing Endpoints / Shared Modules Affected:** `None` / `ระบุเส้นเดิมที่กระทบ`
- **DB Migration / Env Changes:** `None` / `ระบุไฟล์ up.sql, down.sql หรือ env ที่เพิ่ม`

## 3. Pre-Merge Checklist
- [ ] โครงสร้างตรงตาม [`AGENTS.md`](../AGENTS.md) (`api` → `domain` → `infrastructure` + ผูก DI ใน `container.ts`)
- [ ] มี Unit Test และ HTTP Integration Smoke Test ครอบคลุมส่วนที่เพิ่ม/แก้ตาม [`docs/guides/testing.md`](../docs/guides/testing.md)
- [ ] รัน `npm run verify` (`check:ci`, `arch:check`, `build`, `test`) ผ่านครบ และรีวิวโค้ดแล้ว
