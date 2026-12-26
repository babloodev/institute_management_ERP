/**
 * Deterministic demo dataset for DHiS EduCloud.
 * Everything is generated once, then persisted to localStorage, so the
 * product behaves like a real multi-module ERP with no backend.
 */
import { makeRng, addDays, WEEKDAYS } from './utils';

type Row = { id: string; createdAt: string; updatedAt: string } & Record<string, any>;

const rng = makeRng(20261226);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
const int = (a: number, b: number) => a + Math.floor(rng() * (b - a + 1));
const chance = (p: number) => rng() < p;
const pad = (n: number, w = 3) => String(n).padStart(w, '0');

const NOW = new Date();
const iso = (d: Date) => d.toISOString();
const day = (offset: number) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const stamp = (offsetDays: number): Pick<Row, 'createdAt' | 'updatedAt'> => {
  const d = new Date(NOW);
  d.setDate(d.getDate() + offsetDays);
  return { createdAt: iso(d), updatedAt: iso(d) };
};

const FIRST = [
  'Aarav','Vivaan','Aditya','Ananya','Diya','Ishaan','Kabir','Myra','Reyansh','Saanvi','Advait','Anika','Arjun','Avni',
  'Dhruv','Kiara','Krishna','Meera','Nirvaan','Pari','Rudra','Siya','Vihaan','Zara','Aisha','Arnav','Charvi','Devansh',
  'Eshan','Gauri','Harsh','Isha','Jay','Kavya','Laksh','Mahi','Neel','Ojas','Prisha','Rohan','Sara','Tanvi','Uday','Vanya',
  'Yash','Riya','Aryan','Nitya','Parth','Shreya','Rahul','Pooja','Imran','Fatima','Joseph','Grace','Tenzin','Ritika',
];
const LAST = [
  'Sharma','Verma','Kumar','Singh','Gupta','Mishra','Patel','Reddy','Nair','Das','Bose','Iyer','Joshi','Mehta','Chopra',
  'Agarwal','Banerjee','Chatterjee','Dubey','Ghosh','Jain','Kapoor','Mahto','Oraon','Prasad','Rana','Sinha','Tiwari',
  'Yadav','Khan','Ansari','Mathew','Pillai','Bhatt','Rathore','Sahu','Tigga','Murmu',
];
const CITIES = ['Bokaro Steel City','Dhanbad','Ranchi','Jamshedpur','Hazaribagh','Giridih','Chas','Ramgarh','Patna','Kolkata'];
const BLOOD = ['A+','A-','B+','B-','O+','O-','AB+','AB-'];
const CATEGORY = ['General','OBC','SC','ST','EWS'];

const name = () => `${pick(FIRST)} ${pick(LAST)}`;
const emailOf = (n: string, host: string) =>
  `${n.toLowerCase().replace(/[^a-z]+/g, '.')}@${host}`;
const phone = () => `+91 ${int(70, 99)}${int(10000000, 99999999)}`.slice(0, 17);

