# Documentation Map (`docs/`)

เอกสารในโปรเจกต์นี้ถูกแยกออกเป็น **3 หมวดชัดเจน** เพื่อให้ทั้งคนและ AI อ่านเข้าใจง่าย ไม่ปนกัน และโหลดเฉพาะส่วนที่ต้องใช้จริง:

```text
docs/
├── README.md                          # แผนผังเอกสารทั้งหมด (ไฟล์นี้)
├── guardrails/                        # 1. Deterministic Guardrails — กฎที่เครื่องตรวจอัตโนมัติ (CI + Local)
│   └── README.md                      #    Biome, dependency-cruiser, TypeScript, Jest + Coverage, HTTP Smoke, npm audit
├── guides/                            # 2. Engineering Guides — มาตรฐานการเขียนโค้ด เทสต์ และรีวิว PR
│   ├── architecture.md                #    Clean Architecture layers, DI, Reuse Rule, Locked Stack Decisions
│   ├── testing.md                     #    Unit Tests, Sandbox-Safe HTTP Smoke Tests, Coverage Thresholds
│   └── pr-review.md                   #    การไล่ Impact ข้าม Endpoint และ Format สำหรับสรุป PR
└── ai-harness/                        # 3. AI Agent Harness — โครงสร้างคุม AI ข้ามค่าย & Recipes งานซ้ำ
    ├── README.md                      #    วิธีทำงานของ AGENTS.md, Shims (Claude/Cursor/Copilot), Progressive Disclosure
    └── recipes/
        └── add-domain.md              #    Step-by-step Recipe สร้าง Domain ใหม่ครบทุก Layer
```

## อ่านเริ่มจากตรงไหนดี?
- **เพิ่งเข้าโปรเจกต์ / อยากรู้ว่ามี Guardrails อะไรคุมคุณภาพอยู่บ้าง** → [`docs/guardrails/README.md`](./guardrails/README.md)
- **กำลังเขียนโค้ด / ออกแบบ Domain / แก้ Architecture** → [`docs/guides/architecture.md`](./guides/architecture.md)
- **กำลังเพิ่ม Domain หรือ Endpoint ใหม่ทั้งชุด** → [`docs/ai-harness/recipes/add-domain.md`](./ai-harness/recipes/add-domain.md)
- **กำลังเขียนหรือแก้ Unit / HTTP Smoke Tests** → [`docs/guides/testing.md`](./guides/testing.md)
- **กำลังรีวิวโค้ดหรือเปิด Pull Request** → [`docs/guides/pr-review.md`](./guides/pr-review.md)
- **อยากเข้าใจหรือนำ AI Agent Harness Pattern ไปใช้ต่อในโปรเจกต์อื่น** → [`docs/ai-harness/README.md`](./ai-harness/README.md)
