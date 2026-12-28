# Student Management System (ระบบจัดการนักเรียน)

Mini Project รายวิชา **การออกแบบและการจัดการฐานข้อมูล** พัฒนาด้วย **HTML5, CSS3 และ JavaScript (Frontend Only)** โดยจำลองการจัดเก็บข้อมูลแบบสัมพันธ์ (Relational Database) ผ่าน **LocalStorage** เพื่อไม่ให้ข้อมูลหายเมื่อรีเฟรชหน้าเว็บ

---

## 1. โครงสร้างไฟล์ในโปรเจกต์

| ไฟล์ | หน้าที่ |
| :--- | :--- |
| `index.html` | โครงสร้างหน้าเว็บแบบ Modern Dashboard, Sidebar, Top Navigation, 7 เมนูหลัก และ Modal |
| `style.css` | สไตล์โทนสีน้ำเงิน-ขาว แบบ Minimal & Clean UI รองรับ Desktop, Tablet และ Mobile (Responsive) |
| `script.js` | จัดการฐานข้อมูลจำลองใน LocalStorage, CRUD ทุกตาราง, ตรวจสอบความถูกต้อง (Validation), ป้องกันข้อมูลซ้ำ, กราฟ Canvas และคำนวณเกรดอัตโนมัติ |
| `README.md` | เอกสารประกอบส่งงาน: ER-Diagram, Relational Schema, ความสัมพันธ์ตาราง, ข้อมูลตัวอย่าง และคู่มือนำขึ้น GitHub Pages |

---

## 2. เมนูและฟังก์ชันหลัก (7 เมนู)

1. **Dashboard (ภาพรวมระบบ)** — แสดงจำนวนนักเรียน ห้องเรียน ครู รายวิชา กราฟแท่งจำนวนนักเรียนตามห้อง กราฟโดนัทสัดส่วนเกรด รายชื่อนักเรียนล่าสุด 5 คน และเมนูลัด
2. **Students (จัดการข้อมูลนักเรียน)** — เพิ่ม/แก้ไข/ลบ ดูรายละเอียดนักเรียน ค้นหาและกรองตามห้องเรียนหรือสถานะ ป้องกันรหัสนักเรียนซ้ำ
3. **Classrooms (จัดการห้องเรียน)** — เพิ่ม/แก้ไข/ลบห้องเรียน กำหนดครูที่ปรึกษา แสดงรายชื่อนักเรียนในแต่ละห้อง และป้องกันการลบห้องที่มีนักเรียนอยู่ (`ON DELETE RESTRICT`)
4. **Teachers (จัดการข้อมูลครู)** — เพิ่ม/แก้ไข/ลบข้อมูลครู แสดงรายวิชาที่สอนและห้องที่เป็นที่ปรึกษา
5. **Subjects (จัดการรายวิชา)** — เพิ่ม/แก้ไข/ลบรายวิชา กำหนดหน่วยกิตและครูผู้สอน แสดงจำนวนนักเรียนที่ลงทะเบียน
6. **Enrollments (ลงทะเบียนเรียน)** — เชื่อมโยงนักเรียนกับรายวิชา (Junction Table) ป้องกันการลงทะเบียนซ้ำในภาคเรียนเดียวกัน (`UNIQUE (student_id, subject_id, semester)`)
7. **Grades (จัดการผลการเรียน)** — บันทึกคะแนนเก็บ (20) + กลางภาค (30) + ปลายภาค (50) คำนวณเกรดอัตโนมัติ ค้นหาผลการเรียนตามรหัสนักเรียน พร้อมการ์ดสรุป GPA รายบุคคล

---

## 3. ER-Diagram (Entity-Relationship Diagram)

ฐานข้อมูลออกแบบตามหลัก Normalization (3NF) มีทั้งหมด **6 ตาราง** (ครบทั้ง 5 ตารางหลักตามโจทย์ และแยกตาราง `Grades` เพิ่มความชัดเจนในการจัดการผลการเรียน)

