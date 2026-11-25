import type React from "react";
import {
  Users, FileText, MessageCircle, Heart, Star, Bell, Calendar, Laptop,
  Briefcase, Award, Info, CheckSquare, User, Upload, AlertCircle, BookOpen,
  TrendingUp, Banknote, Clock, AlertTriangle, CheckCircle, LogOut,
  GraduationCap, Shield, Target, LayoutDashboard, DollarSign, BarChart2,
  Settings, UserPlus, Building2, LayoutGrid, Sliders,
} from "lucide-react";
import { C, S, type PlanId, type ScenarioId } from "./tokens";
import imgLogo from "@/imports/Header/1e98815916c2da691000efb84bd865b81ff2aff7.png";

// ─── Module display catalogue ─────────────────────────────────────────────────
export const MODULE_DISPLAY: Record<string, { label: string; icon: React.ElementType; iconBg: string; iconFg: string }> = {
  dashboard:     { label: "Dashboard",       icon: LayoutDashboard, iconBg: C.tertiary100, iconFg: C.tertiary },
  employee:      { label: "Employee",        icon: Users,         iconBg: C.purple100,  iconFg: C.purple   },
  attendance:    { label: "Attendance",      icon: Calendar,      iconBg: S.info50,     iconFg: S.info     },
  payroll:       { label: "Payroll",         icon: Banknote,      iconBg: S.success50,  iconFg: S.success  },
  meetings:      { label: "Meetings",        icon: MessageCircle, iconBg: C.tertiary100,iconFg: C.tertiary },
  announcements: { label: "Announcements",   icon: MessageCircle, iconBg: C.magenta100, iconFg: C.magenta  },
  requisitions:  { label: "Requisition",     icon: FileText,      iconBg: S.info50,     iconFg: S.info     },
  approvals:     { label: "Approvals",       icon: CheckSquare,   iconBg: C.tertiary100,iconFg: C.tertiary },
  events:        { label: "Events",          icon: Calendar,      iconBg: C.magenta100, iconFg: C.magenta  },
  leave:         { label: "Leave",           icon: Clock,         iconBg: S.warning50,  iconFg: S.warning  },
  grievance:     { label: "Grievance",       icon: AlertTriangle, iconBg: S.warning50,  iconFg: S.warning  },
  confirmation:  { label: "Confirmation",    icon: CheckCircle,   iconBg: S.success50,  iconFg: S.success  },
  exit:          { label: "Exit Mgmt",       icon: LogOut,        iconBg: S.error50,    iconFg: S.error    },
  promotions:    { label: "Promotions",      icon: TrendingUp,    iconBg: C.purple100,  iconFg: C.purple   },
  documents:     { label: "Documents",       icon: FileText,      iconBg: C.tertiary100,iconFg: C.tertiary },
  performance:   { label: "Performance",     icon: Award,         iconBg: C.magenta100, iconFg: C.magenta  },
  learning:      { label: "Learning & Dev",  icon: GraduationCap, iconBg: C.purple100,  iconFg: C.purple   },
  elearning:     { label: "e-Learning",      icon: BookOpen,      iconBg: C.purple100,  iconFg: C.purple   },
  talent:        { label: "Talent Mgmt",     icon: Star,          iconBg: C.magenta100, iconFg: C.magenta  },
  safety:        { label: "Safety & Risk",   icon: Shield,        iconBg: S.warning50,  iconFg: S.warning  },
  enps:          { label: "e-NPS",           icon: Target,        iconBg: C.purple100,  iconFg: C.purple   },
  volunteering:  { label: "Volunteering",    icon: Heart,         iconBg: S.error50,    iconFg: S.error    },
};
export const ALL_MODULE_IDS = Object.keys(MODULE_DISPLAY);

// ─── Subscription plans ───────────────────────────────────────────────────────
export type SubModule = { label: string; icon: React.ElementType; iconBg: string; iconFg: string };
export type SubPlan = {
  planId: PlanId; label: string;
  employeeUsed: number; employeeLimit: number; renewalDate: string;
  employeeNames: string[];
  subscribedModuleIds: string[];
};
export const SUBSCRIPTION_PLANS: SubPlan[] = [
  {
    planId: "basic", label: "HR Basic + Payroll",
    employeeUsed: 43, employeeLimit: 60, renewalDate: "30 Apr 2027",
    employeeNames: [
      "Shola Adeleke", "Grace Okafor", "Tolu Fashola", "Emeka Peters",
      "Bisi Adeyemi", "Kunle Oladipo", "Yemi Afolabi", "Ngozi Ibe",
      "Femi Olawale", "Sade Coker", "Remi Bankole", "Uche Nwofor",
      "Dayo Adekunle", "Amara Obi", "Seun Lawal", "Kola Adesanya",
      "Lara Ojo", "Dami Akintola", "Rotimi Bello", "Titi Osoba",
      "Wale Adeola", "Nkem Okonkwo", "Ife Adediran", "Zainab Musa",
      "Hakeem Salami", "Chioma Dike", "Obinna Nwosu", "Sola Abiodun",
      "Funke Omotayo", "Doyin Adeyinka", "Tunde Ajayi", "Nneka Okeke",
      "Gbenga Alausa", "Aisha Bello", "Jide Odunbaku", "Folake Alli",
      "Chuks Okafor", "Bukola Ige", "Mayowa Oduola", "Efua Ansah",
      "Biodun Fawehinmi", "Yinka Ogunleye", "Adaeze Umeh",
    ],
    subscribedModuleIds: ["dashboard", "employee", "attendance", "payroll", "announcements", "requisitions", "approvals", "meetings"],
  },
  {
    planId: "standard", label: "HR Standard",
    employeeUsed: 57, employeeLimit: 200, renewalDate: "31 Nov 2027",
    employeeNames: [
      "John Adewale", "Natalie Cooper", "James Obi", "Sarah Mensah",
      "Amaka Eze", "Daniel Eze", "Chidi Nwosu", "Tunde Balogun",
      "Kofi Asante", "Ama Boateng", "Kwame Mensah", "Abena Quartey",
      "Toyin Adeoye", "Gbemi Olusanya", "Lanre Fashola", "Bola Adetola",
      "Ifeoma Obi", "Chukwuma Agu", "Adaobi Nwachukwu", "Emeka Eze",
      "Yetunde Alabi", "Taiwo Ogundipe", "Kehinde Adekunle", "Modupe Ojo",
      "Folasade Oluwole", "Babatunde Adewuyi", "Olumide Akinlade", "Titilayo Obi",
      "Nnamdi Okafor", "Chiamaka Ihejirika", "Obinna Ezeugwu", "Uchenna Nwoke",
      "Blessing Onyekachi", "Ifeanyi Okeke", "Chidinma Okonkwo", "Emmanuel Udoh",
      "Patience Obi", "Victor Nwosu", "Rosemary Eze", "Augustine Chukwu",
      "Ngozi Okonkwo", "Miriam Adeyemi", "Solomon Osei", "Adjoa Mensah",
      "Kweku Acheampong", "Efua Boateng", "Nana Asare", "Akosua Frimpong",
      "Yaw Darko", "Abena Asante", "Kojo Ofori", "Akua Bonsu",
      "Mensah Boadu", "Adwoa Peprah", "Kwabena Agyei", "Ama Sarpong", "Kafui Attah",
    ],
    subscribedModuleIds: ["dashboard", "attendance", "announcements", "requisitions", "employee", "payroll", "approvals", "leave", "events", "grievance", "confirmation", "exit", "promotions", "documents"],
  },
  {
    planId: "premium", label: "HR Premium",
    employeeUsed: 248, employeeLimit: 540, renewalDate: "28 Feb 2028",
    employeeNames: [
      "Amaka Eze", "Daniel Eze", "Chidi Nwosu", "Tunde Balogun",
      "Shola Adeleke", "Grace Okafor", "Tolu Fashola", "Emeka Peters",
      "John Adewale", "Natalie Cooper", "James Obi", "Sarah Mensah",
      "Kofi Asante", "Ama Boateng", "Kwame Mensah", "Abena Quartey",
      "Bisi Adeyemi", "Kunle Oladipo", "Yemi Afolabi", "Ngozi Ibe",
      "Femi Olawale", "Sade Coker", "Remi Bankole", "Uche Nwofor",
      "Dayo Adekunle", "Amara Obi", "Seun Lawal", "Kola Adesanya",
      "Lara Ojo", "Dami Akintola", "Rotimi Bello", "Titi Osoba",
      "Wale Adeola", "Nkem Okonkwo", "Ife Adediran", "Zainab Musa",
      "Hakeem Salami", "Chioma Dike", "Obinna Nwosu", "Sola Abiodun",
      "Funke Omotayo", "Doyin Adeyinka", "Tunde Ajayi", "Nneka Okeke",
      "Gbenga Alausa", "Aisha Bello", "Jide Odunbaku", "Folake Alli",
      "Chuks Okafor", "Bukola Ige", "Mayowa Oduola", "Efua Ansah",
      "Biodun Fawehinmi", "Yinka Ogunleye", "Adaeze Umeh", "Toyin Adeoye",
      "Gbemi Olusanya", "Lanre Fashola", "Bola Adetola", "Ifeoma Obi",
      "Chukwuma Agu", "Adaobi Nwachukwu", "Emeka Eze", "Yetunde Alabi",
      "Taiwo Ogundipe", "Kehinde Adekunle", "Modupe Ojo", "Folasade Oluwole",
      "Babatunde Adewuyi", "Olumide Akinlade", "Titilayo Obi", "Nnamdi Okafor",
      "Chiamaka Ihejirika", "Obinna Ezeugwu", "Uchenna Nwoke", "Blessing Onyekachi",
    ],
    subscribedModuleIds: ALL_MODULE_IDS,
  },
];

