import { useState, useMemo, useRef, useEffect } from "react";
import {
  ArrowLeft, ArrowRight, Search, X, ChevronDown, ChevronRight,
  LayoutGrid, Users, Calendar, Heart, CheckCircle, BarChart2,
  ShieldAlert, CreditCard, AlertTriangle, Clock,
  TrendingUp, Timer, Briefcase, CheckSquare, UserPlus,
  ShoppingBag, Video, Target, MessageSquare, Award, BookOpen,
  Monitor, Star, FileText, FolderOpen, GitBranch, Settings,
  Building2, Pin, Activity, DollarSign,
  Menu, LogOut, CalendarDays, Layers,
} from "lucide-react";
import { C, S } from "./tokens";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Submodule { id: string; label: string; children?: string[]; }
interface Module { id: string; label: string; category: string; icon: React.ElementType; submodules: Submodule[]; description: string; }
interface Category { id: string; label: string; color: string; bg: string; icon: React.ElementType; }
type IAView = "overview" | "d01" | "d02" | "d03" | "d04" | "d05" | "d06" | "d07" | "d08";

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
  { id: "core",     label: "Core",               color: "#440F7C", bg: "#F3EFF9", icon: LayoutGrid },
  { id: "people",   label: "People & Workforce",  color: "#7C3AED", bg: "#F5F3FF", icon: Users },
  { id: "time",     label: "Time & Attendance",   color: "#0369A1", bg: "#EFF6FF", icon: Clock },
  { id: "recruit",  label: "Recruitment",         color: "#059669", bg: "#ECFDF5", icon: UserPlus },
  { id: "talent",   label: "Talent & Learning",   color: "#0D9488", bg: "#F0FDFA", icon: Target },
  { id: "culture",  label: "Culture & Wellbeing", color: "#D62196", bg: "#FDF2F9", icon: Heart },
  { id: "comms",    label: "Communication",       color: "#D97706", bg: "#FFFBEB", icon: MessageSquare },
  { id: "ops",      label: "Operations",          color: "#475569", bg: "#F8FAFC", icon: Briefcase },
  { id: "analytics",label: "Analytics",           color: "#9333EA", bg: "#FAF5FF", icon: BarChart2 },
  { id: "docs",     label: "Documents",           color: "#0369A1", bg: "#EFF6FF", icon: FolderOpen },
  { id: "admin",    label: "Administration",      color: "#5E5873", bg: "#F8F7FA", icon: Settings },
];

// ─── Real NotchHR Modules ─────────────────────────────────────────────────────

const MODULES: Module[] = [
  { id: "dashboard",   label: "Dashboard",               category: "core",     icon: LayoutGrid,  description: "Central overview of HR metrics and quick actions",                   submodules: [] },
  { id: "events",      label: "Events",                  category: "comms",    icon: Calendar,    description: "Manage and publish company-wide events",                             submodules: [] },
  { id: "volunteer",   label: "Volunteer",               category: "culture",  icon: Heart,       description: "Coordinate volunteer programs and track participation",
    submodules: [{ id: "vol-dash", label: "Dashboard" }, { id: "vol-cats", label: "Categories" }, { id: "vol-event", label: "Volunteering Event" }, { id: "vol-req", label: "Event Requests" }] },
  { id: "employee",    label: "Employee",                category: "people",   icon: Users,       description: "Manage employee records, structure, and compensation",
    submodules: [
      { id: "emp-all",   label: "All Employees" }, { id: "emp-dept",  label: "Department" },
      { id: "emp-branch",label: "Branch" },        { id: "emp-bu",    label: "Business Unit" },
      { id: "emp-div",   label: "Division" },      { id: "emp-add",   label: "Add Employee" },
      { id: "emp-teams", label: "Setup Teams" },   { id: "emp-bonus", label: "Bonuses" },
      { id: "emp-deduct",label: "Deductions" },    { id: "emp-tax",   label: "Tax Reliefs" },
      { id: "emp-ben",   label: "Benefits" },      { id: "emp-cadre", label: "Cadre" },
      { id: "emp-xfer",  label: "Employee Transfer" },
    ] },
  { id: "confirmation",label: "Confirmation",            category: "people",   icon: CheckCircle, description: "Manage probation confirmations and evaluation cycles",
    submodules: [{ id: "conf-pol", label: "Policies" }, { id: "conf-eval", label: "Evaluations" }] },
  { id: "enps",        label: "ENPS",                    category: "people",   icon: Star,        description: "Employee Net Promoter Score surveys and analytics",
    submodules: [{ id: "enps-surv", label: "Surveys" }] },
  { id: "safety",      label: "Safety Incident Reports", category: "culture",  icon: ShieldAlert, description: "Log and track workplace safety incidents",
    submodules: [{ id: "safety-rep", label: "Reports" }] },
  { id: "payments",    label: "Payments",                category: "ops",      icon: CreditCard,  description: "Process payroll disbursements and payment records",                   submodules: [] },
  { id: "grievance",   label: "Grievance & Disciplinary",category: "ops",      icon: AlertTriangle, description: "Handle grievances, disciplinary cases, and queries",
    submodules: [{ id: "griev-pol", label: "Policy" }, { id: "griev-rep", label: "Reports" }, { id: "griev-qa", label: "Query & Response" }, { id: "griev-case", label: "Case" }] },
  { id: "attendance",  label: "Attendance",              category: "time",     icon: Clock,       description: "Track employee attendance, shifts, and device management",
    submodules: [{ id: "att-list", label: "Attendance List" }, { id: "att-dev", label: "Devices List" }, { id: "att-shift", label: "Shift Management" }, { id: "att-set", label: "Attendance Settings" }] },
  { id: "exit",        label: "Exit Management",         category: "ops",      icon: LogOut,      description: "Manage offboarding, terminations, and exit requests",
    submodules: [{ id: "exit-pol", label: "Policies" }, { id: "exit-term", label: "Terminations" }, { id: "exit-req", label: "Requests" }, { id: "exit-tmpl", label: "Templates" }, { id: "exit-set", label: "Settings" }] },
  { id: "leave",       label: "Leave",                   category: "time",     icon: CalendarDays,description: "Leave application workflows and policy configuration",
    submodules: [{ id: "leave-app", label: "Leave Application" }, { id: "leave-set", label: "Setup" }] },
  { id: "promotions",  label: "Promotions",              category: "people",   icon: TrendingUp,  description: "Manage promotion policies, requests, and committees",
    submodules: [{ id: "promo-pol", label: "Policies" }, { id: "promo-req", label: "Requests" }, { id: "promo-rep", label: "Report" }, { id: "promo-com", label: "Committee" }, { id: "promo-set", label: "Settings" }] },
  { id: "timetracker", label: "Time Tracker",            category: "time",     icon: Timer,       description: "Detailed time tracking, payroll integration, and reporting",
    submodules: [
      { id: "tt-dash", label: "Dashboard" }, { id: "tt-emp", label: "Employee Dashboard" },
      { id: "tt-real", label: "Real Time" }, { id: "tt-rep", label: "Reports" },
      { id: "tt-time", label: "Timeline" },  { id: "tt-cap", label: "Captures" },
      { id: "tt-edit", label: "Edit Time" }, { id: "tt-pay", label: "Payroll" },
      { id: "tt-set",  label: "Settings" },
    ] },
  { id: "projects",    label: "Projects",                category: "ops",      icon: Briefcase,   description: "Track and manage company projects and deliverables",                   submodules: [] },
  { id: "approvals",   label: "Pending Approvals",       category: "ops",      icon: CheckSquare, description: "Review and action pending approval requests",                          submodules: [] },
  { id: "recruitment", label: "Recruitment",             category: "recruit",  icon: UserPlus,    description: "End-to-end recruitment pipeline and talent acquisition",
    submodules: [
      { id: "rec-jobs", label: "Job Opportunities" }, { id: "rec-form", label: "Application Form" },
      { id: "rec-req",  label: "Job Requests" },      { id: "rec-pool", label: "Talent Pool" },
      { id: "rec-int",  label: "Interviews" },         { id: "rec-test", label: "Pre-Employment Test" },
      { id: "rec-onb",  label: "Onboarding" },         { id: "rec-set",  label: "Settings" },
    ] },
  { id: "requisition", label: "Requisition",             category: "recruit",  icon: ShoppingBag, description: "Manage procurement requisitions across categories",
    submodules: [{ id: "req-tools", label: "Work Tools" }, { id: "req-cons", label: "Consumables" }, { id: "req-cash", label: "Cash Requisitions" }, { id: "req-other", label: "Other Requisitions" }] },
  { id: "meetings",    label: "Meetings",                category: "comms",    icon: Video,       description: "Schedule and manage team and company meetings",                        submodules: [] },
  { id: "health",      label: "Health",                  category: "culture",  icon: Activity,    description: "Employee health plan management and wellness benefits",
    submodules: [{ id: "hlth-pay", label: "Pay Via MyXalary" }, { id: "hlth-buy", label: "Buy a Health Plan" }, { id: "hlth-hist", label: "Purchase History" }] },
  { id: "performance", label: "Performance",             category: "talent",   icon: Target,      description: "Performance cycles, goal tracking, and KPI management",
    submodules: [
      { id: "perf-cycle", label: "Assessment Cycle" }, { id: "perf-goals", label: "Goals" },
      { id: "perf-rec",   label: "Recommendations" },  { id: "perf-aset",  label: "Assessment Settings" },
      { id: "perf-gset",  label: "Goal Settings" },    { id: "perf-kpi",   label: "KPI Library" },
      { id: "perf-grep",  label: "Goal Reports" },
    ] },
  { id: "chats",       label: "Chats & Announcements",   category: "comms",    icon: MessageSquare, description: "Internal communication, announcements, and messaging",
    submodules: [{ id: "chat-set", label: "Settings" }] },
  { id: "jobroles",    label: "Job Roles & Competency",  category: "people",   icon: Award,       description: "Define job roles, competency frameworks, and skills",                  submodules: [] },
  { id: "lnd",         label: "Learning & Development",  category: "talent",   icon: BookOpen,    description: "Training programs, budgets, and ROI measurement",
    submodules: [
      { id: "lnd-train",  label: "Trainings" },   { id: "lnd-req",    label: "Requests" },
      { id: "lnd-feed",   label: "Feedback" },    { id: "lnd-cours",  label: "Courses" },
      { id: "lnd-budget", label: "Budget & Expenditure" }, { id: "lnd-roi", label: "ROI" },
      { id: "lnd-prov",   label: "Training Providers" },
    ] },
  { id: "elearning",   label: "E-Learning",              category: "talent",   icon: Monitor,     description: "Online courses, learning paths, and study reports",
    submodules: [
      { id: "el-upload", label: "Upload Course" },         { id: "el-org",    label: "Organization Courses" },
      { id: "el-notch",  label: "Courses from Notch" },    { id: "el-paths",  label: "Learning Paths" },
      { id: "el-study",  label: "Study Reports" },         { id: "el-rec",    label: "Recommendations" },
      { id: "el-pub",    label: "Published Courses" },     { id: "el-unpub",  label: "Unpublished Courses" },
      { id: "el-attempt",label: "Attempts" },
    ] },
  { id: "talent",      label: "Talent Management",       category: "talent",   icon: Star,        description: "Career development, succession planning, and talent review",
    submodules: [{ id: "tal-career", label: "Career Development" }, { id: "tal-succ", label: "Succession Planning" }, { id: "tal-rev", label: "Talent Review" }, { id: "tal-set", label: "Settings" }] },
  { id: "reports",     label: "Reports",                 category: "analytics",icon: BarChart2,   description: "Comprehensive HR analytics across all modules",
    submodules: [
      { id: "rep-perf", label: "Performance Report" }, { id: "rep-rec",  label: "Recruitment Report" },
      { id: "rep-pay",  label: "Payroll Report" },     { id: "rep-emp",  label: "Employee Report" },
      { id: "rep-comp", label: "Compensation KPI" },   { id: "rep-cult", label: "Culture KPI" },
      { id: "rep-empl", label: "Employment KPI" },
    ] },
  { id: "dms",         label: "Document Management System", category: "docs",  icon: FolderOpen,  description: "Centralized document storage, access, and management",
    submodules: [{ id: "dms-docs", label: "Documents" }, { id: "dms-set", label: "Document Settings" }] },
  { id: "organogram",  label: "Organogram",              category: "people",   icon: GitBranch,   description: "Visual org chart by reporting line and department",
    submodules: [{ id: "org-rep", label: "Reporting Line Organogram" }, { id: "org-dept", label: "Department Organogram" }] },
  { id: "settings",    label: "Settings",                category: "admin",    icon: Settings,    description: "System configuration, roles, permissions, and integrations",
    submodules: [
      { id: "set-wf",    label: "Approval Workflow", children: [
        "Employee Information Updates","Leave Request","Recall From Leave Request",
        "Employee Employment Status Updates","Employee Compensation Updates",
        "Requisition - Cash Advance","Requisition - Work Tools & Consumables",
        "Requisition - Cash Reimbursement","Requisition - Other Requisitions",
        "Training Request","Employee Bank Information Updates","Performance Goals",
        "Job Request","Employee Final Benefits","Employee Termination/Resignation Request",
        "Shift Swap/Change Request","Re-employment Request","Attendance Escalation Request",
        "Employee Transfer Request","Employee Identification Updates",
        "Volunteering Event Creation","Volunteering Hours Submission","Volunteering Event Application",
        "Document Upload Request","Employee Tax Relief Application",
        "Employee Next of Kin and Beneficiary Information Updates",
        "KPI Library","Time Tracker Manual Time Request","Talent Nomination",
      ] },
      { id: "set-lic",   label: "License" },
      { id: "set-admin", label: "Admin Users" },
      { id: "set-roles", label: "Roles and Permissions" },
      { id: "set-pay",   label: "Payroll" },
      { id: "set-wall",  label: "Wallets" },
      { id: "set-int",   label: "Integrations" },
      { id: "set-cust",  label: "Custom Fields" },
      { id: "set-act",   label: "Activity Logs" },
      { id: "set-sys",   label: "System Logs" },
    ] },
];

