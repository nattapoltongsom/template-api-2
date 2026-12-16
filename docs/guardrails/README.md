# Deterministic Guardrails

**Deterministic Guardrails** คือกฎที่บังคับด้วยเครื่องมืออัตโนมัติ (ให้ผลเหมือนเดิม 100% ทุกครั้ง ไม่ขึ้นกับดวงหรือความจำของคน/AI) ทุกด่านรันผ่านคำสั่งเดียวคือ:

```bash
npm run verify
```

---

## 1. ภาพรวม Guardrails ทั้ง 6 ด่าน

| ด่าน | เครื่องมือ | คำสั่ง | ไฟล์ Config | สิ่งที่ดักจับ |
| :--- | :--- | :--- | :--- | :--- |
| **1. Security Audit** | `npm audit` | `npm audit --audit-level=moderate` | `package-lock.json` | ช่องโหว่ระดับ moderate/high/critical ใน dependencies (ต้องเป็น `0 vulnerabilities`) |
| **2. Lint & Format** | Biome | `npm run check:ci` (แก้: `npm run check`) | [`biome.json`](../../biome.json) | Code style, unused imports, bug patterns, formatting (`src/**`, `__test__/**`) |
| **3. Architecture Boundaries** | dependency-cruiser | `npm run arch:check` | [`.dependency-cruiser.cjs`](../../.dependency-cruiser.cjs) | การ import ข้ามชั้น Clean Architecture, circular dependencies, ไฟล์ orphan ที่ลืมผูก DI/Route, การดึง `devDependencies` เข้า `src/` |
| **4. Static Type Safety** | TypeScript 6 (`strict`) | `npm run build` | [`tsconfig.json`](../../tsconfig.json) | Type mismatch, null/undefined safety, contract ที่พังข้าม layer |
| **5. Unit & HTTP Smoke Tests** | Jest + `light-my-request` | `npm test` | [`jest.config.ts`](../../jest.config.ts) | Logic ของ Service/Repository/Adapter/Validator/Config + Express 5 wiring จริงแบบ in-memory (ไม่เปิด TCP port จึงรันได้ในทุก AI Sandbox) |
| **6. Coverage Threshold** | Jest Coverage | `npm test` | [`jest.config.ts`](../../jest.config.ts) | กันไม่ให้เพิ่มโค้ดใหม่โดยไม่เขียนเทสต์ (`statements >= 80%`, `branches >= 65%`, `functions >= 80%`, `lines >= 80%`) |

---

## 2. รายละเอียดกฎ Architecture Boundaries (`.dependency-cruiser.cjs`)

1. **Hygiene**:
   - `no-circular`: ห้าม circular import ทุกจุด (แยก contract ลง `*-interface.ts` หรือ `router-interface.ts`)
   - `no-orphans-in-layers`: ทุกไฟล์ใน `src/{api,domain,infrastructure}` ต้องถูกเรียกใช้งานจริง (กันลืมผูกใน `container.ts` / `routes.ts`)
   - `not-to-unresolvable` / `not-to-dev-dep`: ห้าม import ไฟล์ที่หาไม่เจอ หรือ import `devDependencies` เข้า `src/`
2. **Domain Layer (`src/domain/`)**:
   - ห้าม import `src/api`, `src/cmd`, `src/config`, `src/index.ts`
   - อนุญาตให้ import จาก `src/infrastructure/` ได้เฉพาะไฟล์ `*-interface.ts` เท่านั้น
   - ห้าม import `express`, `axios`, `pg`, `cors`, `helmet`, `dotenv`, `http`/`https`
   - `entity.ts` ต้องเป็น pure domain object (ห้าม import `infrastructure/` หรือ `service.ts`)
3. **API Layer (`src/api/`)**:
   - มีเพียง `src/api/di/container.ts` (Composition Root) เท่านั้นที่ import `src/infrastructure/`, `src/config/`, และ concrete `src/domain/*/service.ts` ได้
   - ห้าม `src/api/` import `pg` หรือ `axios` ตรง ๆ
4. **Infrastructure Layer (`src/infrastructure/`)**:
   - ห้าม import `src/api`, `src/cmd`, `express`, หรือ `src/domain/*/{service,interface}.ts`
   - `repositories/` ห้ามใช้ `axios` หรือ `adapters/`; `adapters/` ห้ามใช้ `pg`, `db/`, หรือ `repositories/`
5. **Cross-Cutting (`src/helpers/`, `src/config/`)**:
   - ห้าม import ย้อนกลับเข้า app layers

---

## 3. การรันบน CI (`.github/workflows/pr-quality-check.yml`)

ทุกครั้งที่ push หรือเปิด Pull Request เข้า `main`, `master`, `develop` GitHub Actions จะรัน Guardrails ครบทุกด่าน (1–6) ตามลำดับ จากนั้นรัน [`.github/scripts/pr-review.mjs`](../../.github/scripts/pr-review.mjs) เพื่อโพสต์ **Deterministic PR Summary** (แยกไฟล์ที่เปลี่ยนตาม layer) ลงทั้ง Job Summary และ PR Comment พร้อมเสริมด้วย Gemini AI Review เมื่อมีการตั้งค่า `GEMINI_API_KEY` ใน GitHub Repository Secrets