// ─── App Launcher modules ─────────────────────────────────────────────────────
export const APP_MODULES: Array<{ id: string; label: string; icon: React.ElementType; module: string | null; iconBg: string; iconFg: string }> = [
  { id: "dashboard",  label: "Dashboard",  icon: LayoutDashboard, module: null,          iconBg: C.purple100,  iconFg: C.purple  },
  { id: "employees",  label: "Employees",  icon: Users,           module: "employee",    iconBg: C.purple100,  iconFg: C.purple  },
  { id: "attendance", label: "Attendance", icon: Calendar,        module: "attendance",  iconBg: "#e8f5ff",    iconFg: S.info    },
  { id: "leave",      label: "Leave",      icon: Clock,           module: "leave",       iconBg: "#fff7ed",    iconFg: "#c2410c" },
  { id: "payroll",    label: "Payroll",    icon: DollarSign,      module: "payroll",     iconBg: "#f0fdf4",    iconFg: S.success },
  { id: "recruitment",label: "Recruitment",icon: Briefcase,       module: null,          iconBg: C.tertiary100,iconFg: C.tertiary},
  { id: "performance",label: "Performance",icon: Award,           module: "performance", iconBg: C.magenta100, iconFg: C.magenta },
  { id: "reports",    label: "Reports",    icon: BarChart2,       module: null,          iconBg: "#fdf4ff",    iconFg: "#9333ea" },
  { id: "settings",   label: "Settings",   icon: Settings,        module: "settings",    iconBg: C.tertiary100,iconFg: C.tertiary},
];

// ─── Photos + Employee ────────────────────────────────────────────────────────
export const BASE = "?w=500&h=500&fit=crop&crop=faces&q=95&fm=jpg&auto=format";
export const PHOTOS: Record<string, string> = {
  "Shola Adeleke":  `https://images.unsplash.com/photo-1709810529099-0ce6102692df${BASE}`,
  "Amaka Eze":      `https://images.unsplash.com/photo-1573497019418-b400bb3ab074${BASE}`,
  "Grace Okafor":   `https://images.unsplash.com/photo-1573496359142-b8d87734a5a2${BASE}`,
  "Natalie Cooper": `https://images.unsplash.com/photo-1494790108377-be9c29b29330${BASE}`,
  "Sarah Mensah":   `https://images.unsplash.com/photo-1602009786436-96b827675d32${BASE}`,
  "John Adewale":   `https://images.unsplash.com/photo-1614023342667-6f060e9d1e04${BASE}`,
  "James Obi":      `https://images.unsplash.com/photo-1580411415491-a672219c801b${BASE}`,
  "Emeka Peters":   `https://images.unsplash.com/photo-1784651989032-b55410f21e52${BASE}`,
  "Daniel Eze":     `https://images.unsplash.com/photo-1679476819592-3e233227fd83${BASE}`,
  "Tolu Fashola":   `https://images.unsplash.com/photo-1561406636-b80293969660${BASE}`,
  "Chidi Nwosu":    `https://images.unsplash.com/photo-1650490323009-96fc950a959c${BASE}`,
  "Tunde Balogun":  `https://images.unsplash.com/photo-1573497161161-c3e73707e25c${BASE}`,
};

export const EMPLOYEE = {
  1: { name: "Amaka Eze", role: "Eng. Manager", dept: "Engineering", id: "#ENG001", joined: "Jan 3, 2020",  tenure: "5 Years",  supervisor: "CEO · NotchHR" },
  2: { name: "Amaka Eze", role: "Eng. Manager", dept: "Engineering", id: "Pending", joined: "Jul 15, 2025", tenure: "New",      supervisor: "CEO · NotchHR" },
  3: { name: "Amaka Eze", role: "Eng. Manager", dept: "Engineering", id: "#ENG001", joined: "Jan 3, 2020",  tenure: "5 Years",  supervisor: "CEO · NotchHR" },
};

