# AI Agent Harness Pattern

**AI Agent Harness** คือโครงสร้างไฟล์และเวิร์กโฟลว์ที่ทำให้ AI Coding Agents ทุกค่าย (Antigravity, Claude Code, Codex, GitHub Copilot) ทำงานบนโปรเจกต์นี้ด้วยมาตรฐานเดียวกัน ประหยัด Token และตรวจสอบตัวเองได้ก่อนส่งงาน

---

## 1. สถาปัตยกรรมของ Harness ในโปรเจกต์นี้

```text
AGENTS.md                               ← Single Source of Truth (สั้น ~25 บรรทัด โหลดทุกแชท)
├── CLAUDE.md                           ← Thin Shim สำหรับ Claude Code (`@AGENTS.md`)
└── .github/copilot-instructions.md     ← Thin Shim สำหรับ GitHub Copilot PR Review

docs/                                   ← Progressive Disclosure (AI โหลดเฉพาะไฟล์ที่ตรงงาน)
├── guardrails/README.md                ← กฎที่เครื่องตรวจอัตโนมัติ (Biome, depcruise, TS, Jest)
├── guides/
│   ├── architecture.md                 ← กฎ Clean Architecture + Locked Stack Decisions
│   ├── testing.md                      ← แนวทาง Unit Test + HTTP Smoke Test
│   └── pr-review.md                    ← การไล่ Impact + Format สรุป PR
└── ai-harness/
    ├── README.md                       ← เอกสารนี้
    └── recipes/add-domain.md           ← Recipe สร้าง Domain ใหม่แบบครบขั้นตอน
```

---

## 2. หลักการออกแบบ 4 ข้อ (Reusable Pattern)

1. **Single Source of Truth + Thin Shims**:
   - กฎหลักอยู่ใน [`AGENTS.md`](../../AGENTS.md) ที่เดียวเท่านั้น
   - ไฟล์ของแต่ละค่าย (`CLAUDE.md`, `.github/copilot-instructions.md`) ทำหน้าที่เป็นตัวชี้ (pointer) สั้น ๆ ห้ามคัดลอกกฎซ้ำเพื่อป้องกันเอกสารไม่ตรงกัน
2. **Progressive Disclosure (ประหยัด Token & กัน Context Rot)**:
   - `AGENTS.md` เก็บเฉพาะ Tech Stack, Commands, Core Rules 5 ข้อ และลิงก์ไปยังเอกสารเฉพาะทาง
   - AI จะเปิดอ่านไฟล์ใน `docs/guides/` หรือ `docs/ai-harness/recipes/` เฉพาะเมื่อทำภารกิจนั้นจริง ๆ
3. **Deterministic Feedback Loop (`npm run verify`)**:
   - AI ไม่ต้องเดาว่าโค้ดผ่านมาตรฐานหรือยัง แค่รัน `npm run verify` ก็จะได้ผลตรวจทั้ง Lint, Architecture Boundaries, TypeScript, Unit Tests, HTTP Smoke Tests และ Coverage Thresholds ในคำสั่งเดียว
   - HTTP Smoke Tests ใช้ `light-my-request` (in-memory, ไม่ bind TCP port) จึงรันผ่านได้แม้ใน AI Sandbox ที่ปิด network/port
4. **Locked Stack Decisions (กัน AI "หวังดีเปลี่ยนโครง")**:
   - ระบุข้อห้ามเชิงสถาปัตยกรรมไว้ชัดใน [`docs/guides/architecture.md`](../guides/architecture.md) (เช่น ห้ามแอบเพิ่ม ORM, DI framework, schema library ใหม่) เพื่อลด drift เมื่อมีคนหรือ AI หลายตัวทำงานร่วมกัน

---

## 3. การตั้งค่า Automated PR Summary & AI Review บน GitHub

Workflow [`.github/workflows/pr-quality-check.yml`](../../.github/workflows/pr-quality-check.yml) เรียก [`.github/scripts/pr-review.mjs`](../../.github/scripts/pr-review.mjs) อัตโนมัติทุกครั้งที่เปิดหรืออัปเดต PR:
- **โหมดเริ่มต้น (ไม่ต้องตั้ง Secret)**: โพสต์ **PR Change Summary by Layer** + สถานะการเพิ่ม/แก้เทสต์ลงใน PR Comment และ GitHub Actions Job Summary เสมอ
- **โหมดเสริม Gemini AI Review (ฟรี)**: ไปที่ **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret** แล้วเพิ่ม `GEMINI_API_KEY` (สามารถตั้ง `GEMINI_MODEL` เพิ่มเติมได้ ค่าเริ่มต้นคือ `gemini-2.5-flash`)
