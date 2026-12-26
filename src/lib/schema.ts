import type { LucideIcon } from 'lucide-react';
import {
  UserPlus, Users, HeartHandshake, Briefcase, Building2, FileText, GraduationCap, Layers, BookOpen,
  NotebookPen, Inbox, FileSpreadsheet, ListChecks, Award, PlaySquare, Video, Star, Wallet, Receipt,
  IndianRupee, TrendingDown, HandCoins, BadgeIndianRupee, Library, BookMarked, Boxes, Bus, Truck,
  BedDouble, DoorOpen, UserCheck, CalendarOff, MessageSquare, LifeBuoy, PartyPopper, Megaphone,
  ShieldCheck, KeyRound, Plug, ScrollText,
} from 'lucide-react';

export type FieldType =
  | 'text' | 'textarea' | 'email' | 'phone' | 'number' | 'currency' | 'percent'
  | 'date' | 'time' | 'select' | 'ref' | 'tags' | 'rating';

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: readonly string[];
  ref?: { collection: string; labelKey?: string };
  required?: boolean;
  table?: boolean;
  form?: boolean;
  primary?: boolean;
  help?: string;
};

export type Metric = {
  label: string;
  kind: 'count' | 'countWhere' | 'sum' | 'avg';
  field?: string;
  where?: { field: string; equals?: string; notEquals?: string; in?: string[] };
  format?: 'number' | 'currency' | 'percent';
};

export type Resource = {
  key: string;
  route: string;
  title: string;
  singular: string;
  description: string;
  icon: LucideIcon;
  titleField: string;
  subtitleField?: string;
  statusField?: string;
  fields: Field[];
  metrics?: Metric[];
  readOnly?: boolean;
  defaultSort?: { field: string; dir: 'asc' | 'desc' };
};

/* compact field builders ------------------------------------------------- */
const f = (name: string, label: string, type: FieldType = 'text', extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });
const sel = (name: string, label: string, options: readonly string[], extra: Partial<Field> = {}): Field => ({ name, label, type: 'select', options, ...extra });
const ref = (name: string, label: string, collection: string, labelKey = 'name', extra: Partial<Field> = {}): Field => ({ name, label, type: 'ref', ref: { collection, labelKey }, ...extra });

const STATUS_METRIC = (label: string, field: string, equals: string): Metric => ({ label, kind: 'countWhere', where: { field, equals } });