// ─── Organisation accounts ────────────────────────────────────────────────────
export type OrgAccount = {
  id: string; name: string; country: string; industry: string;
  role: string; logo: string; avatarBg: string; avatarFg: string; initials: string;
};
export const ORG_ACCOUNTS: OrgAccount[] = [
  { id: "mtn-001",       name: "MTN Nigeria",      country: "Nigeria",          industry: "Telecommunications",       role: "Product Designer",      logo: "https://upload.wikimedia.org/wikipedia/commons/a/af/MTN_Logo.svg",                           avatarBg: "#FFCC00", avatarFg: "#1a1a1a", initials: "MTN" },
  { id: "dangote-002",   name: "Dangote Industries",country: "Nigeria",          industry: "Manufacturing / Conglomerate",role: "UX Designer",           logo: "https://upload.wikimedia.org/wikipedia/en/0/0b/Dangote_Group_Logo.svg",                    avatarBg: "#C8102E", avatarFg: "#ffffff", initials: "DI"  },
  { id: "flutterwave-003",name: "Flutterwave",      country: "Nigeria",          industry: "Fintech",                  role: "Lead Product Designer", logo: "https://upload.wikimedia.org/wikipedia/commons/9/9e/Flutterwave_Logo.png",                  avatarBg: "#E8792B", avatarFg: "#ffffff", initials: "FW"  },
  { id: "gtco-004",      name: "GTCO",              country: "Nigeria",          industry: "Banking / Financial Services",role: "Design Systems Lead",  logo: "https://upload.wikimedia.org/wikipedia/commons/2/28/GTCO_logo.svg",                        avatarBg: "#F7941D", avatarFg: "#ffffff", initials: "GT"  },
  { id: "jumia-005",     name: "Jumia",             country: "Nigeria",          industry: "E-commerce / Technology",  role: "Product Designer",      logo: "https://upload.wikimedia.org/wikipedia/commons/a/a7/Jumia_Group-Logo.png",                  avatarBg: "#FF6C00", avatarFg: "#ffffff", initials: "JM"  },
  { id: "safaricom-006", name: "Safaricom",         country: "Kenya",            industry: "Telecommunications / Fintech",role: "Senior UX Designer",  logo: "https://upload.wikimedia.org/wikipedia/en/e/eb/Safaricom_logo.svg",                        avatarBg: "#4CAF50", avatarFg: "#ffffff", initials: "SC"  },
  { id: "ecobank-007",   name: "Ecobank",           country: "Togo / Pan-African",industry: "Banking",                 role: "Product Consultant",    logo: "https://upload.wikimedia.org/wikipedia/commons/9/98/Ecobank_Logo.svg",                      avatarBg: "#003087", avatarFg: "#ffffff", initials: "EB"  },
  { id: "ethiopian-008", name: "Ethiopian Airlines",country: "Ethiopia",         industry: "Aviation",                 role: "UX Designer",           logo: "https://upload.wikimedia.org/wikipedia/commons/7/75/Ethiopian_Airlines_Logo.svg",            avatarBg: "#007A3D", avatarFg: "#FCCC02", initials: "ET"  },
  { id: "shoprite-009",  name: "Shoprite",          country: "South Africa",     industry: "Retail",                   role: "Product Designer",      logo: "https://upload.wikimedia.org/wikipedia/commons/f/fc/Logo_-_Shoprite_-_SUPERMARCE.jpg",       avatarBg: "#E31837", avatarFg: "#ffffff", initials: "SR"  },
  { id: "notchhr-000",   name: "NotchHR",           country: "Nigeria",          industry: "HR Technology / SaaS",     role: "Admin",                 logo: imgLogo,                                                                                       avatarBg: C.purple,  avatarFg: "#ffffff", initials: "NH"  },
];

// ─── Admin dashboard data ─────────────────────────────────────────────────────
export const ADMIN_KPI_STATS = [
  { label: "Total Employees",   value: "248", trend: "+12.5%", compare: "vs last month", status: "Growing",       trendUp: true,  statusType: "success" },
  { label: "Active Employees",  value: "231", trend: "+8.3%",  compare: "vs last month", status: "Monitor Closely", trendUp: true, statusType: "warning" },
  { label: "Total Departments", value: "12",  trend: "+2",     compare: "this quarter",  status: "Stable",        trendUp: true,  statusType: "neutral" },
  { label: "New Hires",         value: "18",  trend: "+6",     compare: "vs last month", status: "Ahead of Plan", trendUp: true,  statusType: "info"    },
  { label: "Exits",             value: "5",   trend: "-2",     compare: "vs last month", status: "Attrition Risk", trendUp: false, statusType: "danger"  },
];

export const GROWTH_DATA_FULL = [
  { month: "Jul 25", employees: 178 }, { month: "Aug 25", employees: 185 },
  { month: "Sep 25", employees: 190 }, { month: "Oct 25", employees: 196 },
  { month: "Nov 25", employees: 201 }, { month: "Dec 25", employees: 204 },
  { month: "Jan 26", employees: 198 }, { month: "Feb 26", employees: 205 },
  { month: "Mar 26", employees: 211 }, { month: "Apr 26", employees: 220 },
  { month: "May 26", employees: 238 }, { month: "Jun 26", employees: 248 },
  { month: "Jul 26", employees: 254 },
];
export const GROWTH_DATA = GROWTH_DATA_FULL.slice(-6);

export const DEPT_DATA = [
  { name: "Engineering",      value: 12, color: C.purple      },
  { name: "Sales & Marketing",value: 22, color: C.magenta     },
  { name: "Finance",          value: 12, color: C.purple300   },
  { name: "HR",               value: 12, color: C.tertiary400 },
  { name: "Operations",       value: 7,  color: C.tertiary    },
  { name: "Others",           value: 7,  color: C.purple200   },
];
export const DEPT_TOTAL = 72;

export const ATTENDANCE_DATA = [
  { name: "Present",   value: 193, color: "#22c55e" },
  { name: "Late",      value: 25,  color: "#f59e0b" },
  { name: "Very Late", value: 8,   color: "#d97706" },
  { name: "Absent",    value: 13,  color: "#ef4444" },
];
export const ATTENDANCE_TOTAL = 239;

export const LEAVE_DATA_ADMIN = [
  { name: "Annual",    value: 42, color: C.purple      },
  { name: "Sick",      value: 18, color: C.magenta     },
  { name: "Maternity", value: 8,  color: C.purple300   },
  { name: "Unpaid",    value: 5,  color: C.tertiary300 },
];

export const DEMO_DATA_MAP: Record<string, Array<{ name: string; value: number; color: string }>> = {
  gender:     [{ name: "Female", value: 70, count: 50, color: C.magenta }, { name: "Male", value: 30, count: 26, color: C.purple }],
  age:        [{ name: "18–25", value: 25, count: 50, pct: 70, color: C.purple }, { name: "26–34", value: 25, count: 26, pct: 30, color: C.magenta }, { name: "36–45", value: 25, count: 26, pct: 30, color: C.purple300 }, { name: "46+", value: 25, count: 26, pct: 30, color: C.tertiary400 }],
  location:   [{ name: "Lagos", value: 34, count: 50, pct: 70, color: C.purple }, { name: "Abuja", value: 33, count: 26, pct: 30, color: C.magenta }, { name: "Remote", value: 33, count: 26, pct: 30, color: C.purple300 }],
  employment: [{ name: "Full-Time", value: 34, count: 50, pct: 70, color: C.purple }, { name: "Contract", value: 33, count: 26, pct: 30, color: C.magenta }, { name: "Intern", value: 33, count: 26, pct: 30, color: C.purple300 }],
};
export const DEMO_CATEGORY_LABELS: Record<string, string> = {
  gender: "Gender", age: "Age", location: "Location", employment: "Employment",
};