export function buildSeed(): Record<string, Row[]> {
  const db: Record<string, Row[]> = {};

  /* ---------------- Organisation ---------------- */

  const deptDefs = [
    ['CSE', 'Computer Science & Engineering'],
    ['ECE', 'Electronics & Communication'],
    ['MGT', 'Management Studies'],
    ['SCI', 'Applied Sciences'],
    ['DSN', 'Design & Media'],
    ['SKL', 'Skilling & Certification'],
  ];

  const STAFF_ROLES = ['Teacher','Teacher','Teacher','Teacher','Administrator','Accountant','Librarian','Counsellor','Lab Assistant','Transport Officer'];
  const QUALS = ['Ph.D.','M.Tech','M.Sc.','MBA','M.A.','B.Tech','MCA','M.Com'];

  const staff: Row[] = Array.from({ length: 42 }, (_, i) => {
    const n = name();
    const role = i < 6 ? 'Teacher' : pick(STAFF_ROLES);
    return {
      id: `stf-${pad(i + 1)}`,
      ...stamp(-int(200, 1500)),
      employeeId: `DHIS-EMP-${pad(i + 1)}`,
      name: n,
      role,
      departmentId: `dep-${pad((i % deptDefs.length) + 1)}`,
      email: emailOf(n, 'nalandaglobal.edu.in'),
      phone: phone(),
      designation: role === 'Teacher' ? pick(['Assistant Professor','Associate Professor','Professor','Senior Faculty']) : role,
      qualification: pick(QUALS),
      employmentType: chance(0.78) ? 'Full-time' : pick(['Part-time','Contract','Visiting']),
      joinDate: day(-int(120, 2200)),
      salary: role === 'Teacher' ? int(42, 115) * 1000 : int(24, 70) * 1000,
      status: chance(0.94) ? 'Active' : pick(['On Leave', 'Notice Period']),
    };
  });
  db.staff = staff;

  db.departments = deptDefs.map(([code, dname], i) => ({
    id: `dep-${pad(i + 1)}`,
    ...stamp(-int(900, 2000)),
    code,
    name: dname,
    headId: staff[i].id,
    email: `${code.toLowerCase()}@nalandaglobal.edu.in`,
    phone: phone(),
    established: String(2008 + i),
    facultyCount: staff.filter((s) => s.departmentId === `dep-${pad(i + 1)}`).length,
    status: 'Active',
  }));

  /* ---------------- Academics ---------------- */

  const programDefs: Array<[string, string, string, number, number]> = [
    ['BTCS', 'B.Tech Computer Science', 'Undergraduate', 48, 1],
    ['BTEC', 'B.Tech Electronics', 'Undergraduate', 48, 2],
    ['MCA', 'Master of Computer Applications', 'Postgraduate', 24, 1],
    ['MBA', 'Master of Business Administration', 'Postgraduate', 24, 3],
    ['BBA', 'Bachelor of Business Administration', 'Undergraduate', 36, 3],
    ['BSCD', 'B.Sc Data Science', 'Undergraduate', 36, 4],
    ['DIPM', 'Diploma in Mechatronics', 'Diploma', 24, 2],
    ['PGDM', 'PG Diploma in Digital Marketing', 'Diploma', 12, 3],
    ['CFSD', 'Certificate in Full Stack Development', 'Certificate', 6, 6],
    ['CUIX', 'Certificate in UI/UX Design', 'Certificate', 6, 5],
  ];

  db.programs = programDefs.map(([code, pname, level, months, dep], i) => ({
    id: `prg-${pad(i + 1)}`,
    ...stamp(-int(400, 1800)),
    code,
    name: pname,
    level,
    departmentId: `dep-${pad(dep)}`,
    durationMonths: months,
    seats: level === 'Certificate' ? 60 : level === 'Diploma' ? 90 : 120,
    mode: pick(['Offline', 'Hybrid', 'Online']),
    feePerTerm: level === 'Postgraduate' ? int(55, 95) * 1000 : level === 'Undergraduate' ? int(40, 75) * 1000 : int(12, 30) * 1000,
    coordinatorId: pick(staff.filter((s) => s.role === 'Teacher')).id,
    status: chance(0.9) ? 'Active' : 'Draft',
  }));

  const SUBJECT_POOL: Array<[string, string]> = [
    ['Data Structures', 'Core'], ['Operating Systems', 'Core'], ['DBMS', 'Core'], ['Computer Networks', 'Core'],
    ['Machine Learning', 'Elective'], ['Cloud Computing', 'Elective'], ['Digital Electronics', 'Core'],
    ['Signals & Systems', 'Core'], ['Embedded Systems', 'Lab'], ['Financial Accounting', 'Core'],
    ['Marketing Management', 'Core'], ['Organisational Behaviour', 'Core'], ['Business Analytics', 'Elective'],
    ['Statistics for Data Science', 'Core'], ['Python Programming', 'Lab'], ['Applied Mathematics', 'Core'],
    ['Engineering Physics', 'Core'], ['Technical Communication', 'Core'], ['User Research', 'Core'],
    ['Interaction Design', 'Lab'], ['Front-End Engineering', 'Lab'], ['Back-End Engineering', 'Lab'],
    ['SEO & Content Strategy', 'Elective'], ['Project Work', 'Lab'],
  ];

  const teachers = staff.filter((s) => s.role === 'Teacher');
  db.subjects = SUBJECT_POOL.map(([sname, type], i) => ({
    id: `sub-${pad(i + 1)}`,
    ...stamp(-int(200, 900)),
    code: `${sname.split(' ')[0].slice(0, 3).toUpperCase()}${101 + i}`,
    name: sname,
    type,
    programId: `prg-${pad((i % programDefs.length) + 1)}`,
    facultyId: teachers[i % teachers.length].id,
    credits: type === 'Lab' ? 2 : int(3, 5),
    hoursPerWeek: type === 'Lab' ? 4 : int(3, 5),
    semester: int(1, 6),
    status: 'Active',
  }));

  const batchCount = 14;
  db.batches = Array.from({ length: batchCount }, (_, i) => {
    const prg = db.programs[i % db.programs.length];
    const section = ['A', 'B', 'C'][i % 3];
    return {
      id: `bat-${pad(i + 1)}`,
      ...stamp(-int(100, 700)),
      code: `${prg.code}-26-${section}`,
      name: `${prg.code} ${section} · 2026`,
      programId: prg.id,
      academicYear: '2026-27',
      section,
      shift: pick(['Morning', 'Afternoon', 'Evening']),
      classTeacherId: teachers[i % teachers.length].id,
      startDate: day(-int(60, 300)),
      endDate: day(int(120, 600)),
      capacity: 60,
      room: `${pick(['A', 'B', 'C'])}-${int(101, 410)}`,
      status: chance(0.88) ? 'Running' : pick(['Upcoming', 'Completed']),
    };
  });

  /* ---------------- Students & guardians ---------------- */

  const STUDENTS = 140;
  const guardians: Row[] = [];
  const students: Row[] = Array.from({ length: STUDENTS }, (_, i) => {
    const sname = name();
    const surname = sname.split(' ')[1];
    const gname = `${pick(FIRST)} ${surname}`;
    const gid = `grd-${pad(i + 1)}`;
    const batch = db.batches[i % batchCount];
    const city = pick(CITIES);
    guardians.push({
      id: gid,
      ...stamp(-int(60, 800)),
      name: gname,
      relation: pick(['Father', 'Mother', 'Guardian']),
      phone: phone(),
      email: emailOf(gname, 'gmail.com'),
      occupation: pick(['Business','Government Service','Private Service','Doctor','Engineer','Teacher','Farmer','Self-employed']),
      annualIncome: int(2, 24) * 100000,
      city,
      studentId: `stu-${pad(i + 1)}`,
      status: 'Active',
    });
    const status = chance(0.9) ? 'Active' : pick(['Alumni', 'On Hold', 'Dropped']);
    return {
      id: `stu-${pad(i + 1)}`,
      ...stamp(-int(30, 800)),
      admissionNo: `NGI/2026/${pad(i + 1, 4)}`,
      rollNo: `${batch.code}-${pad((i % 60) + 1, 2)}`,
      name: sname,
      email: emailOf(sname, 'student.nalandaglobal.edu.in'),
      phone: phone(),
      gender: chance(0.52) ? 'Male' : 'Female',
      dob: day(-int(6400, 9000)),
      bloodGroup: pick(BLOOD),
      category: pick(CATEGORY),
      programId: batch.programId,
      batchId: batch.id,
      guardianId: gid,
      admissionDate: day(-int(30, 700)),
      city,
      state: 'Jharkhand',
      address: `${int(1, 90)}, Sector ${int(1, 12)}, ${city}`,
      hostel: chance(0.3) ? 'Yes' : 'No',
      transport: chance(0.35) ? 'Yes' : 'No',
      status,
    };
  });
  db.students = students;
  db.guardians = guardians;

  const activeStudents = students.filter((s) => s.status === 'Active');

  /* ---------------- Admissions CRM ---------------- */

  const STAGES = ['New', 'Contacted', 'Counselling', 'Application', 'Admitted', 'Lost'];
  const counsellors = staff.filter((s) => ['Counsellor', 'Administrator', 'Teacher'].includes(s.role));
  db.admissions = Array.from({ length: 72 }, (_, i) => {
    const n = name();
    const stage = pick(STAGES);
    return {
      id: `adm-${pad(i + 1)}`,
      ...stamp(-int(1, 120)),
      leadNo: `LEAD-${pad(1000 + i, 4)}`,
      name: n,
      phone: phone(),
      email: emailOf(n, 'gmail.com'),
      programId: pick(db.programs).id,
      source: pick(['Website', 'Walk-in', 'Referral', 'Social Media', 'Education Fair', 'Agent', 'Google Ads']),
      stage,
      ownerId: pick(counsellors).id,
      score: int(20, 98),
      expectedFee: int(15, 90) * 1000,
      followUpDate: day(int(-10, 25)),
      city: pick(CITIES),
      notes: pick([
        'Interested in evening shift.',
        'Asked about scholarship eligibility.',
        'Comparing with two other institutes.',
        'Needs hostel along with admission.',
        'Parent will visit campus this week.',
        'Awaiting Class XII result.',
      ]),
      status: stage === 'Lost' ? 'Closed' : 'Open',
    };
  });

  /* ---------------- Attendance ---------------- */

  const attendance: Row[] = [];
  let attIdx = 0;
  for (let d = 1; d <= 12; d++) {
    const date = day(-d);
    if (new Date(date).getDay() === 0) continue;
    activeStudents.forEach((s) => {
      const r = rng();
      const status = r > 0.12 ? 'Present' : r > 0.06 ? 'Absent' : r > 0.03 ? 'Late' : 'Leave';
      attendance.push({
        id: `att-${pad(++attIdx, 5)}`,
        ...stamp(-d),
        date,
        studentId: s.id,
        batchId: s.batchId,
        status,
        markedById: db.batches.find((b) => b.id === s.batchId)?.classTeacherId ?? staff[0].id,
        remark: status === 'Leave' ? pick(['Medical leave', 'Family function', 'Approved leave']) : '',
      });
    });
  }
  db.attendance = attendance;

  db.staffAttendance = staff.flatMap((s, i) =>
    Array.from({ length: 6 }, (_, d) => {
      const r = rng();
      const status = r > 0.1 ? 'Present' : r > 0.05 ? 'On Leave' : 'Absent';
      return {
        id: `sat-${pad(i * 6 + d + 1, 4)}`,
        ...stamp(-(d + 1)),
        date: day(-(d + 1)),
        staffId: s.id,
        status,
        checkIn: status === 'Present' ? `0${int(8, 9)}:${pad(int(0, 55), 2)}` : '—',
        checkOut: status === 'Present' ? `1${int(6, 8)}:${pad(int(0, 55), 2)}` : '—',
        workedHours: status === 'Present' ? int(7, 9) : 0,
      };
    }),
  );

  /* ---------------- Timetable ---------------- */

  const PERIODS = [
    ['09:00', '09:50'], ['10:00', '10:50'], ['11:10', '12:00'],
    ['12:10', '13:00'], ['14:00', '14:50'], ['15:00', '15:50'],
  ];
  const timetable: Row[] = [];
  let ttIdx = 0;
  db.batches.slice(0, 8).forEach((batch) => {
    const subs = db.subjects.filter((s) => s.programId === batch.programId);
    const pool = subs.length ? subs : db.subjects.slice(0, 6);
    WEEKDAYS.forEach((wd) => {
      PERIODS.forEach(([start, end], p) => {
        if (p === 3 && chance(0.5)) return;
        const sub = pool[(p + wd.length) % pool.length];
        timetable.push({
          id: `tt-${pad(++ttIdx, 4)}`,
          ...stamp(-30),
          batchId: batch.id,
          day: wd,
          period: p + 1,
          startTime: start,
          endTime: end,
          subjectId: sub.id,
          facultyId: sub.facultyId,
          room: batch.room,
          status: 'Scheduled',
        });
      });
    });
  });
  db.timetable = timetable;

  /* ---------------- Assignments & submissions ---------------- */

  db.assignments = Array.from({ length: 44 }, (_, i) => {
    const sub = db.subjects[i % db.subjects.length];
    const batch = db.batches.find((b) => b.programId === sub.programId) ?? db.batches[0];
    const assigned = -int(2, 40);
    return {
      id: `asg-${pad(i + 1)}`,
      ...stamp(assigned),
      title: pick([
        'Problem set', 'Case study', 'Lab record', 'Mini project', 'Research summary',
        'Design critique', 'Coding challenge', 'Field report',
      ]) + ` ${int(1, 9)} — ${sub.name}`,
      subjectId: sub.id,
      batchId: batch.id,
      facultyId: sub.facultyId,
      assignedDate: day(assigned),
      dueDate: day(assigned + int(5, 20)),
      maxMarks: pick([10, 20, 25, 50]),
      weightage: pick([5, 10, 15]),
      status: chance(0.72) ? 'Published' : pick(['Draft', 'Closed', 'Grading']),
    };
  });

  const submissions: Row[] = [];
  let subIdx = 0;
  db.assignments.slice(0, 26).forEach((a) => {
    const cohort = activeStudents.filter((s) => s.batchId === a.batchId).slice(0, 9);
    cohort.forEach((s) => {
      const r = rng();
      const state = r > 0.35 ? 'Graded' : r > 0.2 ? 'Submitted' : r > 0.1 ? 'Late' : 'Pending';
      submissions.push({
        id: `sbm-${pad(++subIdx, 4)}`,
        ...stamp(-int(1, 20)),
        assignmentId: a.id,
        studentId: s.id,
        submittedAt: state === 'Pending' ? '' : day(-int(0, 10)),
        marks: state === 'Graded' ? int(Math.round(a.maxMarks * 0.4), a.maxMarks) : null,
        maxMarks: a.maxMarks,
        attachment: state === 'Pending' ? '' : `${s.rollNo}-${a.id}.pdf`,
        feedback: state === 'Graded' ? pick(['Well structured.', 'Good effort, revise section 2.', 'Excellent analysis.', 'Needs more references.']) : '',
        status: state,
      });
    });
  });
  db.submissions = submissions;

  /* ---------------- Exams & results ---------------- */

  db.exams = [
    ['Unit Test I', 'Unit Test', -70], ['Mid Semester', 'Midterm', -35],
    ['Practical Assessment', 'Practical', -18], ['Unit Test II', 'Unit Test', -7],
    ['Pre-Board', 'Mock', 10], ['End Semester', 'Final', 32],
  ].map(([ename, type, offset], i) => ({
    id: `exm-${pad(i + 1)}`,
    ...stamp(-90),
    name: ename as string,
    type: type as string,
    academicYear: '2026-27',
    startDate: day(offset as number),
    endDate: day((offset as number) + int(3, 9)),
    gradingScheme: pick(['Absolute', 'Relative']),
    passMark: 40,
    status: (offset as number) < -5 ? 'Completed' : (offset as number) < 12 ? 'Scheduled' : 'Planned',
  }));

  const examSchedule: Row[] = [];
  let esIdx = 0;
  db.exams.forEach((e) => {
    db.batches.slice(0, 6).forEach((b) => {
      const subs = db.subjects.filter((s) => s.programId === b.programId).slice(0, 2);
      subs.forEach((s, k) => {
        examSchedule.push({
          id: `esc-${pad(++esIdx, 4)}`,
          ...stamp(-60),
          examId: e.id,
          batchId: b.id,
          subjectId: s.id,
          date: addDays(e.startDate, k),
          startTime: k === 0 ? '10:00' : '14:00',
          durationMins: 120,
          room: `Hall-${int(1, 6)}`,
          maxMarks: 100,
          invigilatorId: pick(teachers).id,
          status: e.status === 'Completed' ? 'Conducted' : 'Scheduled',
        });
      });
    });
  });
  db.examSchedule = examSchedule;

  const grades: Row[] = [];
  let grIdx = 0;
  const gradedExams = db.exams.filter((e) => e.status === 'Completed');
  activeStudents.slice(0, 90).forEach((s) => {
    gradedExams.forEach((e) => {
      const subs = db.subjects.filter((x) => x.programId === s.programId).slice(0, 2);
      subs.forEach((sub) => {
        const marks = int(28, 98);
        const letter = marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B+' : marks >= 60 ? 'B' : marks >= 50 ? 'C' : marks >= 40 ? 'D' : 'F';
        grades.push({
          id: `grd-r-${pad(++grIdx, 5)}`,
          ...stamp(-int(5, 60)),
          examId: e.id,
          studentId: s.id,
          subjectId: sub.id,
          batchId: s.batchId,
          marks,
          maxMarks: 100,
          grade: letter,
          result: marks >= 40 ? 'Pass' : 'Fail',
          remarks: marks >= 75 ? 'Outstanding' : marks >= 40 ? 'Satisfactory' : 'Needs improvement',
          status: 'Published',
        });
      });
    });
  });
  db.grades = grades;

  /* ---------------- Learning (LMS) ---------------- */

  db.lessons = Array.from({ length: 56 }, (_, i) => {
    const sub = db.subjects[i % db.subjects.length];
    return {
      id: `lsn-${pad(i + 1)}`,
      ...stamp(-int(3, 180)),
      title: `${sub.name} — ${pick(['Introduction','Deep dive','Worked examples','Revision','Case discussion','Practical walkthrough'])} ${int(1, 8)}`,
      subjectId: sub.id,
      programId: sub.programId,
      type: pick(['Video', 'PDF', 'Slides', 'Quiz', 'External Link', 'Recording']),
      durationMins: int(8, 75),
      authorId: sub.facultyId,
      publishedAt: day(-int(1, 160)),
      views: int(12, 820),
      completionRate: int(28, 96),
      status: chance(0.85) ? 'Published' : 'Draft',
    };
  });

  db.liveClasses = Array.from({ length: 34 }, (_, i) => {
    const sub = db.subjects[i % db.subjects.length];
    const batch = db.batches[i % db.batches.length];
    const offset = int(-20, 14);
    return {
      id: `liv-${pad(i + 1)}`,
      ...stamp(-int(1, 30)),
      topic: `${sub.name} live session ${int(1, 12)}`,
      subjectId: sub.id,
      batchId: batch.id,
      facultyId: sub.facultyId,
      date: day(offset),
      startTime: pick(['09:00', '11:00', '14:00', '16:30', '18:00']),
      durationMins: pick([45, 60, 90]),
      platform: pick(['EduCloud Live', 'Zoom', 'Google Meet', 'MS Teams']),
      attendees: offset < 0 ? int(12, 55) : 0,
      recordingUrl: offset < 0 && chance(0.7) ? `recordings/${sub.code}-${i}.mp4` : '',
      status: offset < 0 ? 'Completed' : offset === 0 ? 'Live' : 'Scheduled',
    };
  });

  db.certificates = Array.from({ length: 38 }, (_, i) => {
    const s = students[i * 3 % students.length];
    return {
      id: `crt-${pad(i + 1)}`,
      ...stamp(-int(5, 300)),
      certificateNo: `NGI/CERT/2026/${pad(i + 1, 4)}`,
      studentId: s.id,
      programId: s.programId,
      type: pick(['Course Completion', 'Merit', 'Participation', 'Bonafide', 'Transfer', 'Internship']),
      issueDate: day(-int(2, 280)),
      issuedById: pick(staff).id,
      verificationCode: `VC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      status: chance(0.85) ? 'Issued' : pick(['Pending', 'Revoked']),
    };
  });

  /* ---------------- Finance ---------------- */

  const feeHeadDefs: Array<[string, string, number, string]> = [
    ['TUIT', 'Tuition Fee', 45000, 'Term'],
    ['ADMN', 'Admission Fee', 15000, 'One-time'],
    ['EXAM', 'Examination Fee', 2500, 'Term'],
    ['LIBR', 'Library Fee', 1200, 'Annual'],
    ['LABF', 'Laboratory Fee', 6000, 'Term'],
    ['TRNS', 'Transport Fee', 1800, 'Monthly'],
    ['HOST', 'Hostel Fee', 6500, 'Monthly'],
    ['MESS', 'Mess Charges', 4200, 'Monthly'],
    ['SPRT', 'Sports & Activities', 1500, 'Annual'],
    ['IDCD', 'ID Card & Kit', 600, 'One-time'],
  ];
  db.feeHeads = feeHeadDefs.map(([code, fname, amount, frequency], i) => ({
    id: `fhd-${pad(i + 1)}`,
    ...stamp(-500),
    code,
    name: fname,
    category: pick(['Academic', 'Facility', 'Examination', 'Optional']),
    amount,
    frequency,
    taxable: chance(0.3) ? 'Yes' : 'No',
    glCode: `4${pad(100 + i, 3)}`,
    status: 'Active',
  }));

  db.feeStructures = db.programs.map((p, i) => ({
    id: `fst-${pad(i + 1)}`,
    ...stamp(-400),
    name: `${p.code} Fee Plan 2026-27`,
    programId: p.id,
    academicYear: '2026-27',
    totalAmount: p.feePerTerm * (p.level === 'Certificate' ? 1 : 2) + 15000,
    installments: p.level === 'Certificate' ? 1 : pick([2, 3, 4]),
    lateFeePerDay: pick([25, 50, 100]),
    discountPolicy: pick(['Sibling 10%', 'Early-bird 5%', 'None', 'Merit 15%']),
    status: 'Active',
  }));

  const invoices: Row[] = [];
  const payments: Row[] = [];
  let payIdx = 0;
  activeStudents.forEach((s, i) => {
    const plan = db.feeStructures.find((f) => f.programId === s.programId) ?? db.feeStructures[0];
    const terms = i % 2 === 0 ? 2 : 1;
    for (let t = 0; t < terms; t++) {
      const amount = Math.round(plan.totalAmount / (plan.installments || 1));
      const issued = -int(10, 150);
      const due = issued + 30;
      const r = rng();
      const paid = r > 0.45 ? amount : r > 0.2 ? Math.round(amount * (0.3 + rng() * 0.4)) : 0;
      const balance = amount - paid;
      const overdue = due < 0 && balance > 0;
      const invId = `inv-${pad(invoices.length + 1, 4)}`;
      invoices.push({
        id: invId,
        ...stamp(issued),
        invoiceNo: `INV-2627-${pad(invoices.length + 1, 4)}`,
        studentId: s.id,
        batchId: s.batchId,
        term: `Term ${t + 1}`,
        issueDate: day(issued),
        dueDate: day(due),
        amount,
        paid,
        balance,
        status: balance === 0 ? 'Paid' : overdue ? 'Overdue' : paid > 0 ? 'Partial' : 'Unpaid',
      });
      if (paid > 0) {
        payments.push({
          id: `pay-${pad(++payIdx, 4)}`,
          ...stamp(issued + 5),
          receiptNo: `RCPT-${pad(payIdx, 5)}`,
          invoiceId: invId,
          studentId: s.id,
          date: day(issued + int(1, 25)),
          amount: paid,
          mode: pick(['UPI', 'Net Banking', 'Card', 'Cash', 'Cheque', 'DD']),
          reference: `TXN${int(100000, 999999)}`,
          collectedById: pick(staff.filter((x) => x.role === 'Accountant')).id ?? staff[0].id,
          status: 'Success',
        });
      }
    }
  });
  db.invoices = invoices;
  db.payments = payments;

  db.expenses = Array.from({ length: 86 }, (_, i) => {
    const amount = int(2, 180) * 1000;
    return {
      id: `exp-${pad(i + 1)}`,
      ...stamp(-int(1, 180)),
      voucherNo: `VCH-${pad(i + 1, 4)}`,
      date: day(-int(1, 180)),
      category: pick(['Salaries','Utilities','Maintenance','Lab Equipment','Library Books','Marketing','Transport','Software Licences','Events','Housekeeping']),
      vendor: pick(['Bokaro Stationers','Jharkhand Power','CampusCare Services','TechSupply India','EduBooks Pvt Ltd','BrightAds','FleetFix Motors','CloudWorks','Shubham Caterers']),
      description: pick(['Monthly billing', 'Quarterly contract', 'One-time purchase', 'Annual renewal', 'Emergency repair']),
      amount,
      paymentMode: pick(['NEFT', 'Cheque', 'UPI', 'Cash']),
      approvedById: pick(staff.filter((x) => x.role === 'Administrator')).id ?? staff[4].id,
      status: pick(['Approved', 'Approved', 'Approved', 'Pending', 'Rejected']),
    };
  });

  const MONTHS = ['Oct 2026', 'Nov 2026', 'Dec 2026'];
  db.payroll = staff.flatMap((s, i) =>
    MONTHS.map((m, k) => {
      const basic = s.salary;
      const allowances = Math.round(basic * 0.18);
      const deductions = Math.round(basic * 0.12);
      return {
        id: `prl-${pad(i * 3 + k + 1, 4)}`,
        ...stamp(-(k * 30 + 5)),
        month: m,
        staffId: s.id,
        basic,
        allowances,
        deductions,
        net: basic + allowances - deductions,
        paidOn: k === 0 ? '' : day(-(k * 30)),
        mode: 'NEFT',
        status: k === 0 ? 'Pending' : 'Paid',
      };
    }),
  );

  db.scholarships = Array.from({ length: 26 }, (_, i) => {
    const s = activeStudents[i * 4 % activeStudents.length];
    return {
      id: `sch-${pad(i + 1)}`,
      ...stamp(-int(20, 300)),
      name: pick(['Merit Scholarship','Need-based Grant','Sports Excellence Award','State Govt Scheme','Girl Child Scheme','Alumni Endowment']),
      studentId: s.id,
      type: pick(['Merit', 'Need-based', 'Sports', 'Government', 'Institutional']),
      amount: int(5, 60) * 1000,
      academicYear: '2026-27',
      approvedById: pick(staff).id,
      status: pick(['Approved', 'Approved', 'Pending', 'Rejected']),
    };
  });

  /* ---------------- Operations ---------------- */

  const BOOKS = [
    ['Introduction to Algorithms','Cormen'],['Operating System Concepts','Silberschatz'],['Database System Concepts','Korth'],
    ['Computer Networks','Tanenbaum'],['Clean Code','Robert C. Martin'],['Design Patterns','Gamma et al.'],
    ['Principles of Marketing','Kotler'],['Financial Management','Khan & Jain'],['Don\u2019t Make Me Think','Steve Krug'],
    ['The Design of Everyday Things','Norman'],['Deep Learning','Goodfellow'],['Python Crash Course','Matthes'],
  ];
  db.books = Array.from({ length: 72 }, (_, i) => {
    const [title, author] = BOOKS[i % BOOKS.length];
    const copies = int(2, 12);
    return {
      id: `bok-${pad(i + 1)}`,
      ...stamp(-int(50, 900)),
      isbn: `978-${int(10, 99)}-${int(1000, 9999)}-${int(10, 99)}-${int(0, 9)}`,
      title: `${title}${i >= BOOKS.length ? ` (Vol ${Math.floor(i / BOOKS.length) + 1})` : ''}`,
      author,
      category: pick(['Computer Science', 'Management', 'Design', 'Science', 'General', 'Reference']),
      publisher: pick(['Pearson', 'McGraw Hill', 'O\u2019Reilly', 'Wiley', 'PHI', 'Cengage']),
      copies,
      available: int(0, copies),
      rack: `R${int(1, 20)}-${pick(['A', 'B', 'C'])}`,
      status: 'Available',
    };
  });

  db.bookIssues = Array.from({ length: 58 }, (_, i) => {
    const b = db.books[i % db.books.length];
    const issued = -int(1, 60);
    const returned = chance(0.6);
    return {
      id: `bis-${pad(i + 1)}`,
      ...stamp(issued),
      issueNo: `LIB-${pad(i + 1, 4)}`,
      bookId: b.id,
      memberType: chance(0.8) ? 'Student' : 'Staff',
      memberId: chance(0.8) ? pick(activeStudents).id : pick(staff).id,
      issueDate: day(issued),
      dueDate: day(issued + 14),
      returnDate: returned ? day(issued + int(5, 20)) : '',
      fine: returned && chance(0.25) ? int(10, 200) : 0,
      status: returned ? 'Returned' : issued + 14 < 0 ? 'Overdue' : 'Issued',
    };
  });

  db.assets = Array.from({ length: 64 }, (_, i) => ({
    id: `ast-${pad(i + 1)}`,
    ...stamp(-int(30, 1200)),
    assetTag: `NGI-AST-${pad(i + 1, 4)}`,
    name: pick(['Desktop Workstation','Projector','Lab Oscilloscope','Smart Board','Air Conditioner','Server Rack','Printer','Lab Bench','CCTV Camera','UPS Unit','Router','3D Printer']),
    category: pick(['IT Equipment', 'Lab Equipment', 'Furniture', 'Electrical', 'Security']),
    location: pick(['Block A', 'Block B', 'Lab 1', 'Lab 2', 'Library', 'Admin Office', 'Hostel']),
    purchaseDate: day(-int(60, 1500)),
    cost: int(5, 320) * 1000,
    condition: pick(['Excellent', 'Good', 'Fair', 'Needs Repair']),
    assignedToId: chance(0.5) ? pick(staff).id : '',
    warrantyUntil: day(int(-200, 700)),
    status: pick(['In Use', 'In Use', 'In Use', 'In Storage', 'Under Repair', 'Retired']),
  }));

  db.routes = Array.from({ length: 9 }, (_, i) => ({
    id: `rte-${pad(i + 1)}`,
    ...stamp(-300),
    code: `RT-${pad(i + 1, 2)}`,
    name: `${pick(CITIES)} — Campus`,
    stops: int(5, 14),
    distanceKm: int(6, 42),
    farePerMonth: int(900, 2600),
    students: int(8, 44),
    departureTime: `0${int(6, 8)}:${pad(int(0, 55), 2)}`,
    status: 'Active',
  }));

  db.vehicles = Array.from({ length: 9 }, (_, i) => ({
    id: `veh-${pad(i + 1)}`,
    ...stamp(-400),
    regNo: `JH-09-${pick(['AB', 'BC', 'CD', 'DE'])}-${int(1000, 9999)}`,
    model: pick(['Tata Starbus', 'Ashok Leyland Lynx', 'Force Traveller', 'Eicher Skyline']),
    capacity: pick([24, 32, 40, 52]),
    driverName: name(),
    driverPhone: phone(),
    routeId: `rte-${pad(i + 1)}`,
    insuranceExpiry: day(int(-30, 400)),
    fitnessExpiry: day(int(20, 500)),
    status: chance(0.85) ? 'Running' : pick(['Maintenance', 'Idle']),
  }));

  db.hostelRooms = Array.from({ length: 42 }, (_, i) => {
    const capacity = pick([1, 2, 3, 4]);
    return {
      id: `hrm-${pad(i + 1)}`,
      ...stamp(-500),
      roomNo: `${pick(['A', 'B', 'C'])}-${pad(101 + i, 3)}`,
      block: pick(['Boys Block 1', 'Boys Block 2', 'Girls Block 1', 'Girls Block 2']),
      type: capacity === 1 ? 'Single' : capacity === 2 ? 'Double' : capacity === 3 ? 'Triple' : 'Dormitory',
      capacity,
      occupied: int(0, capacity),
      rentPerMonth: capacity === 1 ? 9000 : capacity === 2 ? 6500 : 4800,
      warden: name(),
      status: 'Active',
    };
  });

  db.hostelAllocations = Array.from({ length: 46 }, (_, i) => {
    const s = activeStudents.filter((x) => x.hostel === 'Yes')[i] ?? activeStudents[i];
    const room = db.hostelRooms[i % db.hostelRooms.length];
    return {
      id: `hal-${pad(i + 1)}`,
      ...stamp(-int(20, 400)),
      studentId: s.id,
      roomId: room.id,
      allocatedOn: day(-int(20, 380)),
      vacatedOn: chance(0.12) ? day(-int(1, 15)) : '',
      monthlyRent: room.rentPerMonth,
      securityDeposit: 10000,
      status: chance(0.88) ? 'Occupied' : 'Vacated',
    };
  });

  db.visitors = Array.from({ length: 38 }, (_, i) => ({
    id: `vis-${pad(i + 1)}`,
    ...stamp(-int(0, 25)),
    passNo: `VP-${pad(i + 1, 4)}`,
    name: name(),
    phone: phone(),
    date: day(-int(0, 25)),
    purpose: pick(['Parent meeting', 'Vendor delivery', 'Interview', 'Maintenance', 'Admission enquiry', 'Guest lecture']),
    meetingWithId: pick(staff).id,
    inTime: `${int(9, 16)}:${pad(int(0, 55), 2)}`,
    outTime: chance(0.8) ? `${int(10, 18)}:${pad(int(0, 55), 2)}` : '',
    status: chance(0.8) ? 'Checked Out' : 'Inside',
  }));

  db.leaves = Array.from({ length: 44 }, (_, i) => {
    const isStaff = chance(0.6);
    const from = -int(-20, 30);
    const days = int(1, 6);
    return {
      id: `lve-${pad(i + 1)}`,
      ...stamp(-int(1, 40)),
      applicantType: isStaff ? 'Staff' : 'Student',
      applicantId: isStaff ? pick(staff).id : pick(activeStudents).id,
      type: pick(['Casual', 'Sick', 'Earned', 'Unpaid', 'Maternity']),
      fromDate: day(from),
      toDate: day(from + days),
      days,
      reason: pick(['Medical treatment', 'Family function', 'Personal work', 'Higher studies exam', 'Travel']),
      approverId: pick(staff.filter((x) => x.role === 'Administrator')).id ?? staff[4].id,
      status: pick(['Approved', 'Approved', 'Pending', 'Rejected']),
    };
  });

  /* ---------------- Engagement ---------------- */

  db.announcements = Array.from({ length: 22 }, (_, i) => ({
    id: `ann-${pad(i + 1)}`,
    ...stamp(-int(0, 60)),
    title: pick([
      'Mid-semester examination schedule released',
      'Campus closed for Republic Day',
      'Fee payment deadline extended',
      'Annual sports meet registrations open',
      'Library timings revised',
      'Parent-teacher meeting this Saturday',
      'New elective added to the curriculum',
      'Placement drive — register now',
      'Hostel maintenance notice',
      'Guest lecture on Generative AI',
    ]),
    audience: pick(['Everyone', 'Students', 'Staff', 'Parents', 'Specific Batch']),
    body: 'Please review the details shared on the notice board and the student portal. Contact the administration office for any clarification.',
    priority: pick(['Normal', 'Normal', 'High', 'Low', 'Critical']),
    publishedAt: day(-int(0, 60)),
    authorId: pick(staff).id,
    views: int(20, 900),
    status: chance(0.85) ? 'Published' : 'Draft',
  }));

  db.messages = Array.from({ length: 42 }, (_, i) => ({
    id: `msg-${pad(i + 1)}`,
    ...stamp(-int(0, 45)),
    subject: pick([
      'Fee reminder — Term 2', 'Attendance shortfall alert', 'Exam hall ticket available',
      'Result published', 'Transport route change', 'Holiday notification',
      'Admission confirmation', 'Assignment due tomorrow',
    ]),
    channel: pick(['Email', 'SMS', 'WhatsApp', 'In-App', 'Push']),
    audience: pick(['Students', 'Parents', 'Staff', 'Batch', 'Custom list']),
    recipients: int(12, 420),
    delivered: int(10, 410),
    opened: int(5, 300),
    sentAt: day(-int(0, 45)),
    sentById: pick(staff).id,
    status: pick(['Sent', 'Sent', 'Sent', 'Scheduled', 'Failed', 'Draft']),
  }));

  db.tickets = Array.from({ length: 48 }, (_, i) => {
    const opened = -int(0, 45);
    const resolved = chance(0.62);
    return {
      id: `tkt-${pad(i + 1)}`,
      ...stamp(opened),
      ticketNo: `TKT-${pad(2000 + i, 4)}`,
      subject: pick([
        'Unable to log in to student portal', 'Projector not working in A-204',
        'Fee receipt not generated', 'Wi-Fi down in hostel block',
        'Request for bonafide certificate', 'Bus arriving late on route RT-03',
        'Marks not reflecting in gradebook', 'Library book renewal issue',
      ]),
      category: pick(['IT Support', 'Academics', 'Accounts', 'Facilities', 'Transport', 'Hostel']),
      raisedByType: chance(0.7) ? 'Student' : 'Staff',
      raisedById: chance(0.7) ? pick(activeStudents).id : pick(staff).id,
      assignedToId: pick(staff).id,
      priority: pick(['Low', 'Medium', 'Medium', 'High', 'Urgent']),
      openedAt: day(opened),
      resolvedAt: resolved ? day(opened + int(1, 6)) : '',
      slaHours: pick([4, 8, 24, 48]),
      status: resolved ? pick(['Resolved', 'Closed']) : pick(['Open', 'In Progress', 'On Hold']),
    };
  });

  db.events = Array.from({ length: 26 }, (_, i) => {
    const start = int(-40, 60);
    return {
      id: `evt-${pad(i + 1)}`,
      ...stamp(-int(5, 60)),
      title: pick([
        'Annual Day', 'Tech Fest — Innovatia', 'Industry Guest Lecture', 'Placement Drive',
        'Parent-Teacher Meeting', 'Sports Meet', 'Hackathon 24h', 'Alumni Meet',
        'Orientation Programme', 'Republic Day Celebration', 'Blood Donation Camp', 'Career Counselling Workshop',
      ]),
      type: pick(['Academic', 'Cultural', 'Sports', 'Holiday', 'Examination', 'Workshop', 'Meeting']),
      startDate: day(start),
      endDate: day(start + int(0, 2)),
      startTime: pick(['09:00', '10:30', '14:00', '16:00']),
      venue: pick(['Main Auditorium', 'Seminar Hall', 'Sports Ground', 'Block A Quadrangle', 'Online']),
      organizerId: pick(staff).id,
      audience: pick(['Everyone', 'Students', 'Staff', 'Parents', 'Alumni']),
      status: start < 0 ? 'Completed' : start === 0 ? 'Ongoing' : 'Upcoming',
    };
  });

  db.feedback = Array.from({ length: 34 }, (_, i) => {
    const sub = db.subjects[i % db.subjects.length];
    return {
      id: `fbk-${pad(i + 1)}`,
      ...stamp(-int(2, 90)),
      title: `${sub.name} — course feedback`,
      type: pick(['Course', 'Faculty', 'Facility', 'Transport', 'Hostel']),
      subjectId: sub.id,
      facultyId: sub.facultyId,
      respondents: int(10, 58),
      averageRating: Number((3 + rng() * 2).toFixed(1)),
      npsScore: int(-10, 82),
      collectedOn: day(-int(2, 90)),
      status: chance(0.8) ? 'Closed' : 'Collecting',
    };
  });

  /* ---------------- System ---------------- */

  const roleDefs: Array<[string, string, string[]]> = [
    ['Super Admin', 'Unrestricted access to every module and setting.', ['*']],
    ['Principal', 'Institute-wide visibility with approval rights.', ['academics:*','people:*','finance:read','reports:*']],
    ['Admissions Officer', 'Owns the enquiry-to-enrolment funnel.', ['admissions:*','students:create','reports:read']],
    ['Teacher', 'Teaching, attendance, assessment and content.', ['attendance:*','grades:*','assignments:*','lessons:*']],
    ['Accountant', 'Fees, invoices, payments, expenses and payroll.', ['finance:*','reports:read']],
    ['Librarian', 'Catalogue and circulation.', ['library:*']],
    ['Student', 'Personal academic and fee records only.', ['self:read']],
    ['Parent', 'Ward academic and fee records only.', ['ward:read']],
  ];
  db.roles = roleDefs.map(([rname, description, permissions], i) => ({
    id: `rol-${pad(i + 1)}`,
    ...stamp(-900),
    name: rname,
    description,
    permissions,
    scope: i < 2 ? 'Institute' : 'Module',
    members: i === 3 ? teachers.length : int(1, 14),
    status: 'Active',
  }));

  db.users = Array.from({ length: 24 }, (_, i) => {
    const s = staff[i % staff.length];
    const role =
      i === 0 ? db.roles[0] :
      i === 1 ? db.roles[1] :
      s.role === 'Teacher' ? db.roles[3] :
      s.role === 'Accountant' ? db.roles[4] :
      s.role === 'Librarian' ? db.roles[5] : db.roles[2];
    return {
      id: `usr-${pad(i + 1)}`,
      ...stamp(-int(30, 800)),
      username: s.email.split('@')[0],
      name: s.name,
      email: s.email,
      roleId: role.id,
      staffId: s.id,
      lastLogin: day(-int(0, 14)),
      mfa: chance(0.4) ? 'Enabled' : 'Disabled',
      status: chance(0.92) ? 'Active' : pick(['Suspended', 'Invited']),
    };
  });

  db.documents = Array.from({ length: 40 }, (_, i) => ({
    id: `doc-${pad(i + 1)}`,
    ...stamp(-int(2, 400)),
    name: pick(['Aadhaar card','Class XII marksheet','Transfer certificate','Caste certificate','Income certificate','Passport photo','Migration certificate','Appointment letter','Experience letter']) + `.pdf`,
    category: pick(['Identity', 'Academic', 'Financial', 'HR', 'Compliance']),
    ownerType: chance(0.7) ? 'Student' : 'Staff',
    ownerId: chance(0.7) ? pick(students).id : pick(staff).id,
    sizeKb: int(80, 4200),
    uploadedOn: day(-int(2, 400)),
    uploadedById: pick(staff).id,
    status: pick(['Verified', 'Verified', 'Pending', 'Rejected']),
  }));

  db.integrations = [
    ['Razorpay', 'Payments', 'Collect fees online with UPI, cards and net banking.', 'Connected'],
    ['Twilio SMS', 'Communication', 'Transactional SMS for alerts and OTPs.', 'Connected'],
    ['WhatsApp Business', 'Communication', 'Fee reminders and result broadcasts.', 'Connected'],
    ['Google Workspace', 'Identity', 'Single sign-on and classroom sync.', 'Available'],
    ['Zoom', 'Learning', 'Schedule and record live classes.', 'Connected'],
    ['Tally Prime', 'Accounting', 'Push vouchers to the books of accounts.', 'Available'],
    ['DigiLocker', 'Compliance', 'Issue verifiable certificates and marksheets.', 'Available'],
    ['Biometric Device', 'Attendance', 'Sync staff punch-in data every 15 minutes.', 'Connected'],
    ['Power BI', 'Analytics', 'Stream curated datasets to executive dashboards.', 'Available'],
  ].map(([iname, category, description, status], i) => ({
    id: `int-${pad(i + 1)}`,
    ...stamp(-int(10, 600)),
    name: iname as string,
    category: category as string,
    description: description as string,
    lastSync: status === 'Connected' ? day(-int(0, 3)) : '',
    owner: 'IT Operations',
    status: status as string,
  }));

  db.settings = [
    {
      id: 'set-001',
      ...stamp(-900),
      instituteName: 'Nalanda Global Institute',
      instituteCode: 'NGI',
      affiliation: 'AICTE · Jharkhand University of Technology',
      academicYear: '2026-27',
      termsPerYear: 2,
      addressLine: 'Sector 12, Bokaro Steel City, Jharkhand 827012',
      phone: '+91 6542 240 100',
      email: 'office@nalandaglobal.edu.in',
      website: 'nalandaglobal.edu.in',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      dateFormat: 'DD MMM YYYY',
      weekStart: 'Monday',
      workingDays: 'Monday to Saturday',
      attendanceThreshold: 75,
      passMark: 40,
      gradingScheme: 'Absolute (A+ to F)',
      lateFeePerDay: 50,
      invoicePrefix: 'INV-2627',
      receiptPrefix: 'RCPT',
      status: 'Active',
    },
  ];

  db.notifications = Array.from({ length: 14 }, (_, i) => ({
    id: `ntf-${pad(i + 1)}`,
    ...stamp(-int(0, 10)),
    title: pick([
      'Fee overdue for 18 students', 'New admission enquiry assigned to you',
      'Attendance below threshold in BTCS-26-A', 'Payroll for Dec 2026 awaiting approval',
      'Library books overdue — 7 items', 'Exam schedule published',
      'Ticket TKT-2014 breached SLA', 'Bus JH-09-AB-4412 insurance expiring',
    ]),
    type: pick(['Finance', 'Admissions', 'Academics', 'HR', 'Operations']),
    severity: pick(['info', 'warning', 'critical', 'info']),
    read: chance(0.4),
    status: 'Active',
  }));

  db.auditLogs = Array.from({ length: 36 }, (_, i) => ({
    id: `aud-${pad(i + 1)}`,
    ...stamp(-int(0, 20)),
    timestamp: day(-int(0, 20)),
    actor: pick(staff).name,
    action: pick(['create', 'update', 'delete', 'login', 'export', 'approve']),
    module: pick(['students', 'invoices', 'grades', 'attendance', 'users', 'payroll', 'settings']),
    summary: pick([
      'Record created from the web console',
      'Bulk attendance submitted',
      'Invoice marked as paid',
      'Role permissions updated',
      'Exported CSV report',
      'Approved leave request',
    ]),
    ip: `10.0.${int(0, 4)}.${int(2, 240)}`,
  }));

  return db;
}