```mermaid
erDiagram
    TEACHERS {
        varchar teacher_id PK "รหัสครู"
        varchar prefix "คำนำหน้า"
        varchar first_name "ชื่อ"
        varchar last_name "นามสกุล"
        varchar department "กลุ่มสาระฯ"
        varchar email UK "อีเมล (ไม่ซ้ำ)"
        varchar phone "เบอร์โทรศัพท์"
    }

    CLASSROOMS {
        varchar classroom_id PK "รหัสห้องเรียน"
        varchar classroom_name UK "ชื่อห้อง เช่น ม.4/1"
        varchar grade_level "ระดับชั้น"
        varchar room_number "เลขห้อง"
        varchar advisor_id FK "ครูที่ปรึกษา (nullable)"
        varchar academic_year "ปีการศึกษา"
    }

    STUDENTS {
        varchar student_id PK "รหัสนักเรียน (ไม่ซ้ำ)"
        varchar prefix "คำนำหน้า"
        varchar first_name "ชื่อ"
        varchar last_name "นามสกุล"
        varchar gender "เพศ"
        date birth_date "วันเกิด"
        varchar classroom_id FK "รหัสห้องเรียน"
        varchar email "อีเมล"
        varchar phone "เบอร์โทรศัพท์"
        varchar status "กำลังศึกษา/ลาพัก/จบการศึกษา"
        datetime created_at "วันที่เพิ่มข้อมูล"
    }

    SUBJECTS {
        varchar subject_id PK "รหัสวิชา"
        varchar subject_name "ชื่อรายวิชา"
        decimal credits "หน่วยกิต"
        varchar subject_group "กลุ่มสาระฯ"
        varchar teacher_id FK "ครูผู้สอน (nullable)"
        text description "คำอธิบายรายวิชา"
    }

    ENROLLMENTS {
        varchar enrollment_id PK "รหัสการลงทะเบียน"
        varchar student_id FK "รหัสนักเรียน"
        varchar subject_id FK "รหัสวิชา"
        varchar semester "ภาคเรียน เช่น 1/2569"
        date enrolled_date "วันที่ลงทะเบียน"
    }

    GRADES {
        varchar grade_id PK "รหัสผลการเรียน"
        varchar enrollment_id FK,UK "รหัสการลงทะเบียน (1:1)"
        decimal assignment_score "คะแนนเก็บ (0-20)"
        decimal midterm_score "คะแนนกลางภาค (0-30)"
        decimal final_score "คะแนนปลายภาค (0-50)"
        decimal total_score "คะแนนรวม (0-100)"
        varchar grade_letter "เกรด (4 - 0)"
        decimal grade_point "ค่าระดับคะแนน"
        varchar remark "หมายเหตุ"
        datetime updated_at "แก้ไขล่าสุด"
    }

    TEACHERS ||--o{ CLASSROOMS : "เป็นครูที่ปรึกษา (1:M)"
    TEACHERS ||--o{ SUBJECTS : "สอนรายวิชา (1:M)"
    CLASSROOMS ||--o{ STUDENTS : "สังกัดห้องเรียน (1:M)"
    STUDENTS ||--o{ ENROLLMENTS : "ลงทะเบียน (1:M)"
    SUBJECTS ||--o{ ENROLLMENTS : "มีผู้ลงทะเบียน (1:M)"
    ENROLLMENTS ||--o| GRADES : "มีผลการเรียน (1:0..1)"
```

---

## 4. Relational Schema

สัญลักษณ์: **`PK`** = Primary Key (ขีดเส้นใต้/ตัวหนา), *`FK`* = Foreign Key, `UK` = Unique Key