export const ADMIN_PENDING_APPROVALS = [
  { type: "Promotion Requests", count: 4, time: "8 hours ago", icon: Award,    iconBg: C.purple100, iconFg: C.purple  },
  { type: "Payroll Change",     count: 2, time: "8 hours ago", icon: Banknote, iconBg: S.success50, iconFg: S.success },
  { type: "Exit Requests",      count: 1, time: "8 hours ago", icon: LogOut,   iconBg: S.error50,   iconFg: S.error   },
  { type: "Requisition",        count: 1, time: "8 hours ago", icon: FileText, iconBg: S.info50,    iconFg: S.info    },
];

export const APPROVAL_FREQ_DATA = [
  { month: "J", requests: 6, approvals: 5 }, { month: "A", requests: 7, approvals: 6 },
  { month: "S", requests: 7, approvals: 7 }, { month: "O", requests: 7, approvals: 6 },
  { month: "N", requests: 7, approvals: 7 }, { month: "D", requests: 7, approvals: 6 },
  { month: "J", requests: 7, approvals: 7 }, { month: "F", requests: 7, approvals: 7 },
  { month: "M", requests: 8, approvals: 7 }, { month: "A", requests: 8, approvals: 8 },
  { month: "M", requests: 9, approvals: 8 }, { month: "J", requests: 9, approvals: 8 },
];

export const ADMIN_QUICK_ACTIONS = [
  { label: "Add Employee",      icon: UserPlus,   toast: "Opening Add Employee…"  },
  { label: "Process Payroll",   icon: DollarSign, toast: "Opening Payroll…"       },
  { label: "Create Department", icon: Building2,  toast: "Opening Departments…"   },
  { label: "Generate Report",   icon: BarChart2,  toast: "Opening Reports…"       },
  { label: "Bulk Import",       icon: Upload,     toast: "Opening Bulk Import…"   },
  { label: "Send Announcement", icon: Bell,       toast: "Opening Announcements…" },
  { label: "Manage Leave",      icon: Clock,      toast: "Opening Leave Manager…" },
  { label: "View Reports",      icon: FileText,   toast: "Opening Reports…"       },
];

export const AVAILABLE_MODULES = [
  { id: "performance",  label: "Performance Reviews",  desc: "Track goals, appraisals & feedback cycles"        },
  { id: "recruitment",  label: "Recruitment Pipeline", desc: "Manage open roles, applicants & hiring stages"    },
  { id: "training",     label: "Training & Dev",       desc: "Assign learning paths and track completions"      },
  { id: "travel",       label: "Travel & Expense",     desc: "Submit and approve travel claims & expenses"      },
  { id: "assets",       label: "Asset Management",     desc: "Track, assign and manage company assets"          },
  { id: "surveys",      label: "Survey Tools",         desc: "Create pulse surveys and gather team feedback"    },
  { id: "shifts",       label: "Shift Scheduling",     desc: "Build rosters and manage shift patterns"          },
  { id: "onboarding",   label: "Onboarding Tracker",   desc: "Guide new hires through every onboarding step"   },
  { id: "analytics",    label: "HR Analytics",         desc: "Deep workforce insights, trends and reports"      },
  { id: "compliance",   label: "Compliance Hub",       desc: "Manage HR policies and regulatory obligations"    },
];

export const CAL_EVENTS = [
  { day: 5,  label: "Town Hall",     color: C.purple    },
  { day: 12, label: "Democracy Day", color: C.purple800 },
  { day: 18, label: "Amaka B-day",   color: C.magenta   },
  { day: 20, label: "Payroll Run",   color: C.magenta800},
  { day: 25, label: "Board Meeting", color: C.purple    },
  { day: 28, label: "Eid el-Kabir",  color: C.tertiary  },
];

export const ONBOARDING_STEPS = [
  { label: "Organisation Profile",  done: true,  pct: 100 },
  { label: "Department Setup",      done: true,  pct: 100 },
  { label: "Employee Import",       done: false, pct: 65  },
  { label: "Payroll Configuration", done: false, pct: 40  },
  { label: "Leave Policies",        done: false, pct: 20  },
  { label: "Approval Workflow",     done: false, pct: 10  },
  { label: "Attendance Rules",      done: false, pct: 0   },
  { label: "Holiday Calendar",      done: false, pct: 0   },
  { label: "Policy Upload",         done: false, pct: 0   },
  { label: "Pending Invitations",   done: false, pct: 0   },
];

export const ADMIN_EMPLOYEES = [
  { name: "Shola Adeleke",  role: "Product Designer",  dept: "Design",      color: C.magenta    },
  { name: "John Adewale",   role: "Frontend Engineer", dept: "Engineering", color: C.purple     },
  { name: "Grace Okafor",   role: "HR Analyst",        dept: "HR & Admin",  color: C.tertiary400},
  { name: "Natalie Cooper", role: "UI Designer",       dept: "Design",      color: C.purple300  },
  { name: "James Obi",      role: "Backend Engineer",  dept: "Engineering", color: C.purple     },
  { name: "Sarah Mensah",   role: "Product Manager",   dept: "Product",     color: C.magenta    },
  { name: "Emeka Peters",   role: "Data Analyst",      dept: "Engineering", color: C.tertiary   },
  { name: "Amaka Eze",      role: "Eng. Manager",      dept: "Engineering", color: C.purple     },
  { name: "Daniel Eze",     role: "DevOps Engineer",   dept: "Engineering", color: C.purple800  },
  { name: "Tolu Fashola",   role: "Marketing Lead",    dept: "Marketing",   color: C.magenta800 },
];