// ─── Task Groups for D07 ──────────────────────────────────────────────────────

interface TaskItem { label: string; module: string; sub: string | null; }
interface TaskGroup { id: string; label: string; icon: React.ElementType; color: string; bg: string; description: string; tasks: TaskItem[]; }

const TASK_GROUPS: TaskGroup[] = [
  { id: "people", label: "Manage People", icon: Users, color: "#7C3AED", bg: "#F5F3FF",
    description: "Employee records, org structure, confirmations, and workforce planning",
    tasks: [
      { label: "View All Employees",      module: "Employee",    sub: "All Employees" },
      { label: "Add New Employee",         module: "Employee",    sub: "Add Employee" },
      { label: "Manage Departments",       module: "Employee",    sub: "Department" },
      { label: "Manage Branches",          module: "Employee",    sub: "Branch" },
      { label: "Employee Transfers",       module: "Employee",    sub: "Employee Transfer" },
      { label: "Setup Teams",              module: "Employee",    sub: "Setup Teams" },
      { label: "Run Confirmation Cycle",   module: "Confirmation",sub: "Evaluations" },
      { label: "ENPS Surveys",             module: "ENPS",        sub: "Surveys" },
      { label: "View Organogram",          module: "Organogram",  sub: "Reporting Line Organogram" },
      { label: "Manage Promotions",        module: "Promotions",  sub: "Requests" },
    ] },
  { id: "time", label: "Time & Attendance", icon: Clock, color: "#0369A1", bg: "#EFF6FF",
    description: "Track attendance, manage leave applications, and monitor time records",
    tasks: [
      { label: "View Attendance List",     module: "Attendance",  sub: "Attendance List" },
      { label: "Manage Shifts",            module: "Attendance",  sub: "Shift Management" },
      { label: "Configure Devices",        module: "Attendance",  sub: "Devices List" },
      { label: "Apply for Leave",          module: "Leave",       sub: "Leave Application" },
      { label: "Setup Leave Policies",     module: "Leave",       sub: "Setup" },
      { label: "Time Tracker Dashboard",   module: "Time Tracker",sub: "Dashboard" },
      { label: "Real-Time Tracking",       module: "Time Tracker",sub: "Real Time" },
      { label: "Edit Time Records",        module: "Time Tracker",sub: "Edit Time" },
      { label: "Time Payroll",             module: "Time Tracker",sub: "Payroll" },
    ] },
  { id: "recruit", label: "Recruit & Hire", icon: UserPlus, color: "#059669", bg: "#ECFDF5",
    description: "Post jobs, screen candidates, conduct interviews, and onboard new hires",
    tasks: [
      { label: "Post Job Opportunity",     module: "Recruitment", sub: "Job Opportunities" },
      { label: "Review Job Requests",      module: "Recruitment", sub: "Job Requests" },
      { label: "Talent Pool",              module: "Recruitment", sub: "Talent Pool" },
      { label: "Schedule Interviews",      module: "Recruitment", sub: "Interviews" },
      { label: "Pre-Employment Tests",     module: "Recruitment", sub: "Pre-Employment Test" },
      { label: "Onboarding",               module: "Recruitment", sub: "Onboarding" },
      { label: "Work Tool Requisitions",   module: "Requisition", sub: "Work Tools" },
      { label: "Cash Requisitions",        module: "Requisition", sub: "Cash Requisitions" },
    ] },
  { id: "talent", label: "Develop Talent", icon: Target, color: "#0D9488", bg: "#F0FDFA",
    description: "Performance cycles, learning programs, and career progression",
    tasks: [
      { label: "Performance Assessment",   module: "Performance",           sub: "Assessment Cycle" },
      { label: "Set Goals",                module: "Performance",           sub: "Goals" },
      { label: "KPI Library",              module: "Performance",           sub: "KPI Library" },
      { label: "Training Programs",        module: "Learning & Development", sub: "Trainings" },
      { label: "Training Budget",          module: "Learning & Development", sub: "Budget & Expenditure" },
      { label: "E-Learning Courses",       module: "E-Learning",            sub: "Organization Courses" },
      { label: "Learning Paths",           module: "E-Learning",            sub: "Learning Paths" },
      { label: "Career Development",       module: "Talent Management",     sub: "Career Development" },
      { label: "Succession Planning",      module: "Talent Management",     sub: "Succession Planning" },
    ] },
  { id: "culture", label: "Culture & Wellbeing", icon: Heart, color: "#D62196", bg: "#FDF2F9",
    description: "Volunteering, health, safety, and employee engagement",
    tasks: [
      { label: "Volunteer Events",         module: "Volunteer",               sub: "Volunteering Event" },
      { label: "Volunteer Dashboard",      module: "Volunteer",               sub: "Dashboard" },
      { label: "Buy Health Plan",          module: "Health",                  sub: "Buy a Health Plan" },
      { label: "Safety Incident Reports",  module: "Safety Incident Reports", sub: "Reports" },
      { label: "Grievance Cases",          module: "Grievance & Disciplinary",sub: "Case" },
      { label: "Query & Response",         module: "Grievance & Disciplinary",sub: "Query & Response" },
    ] },
  { id: "comms", label: "Communication", icon: MessageSquare, color: "#D97706", bg: "#FFFBEB",
    description: "Announcements, internal chat, meetings, and company events",
    tasks: [
      { label: "Chats & Announcements",    module: "Chats & Announcements", sub: null },
      { label: "Company Events",           module: "Events",                sub: null },
      { label: "Schedule Meetings",        module: "Meetings",              sub: null },
    ] },
  { id: "analytics", label: "Reports & Analytics", icon: BarChart2, color: "#9333EA", bg: "#FAF5FF",
    description: "HR analytics across performance, payroll, recruitment, and workforce",
    tasks: [
      { label: "Performance Reports",      module: "Reports", sub: "Performance Report" },
      { label: "Recruitment Reports",      module: "Reports", sub: "Recruitment Report" },
      { label: "Payroll Reports",          module: "Reports", sub: "Payroll Report" },
      { label: "Employee Reports",         module: "Reports", sub: "Employee Report" },
      { label: "Compensation KPI",         module: "Reports", sub: "Compensation KPI" },
      { label: "Culture KPI",              module: "Reports", sub: "Culture KPI" },
      { label: "Employment KPI",           module: "Reports", sub: "Employment KPI" },
    ] },
  { id: "ops", label: "Operations", icon: Briefcase, color: "#475569", bg: "#F8FAFC",
    description: "Projects, pending approvals, payments, and exit processes",
    tasks: [
      { label: "Projects",                 module: "Projects",           sub: null },
      { label: "Pending Approvals",        module: "Pending Approvals",  sub: null },
      { label: "Process Payments",         module: "Payments",           sub: null },
      { label: "Exit Terminations",        module: "Exit Management",    sub: "Terminations" },
      { label: "Exit Requests",            module: "Exit Management",    sub: "Requests" },
      { label: "Job Roles & Competency",   module: "Job Roles & Competency", sub: null },
    ] },
  { id: "admin", label: "Administration", icon: Settings, color: "#5E5873", bg: "#F8F7FA",
    description: "System settings, roles, permissions, integrations, and audit logs",
    tasks: [
      { label: "Approval Workflows",       module: "Settings", sub: "Approval Workflow" },
      { label: "Roles & Permissions",      module: "Settings", sub: "Roles and Permissions" },
      { label: "Admin Users",              module: "Settings", sub: "Admin Users" },
      { label: "Integrations",             module: "Settings", sub: "Integrations" },
      { label: "Custom Fields",            module: "Settings", sub: "Custom Fields" },
      { label: "Activity Logs",            module: "Settings", sub: "Activity Logs" },
      { label: "Document Management",      module: "Document Management System", sub: "Documents" },
    ] },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getCat(id: string): Category { return CATEGORIES.find(c => c.id === id) ?? CATEGORIES[0]; }
function getMod(id: string): Module | undefined { return MODULES.find(m => m.id === id); }
function findModByLabel(label: string): Module | undefined { return MODULES.find(m => m.label === label); }

// ─── Destination view (shared placeholder when submodule is selected) ─────────

function DestinationView({ moduleId, submodule, onBack }: { moduleId: string; submodule: string; onBack: () => void }) {
  const mod = getMod(moduleId) ?? MODULES[0];
  const Icon = mod.icon;
  const cat = getCat(mod.category);
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center" style={{ background: "#FAFAF9" }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: cat.bg }}>
        <Icon size={28} style={{ color: cat.color }} />
      </div>
      <div className="text-xs font-medium uppercase tracking-widest mb-1" style={{ color: cat.color }}>{mod.label}</div>
      <h2 className="text-2xl font-semibold mb-2" style={{ color: "#440F7C" }}>{submodule}</h2>
      <p className="text-sm max-w-xs mb-6" style={{ color: "#5E5873" }}>
        This is the <strong>{submodule}</strong> section within <strong>{mod.label}</strong>.
        In production, the full feature page renders here.
      </p>
      <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-6">
        {["Overview", "List", "Settings"].map(t => (
          <div key={t} className="rounded-xl p-3 border border-border text-xs" style={{ background: "white", color: "#5E5873" }}>{t}</div>
        ))}
      </div>
      <button onClick={onBack} className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg border border-border hover:bg-gray-50 transition-colors" style={{ color: "#440F7C" }}>
        <ArrowLeft size={14} /> Back
      </button>
    </div>
  );
}