1. **Teachers** (**`teacher_id`**, `prefix`, `first_name`, `last_name`, `department`, `email` [UK], `phone`)
2. **Classrooms** (**`classroom_id`**, `classroom_name` [UK], `grade_level`, `room_number`, *`advisor_id`* → `Teachers.teacher_id`, `academic_year`)
3. **Students** (**`student_id`**, `prefix`, `first_name`, `last_name`, `gender`, `birth_date`, *`classroom_id`* → `Classrooms.classroom_id`, `email`, `phone`, `status`, `created_at`)
4. **Subjects** (**`subject_id`**, `subject_name`, `credits`, `subject_group`, *`teacher_id`* → `Teachers.teacher_id`, `description`)
5. **Enrollments** (**`enrollment_id`**, *`student_id`* → `Students.student_id`, *`subject_id`* → `Subjects.subject_id`, `semester`, `enrolled_date`)
   - Composite Unique Constraint: `UNIQUE (student_id, subject_id, semester)` เพื่อป้องกันนักเรียนลงทะเบียนวิชาเดิมซ้ำในภาคเรียนเดียวกัน
6. **Grades** (**`grade_id`**, *`enrollment_id`* [UK] → `Enrollments.enrollment_id`, `assignment_score`, `midterm_score`, `final_score`, `total_score`, `grade_letter`, `grade_point`, `remark`, `updated_at`)

### รายละเอียดโครงสร้างคอลัมน์ (Data Dictionary ย่อ)

| ตาราง | Primary Key | Foreign Key | กฎเมื่อลบข้อมูลอ้างอิง (Referential Action) |
| :--- | :--- | :--- | :--- |
| `Teachers` | `teacher_id` | — | ลบครู → ตั้ง `Classrooms.advisor_id` และ `Subjects.teacher_id` เป็น `NULL` (`ON DELETE SET NULL`) |
| `Classrooms` | `classroom_id` | `advisor_id` → `Teachers` | ห้ามลบห้องเรียนที่มีนักเรียนสังกัดอยู่ (`ON DELETE RESTRICT`) |
| `Students` | `student_id` | `classroom_id` → `Classrooms` | ลบนักเรียน → ลบ `Enrollments` และ `Grades` ของนักเรียนคนนั้นตามไปด้วย (`ON DELETE CASCADE`) |
| `Subjects` | `subject_id` | `teacher_id` → `Teachers` | ลบรายวิชา → ลบ `Enrollments` และ `Grades` ของรายวิชานั้นตามไปด้วย (`ON DELETE CASCADE`) |
| `Enrollments` | `enrollment_id` | `student_id` → `Students`, `subject_id` → `Subjects` | ลบการลงทะเบียน → ลบ `Grades` ที่ผูกอยู่ตามไปด้วย (`ON DELETE CASCADE`) |
| `Grades` | `grade_id` | `enrollment_id` → `Enrollments` (Unique) | ลบคะแนน → รายการลงทะเบียนจะกลับเป็นสถานะ "รอคะแนน" |

---

## 5. คำอธิบายความสัมพันธ์ของตาราง

1. **`Teachers` 1 : M `Classrooms`** — ครู 1 คนสามารถเป็นครูที่ปรึกษาได้หลายห้องเรียน (หรือ 0 ห้อง) แต่ห้องเรียน 1 ห้องมีครูที่ปรึกษาหลักได้ไม่เกิน 1 คน (`advisor_id` เป็น FK ใน `Classrooms`)
2. **`Teachers` 1 : M `Subjects`** — ครู 1 คนสามารถสอนได้หลายรายวิชา แต่แต่ละรายวิชากำหนดครูผู้สอนหลัก 1 คน (`teacher_id` เป็น FK ใน `Subjects`)
3. **`Classrooms` 1 : M `Students`** — ห้องเรียน 1 ห้องมีนักเรียนได้หลายคน แต่นักเรียน 1 คนสังกัดห้องเรียนได้เพียง 1 ห้อง (`classroom_id` เป็น FK ใน `Students`)
4. **`Students` M : N `Subjects` (ผ่าน Junction Table `Enrollments`)** — นักเรียน 1 คนสามารถลงทะเบียนเรียนได้หลายวิชา และ 1 รายวิชาสามารถมีนักเรียนลงทะเบียนได้หลายคน จึงแตกความสัมพันธ์ M:N ออกเป็นตารางเชื่อม **`Enrollments`** โดยเชื่อมด้วยความสัมพันธ์ `1:M` ทั้งสองฝั่ง
5. **`Enrollments` 1 : 0..1 `Grades`** — การลงทะเบียน 1 รายการจะมีผลการเรียนได้ 0 รายการ (กรณีรอคะแนน) หรือ 1 รายการ (กรณีบันทึกคะแนนแล้ว) ทำให้รองรับการกรอกคะแนนแยกตามภาคเรียนและคำนวณเกรดเฉลี่ยสะสม (GPA) ได้อย่างแม่นยำ