// ─── Employee scenario data ───────────────────────────────────────────────────
export type AnnouncementIcon = "Users" | "FileText" | "MessageCircle" | "Heart" | "Star" | "Bell" | "Calendar" | "Laptop" | "Briefcase" | "Award" | "Info" | "CheckSquare";
export const ANNOUNCEMENTS: Record<ScenarioId, Array<{ title: string; date: string; icon: AnnouncementIcon; iconBg: string; iconFg: string }>> = {
  1: [
    { title: "New HR Manager Joins the Team",          date: "June 19, 2025", icon: "Users",         iconBg: C.purple100,  iconFg: C.purple  },
    { title: "Office Policy Update for All Employees", date: "June 18, 2025", icon: "FileText",      iconBg: S.info50,     iconFg: S.info    },
    { title: "Q&A Session on Workplace Policy",        date: "June 15, 2025", icon: "MessageCircle", iconBg: C.magenta100, iconFg: C.magenta },
    { title: "Staff Welfare Initiative Launched",      date: "June 12, 2025", icon: "Heart",         iconBg: S.success50,  iconFg: S.success },
    { title: "Annual Company Retreat — Save the Date", date: "June 10, 2025", icon: "Award",         iconBg: C.magenta100, iconFg: C.magenta },
    { title: "Health & Wellness Week — Aug 18 to 22",  date: "Aug 8, 2025",   icon: "Heart",         iconBg: S.success50,  iconFg: S.success },
  ],
  2: [
    { title: `Welcome, ${EMPLOYEE[2].name} — ${EMPLOYEE[2].role}!`, date: "July 15, 2025", icon: "Star",     iconBg: C.magenta100, iconFg: C.magenta },
    { title: "Your onboarding schedule is ready",                    date: "July 15, 2025", icon: "Calendar", iconBg: C.purple100,  iconFg: C.purple  },
    { title: "Meet your buddy: Jide Alabi",                          date: "July 15, 2025", icon: "Users",    iconBg: S.success50,  iconFg: S.success },
    { title: "Office Policy Update for All Employees",               date: "June 18, 2025", icon: "FileText", iconBg: S.info50,     iconFg: S.info    },
    { title: "New Employee Town Hall — July 25, 10 AM",              date: "July 16, 2025", icon: "Bell",     iconBg: C.purple100,  iconFg: C.purple  },
    { title: "Health & Wellness Week — Aug 18 to 22",                date: "Aug 8, 2025",   icon: "Heart",    iconBg: S.success50,  iconFg: S.success },
  ],
  3: [
    { title: `${EMPLOYEE[3].name.split(" ")[0]} — please sign the Employee Handbook`, date: "July 3, 2025", icon: "CheckSquare", iconBg: S.warning50,  iconFg: S.warning },
    { title: "IT equipment ready for collection",       date: "July 4, 2025", icon: "Laptop",    iconBg: S.info50,     iconFg: S.info    },
    { title: "Payroll setup — submit bank details",     date: "July 5, 2025", icon: "Briefcase", iconBg: S.success50,  iconFg: S.success },
    { title: "Orientation session: Monday 9 AM",        date: "July 7, 2025", icon: "Calendar",  iconBg: C.purple100,  iconFg: C.purple  },
    { title: "New Employee Town Hall — July 25, 10 AM", date: "July 8, 2025", icon: "Bell",      iconBg: C.magenta100, iconFg: C.magenta },
    { title: "Health & Wellness Week — Aug 18 to 22",   date: "Aug 8, 2025",  icon: "Heart",     iconBg: S.success50,  iconFg: S.success },
  ],
};
export const ANNOUNCEMENT_ICON_MAP: Record<AnnouncementIcon, React.ElementType> = {
  Users: Users, FileText: FileText, MessageCircle: MessageCircle, Heart: Heart,
  Star: Star, Bell: Bell, Calendar: Calendar, Laptop: Laptop,
  Briefcase: Briefcase, Award: Award, Info: Info, CheckSquare: CheckSquare,
};

export const EVENTS: Record<ScenarioId, Array<{ title: string; project: string; time: string; avatarColors: string[] }>> = {
  1: [
    { title: "Team Kickoff",         project: "Product",   time: "1 hr",    avatarColors: [C.purple, C.magenta, "#f97316"] },
    { title: "Marketing Meeting",    project: "Marketing", time: "2 hrs",   avatarColors: ["#22c55e", C.purple, "#f97316"] },
    { title: "Design Workshop",      project: "Design",    time: "3 hrs",   avatarColors: [C.magenta, C.purple] },
    { title: "Sprint Retrospective", project: "Product",   time: "1.5 hrs", avatarColors: [C.purple, "#22c55e", C.magenta] },
    { title: "Stakeholder Review",   project: "Strategy",  time: "1 hr",    avatarColors: [C.tertiary, C.purple] },
  ],
  2: [
    { title: "New Employee Orientation",   project: "HR",     time: "2 hrs",  avatarColors: [C.purple, C.magenta] },
    { title: "Buddy Introduction Meeting", project: "Design", time: "30 min", avatarColors: [C.purple] },
    { title: "IT Setup Session",           project: "IT",     time: "1 hr",   avatarColors: [C.tertiary] },
    { title: "HR Welcome Call",            project: "HR",     time: "30 min", avatarColors: [C.magenta, C.purple] },
    { title: "Benefits Walkthrough",       project: "HR",     time: "45 min", avatarColors: [C.purple] },
  ],
  3: [
    { title: "Department Orientation",     project: "Engineering", time: "2 hrs",   avatarColors: [C.purple, C.magenta, "#f97316"] },
    { title: "Security Training (Online)", project: "IT",          time: "1.5 hrs", avatarColors: [C.tertiary] },
    { title: "Meet the Team Lunch",        project: "Engineering", time: "1 hr",    avatarColors: [C.magenta, C.purple, "#22c55e"] },
    { title: "Code Review Intro",          project: "Engineering", time: "1 hr",    avatarColors: [C.purple, C.tertiary] },
    { title: "Payroll Setup Call",         project: "HR",          time: "30 min",  avatarColors: [C.magenta] },
  ],
};

export const PENDING_TASKS: Record<ScenarioId, Array<{ label: string; tag: "High" | "Medium" | "Low" }> | null> = {
  1: [
    { label: "Complete Annual Self-Assessment", tag: "High"   },
    { label: "Acknowledge New Policy",          tag: "Medium" },
    { label: "Update Training Record",          tag: "Low"    },
  ],
  2: null,
  3: [
    { label: "Sign Employee Handbook",          tag: "High"   },
    { label: "Complete IT Security Training",   tag: "High"   },
    { label: "Submit Bank Details for Payroll", tag: "Medium" },
  ],
};

export type QA = { label: string; icon: React.ElementType; toast: string };
export const QA_BASIC: QA[] = [
  { label: "Create Requisition", icon: Briefcase,  toast: "Opening requisition form…" },
  { label: "View Announcements", icon: Bell,        toast: "Opening Announcements…"    },
  { label: "View Profile",       icon: User,        toast: "Opening your profile…"     },
  { label: "My Approvals",       icon: CheckSquare, toast: "Opening Approvals…"        },
];
export const QA_STANDARD: QA[] = [
  { label: "Create Requisition", icon: Briefcase,   toast: "Opening requisition form…" },
  { label: "Request Leave",      icon: Calendar,    toast: "Opening leave request…"    },
  { label: "Upload Document",    icon: Upload,      toast: "Opening document upload…"  },
  { label: "Submit Grievance",   icon: AlertCircle, toast: "Opening grievance form…"   },
];
export const QA_PREMIUM: Record<ScenarioId, QA[]> = {
  1: [
    { label: "Create Requisition", icon: Briefcase,  toast: "Opening requisition form…" },
    { label: "Request Leave",      icon: Calendar,   toast: "Opening leave request…"    },
    { label: "Continue Learning",  icon: BookOpen,   toast: "Opening Learning…"         },
    { label: "View Performance",   icon: TrendingUp, toast: "Opening Performance…"      },
  ],
  2: [
    { label: "Create Requisition", icon: Briefcase,  toast: "Opening requisition form…" },
    { label: "Request Leave",      icon: Calendar,   toast: "Opening leave request…"    },
    { label: "Upload Document",    icon: Upload,     toast: "Opening document upload…"  },
    { label: "View Announcements", icon: Bell,       toast: "Opening Announcements…"    },
  ],
  3: [
    { label: "Create Requisition", icon: Briefcase,  toast: "Opening requisition form…" },
    { label: "Request Leave",      icon: Calendar,   toast: "Opening leave request…"    },
    { label: "Upload Document",    icon: Upload,     toast: "Opening document upload…"  },
    { label: "View Announcements", icon: Bell,       toast: "Opening Announcements…"    },
  ],
};