export const RESOURCES: Resource[] = [
  /* ------------------------------ Admissions ------------------------------ */
  {
    key: 'admissions', route: '/admissions/enquiries', title: 'Admission Enquiries', singular: 'Enquiry',
    description: 'Every lead from first touch to enrolment decision.', icon: UserPlus,
    titleField: 'name', subtitleField: 'leadNo', statusField: 'stage',
    fields: [
      f('leadNo', 'Lead No', 'text', { required: true }),
      f('name', 'Prospect', 'text', { required: true, primary: true }),
      f('phone', 'Phone', 'phone'),
      f('email', 'Email', 'email'),
      ref('programId', 'Program', 'programs'),
      sel('source', 'Source', ['Website', 'Walk-in', 'Referral', 'Social Media', 'Education Fair', 'Agent', 'Google Ads']),
      sel('stage', 'Stage', ['New', 'Contacted', 'Counselling', 'Application', 'Admitted', 'Lost'], { required: true }),
      ref('ownerId', 'Counsellor', 'staff'),
      f('score', 'Lead score', 'number'),
      f('expectedFee', 'Expected fee', 'currency'),
      f('followUpDate', 'Next follow-up', 'date'),
      f('city', 'City'),
      f('notes', 'Notes', 'textarea', { table: false }),
      sel('status', 'Record status', ['Open', 'Closed']),
    ],
    metrics: [
      { label: 'Total leads', kind: 'count' },
      STATUS_METRIC('Admitted', 'stage', 'Admitted'),
      STATUS_METRIC('In counselling', 'stage', 'Counselling'),
      { label: 'Pipeline value', kind: 'sum', field: 'expectedFee', format: 'currency' },
    ],
  },
  /* -------------------------------- People -------------------------------- */
  {
    key: 'students', route: '/people/students', title: 'Students', singular: 'Student',
    description: 'Master student information record.', icon: Users,
    titleField: 'name', subtitleField: 'admissionNo', statusField: 'status',
    fields: [
      f('admissionNo', 'Admission No', 'text', { required: true }),
      f('name', 'Student name', 'text', { required: true, primary: true }),
      f('rollNo', 'Roll No'),
      f('email', 'Email', 'email'),
      f('phone', 'Phone', 'phone'),
      sel('gender', 'Gender', ['Male', 'Female', 'Other']),
      f('dob', 'Date of birth', 'date'),
      sel('bloodGroup', 'Blood group', ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'], { table: false }),
      sel('category', 'Category', ['General', 'OBC', 'SC', 'ST', 'EWS'], { table: false }),
      ref('programId', 'Program', 'programs'),
      ref('batchId', 'Batch', 'batches'),
      ref('guardianId', 'Guardian', 'guardians'),
      f('admissionDate', 'Admission date', 'date'),
      f('city', 'City'),
      f('state', 'State', 'text', { table: false }),
      f('address', 'Address', 'textarea', { table: false }),
      sel('hostel', 'Hostel', ['Yes', 'No'], { table: false }),
      sel('transport', 'Transport', ['Yes', 'No'], { table: false }),
      sel('status', 'Status', ['Active', 'On Hold', 'Alumni', 'Dropped']),
    ],
    metrics: [
      { label: 'Total students', kind: 'count' },
      STATUS_METRIC('Active', 'status', 'Active'),
      STATUS_METRIC('Alumni', 'status', 'Alumni'),
      STATUS_METRIC('Hostellers', 'hostel', 'Yes'),
    ],
  },
  {
    key: 'guardians', route: '/people/guardians', title: 'Guardians', singular: 'Guardian',
    description: 'Parent and guardian contact directory.', icon: HeartHandshake,
    titleField: 'name', subtitleField: 'relation', statusField: 'status',
    fields: [
      f('name', 'Guardian name', 'text', { required: true, primary: true }),
      sel('relation', 'Relation', ['Father', 'Mother', 'Guardian']),
      f('phone', 'Phone', 'phone'),
      f('email', 'Email', 'email'),
      ref('studentId', 'Ward', 'students'),
      f('occupation', 'Occupation'),
      f('annualIncome', 'Annual income', 'currency'),
      f('city', 'City'),
      sel('status', 'Status', ['Active', 'Inactive']),
    ],
    metrics: [{ label: 'Guardians', kind: 'count' }, STATUS_METRIC('Fathers', 'relation', 'Father'), STATUS_METRIC('Mothers', 'relation', 'Mother')],
  },
  {
    key: 'staff', route: '/people/staff', title: 'Staff', singular: 'Staff member',
    description: 'Faculty and administrative employee records.', icon: Briefcase,
    titleField: 'name', subtitleField: 'designation', statusField: 'status',
    fields: [
      f('employeeId', 'Employee ID', 'text', { required: true }),
      f('name', 'Name', 'text', { required: true, primary: true }),
      sel('role', 'Role', ['Teacher', 'Administrator', 'Accountant', 'Librarian', 'Counsellor', 'Lab Assistant', 'Transport Officer']),
      f('designation', 'Designation'),
      ref('departmentId', 'Department', 'departments'),
      f('email', 'Email', 'email'),
      f('phone', 'Phone', 'phone'),
      f('qualification', 'Qualification', 'text', { table: false }),
      sel('employmentType', 'Employment type', ['Full-time', 'Part-time', 'Contract', 'Visiting']),
      f('joinDate', 'Joining date', 'date'),
      f('salary', 'Monthly salary', 'currency'),
      sel('status', 'Status', ['Active', 'On Leave', 'Notice Period', 'Exited']),
    ],
    metrics: [
      { label: 'Headcount', kind: 'count' },
      STATUS_METRIC('Teaching', 'role', 'Teacher'),
      STATUS_METRIC('Full-time', 'employmentType', 'Full-time'),
      { label: 'Monthly payroll', kind: 'sum', field: 'salary', format: 'currency' },
    ],
  },
  {
    key: 'departments', route: '/people/departments', title: 'Departments', singular: 'Department',
    description: 'Academic and administrative departments.', icon: Building2,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Code', 'text', { required: true }),
      f('name', 'Department', 'text', { required: true, primary: true }),
      ref('headId', 'Head of department', 'staff'),
      f('email', 'Email', 'email'),
      f('phone', 'Phone', 'phone'),
      f('established', 'Established'),
      f('facultyCount', 'Faculty', 'number'),
      sel('status', 'Status', ['Active', 'Inactive']),
    ],
    metrics: [{ label: 'Departments', kind: 'count' }, { label: 'Faculty mapped', kind: 'sum', field: 'facultyCount' }],
  },
  {
    key: 'documents', route: '/people/documents', title: 'Document Vault', singular: 'Document',
    description: 'Verified identity, academic and HR documents.', icon: FileText,
    titleField: 'name', subtitleField: 'category', statusField: 'status',
    fields: [
      f('name', 'File name', 'text', { required: true, primary: true }),
      sel('category', 'Category', ['Identity', 'Academic', 'Financial', 'HR', 'Compliance']),
      sel('ownerType', 'Owner type', ['Student', 'Staff']),
      f('ownerId', 'Owner ID'),
      f('sizeKb', 'Size (KB)', 'number'),
      f('uploadedOn', 'Uploaded on', 'date'),
      ref('uploadedById', 'Uploaded by', 'staff'),
      sel('status', 'Verification', ['Verified', 'Pending', 'Rejected']),
    ],
    metrics: [{ label: 'Documents', kind: 'count' }, STATUS_METRIC('Verified', 'status', 'Verified'), STATUS_METRIC('Pending', 'status', 'Pending')],
  },
  /* ------------------------------ Academics ------------------------------- */
  {
    key: 'programs', route: '/academics/programs', title: 'Programs', singular: 'Program',
    description: 'Degree, diploma and certificate offerings.', icon: GraduationCap,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Code', 'text', { required: true }),
      f('name', 'Program', 'text', { required: true, primary: true }),
      sel('level', 'Level', ['Certificate', 'Diploma', 'Undergraduate', 'Postgraduate']),
      ref('departmentId', 'Department', 'departments'),
      f('durationMonths', 'Duration (months)', 'number'),
      f('seats', 'Sanctioned seats', 'number'),
      sel('mode', 'Delivery mode', ['Offline', 'Online', 'Hybrid']),
      f('feePerTerm', 'Fee per term', 'currency'),
      ref('coordinatorId', 'Coordinator', 'staff'),
      sel('status', 'Status', ['Active', 'Draft', 'Archived']),
    ],
    metrics: [{ label: 'Programs', kind: 'count' }, { label: 'Total seats', kind: 'sum', field: 'seats' }, STATUS_METRIC('Active', 'status', 'Active')],
  },
  {
    key: 'batches', route: '/academics/batches', title: 'Batches', singular: 'Batch',
    description: 'Cohorts running against each program.', icon: Layers,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Batch code', 'text', { required: true }),
      f('name', 'Batch', 'text', { required: true, primary: true }),
      ref('programId', 'Program', 'programs'),
      f('academicYear', 'Academic year'),
      f('section', 'Section'),
      sel('shift', 'Shift', ['Morning', 'Afternoon', 'Evening']),
      ref('classTeacherId', 'Class teacher', 'staff'),
      f('room', 'Room'),
      f('startDate', 'Starts', 'date'),
      f('endDate', 'Ends', 'date'),
      f('capacity', 'Capacity', 'number'),
      sel('status', 'Status', ['Running', 'Upcoming', 'Completed']),
    ],
    metrics: [{ label: 'Batches', kind: 'count' }, STATUS_METRIC('Running', 'status', 'Running'), { label: 'Seat capacity', kind: 'sum', field: 'capacity' }],
  },
  {
    key: 'subjects', route: '/academics/subjects', title: 'Subjects', singular: 'Subject',
    description: 'Curriculum subjects mapped to faculty.', icon: BookOpen,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Code', 'text', { required: true }),
      f('name', 'Subject', 'text', { required: true, primary: true }),
      sel('type', 'Type', ['Core', 'Elective', 'Lab']),
      ref('programId', 'Program', 'programs'),
      ref('facultyId', 'Faculty', 'staff'),
      f('credits', 'Credits', 'number'),
      f('hoursPerWeek', 'Hours / week', 'number'),
      f('semester', 'Semester', 'number'),
      sel('status', 'Status', ['Active', 'Archived']),
    ],
    metrics: [{ label: 'Subjects', kind: 'count' }, STATUS_METRIC('Core', 'type', 'Core'), { label: 'Total credits', kind: 'sum', field: 'credits' }],
  },
  {
    key: 'assignments', route: '/academics/assignments', title: 'Assignments', singular: 'Assignment',
    description: 'Homework, projects and graded coursework.', icon: NotebookPen,
    titleField: 'title', subtitleField: 'dueDate', statusField: 'status',
    fields: [
      f('title', 'Title', 'text', { required: true, primary: true }),
      ref('subjectId', 'Subject', 'subjects'),
      ref('batchId', 'Batch', 'batches'),
      ref('facultyId', 'Faculty', 'staff'),
      f('assignedDate', 'Assigned', 'date'),
      f('dueDate', 'Due', 'date'),
      f('maxMarks', 'Max marks', 'number'),
      f('weightage', 'Weightage %', 'number'),
      sel('status', 'Status', ['Draft', 'Published', 'Grading', 'Closed']),
    ],
    metrics: [{ label: 'Assignments', kind: 'count' }, STATUS_METRIC('Published', 'status', 'Published'), STATUS_METRIC('Grading', 'status', 'Grading')],
  },
  {
    key: 'submissions', route: '/academics/submissions', title: 'Submissions', singular: 'Submission',
    description: 'Student submissions awaiting or holding marks.', icon: Inbox,
    titleField: 'attachment', subtitleField: 'status', statusField: 'status',
    fields: [
      ref('assignmentId', 'Assignment', 'assignments', 'title', { required: true }),
      ref('studentId', 'Student', 'students'),
      f('submittedAt', 'Submitted on', 'date'),
      f('marks', 'Marks', 'number'),
      f('maxMarks', 'Out of', 'number'),
      f('attachment', 'Attachment', 'text', { primary: true }),
      f('feedback', 'Feedback', 'textarea', { table: false }),
      sel('status', 'Status', ['Pending', 'Submitted', 'Late', 'Graded']),
    ],
    metrics: [{ label: 'Submissions', kind: 'count' }, STATUS_METRIC('Graded', 'status', 'Graded'), STATUS_METRIC('Pending', 'status', 'Pending')],
  },
  {
    key: 'exams', route: '/academics/exams', title: 'Examinations', singular: 'Examination',
    description: 'Assessment cycles for the academic year.', icon: FileSpreadsheet,
    titleField: 'name', subtitleField: 'type', statusField: 'status',
    fields: [
      f('name', 'Examination', 'text', { required: true, primary: true }),
      sel('type', 'Type', ['Unit Test', 'Midterm', 'Practical', 'Mock', 'Final']),
      f('academicYear', 'Academic year'),
      f('startDate', 'Starts', 'date'),
      f('endDate', 'Ends', 'date'),
      sel('gradingScheme', 'Grading', ['Absolute', 'Relative']),
      f('passMark', 'Pass mark', 'number'),
      sel('status', 'Status', ['Planned', 'Scheduled', 'Completed', 'Cancelled']),
    ],
    metrics: [{ label: 'Exam cycles', kind: 'count' }, STATUS_METRIC('Scheduled', 'status', 'Scheduled'), STATUS_METRIC('Completed', 'status', 'Completed')],
  },
  {
    key: 'examSchedule', route: '/academics/exam-schedule', title: 'Exam Schedule', singular: 'Exam sitting',
    description: 'Datesheet with rooms and invigilators.', icon: ListChecks,
    titleField: 'room', subtitleField: 'date', statusField: 'status',
    fields: [
      ref('examId', 'Examination', 'exams', 'name', { required: true }),
      ref('batchId', 'Batch', 'batches'),
      ref('subjectId', 'Subject', 'subjects'),
      f('date', 'Date', 'date'),
      f('startTime', 'Start', 'time'),
      f('durationMins', 'Duration (min)', 'number'),
      f('room', 'Room', 'text', { primary: true }),
      f('maxMarks', 'Max marks', 'number'),
      ref('invigilatorId', 'Invigilator', 'staff'),
      sel('status', 'Status', ['Scheduled', 'Conducted', 'Cancelled']),
    ],
    metrics: [{ label: 'Sittings', kind: 'count' }, STATUS_METRIC('Scheduled', 'status', 'Scheduled')],
  },
  {
    key: 'certificates', route: '/academics/certificates', title: 'Certificates', singular: 'Certificate',
    description: 'Issued certificates with verification codes.', icon: Award,
    titleField: 'certificateNo', subtitleField: 'type', statusField: 'status',
    fields: [
      f('certificateNo', 'Certificate No', 'text', { required: true, primary: true }),
      ref('studentId', 'Student', 'students'),
      ref('programId', 'Program', 'programs'),
      sel('type', 'Type', ['Course Completion', 'Merit', 'Participation', 'Bonafide', 'Transfer', 'Internship']),
      f('issueDate', 'Issued on', 'date'),
      ref('issuedById', 'Issued by', 'staff'),
      f('verificationCode', 'Verification code'),
      sel('status', 'Status', ['Issued', 'Pending', 'Revoked']),
    ],
    metrics: [{ label: 'Certificates', kind: 'count' }, STATUS_METRIC('Issued', 'status', 'Issued'), STATUS_METRIC('Pending', 'status', 'Pending')],
  },
];