// ─── Design navigator (top strip shared by all 8 designs) ────────────────────

const DESIGN_META = [
  { id: "d01", label: "Structured Vertical Nav",  short: "01" },
  { id: "d02", label: "Module Hub",               short: "02" },
  { id: "d03", label: "Mega Menu Navigation",     short: "03" },
  { id: "d04", label: "Two-Level Navigation",     short: "04" },
  { id: "d05", label: "Command Navigation",       short: "05" },
  { id: "d06", label: "Progressive Disclosure",   short: "06" },
  { id: "d07", label: "Task-Based Navigation",    short: "07" },
  { id: "d08", label: "Hybrid Navigation",        short: "08" },
];

function DesignNav({ current, onBack, onNavigate }: { current: string; onBack: () => void; onNavigate: (id: IAView) => void }) {
  const idx = DESIGN_META.findIndex(d => d.id === current);
  const meta = DESIGN_META[idx];
  const prev = DESIGN_META[idx - 1];
  const next = DESIGN_META[idx + 1];
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border shrink-0" style={{ background: "white" }}>
      <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition-colors" style={{ color: "#440F7C" }}>
        <ArrowLeft size={13} /> Information Architecture
      </button>
      <div className="flex-1" />
      <button onClick={() => prev && onNavigate(prev.id as IAView)} disabled={!prev}
        className="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" style={{ color: "#5E5873" }}>
        <ArrowLeft size={12} /> Prev
      </button>
      <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "#F3EFF9", color: "#440F7C" }}>
        {meta?.short} — {meta?.label}
      </span>
      <button onClick={() => next && onNavigate(next.id as IAView)} disabled={!next}
        className="flex items-center gap-1 text-xs px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" style={{ color: "#5E5873" }}>
        Next <ArrowRight size={12} />
      </button>
    </div>
  );
}

// ─── SVG Thumbnails ───────────────────────────────────────────────────────────

function T01() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="0" y="0" width="72" height="140" fill="#F3EFF9" />
      <rect x="6" y="10" width="60" height="6" rx="2" fill="#440F7C" opacity="0.25" />
      <rect x="6" y="22" width="48" height="5" rx="2" fill="#440F7C" />
      <rect x="14" y="31" width="44" height="4" rx="1.5" fill="#D62196" />
      <rect x="14" y="38" width="42" height="3" rx="1.5" fill="#5E5873" opacity="0.4" />
      <rect x="14" y="44" width="40" height="3" rx="1.5" fill="#5E5873" opacity="0.4" />
      <rect x="14" y="50" width="38" height="3" rx="1.5" fill="#5E5873" opacity="0.4" />
      <rect x="6" y="60" width="60" height="6" rx="2" fill="#440F7C" opacity="0.2" />
      <rect x="6" y="71" width="40" height="4" rx="2" fill="#5E5873" opacity="0.35" />
      <rect x="6" y="79" width="44" height="4" rx="2" fill="#5E5873" opacity="0.35" />
      <rect x="6" y="91" width="60" height="6" rx="2" fill="#440F7C" opacity="0.2" />
      <rect x="80" y="10" width="90" height="7" rx="2.5" fill="#440F7C" opacity="0.8" />
      <rect x="80" y="24" width="150" height="4" rx="2" fill="#5E5873" opacity="0.25" />
      <rect x="80" y="31" width="130" height="4" rx="2" fill="#5E5873" opacity="0.25" />
      <rect x="80" y="44" width="150" height="52" rx="6" fill="#F3EFF9" />
      <rect x="88" y="52" width="60" height="5" rx="2" fill="#440F7C" opacity="0.5" />
      <rect x="88" y="62" width="120" height="3" rx="1.5" fill="#5E5873" opacity="0.3" />
      <rect x="88" y="68" width="100" height="3" rx="1.5" fill="#5E5873" opacity="0.3" />
    </svg>
  );
}

function T02() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="0" y="0" width="240" height="28" fill="white" />
      <rect x="6" y="8" width="36" height="12" rx="6" fill="#440F7C" />
      <rect x="46" y="8" width="36" height="12" rx="6" fill="#F3EFF9" />
      <rect x="86" y="8" width="36" height="12" rx="6" fill="#F3EFF9" />
      <rect x="126" y="8" width="36" height="12" rx="6" fill="#F3EFF9" />
      {[0,1,2,3].map(i => (
        <g key={i}>
          <rect x={6+i*57} y="36" width="52" height="44" rx="8" fill="white" stroke="#E5E7EB" strokeWidth="1" />
          <rect x={18+i*57} y="46" width="28" height="5" rx="2" fill="#440F7C" opacity={0.6} />
          <rect x={14+i*57} y="55" width="36" height="3" rx="1.5" fill="#5E5873" opacity="0.35" />
          <rect x={14+i*57} y="61" width="30" height="3" rx="1.5" fill="#D62196" opacity="0.5" />
        </g>
      ))}
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x={6+i*57} y="88" width="52" height="44" rx="8" fill="white" stroke="#E5E7EB" strokeWidth="1" />
          <rect x={18+i*57} y="98" width="28" height="5" rx="2" fill="#440F7C" opacity="0.5" />
          <rect x={14+i*57} y="107" width="36" height="3" rx="1.5" fill="#5E5873" opacity="0.3" />
        </g>
      ))}
    </svg>
  );
}

function T03() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="0" y="0" width="240" height="26" fill="white" />
      {["People","Time","Recruit","Talent","Ops"].map((t,i) => (
        <text key={t} x={8+i*46} y="17" fontSize="7" fill={i===0?"#440F7C":"#5E5873"} fontWeight={i===0?"700":"400"}>{t}</text>
      ))}
      <rect x="0" y="26" width="240" height="86" fill="white" stroke="#E5E7EB" strokeWidth="1" />
      <rect x="6" y="32" width="100" height="7" rx="2" fill="#440F7C" opacity="0.7" />
      <rect x="6" y="44" width="80" height="5" rx="2" fill="#440F7C" opacity="0.3" />
      <rect x="6" y="55" width="70" height="4" rx="1.5" fill="#5E5873" opacity="0.3" />
      <rect x="6" y="62" width="65" height="4" rx="1.5" fill="#5E5873" opacity="0.3" />
      <rect x="6" y="69" width="72" height="4" rx="1.5" fill="#D62196" opacity="0.5" />
      <rect x="124" y="44" width="80" height="5" rx="2" fill="#440F7C" opacity="0.3" />
      <rect x="124" y="55" width="60" height="4" rx="1.5" fill="#5E5873" opacity="0.3" />
      <rect x="124" y="62" width="70" height="4" rx="1.5" fill="#5E5873" opacity="0.3" />
    </svg>
  );
}

function T04() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="0" y="0" width="240" height="24" fill="#440F7C" />
      {["People","Time","Recruit","Talent","Ops","Comms"].map((t,i) => (
        <text key={t} x={6+i*38} y="15" fontSize="6.5" fill={i===0?"white":"rgba(255,255,255,0.6)"} fontWeight={i===0?"700":"400"}>{t}</text>
      ))}
      <rect x="0" y="24" width="72" height="116" fill="white" />
      <rect x="6" y="32" width="60" height="5" rx="2" fill="#440F7C" opacity="0.8" />
      <rect x="6" y="41" width="48" height="4" rx="2" fill="#5E5873" opacity="0.4" />
      <rect x="6" y="49" width="52" height="4" rx="2" fill="#D62196" opacity="0.6" />
      <rect x="6" y="57" width="44" height="4" rx="2" fill="#5E5873" opacity="0.3" />
      <rect x="6" y="65" width="50" height="4" rx="2" fill="#5E5873" opacity="0.3" />
      <rect x="80" y="28" width="90" height="7" rx="3" fill="#440F7C" opacity="0.7" />
      <rect x="80" y="42" width="150" height="60" rx="6" fill="#F3EFF9" />
    </svg>
  );
}