export type ApprovalStatus = "pending" | "awaiting" | "processing" | "approved";
export const APPROVALS: Record<ScenarioId, Array<{ label: string; requester: string; type: string; status: ApprovalStatus }>> = {
  1: [
    { label: "Annual Leave Request", requester: EMPLOYEE[1].name, type: "Leave",   status: "pending" },
    { label: "Travel Expense Claim", requester: "James Obi",      type: "Expense", status: "pending" },
    { label: "Remote Work Request",  requester: "Natalie Cooper", type: "Policy",  status: "pending" },
    { label: "Overtime Approval",    requester: "Sarah Mensah",   type: "Leave",   status: "pending" },
  ],
  2: [],
  3: [
    { label: "Policy Acceptance",    requester: EMPLOYEE[3].name,  type: "Compliance", status: "awaiting"   },
    { label: "Payroll Setup",        requester: "HR Payroll Team", type: "Payroll",    status: "processing" },
    { label: "Equipment Collection", requester: "IT Department",   type: "IT",         status: "approved"   },
    { label: "System Access — Jira", requester: "IT Department",   type: "IT",         status: "pending"    },
  ],
};
export const APPROVALS_STANDARD: Record<ScenarioId, Array<{ label: string; requester: string; type: string; status: ApprovalStatus }>> = {
  1: [
    { label: "Annual Leave Request",  requester: EMPLOYEE[1].name, type: "Leave",   status: "pending" },
    { label: "Travel Expense Claim",  requester: "James Obi",      type: "Expense", status: "pending" },
    { label: "Remote Work Request",   requester: "Natalie Cooper", type: "Policy",  status: "pending" },
    { label: "Training Budget Claim", requester: "Daniel Eze",     type: "Expense", status: "pending" },
  ],
  2: [],
  3: [
    { label: "Policy Acceptance",    requester: EMPLOYEE[3].name,  type: "Compliance", status: "awaiting"   },
    { label: "Payroll Setup",        requester: "HR Payroll Team", type: "Payroll",    status: "processing" },
    { label: "Equipment Collection", requester: "IT Department",   type: "IT",         status: "approved"   },
    { label: "Access Request",       requester: "IT Department",   type: "IT",         status: "awaiting"   },
  ],
};
export const APPROVALS_BASIC: Record<ScenarioId, Array<{ label: string; requester: string; type: string; status: ApprovalStatus }>> = {
  1: [
    { label: "Annual Leave Request", requester: EMPLOYEE[1].name, type: "Leave", status: "pending" },
    { label: "Sick Leave Request",   requester: EMPLOYEE[1].name, type: "Leave", status: "pending" },
    { label: "Casual Leave Request", requester: EMPLOYEE[1].name, type: "Leave", status: "pending" },
    { label: "Maternity Leave Form", requester: EMPLOYEE[1].name, type: "Leave", status: "pending" },
    { label: "Compassionate Leave",  requester: EMPLOYEE[1].name, type: "Leave", status: "pending" },
  ],
  2: [],
  3: [
    { label: "Annual Leave Request", requester: EMPLOYEE[3].name, type: "Leave", status: "pending" },
    { label: "Sick Leave Request",   requester: EMPLOYEE[3].name, type: "Leave", status: "pending" },
  ],
};

export const TEAM: Record<ScenarioId, { manager: { name: string; role: string }; buddy?: { name: string; role: string }; members: Array<{ name: string; role: string; color: string }> }> = {
  1: {
    manager: { name: "Amaka Eze", role: "Engineering Manager · Design" },
    members: [
      { name: EMPLOYEE[1].name, role: EMPLOYEE[1].role,   color: C.magenta  },
      { name: "James Obi",      role: "Backend Engineer", color: "#f97316"  },
      { name: "Natalie Cooper", role: "UI Designer",      color: "#22c55e"  },
      { name: "Sarah Mensah",   role: "Product Manager",  color: S.info     },
      { name: "Emeka Peters",   role: "HR Analyst",       color: "#f97316"  },
      { name: "Daniel Eze",     role: "Data Analyst",     color: C.purple   },
    ],
  },
  2: { manager: { name: "Amaka Eze", role: "Engineering Manager · Design" }, buddy: { name: "Jide Alabi", role: "Senior Product Designer" }, members: [] },
  3: {
    manager: { name: "Amaka Eze", role: "Engineering Manager · Design" },
    buddy: { name: "James Obi", role: "Backend Engineer" },
    members: [
      { name: "James Obi",      role: "Backend Engineer", color: "#f97316" },
      { name: "Natalie Cooper", role: "UI Designer",      color: "#22c55e" },
    ],
  },
};

export const ON_LEAVE = [
  { name: "John Adewale",  role: "Product Designer",  dept: "Design",      cadre: "Mid-level", from: "Jun 18", to: "Jun 25", color: C.purple  },
  { name: "Grace Okafor",  role: "Frontend Engineer", dept: "Engineering", cadre: "Senior",    from: "Jun 20", to: "Jun 27", color: C.magenta },
  { name: "Emeka Peters",  role: "HR Analyst",        dept: "HR",          cadre: "Junior",    from: "Jun 22", to: "Jun 24", color: "#f97316" },
  { name: "Tunde Balogun", role: "DevOps Engineer",   dept: "Engineering", cadre: "Mid-level", from: "Jun 24", to: "Jul 4",  color: "#22c55e" },
  { name: "Chisom Nwosu",  role: "UX Researcher",     dept: "Design",      cadre: "Senior",    from: "Jun 25", to: "Jul 2",  color: S.info    },
];
export const DIRECTORY = [
  { name: "Natalie Cooper", role: "UI Designer",      dept: "Design",      color: C.purple   },
  { name: "James Obi",      role: "Backend Engineer", dept: "Engineering", color: C.magenta  },
  { name: "Sarah Mensah",   role: "Product Manager",  dept: "Product",     color: "#22c55e"  },
  { name: "Emeka Peters",   role: "HR Analyst",       dept: "HR",          color: "#f97316"  },
  { name: "Daniel Eze",     role: "Data Analyst",     dept: "Analytics",   color: C.tertiary },
];
export const HOLIDAYS = [
  { name: "Democracy Day",    date: "Jun 12",    type: "Public" },
  { name: "Eid el-Kabir",    date: "Jun 28–29", type: "Public" },
  { name: "Independence Day", date: "Oct 1",     type: "Public" },
  { name: "Christmas Day",    date: "Dec 25",    type: "Public" },
  { name: "New Year's Day",   date: "Jan 1",     type: "Public" },
];
export const ANNIVERSARIES = [
  { name: "Emeka Peters",   role: "HR Analyst",        years: 3, color: "#f97316" },
  { name: "Grace Okafor",   role: "Frontend Engineer", years: 5, color: C.magenta },
  { name: "Daniel Eze",     role: "Data Analyst",      years: 2, color: S.info    },
  { name: "Tunde Balogun",  role: "DevOps Engineer",   years: 1, color: "#22c55e" },
  { name: "Natalie Cooper", role: "UI Designer",       years: 4, color: C.purple  },
];
export const BIRTHDAYS = [
  { name: "Amaka Eze",    role: "Engineering Manager", date: "Jul 18", color: C.purple  },
  { name: "Daniel Eze",   role: "Data Analyst",        date: "Jul 22", color: S.info    },
  { name: "Sarah Mensah", role: "Product Manager",     date: "Aug 3",  color: C.magenta },
  { name: "James Obi",    role: "Backend Engineer",    date: "Aug 14", color: "#f97316" },
  { name: "Chisom Nwosu", role: "UX Researcher",       date: "Sep 2",  color: "#22c55e" },
];