const MORE: Resource[] = [
  /* ------------------------------- Learning ------------------------------- */
  {
    key: 'lessons', route: '/learning/lessons', title: 'Content Library', singular: 'Lesson',
    description: 'Videos, slide decks, notes and quizzes.', icon: PlaySquare,
    titleField: 'title', subtitleField: 'type', statusField: 'status',
    fields: [
      f('title', 'Title', 'text', { required: true, primary: true }),
      ref('subjectId', 'Subject', 'subjects'),
      ref('programId', 'Program', 'programs'),
      sel('type', 'Type', ['Video', 'PDF', 'Slides', 'Quiz', 'External Link', 'Recording']),
      f('durationMins', 'Duration (min)', 'number'),
      ref('authorId', 'Author', 'staff'),
      f('publishedAt', 'Published', 'date'),
      f('views', 'Views', 'number'),
      f('completionRate', 'Completion %', 'percent'),
      sel('status', 'Status', ['Published', 'Draft', 'Archived']),
    ],
    metrics: [{ label: 'Lessons', kind: 'count' }, STATUS_METRIC('Published', 'status', 'Published'), { label: 'Total views', kind: 'sum', field: 'views' }, { label: 'Avg completion', kind: 'avg', field: 'completionRate', format: 'percent' }],
  },
  {
    key: 'liveClasses', route: '/learning/live-classes', title: 'Live Classes', singular: 'Live class',
    description: 'Scheduled and completed virtual sessions.', icon: Video,
    titleField: 'topic', subtitleField: 'date', statusField: 'status',
    fields: [
      f('topic', 'Topic', 'text', { required: true, primary: true }),
      ref('subjectId', 'Subject', 'subjects'),
      ref('batchId', 'Batch', 'batches'),
      ref('facultyId', 'Faculty', 'staff'),
      f('date', 'Date', 'date'),
      f('startTime', 'Start', 'time'),
      f('durationMins', 'Duration (min)', 'number'),
      sel('platform', 'Platform', ['EduCloud Live', 'Zoom', 'Google Meet', 'MS Teams']),
      f('attendees', 'Attendees', 'number'),
      f('recordingUrl', 'Recording', 'text', { table: false }),
      sel('status', 'Status', ['Scheduled', 'Live', 'Completed', 'Cancelled']),
    ],
    metrics: [{ label: 'Sessions', kind: 'count' }, STATUS_METRIC('Scheduled', 'status', 'Scheduled'), STATUS_METRIC('Completed', 'status', 'Completed')],
  },
  {
    key: 'feedback', route: '/learning/feedback', title: 'Course Feedback', singular: 'Feedback round',
    description: 'Student sentiment on courses and faculty.', icon: Star,
    titleField: 'title', subtitleField: 'type', statusField: 'status',
    fields: [
      f('title', 'Survey', 'text', { required: true, primary: true }),
      sel('type', 'Type', ['Course', 'Faculty', 'Facility', 'Transport', 'Hostel']),
      ref('subjectId', 'Subject', 'subjects'),
      ref('facultyId', 'Faculty', 'staff'),
      f('respondents', 'Respondents', 'number'),
      f('averageRating', 'Avg rating', 'rating'),
      f('npsScore', 'NPS', 'number'),
      f('collectedOn', 'Collected on', 'date'),
      sel('status', 'Status', ['Collecting', 'Closed']),
    ],
    metrics: [{ label: 'Surveys', kind: 'count' }, { label: 'Avg rating', kind: 'avg', field: 'averageRating' }, { label: 'Responses', kind: 'sum', field: 'respondents' }],
  },
  /* -------------------------------- Finance ------------------------------- */
  {
    key: 'feeHeads', route: '/finance/fee-heads', title: 'Fee Heads', singular: 'Fee head',
    description: 'Chargeable components and their GL mapping.', icon: Wallet,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Code', 'text', { required: true }),
      f('name', 'Fee head', 'text', { required: true, primary: true }),
      sel('category', 'Category', ['Academic', 'Facility', 'Examination', 'Optional']),
      f('amount', 'Default amount', 'currency'),
      sel('frequency', 'Frequency', ['One-time', 'Monthly', 'Term', 'Annual']),
      sel('taxable', 'Taxable', ['Yes', 'No']),
      f('glCode', 'GL code'),
      sel('status', 'Status', ['Active', 'Inactive']),
    ],
    metrics: [{ label: 'Fee heads', kind: 'count' }, { label: 'Catalogue value', kind: 'sum', field: 'amount', format: 'currency' }],
  },
  {
    key: 'feeStructures', route: '/finance/fee-structures', title: 'Fee Structures', singular: 'Fee plan',
    description: 'Program-wise fee plans and instalment rules.', icon: BadgeIndianRupee,
    titleField: 'name', subtitleField: 'academicYear', statusField: 'status',
    fields: [
      f('name', 'Plan name', 'text', { required: true, primary: true }),
      ref('programId', 'Program', 'programs'),
      f('academicYear', 'Academic year'),
      f('totalAmount', 'Total payable', 'currency'),
      f('installments', 'Instalments', 'number'),
      f('lateFeePerDay', 'Late fee / day', 'currency'),
      f('discountPolicy', 'Discount policy'),
      sel('status', 'Status', ['Active', 'Draft', 'Archived']),
    ],
    metrics: [{ label: 'Plans', kind: 'count' }, { label: 'Avg plan value', kind: 'avg', field: 'totalAmount', format: 'currency' }],
  },
  {
    key: 'invoices', route: '/finance/invoices', title: 'Invoices', singular: 'Invoice',
    description: 'Raised fee demands with live balances.', icon: Receipt,
    titleField: 'invoiceNo', subtitleField: 'term', statusField: 'status',
    fields: [
      f('invoiceNo', 'Invoice No', 'text', { required: true, primary: true }),
      ref('studentId', 'Student', 'students'),
      ref('batchId', 'Batch', 'batches'),
      f('term', 'Term'),
      f('issueDate', 'Issued', 'date'),
      f('dueDate', 'Due', 'date'),
      f('amount', 'Amount', 'currency'),
      f('paid', 'Paid', 'currency'),
      f('balance', 'Balance', 'currency'),
      sel('status', 'Status', ['Paid', 'Partial', 'Unpaid', 'Overdue', 'Cancelled']),
    ],
    metrics: [
      { label: 'Invoiced', kind: 'sum', field: 'amount', format: 'currency' },
      { label: 'Collected', kind: 'sum', field: 'paid', format: 'currency' },
      { label: 'Outstanding', kind: 'sum', field: 'balance', format: 'currency' },
      STATUS_METRIC('Overdue', 'status', 'Overdue'),
    ],
    defaultSort: { field: 'issueDate', dir: 'desc' },
  },
  {
    key: 'payments', route: '/finance/payments', title: 'Payments', singular: 'Payment',
    description: 'Receipts captured against invoices.', icon: IndianRupee,
    titleField: 'receiptNo', subtitleField: 'mode', statusField: 'status',
    fields: [
      f('receiptNo', 'Receipt No', 'text', { required: true, primary: true }),
      ref('invoiceId', 'Invoice', 'invoices', 'invoiceNo'),
      ref('studentId', 'Student', 'students'),
      f('date', 'Date', 'date'),
      f('amount', 'Amount', 'currency'),
      sel('mode', 'Mode', ['UPI', 'Net Banking', 'Card', 'Cash', 'Cheque', 'DD']),
      f('reference', 'Reference'),
      ref('collectedById', 'Collected by', 'staff'),
      sel('status', 'Status', ['Success', 'Pending', 'Failed', 'Refunded']),
    ],
    metrics: [{ label: 'Receipts', kind: 'count' }, { label: 'Collected', kind: 'sum', field: 'amount', format: 'currency' }, { label: 'Avg receipt', kind: 'avg', field: 'amount', format: 'currency' }],
    defaultSort: { field: 'date', dir: 'desc' },
  },
  {
    key: 'expenses', route: '/finance/expenses', title: 'Expenses', singular: 'Expense',
    description: 'Operational spend vouchers and approvals.', icon: TrendingDown,
    titleField: 'voucherNo', subtitleField: 'category', statusField: 'status',
    fields: [
      f('voucherNo', 'Voucher No', 'text', { required: true, primary: true }),
      f('date', 'Date', 'date'),
      sel('category', 'Category', ['Salaries', 'Utilities', 'Maintenance', 'Lab Equipment', 'Library Books', 'Marketing', 'Transport', 'Software Licences', 'Events', 'Housekeeping']),
      f('vendor', 'Vendor'),
      f('description', 'Description', 'textarea', { table: false }),
      f('amount', 'Amount', 'currency'),
      sel('paymentMode', 'Payment mode', ['NEFT', 'Cheque', 'UPI', 'Cash']),
      ref('approvedById', 'Approved by', 'staff'),
      sel('status', 'Status', ['Approved', 'Pending', 'Rejected']),
    ],
    metrics: [{ label: 'Vouchers', kind: 'count' }, { label: 'Total spend', kind: 'sum', field: 'amount', format: 'currency' }, STATUS_METRIC('Pending approval', 'status', 'Pending')],
    defaultSort: { field: 'date', dir: 'desc' },
  },
  {
    key: 'payroll', route: '/finance/payroll', title: 'Payroll', singular: 'Payslip',
    description: 'Monthly salary runs for every employee.', icon: HandCoins,
    titleField: 'month', subtitleField: 'status', statusField: 'status',
    fields: [
      f('month', 'Month', 'text', { required: true, primary: true }),
      ref('staffId', 'Employee', 'staff'),
      f('basic', 'Basic', 'currency'),
      f('allowances', 'Allowances', 'currency'),
      f('deductions', 'Deductions', 'currency'),
      f('net', 'Net pay', 'currency'),
      f('paidOn', 'Paid on', 'date'),
      sel('mode', 'Mode', ['NEFT', 'Cheque', 'Cash']),
      sel('status', 'Status', ['Paid', 'Pending', 'Hold']),
    ],
    metrics: [{ label: 'Payslips', kind: 'count' }, { label: 'Net disbursed', kind: 'sum', field: 'net', format: 'currency' }, STATUS_METRIC('Pending', 'status', 'Pending')],
  },
  {
    key: 'scholarships', route: '/finance/scholarships', title: 'Scholarships', singular: 'Scholarship',
    description: 'Concessions, grants and government schemes.', icon: Award,
    titleField: 'name', subtitleField: 'type', statusField: 'status',
    fields: [
      f('name', 'Scheme', 'text', { required: true, primary: true }),
      ref('studentId', 'Student', 'students'),
      sel('type', 'Type', ['Merit', 'Need-based', 'Sports', 'Government', 'Institutional']),
      f('amount', 'Amount', 'currency'),
      f('academicYear', 'Academic year'),
      ref('approvedById', 'Approved by', 'staff'),
      sel('status', 'Status', ['Approved', 'Pending', 'Rejected']),
    ],
    metrics: [{ label: 'Awards', kind: 'count' }, { label: 'Value', kind: 'sum', field: 'amount', format: 'currency' }, STATUS_METRIC('Approved', 'status', 'Approved')],
  },
  /* ------------------------------ Operations ------------------------------ */
  {
    key: 'books', route: '/operations/library', title: 'Library Catalogue', singular: 'Book',
    description: 'Titles, copies and shelf locations.', icon: Library,
    titleField: 'title', subtitleField: 'author', statusField: 'status',
    fields: [
      f('isbn', 'ISBN', 'text', { required: true }),
      f('title', 'Title', 'text', { required: true, primary: true }),
      f('author', 'Author'),
      sel('category', 'Category', ['Computer Science', 'Management', 'Design', 'Science', 'General', 'Reference']),
      f('publisher', 'Publisher'),
      f('copies', 'Copies', 'number'),
      f('available', 'Available', 'number'),
      f('rack', 'Rack'),
      sel('status', 'Status', ['Available', 'Reserved', 'Lost']),
    ],
    metrics: [{ label: 'Titles', kind: 'count' }, { label: 'Total copies', kind: 'sum', field: 'copies' }, { label: 'Available', kind: 'sum', field: 'available' }],
  },
  {
    key: 'bookIssues', route: '/operations/circulation', title: 'Circulation', singular: 'Issue',
    description: 'Issued, returned and overdue items.', icon: BookMarked,
    titleField: 'issueNo', subtitleField: 'status', statusField: 'status',
    fields: [
      f('issueNo', 'Issue No', 'text', { required: true, primary: true }),
      ref('bookId', 'Book', 'books', 'title'),
      sel('memberType', 'Member type', ['Student', 'Staff']),
      f('memberId', 'Member ID'),
      f('issueDate', 'Issued', 'date'),
      f('dueDate', 'Due', 'date'),
      f('returnDate', 'Returned', 'date'),
      f('fine', 'Fine', 'currency'),
      sel('status', 'Status', ['Issued', 'Returned', 'Overdue', 'Lost']),
    ],
    metrics: [{ label: 'Transactions', kind: 'count' }, STATUS_METRIC('Overdue', 'status', 'Overdue'), { label: 'Fines', kind: 'sum', field: 'fine', format: 'currency' }],
  },
  {
    key: 'assets', route: '/operations/inventory', title: 'Inventory & Assets', singular: 'Asset',
    description: 'Tagged equipment with condition and warranty.', icon: Boxes,
    titleField: 'name', subtitleField: 'assetTag', statusField: 'status',
    fields: [
      f('assetTag', 'Asset tag', 'text', { required: true }),
      f('name', 'Asset', 'text', { required: true, primary: true }),
      sel('category', 'Category', ['IT Equipment', 'Lab Equipment', 'Furniture', 'Electrical', 'Security']),
      f('location', 'Location'),
      f('purchaseDate', 'Purchased', 'date'),
      f('cost', 'Cost', 'currency'),
      sel('condition', 'Condition', ['Excellent', 'Good', 'Fair', 'Needs Repair']),
      ref('assignedToId', 'Assigned to', 'staff'),
      f('warrantyUntil', 'Warranty until', 'date'),
      sel('status', 'Status', ['In Use', 'In Storage', 'Under Repair', 'Retired']),
    ],
    metrics: [{ label: 'Assets', kind: 'count' }, { label: 'Book value', kind: 'sum', field: 'cost', format: 'currency' }, STATUS_METRIC('Under repair', 'status', 'Under Repair')],
  },
  {
    key: 'routes', route: '/operations/transport', title: 'Transport Routes', singular: 'Route',
    description: 'Pick-up routes, stops and monthly fares.', icon: Bus,
    titleField: 'name', subtitleField: 'code', statusField: 'status',
    fields: [
      f('code', 'Route code', 'text', { required: true }),
      f('name', 'Route', 'text', { required: true, primary: true }),
      f('stops', 'Stops', 'number'),
      f('distanceKm', 'Distance (km)', 'number'),
      f('farePerMonth', 'Fare / month', 'currency'),
      f('students', 'Students', 'number'),
      f('departureTime', 'Departure', 'time'),
      sel('status', 'Status', ['Active', 'Suspended']),
    ],
    metrics: [{ label: 'Routes', kind: 'count' }, { label: 'Riders', kind: 'sum', field: 'students' }, { label: 'Distance covered', kind: 'sum', field: 'distanceKm' }],
  },
  {
    key: 'vehicles', route: '/operations/fleet', title: 'Fleet', singular: 'Vehicle',
    description: 'Buses, drivers and compliance expiry.', icon: Truck,
    titleField: 'regNo', subtitleField: 'model', statusField: 'status',
    fields: [
      f('regNo', 'Registration', 'text', { required: true, primary: true }),
      f('model', 'Model'),
      f('capacity', 'Capacity', 'number'),
      f('driverName', 'Driver'),
      f('driverPhone', 'Driver phone', 'phone'),
      ref('routeId', 'Route', 'routes'),
      f('insuranceExpiry', 'Insurance expiry', 'date'),
      f('fitnessExpiry', 'Fitness expiry', 'date'),
      sel('status', 'Status', ['Running', 'Maintenance', 'Idle']),
    ],
    metrics: [{ label: 'Vehicles', kind: 'count' }, STATUS_METRIC('Running', 'status', 'Running'), { label: 'Seats', kind: 'sum', field: 'capacity' }],
  },
  {
    key: 'hostelRooms', route: '/operations/hostel', title: 'Hostel Rooms', singular: 'Room',
    description: 'Block-wise room inventory and occupancy.', icon: BedDouble,
    titleField: 'roomNo', subtitleField: 'block', statusField: 'status',
    fields: [
      f('roomNo', 'Room No', 'text', { required: true, primary: true }),
      f('block', 'Block'),
      sel('type', 'Type', ['Single', 'Double', 'Triple', 'Dormitory']),
      f('capacity', 'Capacity', 'number'),
      f('occupied', 'Occupied', 'number'),
      f('rentPerMonth', 'Rent / month', 'currency'),
      f('warden', 'Warden'),
      sel('status', 'Status', ['Active', 'Under Maintenance']),
    ],
    metrics: [{ label: 'Rooms', kind: 'count' }, { label: 'Beds', kind: 'sum', field: 'capacity' }, { label: 'Occupied beds', kind: 'sum', field: 'occupied' }],
  },
  {
    key: 'hostelAllocations', route: '/operations/hostel-allocation', title: 'Room Allocation', singular: 'Allocation',
    description: 'Who sleeps where, and since when.', icon: DoorOpen,
    titleField: 'studentId', subtitleField: 'status', statusField: 'status',
    fields: [
      ref('studentId', 'Student', 'students', 'name', { required: true, primary: true }),
      ref('roomId', 'Room', 'hostelRooms', 'roomNo'),
      f('allocatedOn', 'Allocated on', 'date'),
      f('vacatedOn', 'Vacated on', 'date'),
      f('monthlyRent', 'Monthly rent', 'currency'),
      f('securityDeposit', 'Deposit', 'currency'),
      sel('status', 'Status', ['Occupied', 'Vacated']),
    ],
    metrics: [{ label: 'Allocations', kind: 'count' }, STATUS_METRIC('Occupied', 'status', 'Occupied'), { label: 'Monthly rent billed', kind: 'sum', field: 'monthlyRent', format: 'currency' }],
  },
  {
    key: 'visitors', route: '/operations/visitors', title: 'Visitor Log', singular: 'Visitor',
    description: 'Gate pass register for campus visitors.', icon: UserCheck,
    titleField: 'name', subtitleField: 'purpose', statusField: 'status',
    fields: [
      f('passNo', 'Pass No', 'text', { required: true }),
      f('name', 'Visitor', 'text', { required: true, primary: true }),
      f('phone', 'Phone', 'phone'),
      f('date', 'Date', 'date'),
      f('purpose', 'Purpose'),
      ref('meetingWithId', 'Meeting', 'staff'),
      f('inTime', 'In time', 'time'),
      f('outTime', 'Out time', 'time'),
      sel('status', 'Status', ['Inside', 'Checked Out']),
    ],
    metrics: [{ label: 'Visits logged', kind: 'count' }, STATUS_METRIC('Currently inside', 'status', 'Inside')],
  },
  {
    key: 'leaves', route: '/operations/leaves', title: 'Leave Requests', singular: 'Leave request',
    description: 'Staff and student leave workflow.', icon: CalendarOff,
    titleField: 'reason', subtitleField: 'type', statusField: 'status',
    fields: [
      sel('applicantType', 'Applicant type', ['Staff', 'Student']),
      f('applicantId', 'Applicant ID'),
      sel('type', 'Leave type', ['Casual', 'Sick', 'Earned', 'Unpaid', 'Maternity']),
      f('fromDate', 'From', 'date'),
      f('toDate', 'To', 'date'),
      f('days', 'Days', 'number'),
      f('reason', 'Reason', 'text', { primary: true }),
      ref('approverId', 'Approver', 'staff'),
      sel('status', 'Status', ['Approved', 'Pending', 'Rejected']),
    ],
    metrics: [{ label: 'Requests', kind: 'count' }, STATUS_METRIC('Pending', 'status', 'Pending'), { label: 'Days requested', kind: 'sum', field: 'days' }],
  },
  /* ------------------------------ Engagement ------------------------------ */
  {
    key: 'announcements', route: '/announcements', title: 'Announcements', singular: 'Announcement',
    description: 'Notices broadcast across the institute.', icon: Megaphone,
    titleField: 'title', subtitleField: 'audience', statusField: 'status',
    fields: [
      f('title', 'Headline', 'text', { required: true, primary: true }),
      sel('audience', 'Audience', ['Everyone', 'Students', 'Staff', 'Parents', 'Specific Batch']),
      f('body', 'Message', 'textarea', { table: false }),
      sel('priority', 'Priority', ['Low', 'Normal', 'High', 'Critical']),
      f('publishedAt', 'Published', 'date'),
      ref('authorId', 'Author', 'staff'),
      f('views', 'Views', 'number'),
      sel('status', 'Status', ['Published', 'Draft', 'Archived']),
    ],
    metrics: [{ label: 'Notices', kind: 'count' }, STATUS_METRIC('Published', 'status', 'Published'), STATUS_METRIC('Critical', 'priority', 'Critical')],
    defaultSort: { field: 'publishedAt', dir: 'desc' },
  },
  {
    key: 'messages', route: '/engagement/messages', title: 'Messaging', singular: 'Campaign',
    description: 'SMS, email, WhatsApp and push broadcasts.', icon: MessageSquare,
    titleField: 'subject', subtitleField: 'channel', statusField: 'status',
    fields: [
      f('subject', 'Subject', 'text', { required: true, primary: true }),
      sel('channel', 'Channel', ['Email', 'SMS', 'WhatsApp', 'In-App', 'Push']),
      sel('audience', 'Audience', ['Students', 'Parents', 'Staff', 'Batch', 'Custom list']),
      f('recipients', 'Recipients', 'number'),
      f('delivered', 'Delivered', 'number'),
      f('opened', 'Opened', 'number'),
      f('sentAt', 'Sent', 'date'),
      ref('sentById', 'Sent by', 'staff'),
      sel('status', 'Status', ['Sent', 'Scheduled', 'Draft', 'Failed']),
    ],
    metrics: [{ label: 'Campaigns', kind: 'count' }, { label: 'Messages delivered', kind: 'sum', field: 'delivered' }, STATUS_METRIC('Failed', 'status', 'Failed')],
    defaultSort: { field: 'sentAt', dir: 'desc' },
  },
  {
    key: 'tickets', route: '/engagement/tickets', title: 'Helpdesk', singular: 'Ticket',
    description: 'Support requests with SLA tracking.', icon: LifeBuoy,
    titleField: 'subject', subtitleField: 'ticketNo', statusField: 'status',
    fields: [
      f('ticketNo', 'Ticket No', 'text', { required: true }),
      f('subject', 'Subject', 'text', { required: true, primary: true }),
      sel('category', 'Category', ['IT Support', 'Academics', 'Accounts', 'Facilities', 'Transport', 'Hostel']),
      sel('raisedByType', 'Raised by', ['Student', 'Staff']),
      f('raisedById', 'Requester ID', 'text', { table: false }),
      ref('assignedToId', 'Assigned to', 'staff'),
      sel('priority', 'Priority', ['Low', 'Medium', 'High', 'Urgent']),
      f('openedAt', 'Opened', 'date'),
      f('resolvedAt', 'Resolved', 'date'),
      f('slaHours', 'SLA (hrs)', 'number'),
      sel('status', 'Status', ['Open', 'In Progress', 'On Hold', 'Resolved', 'Closed']),
    ],
    metrics: [{ label: 'Tickets', kind: 'count' }, STATUS_METRIC('Open', 'status', 'Open'), STATUS_METRIC('Urgent', 'priority', 'Urgent'), STATUS_METRIC('Resolved', 'status', 'Resolved')],
    defaultSort: { field: 'openedAt', dir: 'desc' },
  },
  {
    key: 'events', route: '/engagement/events', title: 'Events', singular: 'Event',
    description: 'Academic calendar and campus happenings.', icon: PartyPopper,
    titleField: 'title', subtitleField: 'type', statusField: 'status',
    fields: [
      f('title', 'Event', 'text', { required: true, primary: true }),
      sel('type', 'Type', ['Academic', 'Cultural', 'Sports', 'Holiday', 'Examination', 'Workshop', 'Meeting']),
      f('startDate', 'Starts', 'date'),
      f('endDate', 'Ends', 'date'),
      f('startTime', 'Time', 'time'),
      f('venue', 'Venue'),
      ref('organizerId', 'Organiser', 'staff'),
      sel('audience', 'Audience', ['Everyone', 'Students', 'Staff', 'Parents', 'Alumni']),
      sel('status', 'Status', ['Upcoming', 'Ongoing', 'Completed', 'Cancelled']),
    ],
    metrics: [{ label: 'Events', kind: 'count' }, STATUS_METRIC('Upcoming', 'status', 'Upcoming'), STATUS_METRIC('Completed', 'status', 'Completed')],
    defaultSort: { field: 'startDate', dir: 'desc' },
  },
  /* -------------------------------- System -------------------------------- */
  {
    key: 'users', route: '/system/users', title: 'Users', singular: 'User',
    description: 'Console accounts and their access level.', icon: ShieldCheck,
    titleField: 'name', subtitleField: 'email', statusField: 'status',
    fields: [
      f('username', 'Username', 'text', { required: true }),
      f('name', 'Full name', 'text', { required: true, primary: true }),
      f('email', 'Email', 'email'),
      ref('roleId', 'Role', 'roles'),
      ref('staffId', 'Linked staff', 'staff'),
      f('lastLogin', 'Last login', 'date'),
      sel('mfa', 'MFA', ['Enabled', 'Disabled']),
      sel('status', 'Status', ['Active', 'Invited', 'Suspended']),
    ],
    metrics: [{ label: 'Accounts', kind: 'count' }, STATUS_METRIC('Active', 'status', 'Active'), STATUS_METRIC('MFA enabled', 'mfa', 'Enabled')],
  },
  {
    key: 'roles', route: '/system/roles', title: 'Roles & Permissions', singular: 'Role',
    description: 'Permission sets applied across modules.', icon: KeyRound,
    titleField: 'name', subtitleField: 'scope', statusField: 'status',
    fields: [
      f('name', 'Role', 'text', { required: true, primary: true }),
      f('description', 'Description', 'textarea'),
      f('permissions', 'Permissions', 'tags'),
      sel('scope', 'Scope', ['Institute', 'Module']),
      f('members', 'Members', 'number'),
      sel('status', 'Status', ['Active', 'Inactive']),
    ],
    metrics: [{ label: 'Roles', kind: 'count' }, { label: 'Assigned members', kind: 'sum', field: 'members' }],
  },
  {
    key: 'integrations', route: '/system/integrations', title: 'Integrations', singular: 'Integration',
    description: 'Connected third-party services.', icon: Plug,
    titleField: 'name', subtitleField: 'category', statusField: 'status',
    fields: [
      f('name', 'Service', 'text', { required: true, primary: true }),
      sel('category', 'Category', ['Payments', 'Communication', 'Identity', 'Learning', 'Accounting', 'Compliance', 'Attendance', 'Analytics']),
      f('description', 'What it does', 'textarea'),
      f('lastSync', 'Last sync', 'date'),
      f('owner', 'Owner'),
      sel('status', 'Status', ['Connected', 'Available', 'Error']),
    ],
    metrics: [{ label: 'Services', kind: 'count' }, STATUS_METRIC('Connected', 'status', 'Connected')],
  },
  {
    key: 'auditLogs', route: '/insights/audit-log', title: 'Audit Trail', singular: 'Audit entry',
    description: 'Immutable log of every change made in the console.', icon: ScrollText,
    titleField: 'summary', subtitleField: 'module', readOnly: true,
    fields: [
      f('timestamp', 'When', 'date'),
      f('actor', 'Actor'),
      f('action', 'Action'),
      f('module', 'Module'),
      f('summary', 'Summary', 'text', { primary: true }),
      f('ip', 'IP address'),
    ],
    metrics: [{ label: 'Entries', kind: 'count' }],
    defaultSort: { field: 'createdAt', dir: 'desc' },
  },
];

RESOURCES.push(...MORE);

export const RESOURCE_BY_KEY: Record<string, Resource> = Object.fromEntries(
  RESOURCES.map((r) => [r.key, r]),
);

export const RESOURCE_BY_ROUTE: Record<string, Resource> = Object.fromEntries(
  RESOURCES.map((r) => [r.route, r]),
);

export function getResource(key: string): Resource {
  const r = RESOURCE_BY_KEY[key];
  if (!r) throw new Error(`Unknown resource: ${key}`);
  return r;
}
