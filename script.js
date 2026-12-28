/* =========================================================
   Student Management System (EduFlow SMS)
   Frontend-Only Relational Database Simulation using LocalStorage
   ========================================================= */

(() => {
  'use strict';

  const STORAGE_KEY = 'eduflow_sms_db_v1';

  /* ---------------------------------------------------------
     1. ไอคอน SVG มาตรฐาน (ไม่ต้องพึ่ง CDN ภายนอก ใช้งานได้แม้ออฟไลน์)
     --------------------------------------------------------- */
  const ICONS = {
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    classroom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/></svg>',
    teacher: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/><path d="M17 11l2 2 4-4"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8M8 11h6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    grade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  /* ---------------------------------------------------------
     2. ข้อมูลหัวข้อหน้าเว็บสำหรับแต่ละเมนู
     --------------------------------------------------------- */
  const VIEW_META = {
    dashboard: {
      title: 'ภาพรวมระบบ',
      subtitle: 'สรุปข้อมูลนักเรียน ห้องเรียน ครู รายวิชา และผลการเรียน'
    },
    students: {
      title: 'จัดการข้อมูลนักเรียน',
      subtitle: 'เพิ่ม แก้ไข ลบ ค้นหา และกรองรายชื่อนักเรียนตามห้องเรียน'
    },
    classrooms: {
      title: 'จัดการห้องเรียน',
      subtitle: 'บริหารจัดการห้องเรียน ครูที่ปรึกษา และรายชื่อนักเรียนประจำห้อง'
    },
    teachers: {
      title: 'จัดการข้อมูลครู',
      subtitle: 'เพิ่ม แก้ไข ลบข้อมูลครูผู้สอน พร้อมตรวจสอบรายวิชาที่รับผิดชอบ'
    },
    subjects: {
      title: 'จัดการรายวิชา',
      subtitle: 'จัดการหลักสูตร หน่วยกิต และกำหนดครูผู้สอนประจำรายวิชา'
    },
    enrollments: {
      title: 'ลงทะเบียนเรียน',
      subtitle: 'เชื่อมโยงนักเรียนกับรายวิชา (M:N Junction Table) พร้อมป้องกันข้อมูลซ้ำ'
    },
    grades: {
      title: 'จัดการผลการเรียน',
      subtitle: 'บันทึกคะแนน คำนวณเกรดอัตโนมัติ และค้นหาผลการเรียนตามรหัสนักเรียน'
    }
  };

  /* ---------------------------------------------------------
     3. ข้อมูลตัวอย่างเริ่มต้น (Seed Data ภาษาไทย สอดคล้อง PK/FK)
     --------------------------------------------------------- */
  function createSeedData() {
    return {
      // ตารางที่ 1: Teachers (PK: teacher_id)
      teachers: [
        { teacher_id: 'T001', prefix: 'อ.', first_name: 'สมชาย', last_name: 'ใจดี', department: 'คณิตศาสตร์', email: 'somchai@eduflow.ac.th', phone: '0812345001' },
        { teacher_id: 'T002', prefix: 'อ.', first_name: 'สมหญิง', last_name: 'รักเรียน', department: 'ภาษาไทย', email: 'somying@eduflow.ac.th', phone: '0812345002' },
        { teacher_id: 'T003', prefix: 'อ.', first_name: 'วิชัย', last_name: 'เก่งกาจ', department: 'วิทยาศาสตร์และเทคโนโลยี', email: 'wichai@eduflow.ac.th', phone: '0812345003' },
        { teacher_id: 'T004', prefix: 'อ.', first_name: 'นภา', last_name: 'สดใส', department: 'ภาษาต่างประเทศ', email: 'napa@eduflow.ac.th', phone: '0812345004' },
        { teacher_id: 'T005', prefix: 'อ.', first_name: 'ประเสริฐ', last_name: 'มั่นคง', department: 'สังคมศึกษา ศาสนาและวัฒนธรรม', email: 'prasert@eduflow.ac.th', phone: '0812345005' }
      ],

      // ตารางที่ 2: Classrooms (PK: classroom_id, FK: advisor_id -> Teachers.teacher_id)
      classrooms: [
        { classroom_id: 'CLS-01', classroom_name: 'ม.4/1', grade_level: 'ม.4', room_number: '211', advisor_id: 'T001', academic_year: '2569' },
        { classroom_id: 'CLS-02', classroom_name: 'ม.4/2', grade_level: 'ม.4', room_number: '212', advisor_id: 'T002', academic_year: '2569' },
        { classroom_id: 'CLS-03', classroom_name: 'ม.5/1', grade_level: 'ม.5', room_number: '311', advisor_id: 'T003', academic_year: '2569' },
        { classroom_id: 'CLS-04', classroom_name: 'ม.6/1', grade_level: 'ม.6', room_number: '411', advisor_id: 'T004', academic_year: '2569' }
      ],

      // ตารางที่ 3: Students (PK: student_id, FK: classroom_id -> Classrooms.classroom_id)
      students: [
        { student_id: '69001', prefix: 'นาย', first_name: 'กิตติศักดิ์', last_name: 'วงศ์สุวรรณ', gender: 'ชาย', birth_date: '2010-03-12', classroom_id: 'CLS-01', email: '69001@student.ac.th', phone: '0891112001', status: 'กำลังศึกษา', created_at: '2026-05-10T08:00:00Z' },
        { student_id: '69002', prefix: 'นางสาว', first_name: 'ปวีณา', last_name: 'ศรีสุข', gender: 'หญิง', birth_date: '2010-05-24', classroom_id: 'CLS-01', email: '69002@student.ac.th', phone: '0891112002', status: 'กำลังศึกษา', created_at: '2026-05-10T08:15:00Z' },
        { student_id: '69003', prefix: 'นาย', first_name: 'ธนากร', last_name: 'พงษ์ไพบูลย์', gender: 'ชาย', birth_date: '2010-07-08', classroom_id: 'CLS-01', email: '69003@student.ac.th', phone: '0891112003', status: 'กำลังศึกษา', created_at: '2026-05-11T09:00:00Z' },
        { student_id: '69004', prefix: 'นางสาว', first_name: 'ชลธิชา', last_name: 'แสงทอง', gender: 'หญิง', birth_date: '2010-09-17', classroom_id: 'CLS-02', email: '69004@student.ac.th', phone: '0891112004', status: 'กำลังศึกษา', created_at: '2026-05-11T10:30:00Z' },
        { student_id: '69005', prefix: 'นาย', first_name: 'ณัฐพงศ์', last_name: 'จันทร์เพ็ญ', gender: 'ชาย', birth_date: '2010-11-02', classroom_id: 'CLS-02', email: '69005@student.ac.th', phone: '0891112005', status: 'กำลังศึกษา', created_at: '2026-05-12T08:20:00Z' },
        { student_id: '69006', prefix: 'นางสาว', first_name: 'พิมพ์ลภัส', last_name: 'รัตนกุล', gender: 'หญิง', birth_date: '2010-02-19', classroom_id: 'CLS-02', email: '69006@student.ac.th', phone: '0891112006', status: 'กำลังศึกษา', created_at: '2026-05-12T11:00:00Z' },
        { student_id: '69007', prefix: 'นาย', first_name: 'ภูมิพัฒน์', last_name: 'ใจมั่น', gender: 'ชาย', birth_date: '2009-04-05', classroom_id: 'CLS-03', email: '69007@student.ac.th', phone: '0891112007', status: 'กำลังศึกษา', created_at: '2026-05-13T08:45:00Z' },
        { student_id: '69008', prefix: 'นางสาว', first_name: 'อรปรียา', last_name: 'บุญมี', gender: 'หญิง', birth_date: '2009-08-29', classroom_id: 'CLS-03', email: '69008@student.ac.th', phone: '0891112008', status: 'ลาพัก', created_at: '2026-05-13T14:10:00Z' },
        { student_id: '69009', prefix: 'นาย', first_name: 'ศุภณัฐ', last_name: 'ตั้งเจริญ', gender: 'ชาย', birth_date: '2008-01-14', classroom_id: 'CLS-04', email: '69009@student.ac.th', phone: '0891112009', status: 'กำลังศึกษา', created_at: '2026-05-14T09:05:00Z' },
        { student_id: '69010', prefix: 'นางสาว', first_name: 'กัญญารัตน์', last_name: 'ศรีวิไล', gender: 'หญิง', birth_date: '2008-06-21', classroom_id: 'CLS-04', email: '69010@student.ac.th', phone: '0891112010', status: 'กำลังศึกษา', created_at: '2026-05-14T13:30:00Z' }
      ],

      // ตารางที่ 4: Subjects (PK: subject_id, FK: teacher_id -> Teachers.teacher_id)
      subjects: [
        { subject_id: 'MAT101', subject_name: 'คณิตศาสตร์พื้นฐาน 1', credits: 1.5, subject_group: 'คณิตศาสตร์', teacher_id: 'T001', description: 'เซต ตรรกศาสตร์ และจำนวนจริงเบื้องต้น' },
        { subject_id: 'THA101', subject_name: 'ภาษาไทยพื้นฐาน 1', credits: 1.0, subject_group: 'ภาษาไทย', teacher_id: 'T002', description: 'การอ่านจับใจความ การเขียนเรียงความ และวรรณคดี' },
        { subject_id: 'SCI101', subject_name: 'วิทยาศาสตร์กายภาพ 1', credits: 1.5, subject_group: 'วิทยาศาสตร์และเทคโนโลยี', teacher_id: 'T003', description: 'สสารและสมบัติของสสาร การเคลื่อนที่และพลังงาน' },
        { subject_id: 'ENG101', subject_name: 'ภาษาอังกฤษพื้นฐาน 1', credits: 1.0, subject_group: 'ภาษาต่างประเทศ', teacher_id: 'T004', description: 'การฟัง พูด อ่าน และเขียนภาษาอังกฤษเพื่อการสื่อสาร' },
        { subject_id: 'SOC101', subject_name: 'สังคมศึกษา 1', credits: 1.0, subject_group: 'สังคมศึกษา ศาสนาและวัฒนธรรม', teacher_id: 'T005', description: 'หน้าที่พลเมือง วัฒนธรรมไทย และภูมิศาสตร์' },
        { subject_id: 'COM101', subject_name: 'วิทยาการคำนวณ 1', credits: 1.0, subject_group: 'วิทยาศาสตร์และเทคโนโลยี', teacher_id: 'T003', description: 'แนวคิดเชิงคำนวณ และการออกแบบฐานข้อมูลเบื้องต้น' }
      ],

      // ตารางที่ 5: Enrollments (Junction Table M:N ระหว่าง Students และ Subjects)
      // Unique Constraint: (student_id, subject_id, semester)
      enrollments: [
        { enrollment_id: 'ENR-001', student_id: '69001', subject_id: 'MAT101', semester: '1/2569', enrolled_date: '2026-05-15' },
        { enrollment_id: 'ENR-002', student_id: '69001', subject_id: 'COM101', semester: '1/2569', enrolled_date: '2026-05-15' },
        { enrollment_id: 'ENR-003', student_id: '69001', subject_id: 'ENG101', semester: '1/2569', enrolled_date: '2026-05-15' },
        { enrollment_id: 'ENR-004', student_id: '69002', subject_id: 'MAT101', semester: '1/2569', enrolled_date: '2026-05-15' },
        { enrollment_id: 'ENR-005', student_id: '69002', subject_id: 'THA101', semester: '1/2569', enrolled_date: '2026-05-15' },
        { enrollment_id: 'ENR-006', student_id: '69003', subject_id: 'SCI101', semester: '1/2569', enrolled_date: '2026-05-16' },
        { enrollment_id: 'ENR-007', student_id: '69003', subject_id: 'COM101', semester: '1/2569', enrolled_date: '2026-05-16' },
        { enrollment_id: 'ENR-008', student_id: '69004', subject_id: 'THA101', semester: '1/2569', enrolled_date: '2026-05-16' },
        { enrollment_id: 'ENR-009', student_id: '69004', subject_id: 'ENG101', semester: '1/2569', enrolled_date: '2026-05-16' },
        { enrollment_id: 'ENR-010', student_id: '69005', subject_id: 'MAT101', semester: '1/2569', enrolled_date: '2026-05-17' },
        { enrollment_id: 'ENR-011', student_id: '69006', subject_id: 'SOC101', semester: '1/2569', enrolled_date: '2026-05-17' },
        { enrollment_id: 'ENR-012', student_id: '69007', subject_id: 'SCI101', semester: '1/2569', enrolled_date: '2026-05-18' },
        { enrollment_id: 'ENR-013', student_id: '69007', subject_id: 'COM101', semester: '1/2569', enrolled_date: '2026-05-18' },
        { enrollment_id: 'ENR-014', student_id: '69009', subject_id: 'MAT101', semester: '1/2569', enrolled_date: '2026-05-19' },
        { enrollment_id: 'ENR-015', student_id: '69009', subject_id: 'ENG101', semester: '1/2569', enrolled_date: '2026-05-19' },
        { enrollment_id: 'ENR-016', student_id: '69010', subject_id: 'SOC101', semester: '1/2569', enrolled_date: '2026-05-19' }
      ],

      // ตารางที่ 6: Grades (1:0..1 กับ Enrollments, PK: grade_id, FK UNIQUE: enrollment_id)
      grades: [
        buildGradeRecord('GRD-001', 'ENR-001', 18, 25, 43, 'ทำได้ดีมาก'),
        buildGradeRecord('GRD-002', 'ENR-002', 19, 27, 45, 'มีทักษะการเขียนโค้ดดีเยี่ยม'),
        buildGradeRecord('GRD-003', 'ENR-003', 16, 22, 38, 'ตั้งใจเรียนสม่ำเสมอ'),
        buildGradeRecord('GRD-004', 'ENR-004', 17, 26, 41, 'ส่งงานครบตรงเวลา'),
        buildGradeRecord('GRD-005', 'ENR-005', 16, 23, 35, 'พัฒนาการดีขึ้น'),
        buildGradeRecord('GRD-006', 'ENR-006', 14, 21, 33, ''),
        buildGradeRecord('GRD-007', 'ENR-007', 17, 24, 40, ''),
        buildGradeRecord('GRD-008', 'ENR-008', 18, 25, 42, 'ลายมือและสำนวนดีมาก'),
        buildGradeRecord('GRD-009', 'ENR-009', 15, 20, 32, ''),
        buildGradeRecord('GRD-010', 'ENR-010', 13, 17, 29, 'ควรทบทวนบทเรียนเพิ่ม'),
        buildGradeRecord('GRD-011', 'ENR-011', 11, 14, 22, 'ต้องนัดสอบซ่อม'),
        buildGradeRecord('GRD-012', 'ENR-012', 16, 24, 37, ''),
        buildGradeRecord('GRD-013', 'ENR-014', 19, 26, 44, 'ผลการเรียนยอดเยี่ยม')
      ]
    };
  }

  /* ---------------------------------------------------------
     4. ฟังก์ชันคำนวณเกรดและจัดการข้อมูลใน LocalStorage
     --------------------------------------------------------- */
  function calculateGrade(totalScore) {
    if (totalScore >= 80) return { letter: '4', point: 4.0, label: 'ดีเยี่ยม', css: 'grade-high' };
    if (totalScore >= 75) return { letter: '3.5', point: 3.5, label: 'ดีมาก', css: 'grade-high' };
    if (totalScore >= 70) return { letter: '3', point: 3.0, label: 'ดี', css: 'grade-good' };
    if (totalScore >= 65) return { letter: '2.5', point: 2.5, label: 'ค่อนข้างดี', css: 'grade-good' };
    if (totalScore >= 60) return { letter: '2', point: 2.0, label: 'ปานกลาง', css: 'grade-mid' };
    if (totalScore >= 55) return { letter: '1.5', point: 1.5, label: 'พอใช้', css: 'grade-low' };
    if (totalScore >= 50) return { letter: '1', point: 1.0, label: 'ผ่านเกณฑ์ขั้นต่ำ', css: 'grade-low' };
    return { letter: '0', point: 0.0, label: 'ต่ำกว่าเกณฑ์', css: 'grade-fail' };
  }

  function buildGradeRecord(gradeId, enrollmentId, assignment, midterm, finalScore, remark = '') {
    const a = Number(assignment);
    const m = Number(midterm);
    const f = Number(finalScore);
    const total = Number((a + m + f).toFixed(2));
    const calc = calculateGrade(total);
    return {
      grade_id: gradeId,
      enrollment_id: enrollmentId,
      assignment_score: a,
      midterm_score: m,
      final_score: f,
      total_score: total,
      grade_letter: calc.letter,
      grade_point: calc.point,
      remark: remark.trim(),
      updated_at: new Date().toISOString()
    };
  }

  function loadDatabase() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed.teachers) &&
          Array.isArray(parsed.classrooms) &&
          Array.isArray(parsed.students) &&
          Array.isArray(parsed.subjects) &&
          Array.isArray(parsed.enrollments) &&
          Array.isArray(parsed.grades)
        ) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('ไม่สามารถอ่าน LocalStorage ได้ จะสร้างข้อมูลตัวอย่างใหม่:', err);
    }
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveDatabase() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      showToast('บันทึกข้อมูลลง LocalStorage ไม่สำเร็จ: พื้นที่จัดเก็บอาจเต็ม', 'error');
    }
  }

  let db = loadDatabase();
  let currentView = 'dashboard';
  let confirmCallback = null;

  /* ---------------------------------------------------------
     5. ฟังก์ชันช่วยเหลือ (Helpers)
     --------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatFullName(person) {
    if (!person) return 'ไม่ระบุข้อมูล';
    return `${person.prefix || ''}${person.first_name || ''} ${person.last_name || ''}`.trim();
  }

  function formatThaiDate(isoDate) {
    if (!isoDate) return '-';
    const parts = isoDate.slice(0, 10).split('-');
    if (parts.length !== 3) return isoDate;
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const y = Number(parts[0]) + 543;
    const m = months[Number(parts[1]) - 1] || parts[1];
    const d = Number(parts[2]);
    return `${d} ${m} ${y}`;
  }

  function todayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function generateNextId(items, key, prefix, pad = 3) {
    let maxNum = 0;
    const regex = new RegExp(`^${prefix}(\\d+)$`, 'i');
    items.forEach(item => {
      const match = String(item[key] || '').match(regex);
      if (match) {
        maxNum = Math.max(maxNum, parseInt(match[1], 10));
      }
    });
    return `${prefix}${String(maxNum + 1).padStart(pad, '0')}`;
  }

  function getTeacherById(id) {
    return db.teachers.find(t => t.teacher_id === id) || null;
  }

  function getClassroomById(id) {
    return db.classrooms.find(c => c.classroom_id === id) || null;
  }

  function getStudentById(id) {
    return db.students.find(s => s.student_id === id) || null;
  }

  function getSubjectById(id) {
    return db.subjects.find(s => s.subject_id === id) || null;
  }

  function getEnrollmentById(id) {
    return db.enrollments.find(e => e.enrollment_id === id) || null;
  }

  function getGradeByEnrollmentId(enrollmentId) {
    return db.grades.find(g => g.enrollment_id === enrollmentId) || null;
  }

  function statusBadgeHtml(status) {
    const map = {
      'กำลังศึกษา': 'pill-success',
      'ลาพัก': 'pill-warning',
      'จบการศึกษา': 'pill-info'
    };
    return `<span class="pill-badge ${map[status] || 'pill-neutral'}">${escapeHtml(status || '-')}</span>`;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    const digits = phone.replace(/[-\s]/g, '');
    return /^[0-9]{9,10}$/.test(digits);
  }

  /* ---------------------------------------------------------
     6. Toast & Modal Controls
     --------------------------------------------------------- */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function openFormModal({ title, subtitle = '', bodyHtml, onMount }) {
    const backdrop = document.getElementById('formModalBackdrop');
    document.getElementById('formModalTitle').textContent = title;
    const subEl = document.getElementById('formModalSubtitle');
    subEl.textContent = subtitle;
    subEl.style.display = subtitle ? 'block' : 'none';
    const bodyEl = document.getElementById('formModalBody');
    bodyEl.innerHTML = bodyHtml;
    backdrop.hidden = false;
    if (typeof onMount === 'function') {
      onMount(bodyEl);
    }
    const firstInput = bodyEl.querySelector('input:not([disabled]):not([readonly]), select:not([disabled])');
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeFormModal() {
    document.getElementById('formModalBackdrop').hidden = true;
    document.getElementById('formModalBody').innerHTML = '';
  }

  function openConfirmModal({ title, message, okText = 'ยืนยันลบ', okClass = 'btn-danger', isInfo = false, onConfirm }) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.textContent = okText;
    okBtn.className = `btn ${okClass}`;
    const iconEl = document.getElementById('confirmModalIcon');
    iconEl.className = `confirm-icon${isInfo ? ' info' : ''}`;
    iconEl.innerHTML = isInfo ? ICONS.info : ICONS.trash;
    confirmCallback = onConfirm;
    document.getElementById('confirmModalBackdrop').hidden = false;
  }

  function closeConfirmModal() {
    document.getElementById('confirmModalBackdrop').hidden = true;
    confirmCallback = null;
  }

  /* ---------------------------------------------------------
     7. การตรวจสอบฟอร์มและแสดงข้อความผิดพลาด
     --------------------------------------------------------- */
  function clearFormErrors(form) {
    form.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; });
    form.querySelectorAll('.invalid').forEach(el => { el.classList.remove('invalid'); });
  }

  function setFieldError(form, fieldName, message) {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (input) input.classList.add('invalid');
    const errEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (errEl) errEl.textContent = message;
  }

  /* ---------------------------------------------------------
     8. การสลับหน้า (Navigation) และ Sidebar บนมือถือ
     --------------------------------------------------------- */
  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    currentView = viewName;

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    document.getElementById('pageTitle').textContent = VIEW_META[viewName].title;
    document.getElementById('pageSubtitle').textContent = VIEW_META[viewName].subtitle;

    closeSidebar();
    renderCurrentView();
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('open');
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
  }

  function renderCurrentView() {
    switch (currentView) {
      case 'dashboard': renderDashboard(); break;
      case 'students': renderStudents(); break;
      case 'classrooms': renderClassrooms(); break;
      case 'teachers': renderTeachers(); break;
      case 'subjects': renderSubjects(); break;
      case 'enrollments': renderEnrollments(); break;
      case 'grades': renderGrades(); break;
    }
  }

  function renderAllDropdowns() {
    // Dropdown กรองห้องเรียนในหน้านักเรียน
    const clsFilter = document.getElementById('studentClassroomFilter');
    const prevCls = clsFilter.value;
    clsFilter.innerHTML = '<option value="">ทุกห้องเรียน</option>' +
      db.classrooms.map(c => `<option value="${escapeHtml(c.classroom_id)}">${escapeHtml(c.classroom_name)} (ห้อง ${escapeHtml(c.room_number)})</option>`).join('');
    clsFilter.value = prevCls;

    // Dropdown กรองครูในหน้ารายวิชา
    const tFilter = document.getElementById('subjectTeacherFilter');
    const prevT = tFilter.value;
    tFilter.innerHTML = '<option value="">ครูผู้สอนทั้งหมด</option>' +
      db.teachers.map(t => `<option value="${escapeHtml(t.teacher_id)}">${escapeHtml(formatFullName(t))}</option>`).join('');
    tFilter.value = prevT;

    // Dropdown ลงทะเบียนเรียน (นักเรียน & รายวิชา)
    const enrollStu = document.getElementById('enrollStudentSelect');
    const prevES = enrollStu.value;
    enrollStu.innerHTML = '<option value="">-- เลือกนักเรียน --</option>' +
      db.students.map(s => {
        const cls = getClassroomById(s.classroom_id);
        return `<option value="${escapeHtml(s.student_id)}">${escapeHtml(s.student_id)} — ${escapeHtml(formatFullName(s))} (${escapeHtml(cls ? cls.classroom_name : '-')})</option>`;
      }).join('');
    enrollStu.value = prevES;

    const enrollSub = document.getElementById('enrollSubjectSelect');
    const prevESub = enrollSub.value;
    enrollSub.innerHTML = '<option value="">-- เลือกรายวิชา --</option>' +
      db.subjects.map(sub => `<option value="${escapeHtml(sub.subject_id)}">${escapeHtml(sub.subject_id)} — ${escapeHtml(sub.subject_name)} (${escapeHtml(sub.credits)} นก.)</option>`).join('');
    enrollSub.value = prevESub;

    // Dropdown กรองรายวิชาในหน้าลงทะเบียน & หน้าเกรด
    const subOptions = '<option value="">ทุกรายวิชา</option>' +
      db.subjects.map(sub => `<option value="${escapeHtml(sub.subject_id)}">${escapeHtml(sub.subject_id)} — ${escapeHtml(sub.subject_name)}</option>`).join('');

    const enrollSubFilter = document.getElementById('enrollmentSubjectFilter');
    const prevEnrSF = enrollSubFilter.value;
    enrollSubFilter.innerHTML = subOptions;
    enrollSubFilter.value = prevEnrSF;

    const gradeSubFilter = document.getElementById('gradeSubjectFilter');
    const prevGrSF = gradeSubFilter.value;
    gradeSubFilter.innerHTML = subOptions;
    gradeSubFilter.value = prevGrSF;
  }

  /* ---------------------------------------------------------
     9. MODULE 1: DASHBOARD (สถิติ + กราฟ Canvas + รายชื่อล่าสุด)
     --------------------------------------------------------- */
  function renderDashboard() {
    const activeStudents = db.students.filter(s => s.status === 'กำลังศึกษา').length;
    const totalEnrollments = db.enrollments.length;
    const gradedCount = db.grades.length;
    const pendingGrades = Math.max(0, totalEnrollments - gradedCount);

    // KPI Cards
    const statsData = [
      { label: 'นักเรียนทั้งหมด', value: db.students.length, sub: `กำลังศึกษา ${activeStudents} คน`, icon: ICONS.users, color: 'blue', view: 'students' },
      { label: 'ห้องเรียนทั้งหมด', value: db.classrooms.length, sub: 'ปีการศึกษา 2569', icon: ICONS.classroom, color: 'sky', view: 'classrooms' },
      { label: 'ครูผู้สอน', value: db.teachers.length, sub: `รับผิดชอบ ${db.subjects.length} รายวิชา`, icon: ICONS.teacher, color: 'indigo', view: 'teachers' },
      { label: 'รายวิชาทั้งหมด', value: db.subjects.length, sub: `ลงทะเบียนแล้ว ${totalEnrollments} รายการ`, icon: ICONS.book, color: 'teal', view: 'subjects' }
    ];

    document.getElementById('dashboardStats').innerHTML = statsData.map(item => `
      <div class="stat-card" data-goto="${item.view}" role="button" tabindex="0">
        <div class="stat-meta">
          <span class="stat-label">${escapeHtml(item.label)}</span>
          <span class="stat-value">${item.value}</span>
          <span class="stat-sub">${escapeHtml(item.sub)}</span>
        </div>
        <div class="stat-icon ${item.color}">${item.icon}</div>
      </div>
    `).join('');

    // Pills & Quick Action Badges
    document.getElementById('classroomTotalPill').textContent = `${db.classrooms.length} ห้องเรียน`;
    document.getElementById('pendingGradesBadge').textContent = `รอการบันทึก ${pendingGrades} รายการ`;

    const avgGpa = gradedCount > 0
      ? (db.grades.reduce((sum, g) => sum + Number(g.grade_point || 0), 0) / gradedCount).toFixed(2)
      : '0.00';
    document.getElementById('avgGpaPill').textContent = `เกรดเฉลี่ย ${avgGpa}`;

    // สรุปฐานข้อมูลย่อ
    document.getElementById('dbMiniSummary').innerHTML = `
      <span>ฐานข้อมูลจำลอง: <strong>6 ตาราง</strong> (PK/FK ครบ)</span>
      <span>บันทึกเกรดแล้ว <strong>${gradedCount}/${totalEnrollments}</strong> รายการ</span>
    `;

    // ตารางรายชื่อนักเรียนล่าสุด 5 คน
    const recent = [...db.students]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);

    const recentBody = document.getElementById('recentStudentsBody');
    if (recent.length === 0) {
      recentBody.innerHTML = '<tr><td colspan="4"><div class="empty-state"><strong>ยังไม่มีข้อมูลนักเรียน</strong>คลิก "เพิ่มนักเรียนใหม่" เพื่อเริ่มต้น</div></td></tr>';
    } else {
      recentBody.innerHTML = recent.map(stu => {
        const cls = getClassroomById(stu.classroom_id);
        return `
          <tr>
            <td><span class="id-chip">${escapeHtml(stu.student_id)}</span></td>
            <td>
              <div class="cell-primary">${escapeHtml(formatFullName(stu))}</div>
              <div class="cell-sub">${escapeHtml(stu.email || '-')}</div>
            </td>
            <td>${escapeHtml(cls ? cls.classroom_name : 'ไม่ระบุห้อง')}</td>
            <td>${statusBadgeHtml(stu.status)}</td>
          </tr>
        `;
      }).join('');
    }

    // วาดกราฟทั้ง 2 ตัว
    drawClassroomBarChart();
    drawGradeDonutChart(avgGpa);
  }

  function setupHiDPICanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(200, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function drawClassroomBarChart() {
    const canvas = document.getElementById('classroomChart');
    if (!canvas) return;
    const { ctx, width, height } = setupHiDPICanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const labels = db.classrooms.map(c => c.classroom_name);
    const values = db.classrooms.map(c => db.students.filter(s => s.classroom_id === c.classroom_id).length);

    if (labels.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '14px Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ยังไม่มีข้อมูลห้องเรียน', width / 2, height / 2);
      return;
    }

    const pad = { top: 24, right: 16, bottom: 38, left: 36 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;
    const rawMax = Math.max(4, ...values);
    const stepSize = Math.ceil(rawMax / 4);
    const maxVal = stepSize * 4;

    // เส้นกริดแนวนอน (สเกลจำนวนเต็มสม่ำเสมอ)
    ctx.strokeStyle = '#e5ecf4';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Plus Jakarta Sans, Sarabun, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let val = 0; val <= maxVal; val += stepSize) {
      const y = pad.top + chartH - (val / maxVal) * chartH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(String(val), pad.left - 8, y);
    }

    // วาดแท่งกราฟ
    const slotW = chartW / labels.length;
    const barW = Math.min(52, slotW * 0.56);

    labels.forEach((label, idx) => {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = pad.left + slotW * idx + (slotW - barW) / 2;
      const y = pad.top + chartH - barH;
      const r = Math.min(8, barW / 2, barH);

      const grad = ctx.createLinearGradient(0, y, 0, pad.top + chartH);
      grad.addColorStop(0, '#2563eb');
      grad.addColorStop(1, '#60a5fa');
      ctx.fillStyle = grad;

      if (barH > 0) {
        ctx.beginPath();
        ctx.moveTo(x, pad.top + chartH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barW - r, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
        ctx.lineTo(x + barW, pad.top + chartH);
        ctx.closePath();
        ctx.fill();
      }

      // ตัวเลขบนแท่ง
      ctx.fillStyle = '#1e40af';
      ctx.font = 'bold 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${val}`, x + barW / 2, Math.max(14, y - 5));

      // ชื่อห้องเรียนด้านล่าง
      ctx.fillStyle = '#475569';
      ctx.font = '600 12px Sarabun, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(label, x + barW / 2, pad.top + chartH + 10);
    });
  }

  function drawGradeDonutChart(avgGpa) {
    const canvas = document.getElementById('gradeChart');
    const legendEl = document.getElementById('gradeLegend');
    if (!canvas || !legendEl) return;

    const { ctx, width, height } = setupHiDPICanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const groups = [
      { label: 'ดีเยี่ยม (4 / 3.5)', color: '#059669', count: db.grades.filter(g => g.grade_point >= 3.5).length },
      { label: 'ดี (3 / 2.5)', color: '#2563eb', count: db.grades.filter(g => g.grade_point >= 2.5 && g.grade_point < 3.5).length },
      { label: 'ปานกลาง (2)', color: '#0ea5e9', count: db.grades.filter(g => g.grade_point === 2).length },
      { label: 'พอใช้ (1.5 / 1)', color: '#f59e0b', count: db.grades.filter(g => g.grade_point >= 1 && g.grade_point < 2).length },
      { label: 'ไม่ผ่าน (0)', color: '#ef4444', count: db.grades.filter(g => g.grade_point === 0).length }
    ];

    const total = groups.reduce((s, g) => s + g.count, 0);
    const cx = width / 2;
    const cy = height / 2;
    const outerR = Math.min(width, height) * 0.42;
    const innerR = outerR * 0.62;

    if (total === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = '#e5ecf4';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else {
      let startAngle = -Math.PI / 2;
      groups.forEach(g => {
        if (g.count <= 0) return;
        const slice = (g.count / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outerR, startAngle, startAngle + slice);
        ctx.closePath();
        ctx.fillStyle = g.color;
        ctx.fill();
        startAngle += slice;
      });
      // รูกลางโดนัท
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    // ข้อความกลางวง
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px Plus Jakarta Sans, sans-serif';
    ctx.fillText(avgGpa, cx, cy - 6);
    ctx.fillStyle = '#64748b';
    ctx.font = '12px Sarabun, sans-serif';
    ctx.fillText(`GPA (${total} วิชา)`, cx, cy + 16);

    legendEl.innerHTML = groups.map(g => `
      <div class="legend-item">
        <span class="legend-left">
          <span class="legend-dot" style="background:${g.color}"></span>
          <span>${escapeHtml(g.label)}</span>
        </span>
        <span class="legend-count">${g.count}</span>
      </div>
    `).join('');
  }

  /* ---------------------------------------------------------
     10. MODULE 2: STUDENTS (CRUD + ค้นหา + กรองห้องเรียน)
     --------------------------------------------------------- */
  function renderStudents() {
    renderAllDropdowns();
    const keyword = document.getElementById('studentSearch').value.trim().toLowerCase();
    const clsFilter = document.getElementById('studentClassroomFilter').value;
    const statusFilter = document.getElementById('studentStatusFilter').value;

    const filtered = db.students.filter(s => {
      if (clsFilter && s.classroom_id !== clsFilter) return false;
      if (statusFilter && s.status !== statusFilter) return false;
      if (!keyword) return true;
      const cls = getClassroomById(s.classroom_id);
      const haystack = [
        s.student_id, s.prefix, s.first_name, s.last_name,
        formatFullName(s), s.email, s.phone, cls ? cls.classroom_name : ''
      ].join(' ').toLowerCase();
      return haystack.includes(keyword);
    });

    document.getElementById('studentCountText').textContent = `แสดง ${filtered.length} จากทั้งหมด ${db.students.length} คน`;
    const tbody = document.getElementById('studentsTableBody');

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><strong>ไม่พบข้อมูลนักเรียน</strong>ลองเปลี่ยนคำค้นหาหรือเพิ่มข้อมูลนักเรียนใหม่</div></td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(s => {
      const cls = getClassroomById(s.classroom_id);
      return `
        <tr>
          <td><span class="id-chip">${escapeHtml(s.student_id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(formatFullName(s))}</div>
            <div class="cell-sub">${escapeHtml(s.email || '-')}</div>
          </td>
          <td>${escapeHtml(s.gender || '-')}</td>
          <td>
            <span class="pill-badge">${escapeHtml(cls ? cls.classroom_name : 'ไม่ระบุห้อง')}</span>
          </td>
          <td class="mono-num">${escapeHtml(s.phone || '-')}</td>
          <td>${statusBadgeHtml(s.status)}</td>
          <td class="text-right">
            <div class="action-group">
              <button class="btn-icon view" type="button" title="ดูข้อมูลนักเรียน" data-action="view-student" data-id="${escapeHtml(s.student_id)}">${ICONS.eye}</button>
              <button class="btn-icon edit" type="button" title="แก้ไข" data-action="edit-student" data-id="${escapeHtml(s.student_id)}">${ICONS.edit}</button>
              <button class="btn-icon delete" type="button" title="ลบ" data-action="delete-student" data-id="${escapeHtml(s.student_id)}">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openStudentModal(student = null) {
    if (db.classrooms.length === 0) {
      showToast('กรุณาเพิ่มห้องเรียนก่อนเพิ่มข้อมูลนักเรียน', 'error');
      return;
    }
    const isEdit = Boolean(student);
    const clsOptions = db.classrooms.map(c =>
      `<option value="${escapeHtml(c.classroom_id)}" ${student && student.classroom_id === c.classroom_id ? 'selected' : ''}>${escapeHtml(c.classroom_name)} (ห้อง ${escapeHtml(c.room_number)})</option>`
    ).join('');

    openFormModal({
      title: isEdit ? 'แก้ไขข้อมูลนักเรียน' : 'เพิ่มข้อมูลนักเรียนใหม่',
      subtitle: isEdit ? `รหัสนักเรียน: ${student.student_id}` : 'กรอกข้อมูลนักเรียนให้ครบถ้วน (ระบบป้องกันรหัสนักเรียนซ้ำ)',
      bodyHtml: `
        <form id="studentForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="sf_id">รหัสนักเรียน (PK) <span class="req">*</span></label>
              <input id="sf_id" name="student_id" class="form-input mono-num" value="${escapeHtml(isEdit ? student.student_id : generateNextId(db.students, 'student_id', '69', 3))}" ${isEdit ? 'readonly' : ''} placeholder="เช่น 69011" required>
              <span class="field-error" data-error-for="student_id"></span>
            </div>
            <div class="form-group">
              <label for="sf_prefix">คำนำหน้า <span class="req">*</span></label>
              <select id="sf_prefix" name="prefix" class="form-select">
                ${['เด็กชาย', 'เด็กหญิง', 'นาย', 'นางสาว'].map(p => `<option value="${p}" ${student && student.prefix === p ? 'selected' : (!student && p === 'นาย' ? 'selected' : '')}>${p}</option>`).join('')}
              </select>
              <span class="field-error" data-error-for="prefix"></span>
            </div>
            <div class="form-group">
              <label for="sf_fname">ชื่อ <span class="req">*</span></label>
              <input id="sf_fname" name="first_name" class="form-input" value="${escapeHtml(student ? student.first_name : '')}" placeholder="กรอกชื่อจริง" required>
              <span class="field-error" data-error-for="first_name"></span>
            </div>
            <div class="form-group">
              <label for="sf_lname">นามสกุล <span class="req">*</span></label>
              <input id="sf_lname" name="last_name" class="form-input" value="${escapeHtml(student ? student.last_name : '')}" placeholder="กรอกนามสกุล" required>
              <span class="field-error" data-error-for="last_name"></span>
            </div>
            <div class="form-group">
              <label for="sf_gender">เพศ <span class="req">*</span></label>
              <select id="sf_gender" name="gender" class="form-select">
                <option value="ชาย" ${student && student.gender === 'ชาย' ? 'selected' : ''}>ชาย</option>
                <option value="หญิง" ${student && student.gender === 'หญิง' ? 'selected' : ''}>หญิง</option>
              </select>
              <span class="field-error" data-error-for="gender"></span>
            </div>
            <div class="form-group">
              <label for="sf_birth">วันเกิด <span class="req">*</span></label>
              <input id="sf_birth" name="birth_date" type="date" class="form-input" value="${escapeHtml(student ? student.birth_date : '2010-01-01')}" required>
              <span class="field-error" data-error-for="birth_date"></span>
            </div>
            <div class="form-group">
              <label for="sf_classroom">ห้องเรียน (FK) <span class="req">*</span></label>
              <select id="sf_classroom" name="classroom_id" class="form-select" required>${clsOptions}</select>
              <span class="field-error" data-error-for="classroom_id"></span>
            </div>
            <div class="form-group">
              <label for="sf_status">สถานะ <span class="req">*</span></label>
              <select id="sf_status" name="status" class="form-select">
                ${['กำลังศึกษา', 'ลาพัก', 'จบการศึกษา'].map(st => `<option value="${st}" ${student && student.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
              <span class="field-error" data-error-for="status"></span>
            </div>
            <div class="form-group">
              <label for="sf_phone">เบอร์โทรศัพท์ <span class="req">*</span></label>
              <input id="sf_phone" name="phone" class="form-input mono-num" value="${escapeHtml(student ? student.phone : '')}" placeholder="0812345678" required>
              <span class="field-error" data-error-for="phone"></span>
            </div>
            <div class="form-group">
              <label for="sf_email">อีเมล</label>
              <input id="sf_email" name="email" type="email" class="form-input" value="${escapeHtml(student ? student.email : '')}" placeholder="student@school.ac.th">
              <span class="field-error" data-error-for="email"></span>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" data-close-modal>ยกเลิก</button>
            <button class="btn btn-primary" type="submit">${isEdit ? 'บันทึกการแก้ไข' : 'บันทึกนักเรียน'}</button>
          </div>
        </form>
      `,
      onMount(bodyEl) {
        const form = bodyEl.querySelector('#studentForm');
        form.addEventListener('submit', e => {
          e.preventDefault();
          clearFormErrors(form);

          const data = Object.fromEntries(new FormData(form).entries());
          const id = data.student_id.trim();
          const firstName = data.first_name.trim();
          const lastName = data.last_name.trim();
          const phone = data.phone.trim();
          const email = data.email.trim();
          let valid = true;

          if (!id) {
            setFieldError(form, 'student_id', 'กรุณากรอกรหัสนักเรียน');
            valid = false;
          } else if (!isEdit && db.students.some(s => s.student_id.toLowerCase() === id.toLowerCase())) {
            setFieldError(form, 'student_id', `รหัสนักเรียน "${id}" มีอยู่ในระบบแล้ว (ห้ามซ้ำ)`);
            valid = false;
          }
          if (!firstName) { setFieldError(form, 'first_name', 'กรุณากรอกชื่อนักเรียน'); valid = false; }
          if (!lastName) { setFieldError(form, 'last_name', 'กรุณากรอกนามสกุล'); valid = false; }
          if (!data.birth_date) { setFieldError(form, 'birth_date', 'กรุณาเลือกวันเกิด'); valid = false; }
          if (!data.classroom_id) { setFieldError(form, 'classroom_id', 'กรุณาเลือกห้องเรียน'); valid = false; }
          if (!phone) {
            setFieldError(form, 'phone', 'กรุณากรอกเบอร์โทรศัพท์');
            valid = false;
          } else if (!isValidPhone(phone)) {
            setFieldError(form, 'phone', 'กรุณากรอกตัวเลข 9-10 หลักให้ถูกต้อง');
            valid = false;
          }
          if (email && !isValidEmail(email)) {
            setFieldError(form, 'email', 'รูปแบบอีเมลไม่ถูกต้อง');
            valid = false;
          }

          if (!valid) return;

          if (isEdit) {
            Object.assign(student, {
              prefix: data.prefix,
              first_name: firstName,
              last_name: lastName,
              gender: data.gender,
              birth_date: data.birth_date,
              classroom_id: data.classroom_id,
              phone,
              email,
              status: data.status
            });
            showToast(`อัปเดตข้อมูล ${formatFullName(student)} เรียบร้อย`);
          } else {
            db.students.unshift({
              student_id: id,
              prefix: data.prefix,
              first_name: firstName,
              last_name: lastName,
              gender: data.gender,
              birth_date: data.birth_date,
              classroom_id: data.classroom_id,
              phone,
              email,
              status: data.status,
              created_at: new Date().toISOString()
            });
            showToast(`เพิ่มนักเรียน ${data.prefix}${firstName} ${lastName} เรียบร้อย`);
          }

          saveDatabase();
          closeFormModal();
          renderCurrentView();
        });
      }
    });
  }

  function openStudentDetailModal(studentId) {
    const s = getStudentById(studentId);
    if (!s) return;
    const cls = getClassroomById(s.classroom_id);
    const advisor = cls ? getTeacherById(cls.advisor_id) : null;
    const enrs = db.enrollments.filter(e => e.student_id === s.student_id);

    openFormModal({
      title: `ข้อมูลนักเรียน: ${formatFullName(s)}`,
      subtitle: `รหัสนักเรียน ${s.student_id}`,
      bodyHtml: `
        <div class="detail-grid">
          <div class="detail-item"><span>ห้องเรียน</span><strong>${escapeHtml(cls ? `${cls.classroom_name} (ห้อง ${cls.room_number})` : '-')}</strong></div>
          <div class="detail-item"><span>ครูที่ปรึกษา</span><strong>${escapeHtml(advisor ? formatFullName(advisor) : 'ยังไม่ระบุ')}</strong></div>
          <div class="detail-item"><span>เพศ / วันเกิด</span><strong>${escapeHtml(s.gender)} • ${formatThaiDate(s.birth_date)}</strong></div>
          <div class="detail-item"><span>สถานะ</span><strong>${statusBadgeHtml(s.status)}</strong></div>
          <div class="detail-item"><span>โทรศัพท์</span><strong class="mono-num">${escapeHtml(s.phone || '-')}</strong></div>
          <div class="detail-item"><span>อีเมล</span><strong>${escapeHtml(s.email || '-')}</strong></div>
        </div>
        <h4 style="margin-bottom:10px; font-size:0.95rem;">รายวิชาที่ลงทะเบียน (${enrs.length} วิชา)</h4>
        ${enrs.length === 0
          ? '<p class="cell-sub" style="padding:10px 0;">ยังไม่ได้ลงทะเบียนรายวิชาใด</p>'
          : `<div class="roster-list">${enrs.map(e => {
              const sub = getSubjectById(e.subject_id);
              const g = getGradeByEnrollmentId(e.enrollment_id);
              const gInfo = g ? calculateGrade(g.total_score) : null;
              return `
                <div class="roster-item">
                  <div>
                    <div class="cell-primary">${escapeHtml(sub ? `${sub.subject_id} — ${sub.subject_name}` : e.subject_id)}</div>
                    <div class="cell-sub">ภาคเรียน ${escapeHtml(e.semester)} • ลงทะเบียน ${formatThaiDate(e.enrolled_date)}</div>
                  </div>
                  ${g ? `<span class="grade-badge ${gInfo.css}">เกรด ${escapeHtml(g.grade_letter)}</span>` : '<span class="pill-badge pill-neutral">รอคะแนน</span>'}
                </div>
              `;
            }).join('')}</div>`
        }
        <div class="form-actions">
          <button class="btn btn-outline" type="button" id="jumpToGradesBtn">ดูใบรายงานผลการเรียน</button>
          <button class="btn btn-primary" type="button" data-close-modal>ปิดหน้าต่าง</button>
        </div>
      `,
      onMount(bodyEl) {
        bodyEl.querySelector('#jumpToGradesBtn').addEventListener('click', () => {
          closeFormModal();
          document.getElementById('gradeStudentIdSearch').value = s.student_id;
          switchView('grades');
        });
      }
    });
  }

  function deleteStudent(studentId) {
    const s = getStudentById(studentId);
    if (!s) return;
    const relatedEnrs = db.enrollments.filter(e => e.student_id === studentId);
    const enrIds = new Set(relatedEnrs.map(e => e.enrollment_id));
    const relatedGradesCount = db.grades.filter(g => enrIds.has(g.enrollment_id)).length;

    openConfirmModal({
      title: 'ยืนยันการลบข้อมูลนักเรียน',
      message: `ต้องการลบ "${formatFullName(s)}" (${studentId}) ใช่หรือไม่?\n${relatedEnrs.length > 0 ? `ข้อมูลการลงทะเบียน ${relatedEnrs.length} รายการ และผลการเรียน ${relatedGradesCount} รายการจะถูกลบไปด้วย (CASCADE)` : 'ไม่สามารถย้อนกลับการลบได้'}`,
      onConfirm() {
        db.students = db.students.filter(item => item.student_id !== studentId);
        db.enrollments = db.enrollments.filter(e => e.student_id !== studentId);
        db.grades = db.grades.filter(g => !enrIds.has(g.enrollment_id));
        saveDatabase();
        renderCurrentView();
        showToast(`ลบข้อมูลนักเรียน ${studentId} เรียบร้อย`, 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     11. MODULE 3: CLASSROOMS (CRUD + ดูรายชื่อนักเรียนประจำห้อง)
     --------------------------------------------------------- */
  function renderClassrooms() {
    const keyword = document.getElementById('classroomSearch').value.trim().toLowerCase();
    const filtered = db.classrooms.filter(c => {
      if (!keyword) return true;
      const adv = getTeacherById(c.advisor_id);
      const text = [c.classroom_id, c.classroom_name, c.grade_level, c.room_number, adv ? formatFullName(adv) : ''].join(' ').toLowerCase();
      return text.includes(keyword);
    });

    const grid = document.getElementById('classroomsGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="card"><div class="empty-state"><strong>ไม่พบข้อมูลห้องเรียน</strong>กดปุ่ม "เพิ่มห้องเรียน" เพื่อสร้างห้องเรียนใหม่</div></div>';
      return;
    }

    grid.innerHTML = filtered.map(c => {
      const adv = getTeacherById(c.advisor_id);
      const count = db.students.filter(s => s.classroom_id === c.classroom_id).length;
      return `
        <article class="classroom-card">
          <div class="classroom-card-top">
            <div class="classroom-badge-lg">${escapeHtml(c.classroom_name)}</div>
            <div class="classroom-title-wrap">
              <h3>ห้อง ${escapeHtml(c.classroom_name)}</h3>
              <p>รหัส: ${escapeHtml(c.classroom_id)} • ปีการศึกษา ${escapeHtml(c.academic_year)}</p>
            </div>
            <div class="action-group">
              <button class="btn-icon edit" type="button" title="แก้ไขห้องเรียน" data-action="edit-classroom" data-id="${escapeHtml(c.classroom_id)}">${ICONS.edit}</button>
              <button class="btn-icon delete" type="button" title="ลบห้องเรียน" data-action="delete-classroom" data-id="${escapeHtml(c.classroom_id)}">${ICONS.trash}</button>
            </div>
          </div>
          <div class="classroom-info-list">
            <div class="classroom-info-row"><span>ระดับชั้น</span><strong>${escapeHtml(c.grade_level)}</strong></div>
            <div class="classroom-info-row"><span>เลขห้องเรียน</span><strong class="mono-num">${escapeHtml(c.room_number)}</strong></div>
            <div class="classroom-info-row"><span>ครูที่ปรึกษา</span><strong>${escapeHtml(adv ? formatFullName(adv) : 'ยังไม่ระบุ')}</strong></div>
            <div class="classroom-info-row"><span>จำนวนนักเรียน</span><strong><span class="pill-badge">${count} คน</span></strong></div>
          </div>
          <div class="classroom-card-footer">
            <span class="cell-sub">PK: ${escapeHtml(c.classroom_id)}</span>
            <button class="btn btn-outline btn-sm" type="button" data-action="roster-classroom" data-id="${escapeHtml(c.classroom_id)}">ดูรายชื่อนักเรียน</button>
          </div>
        </article>
      `;
    }).join('');
  }

  function openClassroomModal(classroom = null) {
    const isEdit = Boolean(classroom);
    const teacherOptions = '<option value="">-- ยังไม่ระบุครูที่ปรึกษา --</option>' +
      db.teachers.map(t => `<option value="${escapeHtml(t.teacher_id)}" ${classroom && classroom.advisor_id === t.teacher_id ? 'selected' : ''}>${escapeHtml(formatFullName(t))} (${escapeHtml(t.department)})</option>`).join('');

    openFormModal({
      title: isEdit ? 'แก้ไขข้อมูลห้องเรียน' : 'เพิ่มห้องเรียนใหม่',
      subtitle: 'ระบุระดับชั้น ชื่อห้อง เลขห้อง และครูที่ปรึกษา',
      bodyHtml: `
        <form id="classroomForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="cf_id">รหัสห้องเรียน (PK) <span class="req">*</span></label>
              <input id="cf_id" name="classroom_id" class="form-input mono-num" value="${escapeHtml(isEdit ? classroom.classroom_id : generateNextId(db.classrooms, 'classroom_id', 'CLS-', 2))}" ${isEdit ? 'readonly' : ''} placeholder="CLS-05" required>
              <span class="field-error" data-error-for="classroom_id"></span>
            </div>
            <div class="form-group">
              <label for="cf_name">ชื่อห้องเรียน <span class="req">*</span></label>
              <input id="cf_name" name="classroom_name" class="form-input" value="${escapeHtml(classroom ? classroom.classroom_name : '')}" placeholder="เช่น ม.5/2" required>
              <span class="field-error" data-error-for="classroom_name"></span>
            </div>
            <div class="form-group">
              <label for="cf_level">ระดับชั้น <span class="req">*</span></label>
              <select id="cf_level" name="grade_level" class="form-select">
                ${['ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'].map(lv => `<option value="${lv}" ${classroom && classroom.grade_level === lv ? 'selected' : ''}>${lv}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="cf_room">เลขห้อง <span class="req">*</span></label>
              <input id="cf_room" name="room_number" class="form-input mono-num" value="${escapeHtml(classroom ? classroom.room_number : '')}" placeholder="เช่น 312" required>
              <span class="field-error" data-error-for="room_number"></span>
            </div>
            <div class="form-group">
              <label for="cf_year">ปีการศึกษา <span class="req">*</span></label>
              <input id="cf_year" name="academic_year" class="form-input mono-num" value="${escapeHtml(classroom ? classroom.academic_year : '2569')}" placeholder="2569" required>
              <span class="field-error" data-error-for="academic_year"></span>
            </div>
            <div class="form-group">
              <label for="cf_advisor">ครูที่ปรึกษา (FK)</label>
              <select id="cf_advisor" name="advisor_id" class="form-select">${teacherOptions}</select>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" data-close-modal>ยกเลิก</button>
            <button class="btn btn-primary" type="submit">${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มห้องเรียน'}</button>
          </div>
        </form>
      `,
      onMount(bodyEl) {
        const form = bodyEl.querySelector('#classroomForm');
        form.addEventListener('submit', e => {
          e.preventDefault();
          clearFormErrors(form);
          const data = Object.fromEntries(new FormData(form).entries());
          const id = data.classroom_id.trim();
          const name = data.classroom_name.trim();
          const room = data.room_number.trim();
          const year = data.academic_year.trim();
          let valid = true;

          if (!id) { setFieldError(form, 'classroom_id', 'กรุณากรอกรหัสห้องเรียน'); valid = false; }
          else if (!isEdit && db.classrooms.some(c => c.classroom_id.toLowerCase() === id.toLowerCase())) {
            setFieldError(form, 'classroom_id', 'รหัสห้องเรียนนี้มีอยู่แล้ว');
            valid = false;
          }
          if (!name) { setFieldError(form, 'classroom_name', 'กรุณากรอกชื่อห้องเรียน'); valid = false; }
          else if (db.classrooms.some(c => c.classroom_name.toLowerCase() === name.toLowerCase() && (!isEdit || c.classroom_id !== classroom.classroom_id))) {
            setFieldError(form, 'classroom_name', 'ชื่อห้องเรียนนี้มีอยู่แล้ว');
            valid = false;
          }
          if (!room) { setFieldError(form, 'room_number', 'กรุณากรอกเลขห้อง'); valid = false; }
          if (!year) { setFieldError(form, 'academic_year', 'กรุณากรอกปีการศึกษา'); valid = false; }
          if (!valid) return;

          if (isEdit) {
            Object.assign(classroom, {
              classroom_name: name,
              grade_level: data.grade_level,
              room_number: room,
              academic_year: year,
              advisor_id: data.advisor_id || null
            });
            showToast(`แก้ไขห้องเรียน ${name} เรียบร้อย`);
          } else {
            db.classrooms.push({
              classroom_id: id,
              classroom_name: name,
              grade_level: data.grade_level,
              room_number: room,
              academic_year: year,
              advisor_id: data.advisor_id || null
            });
            showToast(`เพิ่มห้องเรียน ${name} เรียบร้อย`);
          }
          saveDatabase();
          closeFormModal();
          renderAllDropdowns();
          renderCurrentView();
        });
      }
    });
  }

  function openClassroomRosterModal(classroomId) {
    const cls = getClassroomById(classroomId);
    if (!cls) return;
    const adv = getTeacherById(cls.advisor_id);
    const members = db.students.filter(s => s.classroom_id === classroomId);

    openFormModal({
      title: `รายชื่อนักเรียนห้อง ${cls.classroom_name}`,
      subtitle: `ห้อง ${cls.room_number} • ครูที่ปรึกษา: ${adv ? formatFullName(adv) : 'ยังไม่ระบุ'} (${members.length} คน)`,
      bodyHtml: members.length === 0
        ? '<div class="empty-state"><strong>ยังไม่มีนักเรียนในห้องเรียนนี้</strong>เพิ่มนักเรียนหรือย้ายห้องได้ในเมนู Students</div>'
        : `<div class="roster-list">${members.map(s => `
            <div class="roster-item">
              <div class="roster-left">
                <span class="id-chip">${escapeHtml(s.student_id)}</span>
                <div>
                  <div class="cell-primary">${escapeHtml(formatFullName(s))}</div>
                  <div class="cell-sub">${escapeHtml(s.gender)} • โทร ${escapeHtml(s.phone || '-')}</div>
                </div>
              </div>
              ${statusBadgeHtml(s.status)}
            </div>
          `).join('')}</div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" id="filterStudentsByRoomBtn">เปิดดูในหน้าจัดการนักเรียน</button>
            <button class="btn btn-primary" type="button" data-close-modal>ปิด</button>
          </div>`,
      onMount(bodyEl) {
        const btn = bodyEl.querySelector('#filterStudentsByRoomBtn');
        if (btn) {
          btn.addEventListener('click', () => {
            closeFormModal();
            renderAllDropdowns();
            document.getElementById('studentClassroomFilter').value = classroomId;
            switchView('students');
          });
        }
      }
    });
  }

  function deleteClassroom(classroomId) {
    const cls = getClassroomById(classroomId);
    if (!cls) return;
    const studentCount = db.students.filter(s => s.classroom_id === classroomId).length;
    if (studentCount > 0) {
      openConfirmModal({
        title: 'ไม่สามารถลบห้องเรียนได้ (RESTRICT)',
        message: `ห้อง ${cls.classroom_name} ยังมีนักเรียนสังกัดอยู่จำนวน ${studentCount} คน\nกรุณาย้ายหรือลบนักเรียนในห้องนี้ก่อน เพื่อรักษาความถูกต้องของ Foreign Key`,
        okText: 'เข้าใจแล้ว',
        okClass: 'btn-primary',
        isInfo: true,
        onConfirm: () => {}
      });
      return;
    }
    openConfirmModal({
      title: 'ยืนยันการลบห้องเรียน',
      message: `ต้องการลบห้องเรียน "${cls.classroom_name}" (${classroomId}) ใช่หรือไม่?`,
      onConfirm() {
        db.classrooms = db.classrooms.filter(c => c.classroom_id !== classroomId);
        saveDatabase();
        renderAllDropdowns();
        renderCurrentView();
        showToast(`ลบห้องเรียน ${cls.classroom_name} เรียบร้อย`, 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     12. MODULE 4: TEACHERS (CRUD + แสดงวิชาที่สอน)
     --------------------------------------------------------- */
  function renderTeachers() {
    const keyword = document.getElementById('teacherSearch').value.trim().toLowerCase();
    const filtered = db.teachers.filter(t => {
      if (!keyword) return true;
      return [t.teacher_id, formatFullName(t), t.department, t.email, t.phone].join(' ').toLowerCase().includes(keyword);
    });

    document.getElementById('teacherCountText').textContent = `แสดง ${filtered.length} จากทั้งหมด ${db.teachers.length} คน`;
    const tbody = document.getElementById('teachersTableBody');

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state"><strong>ไม่พบข้อมูลครูผู้สอน</strong>ลองค้นหาใหม่หรือเพิ่มข้อมูลครู</div></td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(t => {
      const teaching = db.subjects.filter(sub => sub.teacher_id === t.teacher_id);
      const advising = db.classrooms.filter(c => c.advisor_id === t.teacher_id);
      return `
        <tr>
          <td><span class="id-chip">${escapeHtml(t.teacher_id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(formatFullName(t))}</div>
            <div class="cell-sub">${advising.length > 0 ? `ที่ปรึกษา: ${advising.map(a => escapeHtml(a.classroom_name)).join(', ')}` : 'ไม่ได้เป็นครูที่ปรึกษา'}</div>
          </td>
          <td>${escapeHtml(t.department)}</td>
          <td>
            <div>${escapeHtml(t.email || '-')}</div>
            <div class="cell-sub mono-num">${escapeHtml(t.phone || '-')}</div>
          </td>
          <td>
            ${teaching.length === 0
              ? '<span class="cell-sub">ยังไม่มีรายวิชา</span>'
              : `<div class="tag-list">${teaching.map(sub => `<span class="pill-badge">${escapeHtml(sub.subject_id)}</span>`).join('')}</div>`
            }
          </td>
          <td class="text-right">
            <div class="action-group">
              <button class="btn-icon edit" type="button" title="แก้ไข" data-action="edit-teacher" data-id="${escapeHtml(t.teacher_id)}">${ICONS.edit}</button>
              <button class="btn-icon delete" type="button" title="ลบ" data-action="delete-teacher" data-id="${escapeHtml(t.teacher_id)}">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openTeacherModal(teacher = null) {
    const isEdit = Boolean(teacher);
    const departments = [
      'คณิตศาสตร์',
      'ภาษาไทย',
      'วิทยาศาสตร์และเทคโนโลยี',
      'ภาษาต่างประเทศ',
      'สังคมศึกษา ศาสนาและวัฒนธรรม',
      'สุขศึกษาและพลศึกษา',
      'ศิลปะ',
      'การงานอาชีพ'
    ];

    openFormModal({
      title: isEdit ? 'แก้ไขข้อมูลครูผู้สอน' : 'เพิ่มข้อมูลครูใหม่',
      subtitle: 'กรอกข้อมูลประจำตัวและกลุ่มสาระการเรียนรู้',
      bodyHtml: `
        <form id="teacherForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="tf_id">รหัสครู (PK) <span class="req">*</span></label>
              <input id="tf_id" name="teacher_id" class="form-input mono-num" value="${escapeHtml(isEdit ? teacher.teacher_id : generateNextId(db.teachers, 'teacher_id', 'T', 3))}" ${isEdit ? 'readonly' : ''} placeholder="T006" required>
              <span class="field-error" data-error-for="teacher_id"></span>
            </div>
            <div class="form-group">
              <label for="tf_prefix">คำนำหน้า <span class="req">*</span></label>
              <select id="tf_prefix" name="prefix" class="form-select">
                ${['อ.', 'ครู', 'นาย', 'นาง', 'นางสาว'].map(p => `<option value="${p}" ${teacher && teacher.prefix === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="tf_fname">ชื่อ <span class="req">*</span></label>
              <input id="tf_fname" name="first_name" class="form-input" value="${escapeHtml(teacher ? teacher.first_name : '')}" required>
              <span class="field-error" data-error-for="first_name"></span>
            </div>
            <div class="form-group">
              <label for="tf_lname">นามสกุล <span class="req">*</span></label>
              <input id="tf_lname" name="last_name" class="form-input" value="${escapeHtml(teacher ? teacher.last_name : '')}" required>
              <span class="field-error" data-error-for="last_name"></span>
            </div>
            <div class="form-group full">
              <label for="tf_dept">กลุ่มสาระการเรียนรู้ <span class="req">*</span></label>
              <select id="tf_dept" name="department" class="form-select">
                ${departments.map(d => `<option value="${d}" ${teacher && teacher.department === d ? 'selected' : ''}>${d}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="tf_email">อีเมล <span class="req">*</span></label>
              <input id="tf_email" name="email" type="email" class="form-input" value="${escapeHtml(teacher ? teacher.email : '')}" placeholder="teacher@eduflow.ac.th" required>
              <span class="field-error" data-error-for="email"></span>
            </div>
            <div class="form-group">
              <label for="tf_phone">เบอร์โทรศัพท์ <span class="req">*</span></label>
              <input id="tf_phone" name="phone" class="form-input mono-num" value="${escapeHtml(teacher ? teacher.phone : '')}" placeholder="0812345678" required>
              <span class="field-error" data-error-for="phone"></span>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" data-close-modal>ยกเลิก</button>
            <button class="btn btn-primary" type="submit">${isEdit ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูลครู'}</button>
          </div>
        </form>
      `,
      onMount(bodyEl) {
        const form = bodyEl.querySelector('#teacherForm');
        form.addEventListener('submit', e => {
          e.preventDefault();
          clearFormErrors(form);
          const data = Object.fromEntries(new FormData(form).entries());
          const id = data.teacher_id.trim();
          const firstName = data.first_name.trim();
          const lastName = data.last_name.trim();
          const email = data.email.trim();
          const phone = data.phone.trim();
          let valid = true;

          if (!id) { setFieldError(form, 'teacher_id', 'กรุณากรอกรหัสครู'); valid = false; }
          else if (!isEdit && db.teachers.some(t => t.teacher_id.toLowerCase() === id.toLowerCase())) {
            setFieldError(form, 'teacher_id', 'รหัสครูนี้มีอยู่แล้ว');
            valid = false;
          }
          if (!firstName) { setFieldError(form, 'first_name', 'กรุณากรอกชื่อ'); valid = false; }
          if (!lastName) { setFieldError(form, 'last_name', 'กรุณากรอกนามสกุล'); valid = false; }
          if (!email || !isValidEmail(email)) {
            setFieldError(form, 'email', 'กรุณากรอกอีเมลให้ถูกต้อง');
            valid = false;
          } else if (db.teachers.some(t => t.email.toLowerCase() === email.toLowerCase() && (!isEdit || t.teacher_id !== teacher.teacher_id))) {
            setFieldError(form, 'email', 'อีเมลนี้ถูกใช้งานแล้ว');
            valid = false;
          }
          if (!phone || !isValidPhone(phone)) {
            setFieldError(form, 'phone', 'กรุณากรอกเบอร์โทร 9-10 หลัก');
            valid = false;
          }
          if (!valid) return;

          if (isEdit) {
            Object.assign(teacher, { prefix: data.prefix, first_name: firstName, last_name: lastName, department: data.department, email, phone });
            showToast(`แก้ไขข้อมูล ${formatFullName(teacher)} เรียบร้อย`);
          } else {
            db.teachers.push({ teacher_id: id, prefix: data.prefix, first_name: firstName, last_name: lastName, department: data.department, email, phone });
            showToast(`เพิ่มครู ${data.prefix}${firstName} ${lastName} เรียบร้อย`);
          }
          saveDatabase();
          closeFormModal();
          renderAllDropdowns();
          renderCurrentView();
        });
      }
    });
  }

  function deleteTeacher(teacherId) {
    const t = getTeacherById(teacherId);
    if (!t) return;
    const subCount = db.subjects.filter(s => s.teacher_id === teacherId).length;
    const advCount = db.classrooms.filter(c => c.advisor_id === teacherId).length;

    openConfirmModal({
      title: 'ยืนยันการลบข้อมูลครู',
      message: `ต้องการลบ "${formatFullName(t)}" (${teacherId}) ใช่หรือไม่?\n${(subCount + advCount) > 0 ? `รายวิชา ${subCount} วิชา และห้องเรียน ${advCount} ห้อง จะถูกตั้งค่าครูผู้รับผิดชอบเป็น "ยังไม่ระบุ" (ON DELETE SET NULL)` : ''}`,
      onConfirm() {
        db.subjects.forEach(s => { if (s.teacher_id === teacherId) s.teacher_id = null; });
        db.classrooms.forEach(c => { if (c.advisor_id === teacherId) c.advisor_id = null; });
        db.teachers = db.teachers.filter(item => item.teacher_id !== teacherId);
        saveDatabase();
        renderAllDropdowns();
        renderCurrentView();
        showToast(`ลบข้อมูลครู ${teacherId} เรียบร้อย`, 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     13. MODULE 5: SUBJECTS (CRUD + กำหนดครูผู้สอน)
     --------------------------------------------------------- */
  function renderSubjects() {
    renderAllDropdowns();
    const keyword = document.getElementById('subjectSearch').value.trim().toLowerCase();
    const teacherFilter = document.getElementById('subjectTeacherFilter').value;

    const filtered = db.subjects.filter(sub => {
      if (teacherFilter && sub.teacher_id !== teacherFilter) return false;
      if (!keyword) return true;
      const t = getTeacherById(sub.teacher_id);
      return [sub.subject_id, sub.subject_name, sub.subject_group, t ? formatFullName(t) : ''].join(' ').toLowerCase().includes(keyword);
    });

    document.getElementById('subjectCountText').textContent = `แสดง ${filtered.length} จากทั้งหมด ${db.subjects.length} รายวิชา`;
    const tbody = document.getElementById('subjectsTableBody');

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><strong>ไม่พบข้อมูลรายวิชา</strong>ลองเปลี่ยนตัวกรองหรือเพิ่มรายวิชาใหม่</div></td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(sub => {
      const t = getTeacherById(sub.teacher_id);
      const enrolledCount = db.enrollments.filter(e => e.subject_id === sub.subject_id).length;
      return `
        <tr>
          <td><span class="id-chip">${escapeHtml(sub.subject_id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(sub.subject_name)}</div>
            <div class="cell-sub">${escapeHtml(sub.description || '-')}</div>
          </td>
          <td>${escapeHtml(sub.subject_group)}</td>
          <td class="mono-num">${Number(sub.credits).toFixed(1)}</td>
          <td>${t ? escapeHtml(formatFullName(t)) : '<span class="pill-badge pill-warning">ยังไม่ระบุครู</span>'}</td>
          <td><span class="pill-badge pill-info">${enrolledCount} คน</span></td>
          <td class="text-right">
            <div class="action-group">
              <button class="btn-icon edit" type="button" title="แก้ไข" data-action="edit-subject" data-id="${escapeHtml(sub.subject_id)}">${ICONS.edit}</button>
              <button class="btn-icon delete" type="button" title="ลบ" data-action="delete-subject" data-id="${escapeHtml(sub.subject_id)}">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openSubjectModal(subject = null) {
    const isEdit = Boolean(subject);
    const teacherOptions = '<option value="">-- ยังไม่ระบุครูผู้สอน --</option>' +
      db.teachers.map(t => `<option value="${escapeHtml(t.teacher_id)}" ${subject && subject.teacher_id === t.teacher_id ? 'selected' : ''}>${escapeHtml(formatFullName(t))} (${escapeHtml(t.department)})</option>`).join('');

    const groups = [
      'คณิตศาสตร์',
      'ภาษาไทย',
      'วิทยาศาสตร์และเทคโนโลยี',
      'ภาษาต่างประเทศ',
      'สังคมศึกษา ศาสนาและวัฒนธรรม',
      'สุขศึกษาและพลศึกษา',
      'ศิลปะ',
      'การงานอาชีพ'
    ];

    openFormModal({
      title: isEdit ? 'แก้ไขข้อมูลรายวิชา' : 'เพิ่มรายวิชาใหม่',
      subtitle: 'กำหนดรายละเอียดรายวิชา หน่วยกิต และครูผู้สอน',
      bodyHtml: `
        <form id="subjectForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="subf_id">รหัสวิชา (PK) <span class="req">*</span></label>
              <input id="subf_id" name="subject_id" class="form-input mono-num" value="${escapeHtml(subject ? subject.subject_id : '')}" ${isEdit ? 'readonly' : ''} placeholder="เช่น PHY101" required>
              <span class="field-error" data-error-for="subject_id"></span>
            </div>
            <div class="form-group">
              <label for="subf_credits">หน่วยกิต <span class="req">*</span></label>
              <input id="subf_credits" name="credits" type="number" step="0.5" min="0.5" max="6" class="form-input mono-num" value="${escapeHtml(subject ? subject.credits : '1.0')}" required>
              <span class="field-error" data-error-for="credits"></span>
            </div>
            <div class="form-group full">
              <label for="subf_name">ชื่อรายวิชา <span class="req">*</span></label>
              <input id="subf_name" name="subject_name" class="form-input" value="${escapeHtml(subject ? subject.subject_name : '')}" placeholder="เช่น ฟิสิกส์พื้นฐาน 1" required>
              <span class="field-error" data-error-for="subject_name"></span>
            </div>
            <div class="form-group">
              <label for="subf_group">กลุ่มสาระฯ <span class="req">*</span></label>
              <select id="subf_group" name="subject_group" class="form-select">
                ${groups.map(g => `<option value="${g}" ${subject && subject.subject_group === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="subf_teacher">ครูผู้สอน (FK)</label>
              <select id="subf_teacher" name="teacher_id" class="form-select">${teacherOptions}</select>
            </div>
            <div class="form-group full">
              <label for="subf_desc">คำอธิบายรายวิชา</label>
              <textarea id="subf_desc" name="description" class="form-textarea" placeholder="รายละเอียดเนื้อหาโดยย่อ...">${escapeHtml(subject ? subject.description : '')}</textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" data-close-modal>ยกเลิก</button>
            <button class="btn btn-primary" type="submit">${isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มรายวิชา'}</button>
          </div>
        </form>
      `,
      onMount(bodyEl) {
        const form = bodyEl.querySelector('#subjectForm');
        form.addEventListener('submit', e => {
          e.preventDefault();
          clearFormErrors(form);
          const data = Object.fromEntries(new FormData(form).entries());
          const id = data.subject_id.trim().toUpperCase();
          const name = data.subject_name.trim();
          const credits = parseFloat(data.credits);
          let valid = true;

          if (!id) { setFieldError(form, 'subject_id', 'กรุณากรอกรหัสวิชา'); valid = false; }
          else if (!isEdit && db.subjects.some(s => s.subject_id.toUpperCase() === id)) {
            setFieldError(form, 'subject_id', `รหัสวิชา "${id}" มีอยู่แล้ว`);
            valid = false;
          }
          if (!name) { setFieldError(form, 'subject_name', 'กรุณากรอกชื่อรายวิชา'); valid = false; }
          if (isNaN(credits) || credits < 0.5 || credits > 6) {
            setFieldError(form, 'credits', 'ระบุหน่วยกิตระหว่าง 0.5 ถึง 6.0');
            valid = false;
          }
          if (!valid) return;

          if (isEdit) {
            Object.assign(subject, {
              subject_name: name,
              credits,
              subject_group: data.subject_group,
              teacher_id: data.teacher_id || null,
              description: data.description.trim()
            });
            showToast(`อัปเดตรายวิชา ${id} เรียบร้อย`);
          } else {
            db.subjects.push({
              subject_id: id,
              subject_name: name,
              credits,
              subject_group: data.subject_group,
              teacher_id: data.teacher_id || null,
              description: data.description.trim()
            });
            showToast(`เพิ่มรายวิชา ${id} — ${name} เรียบร้อย`);
          }
          saveDatabase();
          closeFormModal();
          renderAllDropdowns();
          renderCurrentView();
        });
      }
    });
  }

  function deleteSubject(subjectId) {
    const sub = getSubjectById(subjectId);
    if (!sub) return;
    const relatedEnrs = db.enrollments.filter(e => e.subject_id === subjectId);
    const enrIds = new Set(relatedEnrs.map(e => e.enrollment_id));

    openConfirmModal({
      title: 'ยืนยันการลบรายวิชา',
      message: `ต้องการลบรายวิชา "${sub.subject_id} — ${sub.subject_name}" ใช่หรือไม่?\n${relatedEnrs.length > 0 ? `รายการลงทะเบียน ${relatedEnrs.length} รายการ และคะแนนที่เกี่ยวข้องจะถูกลบไปด้วย (CASCADE)` : ''}`,
      onConfirm() {
        db.subjects = db.subjects.filter(s => s.subject_id !== subjectId);
        db.enrollments = db.enrollments.filter(e => e.subject_id !== subjectId);
        db.grades = db.grades.filter(g => !enrIds.has(g.enrollment_id));
        saveDatabase();
        renderAllDropdowns();
        renderCurrentView();
        showToast(`ลบรายวิชา ${subjectId} เรียบร้อย`, 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     14. MODULE 6: ENROLLMENTS (Junction Table M:N + กันซ้ำ)
     --------------------------------------------------------- */
  function renderEnrollments() {
    renderAllDropdowns();
    const keyword = document.getElementById('enrollmentSearch').value.trim().toLowerCase();
    const semFilter = document.getElementById('enrollmentSemesterFilter').value;
    const subFilter = document.getElementById('enrollmentSubjectFilter').value;

    const filtered = db.enrollments.filter(e => {
      if (semFilter && e.semester !== semFilter) return false;
      if (subFilter && e.subject_id !== subFilter) return false;
      if (!keyword) return true;
      const stu = getStudentById(e.student_id);
      const sub = getSubjectById(e.subject_id);
      const hay = [
        e.enrollment_id, e.student_id, stu ? formatFullName(stu) : '',
        e.subject_id, sub ? sub.subject_name : '', e.semester
      ].join(' ').toLowerCase();
      return hay.includes(keyword);
    });

    document.getElementById('enrollmentCountText').textContent = `แสดง ${filtered.length} จากทั้งหมด ${db.enrollments.length} รายการ`;
    const tbody = document.getElementById('enrollmentsTableBody');

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9"><div class="empty-state"><strong>ไม่พบรายการลงทะเบียน</strong>สามารถลงทะเบียนรายวิชาให้นักเรียนได้ที่แบบฟอร์มด้านบน</div></td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(e => {
      const stu = getStudentById(e.student_id);
      const cls = stu ? getClassroomById(stu.classroom_id) : null;
      const sub = getSubjectById(e.subject_id);
      const teacher = sub ? getTeacherById(sub.teacher_id) : null;
      const grade = getGradeByEnrollmentId(e.enrollment_id);
      const gInfo = grade ? calculateGrade(grade.total_score) : null;

      return `
        <tr>
          <td><span class="id-chip">${escapeHtml(e.enrollment_id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(stu ? formatFullName(stu) : e.student_id)}</div>
            <div class="cell-sub mono-num">${escapeHtml(e.student_id)}</div>
          </td>
          <td>${escapeHtml(cls ? cls.classroom_name : '-')}</td>
          <td>
            <div class="cell-primary">${escapeHtml(sub ? sub.subject_name : e.subject_id)}</div>
            <div class="cell-sub mono-num">${escapeHtml(e.subject_id)} • ${sub ? sub.credits : 0} นก.</div>
          </td>
          <td>${escapeHtml(teacher ? formatFullName(teacher) : 'ยังไม่ระบุ')}</td>
          <td class="mono-num">${escapeHtml(e.semester)}</td>
          <td>${formatThaiDate(e.enrolled_date)}</td>
          <td>
            ${grade
              ? `<span class="grade-badge ${gInfo.css}">เกรด ${escapeHtml(grade.grade_letter)}</span>`
              : '<span class="pill-badge pill-warning">รอคะแนน</span>'
            }
          </td>
          <td class="text-right">
            <div class="action-group">
              <button class="btn-icon edit" type="button" title="บันทึก/แก้ไขเกรด" data-action="record-grade" data-id="${escapeHtml(e.enrollment_id)}">${ICONS.grade}</button>
              <button class="btn-icon delete" type="button" title="ถอนรายวิชา" data-action="delete-enrollment" data-id="${escapeHtml(e.enrollment_id)}">${ICONS.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function handleEnrollmentSubmit(e) {
    e.preventDefault();
    const errEl = document.getElementById('enrollmentError');
    errEl.hidden = true;

    const studentId = document.getElementById('enrollStudentSelect').value;
    const subjectId = document.getElementById('enrollSubjectSelect').value;
    const semester = document.getElementById('enrollSemesterSelect').value;

    if (!studentId || !subjectId || !semester) {
      errEl.textContent = 'กรุณาเลือกนักเรียน รายวิชา และภาคเรียนให้ครบถ้วนก่อนยืนยัน';
      errEl.hidden = false;
      return;
    }

    // ตรวจสอบ Composite Unique Constraint: (student_id, subject_id, semester)
    const duplicate = db.enrollments.find(item =>
      item.student_id === studentId &&
      item.subject_id === subjectId &&
      item.semester === semester
    );
    if (duplicate) {
      const stu = getStudentById(studentId);
      const sub = getSubjectById(subjectId);
      errEl.textContent = `ป้องกันข้อมูลซ้ำ: ${formatFullName(stu)} (${studentId}) ลงทะเบียนวิชา ${sub.subject_id} — ${sub.subject_name} ในภาคเรียน ${semester} ไปแล้ว!`;
      errEl.hidden = false;
      showToast('ไม่สามารถลงทะเบียนซ้ำในภาคเรียนเดียวกันได้', 'error');
      return;
    }

    const newId = generateNextId(db.enrollments, 'enrollment_id', 'ENR-', 3);
    db.enrollments.unshift({
      enrollment_id: newId,
      student_id: studentId,
      subject_id: subjectId,
      semester,
      enrolled_date: todayIso()
    });
    saveDatabase();
    document.getElementById('enrollSubjectSelect').value = '';
    renderEnrollments();
    showToast(`ลงทะเบียนเรียบร้อย (${newId})`);
  }

  function deleteEnrollment(enrollmentId) {
    const enr = getEnrollmentById(enrollmentId);
    if (!enr) return;
    const stu = getStudentById(enr.student_id);
    const sub = getSubjectById(enr.subject_id);
    const hasGrade = Boolean(getGradeByEnrollmentId(enrollmentId));

    openConfirmModal({
      title: 'ยืนยันการถอนรายวิชา',
      message: `ถอนรายวิชา ${sub ? `${sub.subject_id} (${sub.subject_name})` : enr.subject_id} ของ ${stu ? formatFullName(stu) : enr.student_id} ภาคเรียน ${enr.semester} ใช่หรือไม่?${hasGrade ? '\nผลการเรียนที่บันทึกไว้จะถูกลบไปด้วย' : ''}`,
      onConfirm() {
        db.enrollments = db.enrollments.filter(item => item.enrollment_id !== enrollmentId);
        db.grades = db.grades.filter(g => g.enrollment_id !== enrollmentId);
        saveDatabase();
        renderCurrentView();
        showToast(`ถอนรายวิชา (${enrollmentId}) เรียบร้อย`, 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     15. MODULE 7: GRADES (บันทึกคะแนน + ค้นหาตามรหัสนักเรียน + สรุป GPA)
     --------------------------------------------------------- */
  function renderGrades() {
    renderAllDropdowns();
    const stuKeyword = document.getElementById('gradeStudentIdSearch').value.trim().toLowerCase();
    const subFilter = document.getElementById('gradeSubjectFilter').value;
    const statusFilter = document.getElementById('gradeStatusFilter').value;

    const filtered = db.enrollments.filter(e => {
      if (subFilter && e.subject_id !== subFilter) return false;
      const g = getGradeByEnrollmentId(e.enrollment_id);
      if (statusFilter === 'graded' && !g) return false;
      if (statusFilter === 'pending' && g) return false;
      if (!stuKeyword) return true;
      const stu = getStudentById(e.student_id);
      return e.student_id.toLowerCase().includes(stuKeyword) ||
        (stu && formatFullName(stu).toLowerCase().includes(stuKeyword));
    });

    // แสดงการ์ดสรุปผลการเรียนรายบุคคลเมื่อค้นหาตรงกับนักเรียน 1 คน
    renderTranscriptSummary(stuKeyword);

    document.getElementById('gradeCountText').textContent = `แสดง ${filtered.length} รายการ (บันทึกคะแนนแล้ว ${filtered.filter(e => getGradeByEnrollmentId(e.enrollment_id)).length} รายการ)`;
    const tbody = document.getElementById('gradesTableBody');

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10"><div class="empty-state"><strong>ไม่พบรายการผลการเรียน</strong>ลองค้นหาด้วยรหัสนักเรียนอื่น เช่น 69001 หรือล้างตัวกรอง</div></td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(e => {
      const stu = getStudentById(e.student_id);
      const sub = getSubjectById(e.subject_id);
      const g = getGradeByEnrollmentId(e.enrollment_id);
      const gInfo = g ? calculateGrade(g.total_score) : null;

      return `
        <tr>
          <td><span class="id-chip">${escapeHtml(e.student_id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(stu ? formatFullName(stu) : e.student_id)}</div>
            <div class="cell-sub">${escapeHtml(stu && getClassroomById(stu.classroom_id) ? getClassroomById(stu.classroom_id).classroom_name : '-')}</div>
          </td>
          <td>
            <div class="cell-primary">${escapeHtml(sub ? sub.subject_name : e.subject_id)}</div>
            <div class="cell-sub mono-num">${escapeHtml(e.subject_id)} • ${sub ? sub.credits : 0} นก.</div>
          </td>
          <td class="mono-num">${escapeHtml(e.semester)}</td>
          <td class="text-center mono-num">${g ? g.assignment_score : '-'}</td>
          <td class="text-center mono-num">${g ? g.midterm_score : '-'}</td>
          <td class="text-center mono-num">${g ? g.final_score : '-'}</td>
          <td class="text-center mono-num"><strong>${g ? g.total_score : '-'}</strong></td>
          <td class="text-center">
            ${g
              ? `<span class="grade-badge ${gInfo.css}" title="${escapeHtml(gInfo.label)}">${escapeHtml(g.grade_letter)}</span>`
              : '<span class="pill-badge pill-neutral">รอคะแนน</span>'
            }
          </td>
          <td class="text-right">
            <div class="action-group">
              <button class="btn btn-sm ${g ? 'btn-outline' : 'btn-primary'}" type="button" data-action="record-grade" data-id="${escapeHtml(e.enrollment_id)}">${g ? 'แก้ไข' : 'บันทึกคะแนน'}</button>
              ${g ? `<button class="btn-icon delete" type="button" title="ลบคะแนน" data-action="delete-grade" data-id="${escapeHtml(g.grade_id)}">${ICONS.trash}</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderTranscriptSummary(stuKeyword) {
    const card = document.getElementById('studentTranscriptCard');
    if (!stuKeyword) {
      card.hidden = true;
      return;
    }

    const matchedStudents = db.students.filter(s =>
      s.student_id.toLowerCase() === stuKeyword ||
      (stuKeyword.length >= 3 && s.student_id.toLowerCase().includes(stuKeyword))
    );

    if (matchedStudents.length !== 1) {
      card.hidden = true;
      return;
    }

    const stu = matchedStudents[0];
    const cls = getClassroomById(stu.classroom_id);
    const enrs = db.enrollments.filter(e => e.student_id === stu.student_id);

    let totalCredits = 0;
    let weightedSum = 0;
    let gradedSubjects = 0;

    enrs.forEach(e => {
      const sub = getSubjectById(e.subject_id);
      const g = getGradeByEnrollmentId(e.enrollment_id);
      if (sub && g) {
        const cr = Number(sub.credits);
        totalCredits += cr;
        weightedSum += g.grade_point * cr;
        gradedSubjects += 1;
      }
    });

    const gpa = totalCredits > 0 ? (weightedSum / totalCredits).toFixed(2) : '0.00';

    card.hidden = false;
    card.innerHTML = `
      <div class="transcript-grid">
        <div class="transcript-student">
          <div class="transcript-avatar">${escapeHtml((stu.first_name || '?').slice(0, 1))}</div>
          <div>
            <h3>${escapeHtml(formatFullName(stu))}</h3>
            <p>รหัสนักเรียน <strong class="mono-num">${escapeHtml(stu.student_id)}</strong> • ห้องเรียน ${escapeHtml(cls ? cls.classroom_name : '-')} • ${statusBadgeHtml(stu.status)}</p>
          </div>
        </div>
        <div class="transcript-metrics">
          <div class="transcript-metric"><span>วิชาที่ลงทะเบียน</span><strong>${enrs.length}</strong></div>
          <div class="transcript-metric"><span>บันทึกเกรดแล้ว</span><strong>${gradedSubjects}</strong></div>
          <div class="transcript-metric"><span>หน่วยกิตรวม</span><strong>${totalCredits.toFixed(1)}</strong></div>
          <div class="transcript-metric"><span>เกรดเฉลี่ย (GPA)</span><strong>${gpa}</strong></div>
        </div>
      </div>
    `;
  }

  function openGradeModal(enrollmentId) {
    const enr = getEnrollmentById(enrollmentId);
    if (!enr) return;
    const stu = getStudentById(enr.student_id);
    const sub = getSubjectById(enr.subject_id);
    const existing = getGradeByEnrollmentId(enrollmentId);

    const initA = existing ? existing.assignment_score : 0;
    const initM = existing ? existing.midterm_score : 0;
    const initF = existing ? existing.final_score : 0;

    openFormModal({
      title: existing ? 'แก้ไขคะแนนและผลการเรียน' : 'บันทึกคะแนนและผลการเรียน',
      subtitle: `${formatFullName(stu)} (${enr.student_id}) • วิชา ${sub ? `${sub.subject_id} ${sub.subject_name}` : enr.subject_id} (${enr.semester})`,
      bodyHtml: `
        <form id="gradeForm" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="gf_assign">คะแนนเก็บ (0 - 20) <span class="req">*</span></label>
              <input id="gf_assign" name="assignment_score" type="number" step="0.5" min="0" max="20" class="form-input mono-num" value="${initA}" required>
              <span class="field-error" data-error-for="assignment_score"></span>
            </div>
            <div class="form-group">
              <label for="gf_mid">คะแนนกลางภาค (0 - 30) <span class="req">*</span></label>
              <input id="gf_mid" name="midterm_score" type="number" step="0.5" min="0" max="30" class="form-input mono-num" value="${initM}" required>
              <span class="field-error" data-error-for="midterm_score"></span>
            </div>
            <div class="form-group full">
              <label for="gf_final">คะแนนปลายภาค (0 - 50) <span class="req">*</span></label>
              <input id="gf_final" name="final_score" type="number" step="0.5" min="0" max="50" class="form-input mono-num" value="${initF}" required>
              <span class="field-error" data-error-for="final_score"></span>
            </div>
            <div class="grade-preview-box" id="gradePreviewBox">
              <div>
                <span>คะแนนรวมสุทธิ (คำนวณอัตโนมัติ)</span>
                <div><strong id="previewTotal">0 / 100</strong></div>
              </div>
              <div class="text-right">
                <span id="previewLabel">-</span>
                <div><span id="previewBadge" class="grade-badge grade-fail">เกรด 0</span></div>
              </div>
            </div>
            <div class="form-group full">
              <label for="gf_remark">หมายเหตุครูผู้สอน</label>
              <input id="gf_remark" name="remark" class="form-input" value="${escapeHtml(existing ? existing.remark : '')}" placeholder="เช่น ตั้งใจเรียนดีมาก, ส่งงานครบ">
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-outline" type="button" data-close-modal>ยกเลิก</button>
            <button class="btn btn-primary" type="submit">บันทึกผลการเรียน</button>
          </div>
        </form>
      `,
      onMount(bodyEl) {
        const form = bodyEl.querySelector('#gradeForm');
        const aIn = form.querySelector('#gf_assign');
        const mIn = form.querySelector('#gf_mid');
        const fIn = form.querySelector('#gf_final');
        const totalEl = form.querySelector('#previewTotal');
        const labelEl = form.querySelector('#previewLabel');
        const badgeEl = form.querySelector('#previewBadge');

        function updatePreview() {
          const a = Math.max(0, Math.min(20, parseFloat(aIn.value) || 0));
          const m = Math.max(0, Math.min(30, parseFloat(mIn.value) || 0));
          const f = Math.max(0, Math.min(50, parseFloat(fIn.value) || 0));
          const sum = Number((a + m + f).toFixed(2));
          const info = calculateGrade(sum);
          totalEl.textContent = `${sum} / 100`;
          labelEl.textContent = info.label;
          badgeEl.textContent = `เกรด ${info.letter}`;
          badgeEl.className = `grade-badge ${info.css}`;
        }

        [aIn, mIn, fIn].forEach(inp => inp.addEventListener('input', updatePreview));
        updatePreview();

        form.addEventListener('submit', e => {
          e.preventDefault();
          clearFormErrors(form);
          const a = parseFloat(aIn.value);
          const m = parseFloat(mIn.value);
          const f = parseFloat(fIn.value);
          let valid = true;

          if (isNaN(a) || a < 0 || a > 20) { setFieldError(form, 'assignment_score', 'กรอกคะแนนระหว่าง 0 - 20'); valid = false; }
          if (isNaN(m) || m < 0 || m > 30) { setFieldError(form, 'midterm_score', 'กรอกคะแนนระหว่าง 0 - 30'); valid = false; }
          if (isNaN(f) || f < 0 || f > 50) { setFieldError(form, 'final_score', 'กรอกคะแนนระหว่าง 0 - 50'); valid = false; }
          if (!valid) return;

          const remark = form.querySelector('#gf_remark').value;
          if (existing) {
            const updated = buildGradeRecord(existing.grade_id, enrollmentId, a, m, f, remark);
            Object.assign(existing, updated);
            showToast(`อัปเดตผลการเรียน (เกรด ${updated.grade_letter}) เรียบร้อย`);
          } else {
            const newId = generateNextId(db.grades, 'grade_id', 'GRD-', 3);
            const record = buildGradeRecord(newId, enrollmentId, a, m, f, remark);
            db.grades.push(record);
            showToast(`บันทึกผลการเรียนเรียบร้อย (เกรด ${record.grade_letter})`);
          }

          saveDatabase();
          closeFormModal();
          renderCurrentView();
        });
      }
    });
  }

  function deleteGrade(gradeId) {
    openConfirmModal({
      title: 'ยืนยันการลบผลการเรียน',
      message: 'ต้องการลบคะแนนที่บันทึกไว้ออกใช่หรือไม่? รายการลงทะเบียนจะกลับเป็นสถานะ "รอคะแนน"',
      onConfirm() {
        db.grades = db.grades.filter(g => g.grade_id !== gradeId);
        saveDatabase();
        renderCurrentView();
        showToast('ลบคะแนนเรียบร้อยแล้ว', 'info');
      }
    });
  }

  /* ---------------------------------------------------------
     16. การผูก Event Listeners ทั้งหมด (Event Delegation)
     --------------------------------------------------------- */
  function bindEvents() {
    // เมนู Sidebar
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // มือถือ Sidebar toggle
    document.getElementById('menuToggleBtn').addEventListener('click', openSidebar);
    document.getElementById('sidebarCloseBtn').addEventListener('click', closeSidebar);
    document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

    // รีเซ็ตข้อมูลตัวอย่าง
    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      openConfirmModal({
        title: 'รีเซ็ตข้อมูลตัวอย่างเริ่มต้น',
        message: 'ข้อมูลปัจจุบันทั้งหมดใน LocalStorage จะถูกแทนที่ด้วยข้อมูลตัวอย่างเริ่มต้น ต้องการดำเนินการต่อหรือไม่?',
        okText: 'รีเซ็ตข้อมูล',
        okClass: 'btn-primary',
        isInfo: true,
        onConfirm() {
          db = createSeedData();
          saveDatabase();
          renderAllDropdowns();
          renderCurrentView();
          showToast('กู้คืนข้อมูลตัวอย่างเรียบร้อยแล้ว');
        }
      });
    });

    // ปุ่ม Quick Actions หน้า Dashboard
    document.getElementById('qaAddStudent').addEventListener('click', () => {
      switchView('students');
      openStudentModal(null);
    });
    document.getElementById('qaAddEnrollment').addEventListener('click', () => {
      switchView('enrollments');
      setTimeout(() => document.getElementById('enrollStudentSelect').focus(), 80);
    });

    // ปุ่มเพิ่มข้อมูลในแต่ละหน้า
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal(null));
    document.getElementById('addClassroomBtn').addEventListener('click', () => openClassroomModal(null));
    document.getElementById('addTeacherBtn').addEventListener('click', () => openTeacherModal(null));
    document.getElementById('addSubjectBtn').addEventListener('click', () => openSubjectModal(null));

    // ฟอร์มลงทะเบียนเรียน
    document.getElementById('enrollmentForm').addEventListener('submit', handleEnrollmentSubmit);
    ['enrollStudentSelect', 'enrollSubjectSelect', 'enrollSemesterSelect'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => {
        document.getElementById('enrollmentError').hidden = true;
      });
    });

    // ค้นหาและตัวกรองแบบเรียลไทม์
    ['studentSearch', 'studentClassroomFilter', 'studentStatusFilter'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderStudents);
      document.getElementById(id).addEventListener('change', renderStudents);
    });
    document.getElementById('classroomSearch').addEventListener('input', renderClassrooms);
    document.getElementById('teacherSearch').addEventListener('input', renderTeachers);
    ['subjectSearch', 'subjectTeacherFilter'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderSubjects);
      document.getElementById(id).addEventListener('change', renderSubjects);
    });
    ['enrollmentSearch', 'enrollmentSemesterFilter', 'enrollmentSubjectFilter'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderEnrollments);
      document.getElementById(id).addEventListener('change', renderEnrollments);
    });
    ['gradeStudentIdSearch', 'gradeSubjectFilter', 'gradeStatusFilter'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderGrades);
      document.getElementById(id).addEventListener('change', renderGrades);
    });
    document.getElementById('clearGradeSearchBtn').addEventListener('click', () => {
      document.getElementById('gradeStudentIdSearch').value = '';
      document.getElementById('gradeSubjectFilter').value = '';
      document.getElementById('gradeStatusFilter').value = '';
      renderGrades();
    });

    // Global Event Delegation สำหรับปุ่มในตาราง/การ์ด และลิงก์ data-goto
    document.addEventListener('click', e => {
      const gotoEl = e.target.closest('[data-goto]');
      if (gotoEl) {
        switchView(gotoEl.dataset.goto);
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeFormModal();
        return;
      }

      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      const { action, id } = actionBtn.dataset;
      switch (action) {
        case 'view-student': openStudentDetailModal(id); break;
        case 'edit-student': openStudentModal(getStudentById(id)); break;
        case 'delete-student': deleteStudent(id); break;
        case 'edit-classroom': openClassroomModal(getClassroomById(id)); break;
        case 'delete-classroom': deleteClassroom(id); break;
        case 'roster-classroom': openClassroomRosterModal(id); break;
        case 'edit-teacher': openTeacherModal(getTeacherById(id)); break;
        case 'delete-teacher': deleteTeacher(id); break;
        case 'edit-subject': openSubjectModal(getSubjectById(id)); break;
        case 'delete-subject': deleteSubject(id); break;
        case 'record-grade': openGradeModal(id); break;
        case 'delete-enrollment': deleteEnrollment(id); break;
        case 'delete-grade': deleteGrade(id); break;
      }
    });

    // Modal controls
    document.getElementById('formModalClose').addEventListener('click', closeFormModal);
    document.getElementById('formModalBackdrop').addEventListener('click', e => {
      if (e.target.id === 'formModalBackdrop') closeFormModal();
    });

    document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirmModal);
    document.getElementById('confirmModalBackdrop').addEventListener('click', e => {
      if (e.target.id === 'confirmModalBackdrop') closeConfirmModal();
    });
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirmModal();
      if (typeof cb === 'function') cb();
    });

    // ปิด Modal / Sidebar ด้วยปุ่ม Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!document.getElementById('confirmModalBackdrop').hidden) closeConfirmModal();
        else if (!document.getElementById('formModalBackdrop').hidden) closeFormModal();
        else closeSidebar();
      }
    });

    // วาดกราฟใหม่เมื่อปรับขนาดหน้าจอ
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentView === 'dashboard') {
          drawClassroomBarChart();
          const avg = db.grades.length > 0
            ? (db.grades.reduce((sum, g) => sum + Number(g.grade_point || 0), 0) / db.grades.length).toFixed(2)
            : '0.00';
          drawGradeDonutChart(avg);
        }
      }, 150);
    });
  }

  /* ---------------------------------------------------------
     17. เริ่มต้นทำงานเมื่อโหลดหน้าเว็บเสร็จ
     --------------------------------------------------------- */
  function init() {
    bindEvents();
    renderAllDropdowns();
    renderDashboard();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