// ─── Extended module data ─────────────────────────────────────────────────────
export const KPI_DATA: Record<ScenarioId, Array<{ label: string; value: string; delta: string; good: boolean | null }> | null> = {
  1: [
    { label: "Task Completion",   value: "87%", delta: "+5%",        good: true  },
    { label: "Attendance Rate",   value: "94%", delta: "+2%",        good: true  },
    { label: "Projects On Track", value: "3/4", delta: "-1 stalled", good: false },
  ],
  2: null,
  3: [
    { label: "Onboarding Progress", value: "65%", delta: "14 days left", good: null },
    { label: "Training Modules",    value: "2/5", delta: "In Progress",  good: null },
    { label: "Policy Sign-offs",    value: "1/3", delta: "2 pending",    good: null },
  ],
};

export const DOCS_DATA: Record<ScenarioId, Array<{ name: string; date: string; type: string; status: "approved" | "pending" }> | null> = {
  1: [
    { name: "Employment Contract", date: "Jan 10, 2023", type: "Contract", status: "approved" },
    { name: "NDA Agreement",       date: "Jan 10, 2023", type: "Legal",    status: "approved" },
    { name: "Q1 Appraisal Form",   date: "Mar 15, 2025", type: "HR",       status: "pending"  },
    { name: "Remote Work Policy",  date: "Jun 5, 2025",  type: "Policy",   status: "pending"  },
  ],
  2: [
    { name: "Employment Contract", date: "Jun 1, 2025", type: "Contract", status: "pending" },
    { name: "NDA Agreement",       date: "Jun 1, 2025", type: "Legal",    status: "pending" },
    { name: "Employee Handbook",   date: "Jun 1, 2025", type: "Policy",   status: "pending" },
    { name: "Benefits Enrolment",  date: "Jun 2, 2025", type: "HR",       status: "pending" },
  ],
  3: [
    { name: "Offer Letter",      date: "Jul 1, 2025", type: "HR",     status: "pending" },
    { name: "NDA Agreement",     date: "Jul 3, 2025", type: "Legal",  status: "pending" },
    { name: "Employee Handbook", date: "Jul 3, 2025", type: "Policy", status: "pending" },
    { name: "IT Usage Policy",   date: "Jul 4, 2025", type: "Policy", status: "pending" },
  ],
};

export const PERF_DATA: Record<ScenarioId, {
  stage: string; stageNote: string; reviewDue: string; timeLeft: string;
  totalGoals: number; onTrack: number; progressMade: number; behind: number; completed: number;
  goals: Array<{ label: string; pct: number; color: string }>;
  nextAction: string | null; managerFeedback: boolean; nextUpdate: string;
} | null> = {
  1: {
    stage: "Pending Line Manager Review",
    stageNote: "Your self-assessment has been submitted and is under review.",
    reviewDue: "15 Aug 2026", timeLeft: "3 days left",
    totalGoals: 10, onTrack: 4, progressMade: 2, behind: 1, completed: 3,
    goals: [
      { label: "Q2 Design Sprint",   pct: 78, color: C.purple  },
      { label: "Mentorship Program", pct: 60, color: C.magenta },
      { label: "Skills Assessment",  pct: 40, color: "#f97316" },
    ],
    nextAction: null, managerFeedback: true, nextUpdate: "15 Aug 2026",
  },
  2: null,
  3: null,
};

export const LEARNING_DATA: Record<ScenarioId, Array<{ title: string; progress: number; status: string }> | null> = {
  1: [
    { title: "Leadership Essentials",   progress: 80,  status: "In Progress" },
    { title: "Data Privacy Compliance", progress: 100, status: "Completed"   },
    { title: "Design Systems Mastery",  progress: 45,  status: "In Progress" },
  ],
  2: null,
  3: [
    { title: "Company Culture & Values", progress: 100, status: "Completed"   },
    { title: "IT Security Basics",       progress: 60,  status: "In Progress" },
    { title: "HR Policies Overview",     progress: 0,   status: "Not Started" },
  ],
};

export const ENPS_DATA: Record<ScenarioId, { score: number; category: string; trend: string } | null> = {
  1: { score: 72, category: "Promoter", trend: "+8 vs last quarter" },
  2: null,
  3: null,
};

export const ANNOUNCEMENT_UNREAD: Record<ScenarioId, number> = { 1: 2, 2: 4, 3: 2 };

export type SalaryOnDemandRecord = { grossSalary: number; earnedToDate: number; withdrawn: number; payDate: string; cycleStart: string; cycleEnd: string };
export const SALARY_DEMAND_DATA: Record<ScenarioId, SalaryOnDemandRecord | null> = {
  1: { grossSalary: 500_000, earnedToDate: 300_000, withdrawn: 100_000, payDate: "31 Aug 2025", cycleStart: "1 Aug", cycleEnd: "31 Aug" },
  2: null,
  3: null,
};

export type TaxReliefRecord = { status: string; annualRent: string; covered: string; coveredPct: number; disbursed: string; remaining: string; cycle: string };
export const TAX_RELIEF_DATA: Record<ScenarioId, TaxReliefRecord | null> = {
  1: { status: "Active", annualRent: "₦1,800,000", covered: "₦360,000", coveredPct: 20, disbursed: "₦360,000", remaining: "", cycle: "Jan – Dec 2026" },
  2: null,
  3: null,
};

export const MEMBER_ONLINE        = new Set(["Natalie Cooper", "Sarah Mensah"]);
export const MEMBER_BIRTHDAY_TODAY = new Set(["Daniel Eze"]);
export const MEMBER_ON_LEAVE      = new Set(["John Adewale", "Grace Okafor", "Emeka Peters"]);
export const SUBORDINATES: Record<ScenarioId, Set<string>> = {
  1: new Set(["James Obi", "Natalie Cooper"]),
  2: new Set(),
  3: new Set(),
};

export const ABOUT_ME_DEFAULTS: Record<ScenarioId, { summary: string; facebook: string; linkedin: string }> = {
  1: { summary: "Product Designer with over 3 years of experience at NotchHR. Passionate about design systems, accessibility, and crafting meaningful user experiences. Background in both fintech and enterprise software.", facebook: "https://facebook.com/shola.adeleke", linkedin: "https://linkedin.com/in/shola-adeleke" },
  2: { summary: "", facebook: "", linkedin: "" },
  3: { summary: "", facebook: "", linkedin: "" },
};

export const COMPETENCY_DATA: Record<ScenarioId, Array<{ name: string; empScore: string; roleScore: string; pass: boolean }> | null> = {
  1: [
    { name: "Quality Check",          empScore: "2/5", roleScore: "0/5", pass: false },
    { name: "Business Development",   empScore: "2/5", roleScore: "0/5", pass: false },
    { name: "Emotional Intelligence", empScore: "1/5", roleScore: "0/5", pass: false },
    { name: "Computation",            empScore: "2/5", roleScore: "0/5", pass: false },
    { name: "Arithmetic",             empScore: "2/5", roleScore: "0/5", pass: false },
  ],
  2: null,
  3: null,
};

