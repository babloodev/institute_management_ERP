import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard, CalendarDays, Megaphone, Filter, UserPlus, Users, HeartHandshake, Briefcase,
  Building2, FileText, GraduationCap, Layers, BookOpen, CalendarClock, ClipboardCheck, NotebookPen,
  Inbox, FileSpreadsheet, ListChecks, Award, PlaySquare, Video, Star, Wallet, Receipt, IndianRupee,
  TrendingDown, BadgeIndianRupee, HandCoins, Library, BookMarked, Boxes, Bus, Truck, BedDouble,
  DoorOpen, UserCheck, CalendarOff, MessageSquare, LifeBuoy, PartyPopper, BarChart3, ScrollText,
  ShieldCheck, KeyRound, Plug, Database, Settings, LayoutList, Gauge,
} from 'lucide-react';
import type { RoleKey } from './auth';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: RoleKey[];
  description?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const STAFF_ONLY: RoleKey[] = ['superadmin', 'principal', 'admissions', 'teacher', 'accountant', 'librarian'];
const ADMIN: RoleKey[] = ['superadmin', 'principal'];
const FINANCE: RoleKey[] = ['superadmin', 'principal', 'accountant'];
const ACADEMIC: RoleKey[] = ['superadmin', 'principal', 'teacher'];
const ADMISSIONS: RoleKey[] = ['superadmin', 'principal', 'admissions'];
const LIBRARY: RoleKey[] = ['superadmin', 'principal', 'librarian'];

export const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: STAFF_ONLY, description: 'Institute KPIs at a glance' },
      { label: 'My Portal', href: '/portal', icon: Gauge, roles: ['student', 'parent'], description: 'Personal academic summary' },
      { label: 'Calendar', href: '/calendar', icon: CalendarDays, description: 'Academic and event calendar' },
      { label: 'Announcements', href: '/announcements', icon: Megaphone, description: 'Institute-wide notices' },
    ],
  },
  {
    label: 'Admissions',
    items: [
      { label: 'Pipeline', href: '/admissions/pipeline', icon: Filter, roles: ADMISSIONS, description: 'Enquiry to enrolment board' },
      { label: 'Enquiries', href: '/admissions/enquiries', icon: UserPlus, roles: ADMISSIONS, description: 'Lead register' },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Students', href: '/people/students', icon: Users, roles: STAFF_ONLY },
      { label: 'Guardians', href: '/people/guardians', icon: HeartHandshake, roles: STAFF_ONLY },
      { label: 'Staff', href: '/people/staff', icon: Briefcase, roles: ADMIN },
      { label: 'Departments', href: '/people/departments', icon: Building2, roles: ADMIN },
      { label: 'Documents', href: '/people/documents', icon: FileText, roles: STAFF_ONLY },
    ],
  },
  {
    label: 'Academics',
    items: [
      { label: 'Programs', href: '/academics/programs', icon: GraduationCap, roles: STAFF_ONLY },
      { label: 'Batches', href: '/academics/batches', icon: Layers, roles: STAFF_ONLY },
      { label: 'Subjects', href: '/academics/subjects', icon: BookOpen, roles: STAFF_ONLY },
      { label: 'Timetable', href: '/academics/timetable', icon: CalendarClock },
      { label: 'Attendance', href: '/academics/attendance', icon: ClipboardCheck, roles: ACADEMIC },
      { label: 'Assignments', href: '/academics/assignments', icon: NotebookPen },
      { label: 'Submissions', href: '/academics/submissions', icon: Inbox, roles: ACADEMIC },
      { label: 'Exams', href: '/academics/exams', icon: FileSpreadsheet, roles: STAFF_ONLY },
      { label: 'Exam Schedule', href: '/academics/exam-schedule', icon: ListChecks },
      { label: 'Gradebook', href: '/academics/gradebook', icon: LayoutList, roles: ACADEMIC },
      { label: 'Certificates', href: '/academics/certificates', icon: Award, roles: STAFF_ONLY },
    ],
  },
  {
    label: 'Learning',
    items: [
      { label: 'Content Library', href: '/learning/lessons', icon: PlaySquare },
      { label: 'Live Classes', href: '/learning/live-classes', icon: Video },
      { label: 'Course Feedback', href: '/learning/feedback', icon: Star, roles: STAFF_ONLY },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Finance Overview', href: '/finance/overview', icon: BarChart3, roles: FINANCE },
      { label: 'Fee Heads', href: '/finance/fee-heads', icon: Wallet, roles: FINANCE },
      { label: 'Fee Structures', href: '/finance/fee-structures', icon: BadgeIndianRupee, roles: FINANCE },
      { label: 'Invoices', href: '/finance/invoices', icon: Receipt, roles: FINANCE },
      { label: 'Payments', href: '/finance/payments', icon: IndianRupee, roles: FINANCE },
      { label: 'Expenses', href: '/finance/expenses', icon: TrendingDown, roles: FINANCE },
      { label: 'Payroll', href: '/finance/payroll', icon: HandCoins, roles: FINANCE },
      { label: 'Scholarships', href: '/finance/scholarships', icon: Award, roles: FINANCE },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Library', href: '/operations/library', icon: Library, roles: LIBRARY },
      { label: 'Circulation', href: '/operations/circulation', icon: BookMarked, roles: LIBRARY },
      { label: 'Inventory', href: '/operations/inventory', icon: Boxes, roles: ADMIN },
      { label: 'Transport Routes', href: '/operations/transport', icon: Bus, roles: STAFF_ONLY },
      { label: 'Fleet', href: '/operations/fleet', icon: Truck, roles: STAFF_ONLY },
      { label: 'Hostel Rooms', href: '/operations/hostel', icon: BedDouble, roles: STAFF_ONLY },
      { label: 'Room Allocation', href: '/operations/hostel-allocation', icon: DoorOpen, roles: STAFF_ONLY },
      { label: 'Visitors', href: '/operations/visitors', icon: UserCheck, roles: STAFF_ONLY },
      { label: 'Leave Requests', href: '/operations/leaves', icon: CalendarOff },
    ],
  },
  {
    label: 'Engagement',
    items: [
      { label: 'Messaging', href: '/engagement/messages', icon: MessageSquare, roles: STAFF_ONLY },
      { label: 'Helpdesk', href: '/engagement/tickets', icon: LifeBuoy },
      { label: 'Events', href: '/engagement/events', icon: PartyPopper },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Report Centre', href: '/reports', icon: BarChart3, roles: STAFF_ONLY },
      { label: 'Audit Trail', href: '/insights/audit-log', icon: ScrollText, roles: ADMIN },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Users', href: '/system/users', icon: ShieldCheck, roles: ADMIN },
      { label: 'Roles & Permissions', href: '/system/roles', icon: KeyRound, roles: ADMIN },
      { label: 'Integrations', href: '/system/integrations', icon: Plug, roles: ADMIN },
      { label: 'Data Manager', href: '/system/data', icon: Database, roles: ADMIN },
      { label: 'Settings', href: '/settings', icon: Settings, roles: ADMIN },
    ],
  },
];

export function navForRole(role: RoleKey): NavGroup[] {
  return NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}

export function allNavItems(): NavItem[] {
  return NAV.flatMap((g) => g.items);
}

export function findNavItem(pathname: string): NavItem | undefined {
  const clean = pathname.replace(/\/$/, '') || '/';
  return allNavItems().find((i) => i.href === clean);
}