function T05() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="16" y="14" width="208" height="20" rx="10" fill="white" stroke="#440F7C" strokeWidth="1.5" />
      <circle cx="30" cy="24" r="5" fill="none" stroke="#440F7C" strokeWidth="1.5" />
      <text x="42" y="27" fontSize="7" fill="#5E5873" opacity="0.6">Search modules and submodules...</text>
      <text x="16" y="50" fontSize="6" fill="#5E5873" opacity="0.6">RECENT</text>
      <rect x="16" y="54" width="200" height="14" rx="4" fill="white" />
      <text x="24" y="64" fontSize="7" fill="#440F7C">Employee → All Employees</text>
      <rect x="16" y="70" width="200" height="14" rx="4" fill="white" />
      <text x="24" y="80" fontSize="7" fill="#440F7C">Recruitment → Interviews</text>
      <text x="16" y="98" fontSize="6" fill="#5E5873" opacity="0.6">ALL MODULES</text>
      {[0,1,2,3].map(i => <rect key={i} x={16+i*52} y="102" width="46" height="28" rx="5" fill="white" stroke="#E5E7EB" strokeWidth="1" />)}
      {[0,1,2,3].map(i => <rect key={i} x={26+i*52} y="112" width="28" height="4" rx="2" fill="#440F7C" opacity="0.4" />)}
    </svg>
  );
}

function T06() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      {[
        { y: 8,   label: "▶  PEOPLE & WORKFORCE",      open: false },
        { y: 26,  label: "▼  TIME & ATTENDANCE",        open: true  },
        { y: 44,  label: "    ▶  Attendance",           open: false },
        { y: 56,  label: "    ▼  Leave",                open: true  },
        { y: 68,  label: "         · Leave Application",open: false },
        { y: 78,  label: "         · Setup",            open: false },
        { y: 90,  label: "    ▶  Time Tracker",         open: false },
        { y: 104, label: "▶  RECRUITMENT",              open: false },
        { y: 120, label: "▶  TALENT & LEARNING",        open: false },
      ].map((row, i) => (
        <text key={i} x="16" y={row.y+12} fontSize="7.5"
          fill={i===4?"#D62196":row.open?"#440F7C":"#5E5873"}
          fontWeight={row.open && !row.label.startsWith("    ")?"700":"400"}>
          {row.label}
        </text>
      ))}
      <rect x="112" y="66" width="110" height="14" rx="3" fill="#FDF2F9" />
    </svg>
  );
}

function T07() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      {[
        { x: 6,   y: 8,  label: "Manage People",     color: "#7C3AED", bg: "#F5F3FF" },
        { x: 86,  y: 8,  label: "Time & Leave",       color: "#0369A1", bg: "#EFF6FF" },
        { x: 166, y: 8,  label: "Recruit & Hire",    color: "#059669", bg: "#ECFDF5" },
        { x: 6,   y: 78, label: "Develop Talent",    color: "#0D9488", bg: "#F0FDFA" },
        { x: 86,  y: 78, label: "Reports",           color: "#9333EA", bg: "#FAF5FF" },
        { x: 166, y: 78, label: "Administration",    color: "#5E5873", bg: "#F8F7FA" },
      ].map((card, i) => (
        <g key={i}>
          <rect x={card.x} y={card.y} width="74" height="62" rx="8" fill={card.bg} />
          <rect x={card.x+6} y={card.y+10} width="50" height="5" rx="2" fill={card.color} />
          {[20,28,36,44].map((dy, j) => <rect key={j} x={card.x+6} y={card.y+dy} width={[62,55,58,48][j]} height="3" rx="1.5" fill={card.color} opacity="0.3" />)}
        </g>
      ))}
    </svg>
  );
}

function T08() {
  return (
    <svg viewBox="0 0 240 140" className="w-full h-full">
      <rect width="240" height="140" fill="#FAFAF9" />
      <rect x="0" y="0" width="240" height="22" fill="white" />
      <rect x="8" y="6" width="160" height="11" rx="5.5" fill="#F3EFF9" />
      <circle cx="20" cy="11" r="4" fill="none" stroke="#440F7C" strokeWidth="1.2" />
      <text x="30" y="14" fontSize="6.5" fill="#5E5873" opacity="0.6">Search...</text>
      <rect x="0" y="22" width="44" height="118" fill="#440F7C" />
      {[0,1,2,3,4,5].map(i => (
        <rect key={i} x="10" y={32+i*17} width="24" height="12" rx="4" fill={i===1?"#D62196":"rgba(255,255,255,0.12)"} />
      ))}
      <rect x="48" y="22" width="84" height="118" fill="white" />
      <rect x="54" y="30" width="70" height="6" rx="2" fill="#440F7C" opacity="0.7" />
      <rect x="54" y="42" width="60" height="4" rx="2" fill="#5E5873" opacity="0.4" />
      <rect x="54" y="50" width="68" height="4" rx="2" fill="#D62196" opacity="0.6" />
      <rect x="54" y="58" width="55" height="4" rx="2" fill="#5E5873" opacity="0.3" />
      <rect x="54" y="66" width="64" height="4" rx="2" fill="#5E5873" opacity="0.3" />
      <rect x="136" y="22" width="104" height="118" fill="#FAFAF9" />
      <rect x="144" y="30" width="80" height="7" rx="3" fill="#440F7C" opacity="0.6" />
      <rect x="144" y="44" width="90" height="48" rx="6" fill="#F3EFF9" />
    </svg>
  );
}

// ─── IA Overview (8-card landing) ────────────────────────────────────────────

const DESIGNS = [
  { id: "d01", no: "01", label: "Structured Vertical Nav",  desc: "Classic collapsible sidebar organized into category groups. Modules expand to show submodules in a familiar, muscle-memory-friendly hierarchy.", Thumb: T01 },
  { id: "d02", no: "02", label: "Module Hub",               desc: "App Launcher selects a module; you land on a hub page showing all submodules as visual cards. High discoverability for less frequent tasks.", Thumb: T02 },
  { id: "d03", no: "03", label: "Mega Menu Navigation",     desc: "Horizontal top nav with categories. Clicking opens a full-width panel exposing all modules and their top submodules at once.", Thumb: T03 },
  { id: "d04", no: "04", label: "Two-Level Navigation",     desc: "A global purple category bar at the top; the sidebar reacts by showing only the modules and submodules relevant to that category.", Thumb: T04 },
  { id: "d05", no: "05", label: "Command Navigation",       desc: "Search-first: a prominent command bar searches across all 30 modules and 114 submodules instantly. Pinned favourites and recent items below.", Thumb: T05 },
  { id: "d06", no: "06", label: "Progressive Disclosure",   desc: "Three-level accordion — category → module → submodule. Nothing is hidden; everything is reachable. Reduces overload by revealing depth on demand.", Thumb: T06 },
  { id: "d07", no: "07", label: "Task-Based Navigation",    desc: "Navigation organized by what the user wants to accomplish. 'Recruit & Hire', 'Develop Talent', 'Manage People' — not by module name.", Thumb: T07 },
  { id: "d08", no: "08", label: "Hybrid Navigation",        desc: "Icon rail + contextual panel + top search. The rail switches module context; the panel shows submodules. Pin anything to Quick Access.", Thumb: T08 },
];