export const WORK_HISTORY_DATA: Record<ScenarioId, Array<{ org: string; role: string; from: string; to: string; type: string; details?: string }> | null> = {
  1: [
    { org: "NotchHR",              role: "Product Designer", from: "Jan 2023", to: "Present",  type: "Full-time", details: "Led design system overhaul and employee workspace redesign." },
    { org: "FinEdge Technologies", role: "UX Designer",      from: "Jun 2020", to: "Dec 2022", type: "Full-time", details: "Designed mobile banking app serving 500,000+ users."          },
    { org: "Freelance",            role: "UI/UX Consultant", from: "Jan 2020", to: "May 2020", type: "Contract"  },
  ],
  2: null,
  3: null,
};

export const ACADEMIC_HIST: Record<ScenarioId, { academic: Array<{ institution: string; qualification: string; field: string; from: string; to: string }> | null; professional: Array<{ name: string; org: string; issued: string; expires?: string }> | null }> = {
  1: {
    academic:     [{ institution: "University of Lagos", qualification: "B.Sc. Computer Science", field: "Computer Science", from: "2016", to: "2020" }],
    professional: [
      { name: "Certified UX Professional (CXP)", org: "UXPA International", issued: "Aug 2022", expires: "Aug 2025" },
      { name: "Google UX Design Certificate",    org: "Google / Coursera",  issued: "Mar 2021" },
    ],
  },
  2: { academic: null, professional: null },
  3: { academic: null, professional: null },
};

export const PENSION_DATA: Record<ScenarioId, Array<{ period: string; employer: string; contribution: string; status: string }> | null> = {
  1: [
    { period: "Jan 2023 – Present",  employer: "NotchHR",              contribution: "₦42,000 / mo", status: "Active"   },
    { period: "Jun 2020 – Dec 2022", employer: "FinEdge Technologies", contribution: "₦28,000 / mo", status: "Deferred" },
  ],
  2: null,
  3: null,
};

export const TAX_DATA: Record<ScenarioId, Array<{ year: string; income: string; tax: string; status: string }> | null> = {
  1: [
    { year: "2024", income: "₦9,600,000", tax: "₦960,000", status: "Filed" },
    { year: "2023", income: "₦8,400,000", tax: "₦840,000", status: "Filed" },
  ],
  2: null,
  3: null,
};

export const EMPLOYMENT_DETAILS_DATA: Record<ScenarioId, { cadre: string | null; cadreStep: string | null; contractType: string; grade: string | null; location: string }> = {
  1: { cadre: "Professional", cadreStep: "Step 3", contractType: "Permanent",    grade: "Grade 5", location: "Lagos, Nigeria" },
  2: { cadre: null,           cadreStep: null,      contractType: "Permanent",    grade: null,      location: "Lagos, Nigeria" },
  3: { cadre: "Professional", cadreStep: "Step 1",  contractType: "Probationary", grade: "Grade 5", location: "Lagos, Nigeria" },
};

export const MODULE_CATALOG: Array<{ id: string; label: string; description: string; iconBg: string; iconFg: string }> = [
  { id: "about-me",              label: "About Me",                        description: "Professional summary and social profiles.",       iconBg: "#f0e8f9", iconFg: "#440f7c" },
  { id: "competency",            label: "My Competency",                   description: "Recorded competencies and proficiency levels.",    iconBg: "#fce8f5", iconFg: "#d62196" },
  { id: "work-history",          label: "My Work History",                 description: "Employment history and previous roles.",           iconBg: "#f4f0f9", iconFg: "#5e5873" },
  { id: "academic-professional", label: "Academic & Professional History", description: "Qualifications, certifications, and education.",   iconBg: "#f0fdf4", iconFg: "#16a34a" },
  { id: "employment-details",    label: "Employment Details",              description: "Current cadre, grade, contract type and step.",    iconBg: "#f0e8f9", iconFg: "#2a0a4a" },
];

export const ADDABLE_CARD_IDS = new Set([
  "workforce-growth", "payroll-overview", "workforce-by-dept",
  "attendance-overview", "workforce-demographics", "pending-approvals",
  "workforce-highlights", "leave-summary", "add-module",
  // Additional workspace cards (can be removed in edit mode)
  "employee-directory", "announcements-board", "employees-on-leave",
  "performance-summary", "learning-summary", "enps-card",
]);

// ─── Admin Walkthrough Steps (single source of truth) ─────────────────────────
export type TourStepDef = {
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  body: string;
  label: string;
  headingA: string;
  headingB: string;
};

export const ADMIN_TOUR_STEPS: TourStepDef[] = [
  {
    icon: LayoutDashboard, color: C.purple, bg: C.purple100,
    title: "Your Admin Workspace",
    body: "This is your command centre. Every key metric, action, and module is accessible from here — designed so you can manage your organisation without jumping between screens.",
    label: "Admin Workspace · top-level overview",
    headingA: "Your Admin", headingB: "Workspace",
  },
  {
    icon: LayoutGrid, color: C.magenta, bg: C.magenta100,
    title: "Navigate with the App Launcher",
    body: "Tap the grid icon in the top-right to open the App Launcher. It is your hub for every module — Payroll, Attendance, Leave, Performance, and more.",
    label: "App Launcher · grid icon · top-right of the header",
    headingA: "Navigate with the", headingB: "App Launcher",
  },
  {
    icon: BarChart2, color: "#7c3aed", bg: "#ede9fe",
    title: "Your KPI Cards at a Glance",
    body: "The KPI row shows your most important workforce numbers — headcount, active employees, new hires, exits, and departments. Each card shows a trend and a live status.",
    label: "KPI Cards · top of the workspace",
    headingA: "Your KPIs", headingB: "at a Glance",
  },
  {
    icon: Sliders, color: C.purple, bg: C.purple100,
    title: "Quick Actions",
    body: "Run the most common admin tasks directly from the workspace — no need to open a module. Add an employee, run payroll, approve leave, and more from one place.",
    label: "Quick Actions · KPI row · right side",
    headingA: "Quick", headingB: "Actions",
  },
  {
    icon: Users, color: C.magenta, bg: C.magenta100,
    title: "Workforce Overview",
    body: "See your full headcount, department breakdown, and workforce growth trends in one card. Spot changes before they become issues.",
    label: "Workforce Overview · main workspace",
    headingA: "Workforce", headingB: "Overview",
  },
  {
    icon: CheckCircle, color: "#7c3aed", bg: "#ede9fe",
    title: "Pending Approvals",
    body: "Leave requests, timesheets, and other items waiting for your action surface here. Review and approve without leaving the workspace.",
    label: "Pending Approvals · main workspace",
    headingA: "Pending", headingB: "Approvals",
  },
  {
    icon: Banknote, color: C.magenta, bg: C.magenta100,
    title: "Run and Review Payroll",
    body: "Review salaries, deductions, and payment summaries before processing. The Payroll card gives you a full picture of what is due — so nothing gets missed before you run it.",
    label: "Payroll Overview · main workspace",
    headingA: "Run and Review", headingB: "Payroll",
  },
];