---

## 6. ข้อมูลตัวอย่างสำหรับทดสอบ (Seed Data)

ระบบจะโหลดข้อมูลตัวอย่างภาษาไทยลง LocalStorage อัตโนมัติเมื่อเปิดใช้งานครั้งแรก และสามารถกดปุ่ม **"รีเซ็ตข้อมูลตัวอย่าง"** ที่มุมล่างซ้ายของ Sidebar ได้ตลอดเวลา:

- **Teachers (5 คน)**: `T001` – `T005` (อ.สมชาย, อ.สมหญิง, อ.วิชัย, อ.นภา, อ.ประเสริฐ)
- **Classrooms (4 ห้อง)**: `CLS-01` (ม.4/1), `CLS-02` (ม.4/2), `CLS-03` (ม.5/1), `CLS-04` (ม.6/1)
- **Students (10 คน)**: รหัส `69001` – `69010` กระจายอยู่ครบทั้ง 4 ห้อง
- **Subjects (6 วิชา)**: `MAT101`, `THA101`, `SCI101`, `ENG101`, `SOC101`, `COM101`
- **Enrollments (16 รายการ)**: `ENR-001` – `ENR-016` ในภาคเรียน `1/2569`
- **Grades (13 รายการที่บันทึกแล้ว + 3 รายการรอคะแนน)**: `GRD-001` – `GRD-013` สามารถทดสอบค้นหารหัส **`69001`** ในเมนู **Grades** เพื่อดูการ์ดสรุป GPA รายบุคคลได้เลย

---

## 7. วิธีนำเว็บไซต์ขึ้น GitHub Pages

1. **สมัครหรือเข้าสู่ระบบ GitHub** ที่ [https://github.com](https://github.com)
2. **สร้าง Repository ใหม่**
   - คลิกปุ่ม **New** (หรือ `+` → **New repository**)
   - ตั้งชื่อเช่น `student-management-system`
   - เลือกเป็น **Public**
   - กด **Create repository**
3. **อัปโหลดไฟล์ขึ้น Repository**
   - กดลิงก์ **uploading an existing file**
   - ลากไฟล์ทั้งหมดไปวาง ได้แก่ `index.html`, `style.css`, `script.js` และ `README.md`
   - กด **Commit changes**
   *(หรือใช้คำสั่ง Git จาก Terminal)*:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Student Management System"
   git branch -M main
   git remote add origin https://github.com/<username>/student-management-system.git
   git push -u origin main
   ```
4. **เปิดใช้งาน GitHub Pages**
   - ไปที่แท็บ **Settings** ของ Repository
   - เลือกเมนู **Pages** ทางด้านซ้าย
   - ในหัวข้อ **Build and deployment** → **Source** เลือก `Deploy from a branch`
   - ที่ **Branch** เลือก `main` และโฟลเดอร์ `/ (root)` จากนั้นกด **Save**
5. **เข้าใช้งานเว็บไซต์**
   - รอประมาณ 1–2 นาที แล้วรีเฟรชหน้า Settings → Pages
   - จะได้ลิงก์เว็บไซต์ในรูปแบบ:
     ```
     https://<username>.github.io/student-management-system/
     ```

> **หมายเหตุ:** เนื่องจากระบบใช้ LocalStorage ข้อมูลจะถูกบันทึกไว้ในเบราว์เซอร์ของผู้ใช้งานแต่ละเครื่องและจะไม่หายเมื่อรีเฟรชหน้าเว็บ