function IAOverview({ onSelect }: { onSelect: (id: IAView) => void }) {
  const totalSubs = MODULES.reduce((n, m) => n + m.submodules.length, 0);
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-6 pt-8 pb-6" style={{ background: "linear-gradient(135deg, #440F7C 0%, #2D0B52 100%)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <Layers size={14} className="text-white opacity-50" />
            <span className="text-xs text-white opacity-50 font-medium uppercase tracking-widest">IA Exploration</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Information Architecture</h1>
          <p className="text-white opacity-70 text-sm max-w-lg">
            Eight genuinely different approaches to organizing and navigating NotchHR.
            All designs use the same real content — compare the patterns, not the data.
          </p>
          <div className="flex flex-wrap gap-8 mt-6">
            {[{ n: MODULES.length, l: "Modules" }, { n: totalSubs, l: "Submodules" }, { n: CATEGORIES.length, l: "Categories" }, { n: 29, l: "Approval Workflows" }].map(s => (
              <div key={s.l}>
                <div className="text-2xl font-bold text-white">{s.n}</div>
                <div className="text-xs text-white opacity-50">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {DESIGNS.map(d => {
            const { Thumb } = d;
            return (
              <div key={d.id} className="rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-shadow" style={{ background: "white" }}>
                <div className="h-36 overflow-hidden" style={{ background: "#F8F7FA" }}>
                  <Thumb />
                </div>
                <div className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-3xl font-black leading-none mt-0.5 shrink-0" style={{ color: "#F3EFF9", WebkitTextStroke: "1.5px #440F7C" }}>{d.no}</span>
                    <div>
                      <h3 className="font-semibold text-sm" style={{ color: "#1A1A2E" }}>{d.label}</h3>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: "#5E5873" }}>{d.desc}</p>
                    </div>
                  </div>
                  <button onClick={() => onSelect(d.id as IAView)}
                    className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
                    style={{ background: "#440F7C", color: "white" }}>
                    View Design <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D01 — Structured Vertical Navigation
// ═══════════════════════════════════════════════════════════════════════════════

function D01({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [expCats, setExpCats] = useState<Set<string>>(new Set(["people", "time"]));
  const [expMods, setExpMods] = useState<Set<string>>(new Set(["employee"]));
  const [activeModId, setActiveModId] = useState("employee");
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleCat = (id: string) => setExpCats(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleMod = (id: string) => setExpMods(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const activeMod = getMod(activeModId);

  const Sidebar = () => (
    <div className="overflow-y-auto h-full">
      <div className="px-3 pt-4 pb-2">
        <div className="relative">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" style={{ color: "#440F7C" }} />
          <input className="w-full text-xs rounded-lg pl-8 pr-3 py-2 border border-border outline-none" style={{ background: "#F8F7FA" }} placeholder="Search..." />
        </div>
      </div>
      {CATEGORIES.map(cat => {
        const mods = MODULES.filter(m => m.category === cat.id);
        if (!mods.length) return null;
        const expanded = expCats.has(cat.id);
        const CatIcon = cat.icon;
        return (
          <div key={cat.id} className="mt-1">
            <button onClick={() => toggleCat(cat.id)}
              className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-widest hover:bg-gray-50 transition-colors"
              style={{ color: "#5E5873" }}>
              <CatIcon size={11} /><span className="flex-1 text-left">{cat.label}</span>
              <ChevronDown size={11} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
            {expanded && mods.map(mod => {
              const ModIcon = mod.icon;
              const isActive = mod.id === activeModId;
              const isExpanded = expMods.has(mod.id);
              return (
                <div key={mod.id}>
                  <button
                    onClick={() => { setActiveModId(mod.id); setDestination(null); if (mod.submodules.length) toggleMod(mod.id); setSidebarOpen(false); }}
                    className="w-full flex items-center gap-2 pl-8 pr-3 py-2 text-xs transition-colors hover:bg-purple-50 mx-1 rounded-lg"
                    style={{ color: isActive ? "#440F7C" : "#5E5873", fontWeight: isActive ? 600 : 400, background: isActive && !destination ? "#F3EFF9" : "transparent" }}>
                    <ModIcon size={13} /><span className="flex-1 text-left">{mod.label}</span>
                    {mod.submodules.length > 0 && <ChevronRight size={11} className={`transition-transform ${isExpanded ? "rotate-90" : ""}`} />}
                  </button>
                  {isExpanded && mod.submodules.map(sub => {
                    const isSub = destination?.sub === sub.label && destination?.moduleId === mod.id;
                    return (
                      <button key={sub.id}
                        onClick={() => { setActiveModId(mod.id); setDestination({ moduleId: mod.id, sub: sub.label }); setSidebarOpen(false); }}
                        className="w-full text-left pl-14 pr-3 py-1.5 text-xs transition-colors hover:bg-purple-50 mx-1 rounded-lg"
                        style={{ color: isSub ? "#D62196" : "#5E5873", fontWeight: isSub ? 600 : 400, background: isSub ? "#FDF2F9" : "transparent" }}>
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d01" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex flex-1 overflow-hidden">
        <button className="lg:hidden fixed bottom-4 left-4 z-30 w-12 h-12 rounded-full shadow-lg flex items-center justify-center" style={{ background: "#440F7C" }} onClick={() => setSidebarOpen(o => !o)}>
          <Menu size={20} className="text-white" />
        </button>
        <aside className="hidden lg:flex flex-col border-r border-border shrink-0 overflow-hidden" style={{ width: 248, background: "white" }}>
          <Sidebar />
        </aside>
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-20 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <aside className="relative z-10 flex flex-col border-r border-border overflow-hidden" style={{ width: 260, background: "white" }}>
              <Sidebar />
            </aside>
          </div>
        )}
        {destination ? (
          <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
        ) : (
          <main className="flex-1 overflow-y-auto p-6">
            {activeMod ? (
              <>
                <div className="flex items-center gap-2 mb-1 text-xs" style={{ color: "#5E5873" }}>
                  <span>{getCat(activeMod.category).label}</span>
                  <ChevronRight size={12} />
                  <span style={{ color: "#440F7C", fontWeight: 600 }}>{activeMod.label}</span>
                </div>
                <h2 className="text-xl font-bold mb-1" style={{ color: "#1A1A2E" }}>{activeMod.label}</h2>
                <p className="text-sm mb-6" style={{ color: "#5E5873" }}>{activeMod.description}</p>
                {activeMod.submodules.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeMod.submodules.map(sub => (
                      <button key={sub.id} onClick={() => setDestination({ moduleId: activeMod.id, sub: sub.label })}
                        className="text-left p-4 rounded-xl border border-border hover:border-purple-300 hover:bg-purple-50 transition-all"
                        style={{ background: "white" }}>
                        <div className="text-sm font-medium" style={{ color: "#440F7C" }}>{sub.label}</div>
                        {sub.children && <div className="text-xs mt-1" style={{ color: "#5E5873" }}>{sub.children.length} workflows</div>}
                      </button>
                    ))}
                  </div>
                ) : (
                  <button onClick={() => setDestination({ moduleId: activeMod.id, sub: activeMod.label })}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium" style={{ background: "#440F7C", color: "white" }}>
                    Open {activeMod.label}
                  </button>
                )}
              </>
            ) : <div className="flex items-center justify-center h-full text-sm" style={{ color: "#5E5873" }}>Select a module from the sidebar</div>}
          </main>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D02 — Module Hub
// ═══════════════════════════════════════════════════════════════════════════════

function D02({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [activeModId, setActiveModId] = useState<string | null>(null);
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);

  const filtered = activeCat ? MODULES.filter(m => m.category === activeCat) : MODULES;
  const activeMod = activeModId ? getMod(activeModId) : null;

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d02" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d02" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex-1 overflow-y-auto">
        {activeMod ? (
          <div className="max-w-4xl mx-auto p-6">
            <button onClick={() => setActiveModId(null)} className="flex items-center gap-1.5 text-xs font-medium mb-4 hover:opacity-70 transition-opacity" style={{ color: "#440F7C" }}>
              <ArrowLeft size={13} /> All Modules
            </button>
            {(() => { const cat = getCat(activeMod.category); const Icon = activeMod.icon; return (
              <div className="flex items-center gap-4 p-5 rounded-2xl mb-6" style={{ background: cat.bg }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: cat.color }}>
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <div className="text-xs font-medium uppercase tracking-widest mb-0.5" style={{ color: cat.color }}>{cat.label}</div>
                  <h2 className="text-xl font-bold" style={{ color: "#1A1A2E" }}>{activeMod.label}</h2>
                  <p className="text-sm" style={{ color: "#5E5873" }}>{activeMod.description}</p>
                </div>
              </div>
            ); })()}
            {activeMod.submodules.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeMod.submodules.map(sub => (
                  <button key={sub.id} onClick={() => setDestination({ moduleId: activeMod.id, sub: sub.label })}
                    className="text-left p-4 rounded-xl border border-border hover:shadow-sm hover:border-purple-200 transition-all group"
                    style={{ background: "white" }}>
                    <div className="text-sm font-semibold mb-1" style={{ color: "#440F7C" }}>{sub.label}</div>
                    {sub.children && <div className="text-xs px-2 py-0.5 rounded-full inline-block mb-2" style={{ background: "#F3EFF9", color: "#440F7C" }}>{sub.children.length} workflows</div>}
                    <div className="flex items-center gap-1 text-xs font-medium" style={{ color: "#D62196" }}>Open <ArrowRight size={10} /></div>
                  </button>
                ))}
              </div>
            ) : (
              <button onClick={() => setDestination({ moduleId: activeMod.id, sub: activeMod.label })}
                className="px-5 py-2.5 rounded-xl text-sm font-medium" style={{ background: "#440F7C", color: "white" }}>
                Open {activeMod.label}
              </button>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-lg font-bold mb-1" style={{ color: "#1A1A2E" }}>NotchHR Modules</h2>
            <p className="text-sm mb-4" style={{ color: "#5E5873" }}>Select a module to explore its sections and submodules.</p>
            <div className="flex flex-wrap gap-2 mb-5">
              <button onClick={() => setActiveCat(null)}
                className="text-xs px-3 py-1.5 rounded-full font-medium transition-colors"
                style={{ background: activeCat === null ? "#440F7C" : "#F3EFF9", color: activeCat === null ? "white" : "#440F7C" }}>
                All ({MODULES.length})
              </button>
              {CATEGORIES.map(cat => {
                const count = MODULES.filter(m => m.category === cat.id).length;
                if (!count) return null;
                return (
                  <button key={cat.id} onClick={() => setActiveCat(cat.id === activeCat ? null : cat.id)}
                    className="text-xs px-3 py-1.5 rounded-full font-medium transition-colors"
                    style={{ background: activeCat === cat.id ? cat.color : cat.bg, color: activeCat === cat.id ? "white" : cat.color }}>
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filtered.map(mod => {
                const cat = getCat(mod.category);
                const Icon = mod.icon;
                return (
                  <button key={mod.id} onClick={() => setActiveModId(mod.id)}
                    className="text-left p-4 rounded-xl border border-border hover:shadow-md hover:border-purple-200 transition-all group"
                    style={{ background: "white" }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: cat.bg }}>
                      <Icon size={18} style={{ color: cat.color }} />
                    </div>
                    <div className="text-sm font-semibold mb-0.5" style={{ color: "#1A1A2E" }}>{mod.label}</div>
                    <div className="text-xs" style={{ color: "#5E5873" }}>{mod.submodules.length > 0 ? `${mod.submodules.length} sections` : "Direct access"}</div>
                    <div className="flex items-center gap-1 mt-2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#D62196" }}>
                      Explore <ArrowRight size={10} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D03 — Mega Menu Navigation
// ═══════════════════════════════════════════════════════════════════════════════

function D03({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (megaRef.current && !megaRef.current.contains(e.target as Node)) setActiveCat(null); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const catsWithMods = CATEGORIES.filter(cat => MODULES.some(m => m.category === cat.id));
  const catMods = activeCat ? MODULES.filter(m => m.category === activeCat) : [];

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d03" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d03" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop top nav */}
        <div className="hidden md:block relative z-10 border-b border-border shrink-0" ref={megaRef} style={{ background: "white" }}>
          <div className="flex items-center px-4 h-12 gap-1">
            <span className="text-sm font-bold mr-4" style={{ color: "#440F7C" }}>NotchHR</span>
            {catsWithMods.map(cat => {
              const Icon = cat.icon;
              const isActive = activeCat === cat.id;
              return (
                <button key={cat.id}
                  onClick={() => setActiveCat(cat.id === activeCat ? null : cat.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-purple-50"
                  style={{ color: isActive ? "#440F7C" : "#5E5873", background: isActive ? "#F3EFF9" : "transparent" }}>
                  <Icon size={12} />{cat.label}
                  <ChevronDown size={10} className={`transition-transform ${isActive ? "rotate-180" : ""}`} />
                </button>
              );
            })}
          </div>
          {activeCat && catMods.length > 0 && (
            <div className="absolute left-0 right-0 border-t border-border shadow-2xl z-20" style={{ background: "white", top: "100%" }}>
              <div className="max-w-5xl mx-auto p-6">
                <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: getCat(activeCat).color }}>{getCat(activeCat).label}</div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {catMods.map(mod => {
                    const Icon = mod.icon;
                    const cat = getCat(mod.category);
                    return (
                      <div key={mod.id} className="rounded-xl p-3 border border-border" style={{ background: "#FAFAF9" }}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: cat.bg }}>
                            <Icon size={14} style={{ color: cat.color }} />
                          </div>
                          <span className="text-xs font-semibold" style={{ color: "#1A1A2E" }}>{mod.label}</span>
                        </div>
                        {mod.submodules.slice(0, 4).map(sub => (
                          <button key={sub.id} onClick={() => { setDestination({ moduleId: mod.id, sub: sub.label }); setActiveCat(null); }}
                            className="block w-full text-left text-xs py-0.5 hover:text-pink-600 transition-colors" style={{ color: "#5E5873" }}>
                            {sub.label}
                          </button>
                        ))}
                        {mod.submodules.length > 4 && (
                          <button onClick={() => { setDestination({ moduleId: mod.id, sub: mod.submodules[0].label }); setActiveCat(null); }}
                            className="text-xs mt-1 font-medium" style={{ color: "#D62196" }}>
                            +{mod.submodules.length - 4} more →
                          </button>
                        )}
                        {mod.submodules.length === 0 && (
                          <button onClick={() => { setDestination({ moduleId: mod.id, sub: mod.label }); setActiveCat(null); }}
                            className="text-xs mt-1 font-medium" style={{ color: "#D62196" }}>Open module →</button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Mobile accordion */}
        <div className="md:hidden border-b border-border shrink-0 overflow-y-auto" style={{ maxHeight: 260, background: "white" }}>
          {catsWithMods.map(cat => {
            const Icon = cat.icon;
            const mods = MODULES.filter(m => m.category === cat.id);
            const open = mobileExpanded === cat.id;
            return (
              <div key={cat.id} className="border-b border-border last:border-0">
                <button onClick={() => setMobileExpanded(open ? null : cat.id)}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium" style={{ color: open ? "#440F7C" : "#5E5873" }}>
                  <Icon size={14} /><span className="flex-1 text-left">{cat.label}</span>
                  <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && mods.map(mod => mod.submodules.slice(0, 3).map(sub => (
                  <button key={sub.id} onClick={() => setDestination({ moduleId: mod.id, sub: sub.label })}
                    className="block w-full text-left text-xs px-10 py-1.5 hover:bg-purple-50 transition-colors" style={{ color: "#5E5873" }}>
                    <span className="font-medium" style={{ color: "#440F7C" }}>{mod.label}</span> → {sub.label}
                  </button>
                )))}
              </div>
            );
          })}
        </div>
        <div className="flex-1 flex items-center justify-center p-8" style={{ background: "#FAFAF9" }}>
          <div className="text-center max-w-xs">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "#F3EFF9" }}>
              <Layers size={28} style={{ color: "#440F7C" }} />
            </div>
            <h3 className="text-lg font-semibold mb-2" style={{ color: "#1A1A2E" }}>Mega Menu Navigation</h3>
            <p className="text-sm" style={{ color: "#5E5873" }}>
              Click any category in the top bar to reveal its modules and submodules in a full-width panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D04 — Two-Level Navigation
// ═══════════════════════════════════════════════════════════════════════════════

function D04({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [activeCat, setActiveCat] = useState("people");
  const [activeModId, setActiveModId] = useState<string | null>("employee");
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);

  const catsWithMods = CATEGORIES.filter(cat => MODULES.some(m => m.category === cat.id));
  const catMods = MODULES.filter(m => m.category === activeCat);
  const activeMod = activeModId ? getMod(activeModId) : null;

  const handleCat = (id: string) => { setActiveCat(id); setActiveModId(null); setDestination(null); };

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d04" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d04" onBack={onBack} onNavigate={onNavigate} />
      <div className="border-b border-border shrink-0 overflow-x-auto" style={{ background: "#440F7C" }}>
        <div className="flex items-center px-3 h-10 gap-0.5 min-w-max">
          {catsWithMods.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCat === cat.id;
            return (
              <button key={cat.id} onClick={() => handleCat(cat.id)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
                style={{ color: isActive ? "#440F7C" : "rgba(255,255,255,0.7)", background: isActive ? "white" : "transparent" }}>
                <Icon size={11} />{cat.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-1 overflow-hidden">
        <aside className="border-r border-border shrink-0 overflow-y-auto" style={{ width: 200, background: "white" }}>
          <div className="px-3 pt-3 pb-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: getCat(activeCat).color }}>{getCat(activeCat).label}</div>
          </div>
          {catMods.map(mod => {
            const Icon = mod.icon;
            const isActive = mod.id === activeModId;
            return (
              <div key={mod.id}>
                <button onClick={() => { setActiveModId(mod.id); setDestination(null); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors hover:bg-purple-50"
                  style={{ color: isActive ? "#440F7C" : "#5E5873", fontWeight: isActive ? 600 : 400, background: isActive ? "#F3EFF9" : "transparent" }}>
                  <Icon size={13} /><span className="flex-1 text-left">{mod.label}</span>
                  {mod.submodules.length > 0 && <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "#F3EFF9", color: "#440F7C" }}>{mod.submodules.length}</span>}
                </button>
                {isActive && mod.submodules.map(sub => (
                  <button key={sub.id} onClick={() => setDestination({ moduleId: mod.id, sub: sub.label })}
                    className="w-full text-left pl-8 pr-3 py-1.5 text-xs transition-colors hover:bg-purple-50 border-b border-border last:border-0"
                    style={{ color: "#5E5873" }}>
                    {sub.label}
                  </button>
                ))}
              </div>
            );
          })}
        </aside>
        <main className="flex-1 overflow-y-auto p-6">
          {activeMod ? (
            <>
              <h2 className="text-xl font-bold mb-1" style={{ color: "#1A1A2E" }}>{activeMod.label}</h2>
              <p className="text-sm mb-6" style={{ color: "#5E5873" }}>{activeMod.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeMod.submodules.map(sub => (
                  <button key={sub.id} onClick={() => setDestination({ moduleId: activeMod.id, sub: sub.label })}
                    className="text-left p-3 rounded-xl border border-border hover:border-purple-200 hover:bg-purple-50 transition-all text-xs"
                    style={{ background: "white" }}>
                    <div className="font-medium" style={{ color: "#440F7C" }}>{sub.label}</div>
                    {sub.children && <div className="mt-1" style={{ color: "#5E5873" }}>{sub.children.length} workflows</div>}
                  </button>
                ))}
                {activeMod.submodules.length === 0 && (
                  <button onClick={() => setDestination({ moduleId: activeMod.id, sub: activeMod.label })}
                    className="p-3 rounded-xl border border-border col-span-2 text-xs font-semibold" style={{ color: "#440F7C" }}>
                    Open {activeMod.label} →
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-sm" style={{ color: "#5E5873" }}>Select a module</div>
          )}
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D05 — Command / Search-First Navigation
// ═══════════════════════════════════════════════════════════════════════════════

interface SItem { id: string; label: string; path: string; moduleId: string; type: "module" | "submodule"; }

function D05({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);
  const [pinned] = useState<string[]>(["emp-all", "rec-int", "perf-goals", "tt-real"]);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SItem[]>(() => {
    const items: SItem[] = [];
    MODULES.forEach(m => {
      items.push({ id: m.id, label: m.label, path: m.label, moduleId: m.id, type: "module" });
      m.submodules.forEach(s => items.push({ id: s.id, label: s.label, path: `${m.label} → ${s.label}`, moduleId: m.id, type: "submodule" }));
    });
    return items;
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return allItems.filter(i => i.label.toLowerCase().includes(q) || i.path.toLowerCase().includes(q)).slice(0, 10);
  }, [query, allItems]);

  const pinnedItems = allItems.filter(i => pinned.includes(i.id));
  const recent = allItems.filter(i => i.type === "submodule").slice(0, 5);

  const navigate = (item: SItem) => {
    setDestination(item.type === "module" ? { moduleId: item.moduleId, sub: item.label } : { moduleId: item.moduleId, sub: item.label });
    setQuery("");
  };

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d05" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d05" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex-1 overflow-y-auto" style={{ background: "#FAFAF9" }}>
        <div className="px-6 pt-8 pb-4" style={{ background: "linear-gradient(135deg, #440F7C 0%, #2D0B52 100%)" }}>
          <p className="text-white opacity-60 text-xs mb-3 text-center">Search across {MODULES.length} modules · {MODULES.reduce((n,m)=>n+m.submodules.length,0)} submodules</p>
          <div className="relative max-w-xl mx-auto">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white opacity-60" />
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} autoFocus
              className="w-full rounded-xl pl-11 pr-12 py-3.5 text-sm outline-none shadow-lg"
              style={{ background: "rgba(255,255,255,0.95)", color: "#1A1A2E" }}
              placeholder="Search modules and submodules..." />
            {query && <button onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2"><X size={14} style={{ color: "#5E5873" }} /></button>}
          </div>
          {results.length > 0 && (
            <div className="max-w-xl mx-auto mt-2 rounded-xl overflow-hidden shadow-xl" style={{ background: "white" }}>
              {results.map((item, i) => {
                const mod = getMod(item.moduleId);
                const Icon = mod?.icon ?? LayoutGrid;
                const cat = mod ? getCat(mod.category) : CATEGORIES[0];
                return (
                  <button key={item.id} onClick={() => navigate(item)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-purple-50 transition-colors text-left ${i > 0 ? "border-t border-border" : ""}`}>
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: cat.bg }}>
                      <Icon size={13} style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate" style={{ color: "#1A1A2E" }}>{item.label}</div>
                      {item.type === "submodule" && <div className="text-xs truncate" style={{ color: "#5E5873" }}>{item.path}</div>}
                    </div>
                    {item.type === "submodule" && <span className="text-xs px-2 py-0.5 rounded-full shrink-0" style={{ background: cat.bg, color: cat.color }}>submodule</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">
          {pinnedItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2"><Pin size={12} style={{ color: "#5E5873" }} /><span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#5E5873" }}>Pinned</span></div>
              <div className="flex flex-wrap gap-2">
                {pinnedItems.map(item => {
                  const mod = getMod(item.moduleId);
                  const Icon = mod?.icon ?? LayoutGrid;
                  const cat = mod ? getCat(mod.category) : CATEGORIES[0];
                  return (
                    <button key={item.id} onClick={() => navigate(item)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border hover:shadow-sm transition-all text-xs"
                      style={{ background: "white" }}>
                      <Icon size={12} style={{ color: cat.color }} /><span style={{ color: "#1A1A2E" }}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 mb-2"><Clock size={12} style={{ color: "#5E5873" }} /><span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#5E5873" }}>Recent</span></div>
            <div className="space-y-1">
              {recent.map(item => {
                const mod = getMod(item.moduleId);
                const Icon = mod?.icon ?? LayoutGrid;
                const cat = mod ? getCat(mod.category) : CATEGORIES[0];
                return (
                  <button key={item.id} onClick={() => navigate(item)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white transition-colors text-left text-xs" style={{ color: "#5E5873" }}>
                    <Icon size={13} style={{ color: cat.color }} />
                    <span className="font-medium" style={{ color: "#1A1A2E" }}>{item.label}</span>
                    <span className="opacity-60">{item.path}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#5E5873" }}>All Modules</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MODULES.map(mod => {
                const Icon = mod.icon;
                const cat = getCat(mod.category);
                return (
                  <button key={mod.id} onClick={() => navigate({ id: mod.id, label: mod.label, path: mod.label, moduleId: mod.id, type: "module" })}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border hover:border-purple-200 hover:bg-white transition-all text-left"
                    style={{ background: "#F8F7FA" }}>
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ background: cat.bg }}>
                      <Icon size={12} style={{ color: cat.color }} />
                    </div>
                    <span className="text-xs font-medium truncate" style={{ color: "#1A1A2E" }}>{mod.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D06 — Progressive Disclosure (Three-Level Accordion)
// ═══════════════════════════════════════════════════════════════════════════════

function D06({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [expCats, setExpCats] = useState<Set<string>>(new Set());
  const [expMods, setExpMods] = useState<Set<string>>(new Set());
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);
  const [query, setQuery] = useState("");

  const toggleCat = (id: string) => setExpCats(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleMod = (id: string) => setExpMods(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const catsWithMods = CATEGORIES.filter(cat => MODULES.some(m => m.category === cat.id));

  const getFilteredMods = (catId: string) => {
    const mods = MODULES.filter(m => m.category === catId);
    if (!query.trim()) return mods;
    const q = query.toLowerCase();
    return mods.filter(m => m.label.toLowerCase().includes(q) || m.submodules.some(s => s.label.toLowerCase().includes(q)));
  };

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d06" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d06" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" style={{ color: "#440F7C" }} />
            <input value={query} onChange={e => setQuery(e.target.value)}
              className="w-full text-sm rounded-xl pl-9 pr-4 py-2.5 border border-border outline-none focus:border-purple-400"
              style={{ background: "white" }} placeholder="Filter modules and submodules..." />
            {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X size={13} style={{ color: "#5E5873" }} /></button>}
          </div>
          <div className="flex gap-2 mb-4">
            <button onClick={() => { setExpCats(new Set(CATEGORIES.map(c => c.id))); setExpMods(new Set(MODULES.map(m => m.id))); }}
              className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-gray-50 transition-colors" style={{ color: "#5E5873" }}>Expand all</button>
            <button onClick={() => { setExpCats(new Set()); setExpMods(new Set()); }}
              className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-gray-50 transition-colors" style={{ color: "#5E5873" }}>Collapse all</button>
          </div>
          <div className="space-y-1.5">
            {catsWithMods.map(cat => {
              const mods = getFilteredMods(cat.id);
              if (!mods.length) return null;
              const CatIcon = cat.icon;
              const catOpen = expCats.has(cat.id);
              return (
                <div key={cat.id} className="rounded-xl overflow-hidden border border-border" style={{ background: "white" }}>
                  <button onClick={() => toggleCat(cat.id)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-purple-50"
                    style={{ background: catOpen ? cat.bg : "white" }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: cat.bg }}>
                      <CatIcon size={15} style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm font-semibold" style={{ color: cat.color }}>{cat.label}</div>
                      <div className="text-xs" style={{ color: "#5E5873" }}>{mods.length} modules</div>
                    </div>
                    <ChevronDown size={15} style={{ color: "#5E5873" }} className={`transition-transform ${catOpen ? "rotate-180" : ""}`} />
                  </button>
                  {catOpen && (
                    <div className="border-t border-border">
                      {mods.map((mod, mi) => {
                        const ModIcon = mod.icon;
                        const modOpen = expMods.has(mod.id);
                        const filtered = query.trim()
                          ? mod.submodules.filter(s => s.label.toLowerCase().includes(query.toLowerCase()))
                          : mod.submodules;
                        return (
                          <div key={mod.id} className={mi > 0 ? "border-t border-border" : ""}>
                            <button onClick={() => { if (mod.submodules.length) toggleMod(mod.id); else setDestination({ moduleId: mod.id, sub: mod.label }); }}
                              className="w-full flex items-center gap-3 px-6 py-2.5 hover:bg-purple-50 transition-colors">
                              <ModIcon size={13} style={{ color: cat.color }} />
                              <span className="flex-1 text-left text-sm font-medium" style={{ color: "#1A1A2E" }}>{mod.label}</span>
                              {mod.submodules.length > 0 ? (
                                <>
                                  <span className="text-xs px-1.5 py-0.5 rounded-full mr-1" style={{ background: cat.bg, color: cat.color }}>{mod.submodules.length}</span>
                                  <ChevronRight size={13} style={{ color: "#5E5873" }} className={`transition-transform ${modOpen ? "rotate-90" : ""}`} />
                                </>
                              ) : <ArrowRight size={12} style={{ color: "#D62196" }} />}
                            </button>
                            {modOpen && filtered.map(sub => (
                              <button key={sub.id}
                                onClick={() => setDestination({ moduleId: mod.id, sub: sub.label })}
                                className="w-full flex items-center gap-2 pl-14 pr-6 py-2 hover:bg-pink-50 transition-colors border-t border-border">
                                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#CBD5E1" }} />
                                <span className="flex-1 text-left text-xs" style={{ color: "#5E5873" }}>{sub.label}</span>
                                {sub.children && <span className="text-xs" style={{ color: "#9CA3AF" }}>{sub.children.length} items</span>}
                              </button>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D07 — Task-Based Navigation
// ═══════════════════════════════════════════════════════════════════════════════

function D07({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);

  const group = activeGroup ? TASK_GROUPS.find(g => g.id === activeGroup) : null;

  const handleTask = (task: TaskItem) => {
    const mod = findModByLabel(task.module);
    if (!mod) return;
    setDestination({ moduleId: mod.id, sub: task.sub ?? task.module });
  };

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d07" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d07" onBack={onBack} onNavigate={onNavigate} />
      <div className="flex-1 overflow-y-auto" style={{ background: "#FAFAF9" }}>
        {group ? (
          <div className="max-w-3xl mx-auto px-6 py-6">
            <button onClick={() => setActiveGroup(null)} className="flex items-center gap-1.5 text-xs font-medium mb-4 hover:opacity-70 transition-opacity" style={{ color: "#440F7C" }}>
              <ArrowLeft size={13} /> All Task Groups
            </button>
            {(() => { const Icon = group.icon; return (
              <div className="flex items-center gap-4 p-5 rounded-2xl mb-6" style={{ background: group.bg }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: group.color }}>
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: "#1A1A2E" }}>{group.label}</h2>
                  <p className="text-sm" style={{ color: "#5E5873" }}>{group.description}</p>
                </div>
              </div>
            ); })()}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.tasks.map((task, i) => {
                const mod = findModByLabel(task.module);
                const cat = mod ? getCat(mod.category) : CATEGORIES[0];
                const Icon = mod?.icon ?? LayoutGrid;
                return (
                  <button key={i} onClick={() => handleTask(task)}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-border hover:shadow-sm hover:border-purple-200 transition-all text-left"
                    style={{ background: "white" }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: cat.bg }}>
                      <Icon size={14} style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate" style={{ color: "#1A1A2E" }}>{task.label}</div>
                      <div className="text-xs" style={{ color: "#5E5873" }}>{task.module}{task.sub ? ` → ${task.sub}` : ""}</div>
                    </div>
                    <ArrowRight size={13} style={{ color: "#D62196" }} />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-6 py-6">
            <h2 className="text-lg font-bold mb-1" style={{ color: "#1A1A2E" }}>What would you like to do?</h2>
            <p className="text-sm mb-6" style={{ color: "#5E5873" }}>Tasks organized around goals, not module names.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TASK_GROUPS.map(grp => {
                const Icon = grp.icon;
                return (
                  <button key={grp.id} onClick={() => setActiveGroup(grp.id)}
                    className="text-left p-5 rounded-2xl border border-border hover:shadow-md transition-all"
                    style={{ background: "white" }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: grp.bg }}>
                      <Icon size={20} style={{ color: grp.color }} />
                    </div>
                    <div className="text-sm font-bold mb-1" style={{ color: "#1A1A2E" }}>{grp.label}</div>
                    <div className="text-xs leading-relaxed mb-3" style={{ color: "#5E5873" }}>{grp.description}</div>
                    <div className="text-xs font-medium" style={{ color: grp.color }}>{grp.tasks.length} tasks available</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// D08 — Hybrid Navigation (Icon Rail + Contextual Panel + Top Search)
// ═══════════════════════════════════════════════════════════════════════════════

function D08({ onBack, onNavigate }: { onBack: () => void; onNavigate: (v: IAView) => void }) {
  const [activeModId, setActiveModId] = useState<string | null>("employee");
  const [destination, setDestination] = useState<{ moduleId: string; sub: string } | null>(null);
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState<string[]>(["emp-all", "att-shift", "rec-int", "perf-goals"]);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const allItems = useMemo<SItem[]>(() => {
    const items: SItem[] = [];
    MODULES.forEach(m => {
      items.push({ id: m.id, label: m.label, path: m.label, moduleId: m.id, type: "module" });
      m.submodules.forEach(s => items.push({ id: s.id, label: s.label, path: `${m.label} → ${s.label}`, moduleId: m.id, type: "submodule" }));
    });
    return items;
  }, []);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return allItems.filter(i => i.label.toLowerCase().includes(q) || i.path.toLowerCase().includes(q)).slice(0, 8);
  }, [query, allItems]);

  const activeMod = activeModId ? getMod(activeModId) : null;
  const togglePin = (id: string) => setPinned(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const railCats = CATEGORIES.filter(cat => MODULES.some(m => m.category === cat.id));

  const handleNavItem = (item: SItem) => {
    setDestination({ moduleId: item.moduleId, sub: item.type === "module" ? item.label : item.label });
    setQuery("");
  };

  if (destination) return (
    <div className="flex flex-col h-full">
      <DesignNav current="d08" onBack={onBack} onNavigate={onNavigate} />
      <DestinationView moduleId={destination.moduleId} submodule={destination.sub} onBack={() => setDestination(null)} />
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <DesignNav current="d08" onBack={onBack} onNavigate={onNavigate} />
      {/* Top search */}
      <div className="shrink-0 px-3 py-2 border-b border-border" style={{ background: "white" }}>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" style={{ color: "#440F7C" }} />
          <input value={query} onChange={e => setQuery(e.target.value)}
            className="w-full text-xs rounded-lg pl-8 pr-4 py-2 border border-border outline-none focus:border-purple-400"
            style={{ background: "#F8F7FA" }} placeholder="Search all modules and submodules..." />
          {query && <button onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2"><X size={12} style={{ color: "#5E5873" }} /></button>}
        </div>
        {searchResults.length > 0 && (
          <div className="mt-1.5 rounded-xl border border-border overflow-hidden shadow-md" style={{ background: "white" }}>
            {searchResults.map((item, i) => {
              const mod = getMod(item.moduleId);
              const Icon = mod?.icon ?? LayoutGrid;
              const cat = mod ? getCat(mod.category) : CATEGORIES[0];
              return (
                <button key={item.id} onClick={() => handleNavItem(item)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-purple-50 transition-colors text-left ${i > 0 ? "border-t border-border" : ""}`}>
                  <Icon size={12} style={{ color: cat.color }} />
                  <span className="font-medium" style={{ color: "#1A1A2E" }}>{item.label}</span>
                  {item.type === "submodule" && <span className="opacity-50 truncate">{item.path}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Icon rail (desktop) */}
        <div className="hidden sm:flex flex-col border-r border-border shrink-0 overflow-y-auto" style={{ width: 52, background: "#440F7C" }}>
          <div className="flex flex-col items-center py-2 gap-1">
            {railCats.map(cat => {
              const Icon = cat.icon;
              const isActive = MODULES.filter(m => m.category === cat.id).some(m => m.id === activeModId);
              return (
                <button key={cat.id} onClick={() => { const mods = MODULES.filter(m => m.category === cat.id); setActiveModId(mods[0]?.id ?? null); }} title={cat.label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/20"
                  style={{ background: isActive ? "rgba(255,255,255,0.2)" : "transparent" }}>
                  <Icon size={16} className="text-white" style={{ opacity: isActive ? 1 : 0.55 }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Module list panel (desktop) */}
        <div className="hidden sm:flex flex-col border-r border-border shrink-0 overflow-y-auto" style={{ width: 160, background: "#F8F7FA" }}>
          <div className="px-2 pt-2 pb-1 text-xs font-bold uppercase tracking-widest" style={{ color: "#5E5873" }}>Modules</div>
          {MODULES.map(mod => {
            const Icon = mod.icon;
            const cat = getCat(mod.category);
            const isActive = mod.id === activeModId;
            return (
              <button key={mod.id} onClick={() => setActiveModId(mod.id)}
                className="w-full flex items-center gap-2 px-2 py-2 text-xs transition-colors hover:bg-white rounded-lg mx-1"
                style={{ color: isActive ? "#440F7C" : "#5E5873", fontWeight: isActive ? 600 : 400, background: isActive ? "white" : "transparent" }}>
                <Icon size={12} style={{ color: isActive ? "#440F7C" : cat.color }} />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contextual submodule panel (desktop) */}
        {activeMod && (
          <div className="hidden sm:flex flex-col border-r border-border shrink-0 overflow-hidden" style={{ width: 220, background: "white" }}>
            <div className="px-3 pt-3 pb-2 border-b border-border">
              {(() => { const Icon = activeMod.icon; const cat = getCat(activeMod.category); return (
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: cat.bg }}>
                    <Icon size={13} style={{ color: cat.color }} />
                  </div>
                  <span className="text-xs font-bold" style={{ color: "#1A1A2E" }}>{activeMod.label}</span>
                </div>
              ); })()}
              <p className="text-xs leading-snug" style={{ color: "#5E5873" }}>{activeMod.description}</p>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {activeMod.submodules.length === 0 ? (
                <button onClick={() => setDestination({ moduleId: activeMod.id, sub: activeMod.label })}
                  className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-purple-50 transition-colors" style={{ color: "#440F7C" }}>
                  Open {activeMod.label} →
                </button>
              ) : activeMod.submodules.map(sub => {
                const isPinned = pinned.includes(sub.id);
                return (
                  <div key={sub.id} className="group flex items-center pr-2 hover:bg-purple-50 transition-colors rounded-lg mx-1">
                    <button onClick={() => setDestination({ moduleId: activeMod.id, sub: sub.label })}
                      className="flex-1 text-left px-2 py-2 text-xs" style={{ color: "#5E5873" }}>
                      {sub.label}
                      {sub.children && <span className="ml-1 text-xs opacity-50">({sub.children.length})</span>}
                    </button>
                    <button onClick={() => togglePin(sub.id)} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded">
                      <Pin size={10} style={{ color: isPinned ? "#440F7C" : "#9CA3AF", fill: isPinned ? "#440F7C" : "none" }} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6" style={{ background: "#FAFAF9" }}>
          {pinned.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-1.5 mb-2">
                <Pin size={11} style={{ color: "#5E5873" }} />
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#5E5873" }}>Quick Access</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allItems.filter(i => pinned.includes(i.id)).map(item => {
                  const mod = getMod(item.moduleId);
                  const cat = mod ? getCat(mod.category) : CATEGORIES[0];
                  const Icon = mod?.icon ?? LayoutGrid;
                  return (
                    <button key={item.id} onClick={() => setDestination({ moduleId: item.moduleId, sub: item.label })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border hover:shadow-sm transition-all text-xs"
                      style={{ background: "white" }}>
                      <Icon size={12} style={{ color: cat.color }} />
                      <span style={{ color: "#1A1A2E" }}>{item.label}</span>
                      <button onClick={e => { e.stopPropagation(); togglePin(item.id); }} className="ml-1 opacity-40 hover:opacity-100 transition-opacity">
                        <X size={10} style={{ color: "#5E5873" }} />
                      </button>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {activeMod ? (
            <>
              <h2 className="text-lg font-bold mb-1" style={{ color: "#1A1A2E" }}>{activeMod.label}</h2>
              <p className="text-sm mb-4" style={{ color: "#5E5873" }}>{activeMod.description}</p>
              <div className="grid grid-cols-2 gap-2">
                {activeMod.submodules.map(sub => (
                  <button key={sub.id} onClick={() => setDestination({ moduleId: activeMod.id, sub: sub.label })}
                    className="text-left p-3 rounded-xl border border-border hover:border-purple-200 hover:bg-white transition-all text-xs"
                    style={{ background: "#F8F7FA" }}>
                    <div className="font-medium" style={{ color: "#440F7C" }}>{sub.label}</div>
                    {sub.children && <div className="mt-0.5" style={{ color: "#5E5873" }}>{sub.children.length} workflows</div>}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-32 text-sm" style={{ color: "#5E5873" }}>Select a module from the left panel</div>
          )}
        </main>

        {/* Mobile bottom bar */}
        <div className="sm:hidden fixed bottom-0 left-0 right-0 border-t border-border flex justify-around py-2 z-10" style={{ background: "#440F7C" }}>
          {railCats.slice(0, 5).map(cat => {
            const Icon = cat.icon;
            const isActive = MODULES.filter(m => m.category === cat.id).some(m => m.id === activeModId);
            return (
              <button key={cat.id} onClick={() => { const mods = MODULES.filter(m => m.category === cat.id); setActiveModId(mods[0]?.id ?? null); setMobileSheetOpen(true); }}
                className="flex flex-col items-center gap-0.5 px-3">
                <Icon size={18} className="text-white" style={{ opacity: isActive ? 1 : 0.5 }} />
                <span className="text-white" style={{ fontSize: 9, opacity: isActive ? 1 : 0.5 }}>{cat.label.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>
        {mobileSheetOpen && activeMod && (
          <div className="sm:hidden fixed inset-0 z-20 flex flex-col justify-end">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileSheetOpen(false)} />
            <div className="relative rounded-t-2xl overflow-hidden" style={{ background: "white", maxHeight: "70vh" }}>
              <div className="px-4 pt-3 pb-2 border-b border-border flex items-center justify-between">
                <span className="text-sm font-bold" style={{ color: "#440F7C" }}>{activeMod.label}</span>
                <button onClick={() => setMobileSheetOpen(false)}><X size={16} style={{ color: "#5E5873" }} /></button>
              </div>
              <div className="overflow-y-auto p-3">
                {activeMod.submodules.map(sub => (
                  <button key={sub.id} onClick={() => { setDestination({ moduleId: activeMod.id, sub: sub.label }); setMobileSheetOpen(false); }}
                    className="w-full text-left p-3 rounded-xl border border-border mb-2 text-sm hover:bg-purple-50" style={{ color: "#1A1A2E" }}>
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main export
// ═══════════════════════════════════════════════════════════════════════════════

export function IAActualPage({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<IAView>("overview");
  const navigate = (v: IAView) => setView(v);
  const goBack = () => setView("overview");

  return (
    <div className="flex flex-col" style={{ height: "100vh", background: "#FAFAF9" }}>
      {view === "overview" && (
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border shrink-0" style={{ background: "white" }}>
            <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70 transition-opacity" style={{ color: "#440F7C" }}>
              <ArrowLeft size={14} /> Dashboard
            </button>
          </div>
          <IAOverview onSelect={navigate} />
        </div>
      )}
      {view === "d01" && <D01 onBack={goBack} onNavigate={navigate} />}
      {view === "d02" && <D02 onBack={goBack} onNavigate={navigate} />}
      {view === "d03" && <D03 onBack={goBack} onNavigate={navigate} />}
      {view === "d04" && <D04 onBack={goBack} onNavigate={navigate} />}
      {view === "d05" && <D05 onBack={goBack} onNavigate={navigate} />}
      {view === "d06" && <D06 onBack={goBack} onNavigate={navigate} />}
      {view === "d07" && <D07 onBack={goBack} onNavigate={navigate} />}
      {view === "d08" && <D08 onBack={goBack} onNavigate={navigate} />}
    </div>
  );
}
