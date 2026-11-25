import { useState, useMemo, useRef, useEffect } from "react";
import {
  ArrowLeft, ArrowRight, Search, X, ChevronDown, ChevronRight,
  LayoutGrid, Users, Calendar, Heart, CheckCircle, BarChart2,
  ShieldAlert, CreditCard, AlertTriangle, Clock,
  TrendingUp, Timer, Briefcase, CheckSquare, UserPlus,
  ShoppingBag, Video, Target, MessageSquare, Award, BookOpen,
  Monitor, Star, FileText, FolderOpen, GitBranch, Settings,
  Activity, LogOut, CalendarDays, Layers, Map, GitCommit,
  BookMarked, Package, AlertCircle, CheckCheck, Edit3, RefreshCw,
  ExternalLink, Hash, Home, Database, Zap, ChevronUp,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type DocStatus = "Documented" | "Partially Documented" | "Needs Verification" | "Content Required" | "Under Review" | "Approved";
type DocView =
  | "home"
  | "sitemap"
  | "flowchart"
  | "docs-overview"
  | "docs-modules"
  | "docs-module"
  | "docs-reference"
  | "sales-overview"
  | "sales-modules"
  | "changelog"
  | "stakeholder-decisions";

interface DocSubmodule {
  id: string;
  label: string;
  children?: string[];
  status: DocStatus;
}

interface DocModule {
  id: string;
  label: string;
  category: string;
  icon: React.ElementType;
  description: string;
  purpose: string;
  submodules: DocSubmodule[];
  typicalUsers: string[];
  relatedModules: string[];
  mainWorkflows: string[];
  keyCapabilities: string[];
  status: DocStatus;
  notes: string;
}

interface DocCategory {
  id: string;
  label: string;
  color: string;
  bg: string;
  icon: React.ElementType;
  purpose: string;
}

// ─── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES: DocCategory[] = [
  { id: "core",     label: "Core",               color: "#440F7C", bg: "#F3EFF9", icon: LayoutGrid,  purpose: "Central hub and primary entry point for the product" },
  { id: "people",   label: "People & Workforce",  color: "#7C3AED", bg: "#F5F3FF", icon: Users,       purpose: "Employee lifecycle management from hire to exit" },
  { id: "time",     label: "Time & Attendance",   color: "#0369A1", bg: "#EFF6FF", icon: Clock,       purpose: "Tracking work hours, shifts, leave, and time records" },
  { id: "recruit",  label: "Recruitment",         color: "#059669", bg: "#ECFDF5", icon: UserPlus,    purpose: "Talent acquisition from job posting to onboarding" },
  { id: "talent",   label: "Talent & Learning",   color: "#0D9488", bg: "#F0FDFA", icon: Target,      purpose: "Performance management, learning, and career development" },
  { id: "culture",  label: "Culture & Wellbeing", color: "#D62196", bg: "#FDF2F9", icon: Heart,       purpose: "Employee engagement, wellness, safety, and volunteering" },
  { id: "comms",    label: "Communication",       color: "#D97706", bg: "#FFFBEB", icon: MessageSquare,purpose: "Internal communication, events, and meetings" },
  { id: "ops",      label: "Operations",          color: "#475569", bg: "#F8FAFC", icon: Briefcase,   purpose: "Operational processes including projects, approvals, and exits" },
  { id: "analytics",label: "Analytics",           color: "#9333EA", bg: "#FAF5FF", icon: BarChart2,   purpose: "Cross-module HR reporting and analytics" },
  { id: "docs",     label: "Documents",           color: "#0369A1", bg: "#EFF6FF", icon: FolderOpen,  purpose: "Centralized document storage and management" },
  { id: "admin",    label: "Administration",      color: "#5E5873", bg: "#F8F7FA", icon: Settings,    purpose: "System configuration, permissions, and integrations" },
];

// ─── Full module dataset (source: notchhr-IA.txt) ────────────────────────────

const MODULES: DocModule[] = [
  {
    id: "dashboard", label: "Dashboard", category: "core", icon: LayoutGrid, status: "Partially Documented",
    description: "Central overview page providing key HR metrics, pending actions, and quick access to all major modules.",
    purpose: "Serves as the primary landing page after login, giving HR teams and employees a consolidated view of activity across the platform.",
    keyCapabilities: ["HR metrics overview", "Pending approvals widget", "Quick module navigation", "Activity summary"],
    typicalUsers: ["HR Admin", "HR Manager", "Employee (self-service)"],
    relatedModules: ["All modules"],
    mainWorkflows: ["Review pending approvals", "Access module shortcuts", "Monitor KPIs"],
    notes: "Exact widgets and KPIs shown need verification from product team.",
    submodules: [],
  },
  {
    id: "events", label: "Events", category: "comms", icon: Calendar, status: "Partially Documented",
    description: "Company-wide event management module for creating, publishing, and tracking organizational events.",
    purpose: "Enables HR teams to organize and communicate company events to employees.",
    keyCapabilities: ["Event creation and publishing", "Event calendar view", "Employee event notifications"],
    typicalUsers: ["HR Admin", "HR Manager", "All employees (view)"],
    relatedModules: ["Volunteer", "Chats & Announcements"],
    mainWorkflows: ["Create event", "Publish event", "Employee RSVP/view"],
    notes: "Submodule structure not specified in source file. Needs verification.",
    submodules: [],
  },
  {
    id: "volunteer", label: "Volunteer", category: "culture", icon: Heart, status: "Partially Documented",
    description: "Volunteer program management module supporting the creation, administration, and tracking of corporate volunteering activities.",
    purpose: "Facilitates employee participation in volunteering initiatives, supporting corporate social responsibility goals.",
    keyCapabilities: ["Volunteer event creation", "Category management", "Event request handling", "Dashboard overview"],
    typicalUsers: ["HR Admin", "HR Manager", "Employees (volunteers)"],
    relatedModules: ["Events", "ENPS"],
    mainWorkflows: ["Create volunteering event", "Review event requests", "Track participation"],
    notes: "Feature depth beyond the four listed submodules needs verification.",
    submodules: [
      { id: "vol-dash",  label: "Dashboard",           status: "Partially Documented" },
      { id: "vol-cats",  label: "Categories",          status: "Needs Verification" },
      { id: "vol-event", label: "Volunteering Event",  status: "Needs Verification" },
      { id: "vol-req",   label: "Event Requests",      status: "Needs Verification" },
    ],
  },
  {
    id: "employee", label: "Employee", category: "people", icon: Users, status: "Partially Documented",
    description: "Core employee management module covering the full employee record lifecycle including organizational structure, compensation, and workforce configuration.",
    purpose: "Acts as the central repository for all employee data and organizational hierarchy within NotchHR.",
    keyCapabilities: [
      "Employee directory and profiles", "Organizational structure (Department, Branch, Business Unit, Division)",
      "Employee addition and onboarding setup", "Team configuration", "Compensation management (Bonuses, Deductions, Tax Reliefs, Benefits)",
      "Cadre management", "Employee transfer workflow",
    ],
    typicalUsers: ["HR Admin", "HR Manager", "Department Managers (limited access)"],
    relatedModules: ["Confirmation", "Attendance", "Leave", "Performance", "Exit Management", "Organogram", "Recruitment"],
    mainWorkflows: ["Add employee", "Update employee record", "Manage org structure", "Process compensation changes", "Transfer employee"],
    notes: "Detailed field-level documentation for each submodule requires verification.",
    submodules: [
      { id: "emp-all",    label: "All Employees",     status: "Partially Documented" },
      { id: "emp-dept",   label: "Department",        status: "Needs Verification" },
      { id: "emp-branch", label: "Branch",            status: "Needs Verification" },
      { id: "emp-bu",     label: "Business Unit",     status: "Needs Verification" },
      { id: "emp-div",    label: "Division",          status: "Needs Verification" },
      { id: "emp-add",    label: "Add Employee",      status: "Needs Verification" },
      { id: "emp-teams",  label: "Setup Teams",       status: "Needs Verification" },
      { id: "emp-bonus",  label: "Bonuses",           status: "Needs Verification" },
      { id: "emp-deduct", label: "Deductions",        status: "Needs Verification" },
      { id: "emp-tax",    label: "Tax Reliefs",       status: "Needs Verification" },
      { id: "emp-ben",    label: "Benefits",          status: "Needs Verification" },
      { id: "emp-cadre",  label: "Cadre",             status: "Needs Verification" },
      { id: "emp-xfer",   label: "Employee Transfer", status: "Needs Verification" },
    ],
  },
  {
    id: "confirmation", label: "Confirmation", category: "people", icon: CheckCircle, status: "Partially Documented",
    description: "Probation confirmation module managing the process of confirming employees after their probation period.",
    purpose: "Provides a structured process for HR and managers to evaluate and confirm employees at the end of probation.",
    keyCapabilities: ["Confirmation policy management", "Employee evaluation workflows"],
    typicalUsers: ["HR Admin", "HR Manager", "Line Managers"],
    relatedModules: ["Employee", "Performance"],
    mainWorkflows: ["Create confirmation policy", "Run evaluation cycle", "Confirm or extend probation"],
    notes: "Workflow detail and criteria structure need verification.",
    submodules: [
      { id: "conf-pol",  label: "Policies",    status: "Needs Verification" },
      { id: "conf-eval", label: "Evaluations", status: "Needs Verification" },
    ],
  },
  {
    id: "enps", label: "ENPS", category: "people", icon: Star, status: "Partially Documented",
    description: "Employee Net Promoter Score module for measuring employee loyalty and satisfaction through surveys.",
    purpose: "Quantifies employee engagement and satisfaction to help leadership make data-driven culture decisions.",
    keyCapabilities: ["ENPS survey creation and distribution", "Response collection", "Score calculation and reporting"],
    typicalUsers: ["HR Admin", "HR Manager", "Leadership"],
    relatedModules: ["Volunteer", "Chats & Announcements", "Reports"],
    mainWorkflows: ["Create ENPS survey", "Distribute to employees", "Review scores and trends"],
    notes: "Survey frequency, question types, and analytics depth need verification.",
    submodules: [
      { id: "enps-surv", label: "Surveys", status: "Needs Verification" },
    ],
  },
  {
    id: "safety", label: "Safety Incident Reports", category: "culture", icon: ShieldAlert, status: "Partially Documented",
    description: "Workplace safety incident tracking and reporting module.",
    purpose: "Enables the organization to log, track, and analyze workplace safety incidents for compliance and prevention.",
    keyCapabilities: ["Safety incident logging", "Incident report generation", "Historical incident tracking"],
    typicalUsers: ["HR Admin", "Safety Officers", "Department Managers"],
    relatedModules: ["Employee", "Grievance & Disciplinary"],
    mainWorkflows: ["Log safety incident", "Investigate and document", "Generate safety report"],
    notes: "Reporting detail, categories of incidents, and escalation flows need verification.",
    submodules: [
      { id: "safety-rep", label: "Reports", status: "Needs Verification" },
    ],
  },
  {
    id: "payments", label: "Payments", category: "ops", icon: CreditCard, status: "Content Required",
    description: "Payment processing module for handling employee payroll disbursements and related payment records.",
    purpose: "Facilitates the processing and tracking of employee salary payments and compensation disbursements.",
    keyCapabilities: ["Content Required — submodule structure not available in source file"],
    typicalUsers: ["HR Admin", "Finance Team"],
    relatedModules: ["Time Tracker", "Employee", "Requisition"],
    mainWorkflows: ["Content Required"],
    notes: "No submodule detail available in source file. Full module structure requires verification.",
    submodules: [],
  },
  {
    id: "grievance", label: "Grievance & Disciplinary", category: "ops", icon: AlertTriangle, status: "Partially Documented",
    description: "Employee grievance and disciplinary case management module supporting policy definition, case handling, and resolution tracking.",
    purpose: "Provides a structured and auditable process for managing employee grievances and disciplinary matters.",
    keyCapabilities: ["Policy management", "Case creation and tracking", "Query & response workflow", "Disciplinary report generation"],
    typicalUsers: ["HR Admin", "HR Manager", "Legal/Compliance"],
    relatedModules: ["Employee", "Settings (Approval Workflow)"],
    mainWorkflows: ["Raise grievance case", "Manage disciplinary action", "Issue query and receive response", "Close case and document outcome"],
    notes: "Case types, escalation processes, and resolution criteria need verification.",
    submodules: [
      { id: "griev-pol",  label: "Policy",           status: "Needs Verification" },
      { id: "griev-rep",  label: "Reports",          status: "Needs Verification" },
      { id: "griev-qa",   label: "Query & Response", status: "Needs Verification" },
      { id: "griev-case", label: "Case",             status: "Needs Verification" },
    ],
  },
  {
    id: "attendance", label: "Attendance", category: "time", icon: Clock, status: "Partially Documented",
    description: "Employee attendance tracking module including device integration, shift management, and attendance analytics.",
    purpose: "Provides accurate, real-time attendance data for HR operations, payroll, and workforce management.",
    keyCapabilities: ["Attendance list and records", "Biometric/device management", "Shift scheduling and management", "Attendance configuration"],
    typicalUsers: ["HR Admin", "HR Manager", "Employees (clock-in/out)"],
    relatedModules: ["Time Tracker", "Leave", "Employee", "Payments"],
    mainWorkflows: ["Record daily attendance", "Configure attendance devices", "Manage employee shifts", "Review attendance anomalies"],
    notes: "Integration with specific device types and biometric systems needs verification.",
    submodules: [
      { id: "att-list",  label: "Attendance List",     status: "Partially Documented" },
      { id: "att-dev",   label: "Devices List",        status: "Needs Verification" },
      { id: "att-shift", label: "Shift Management",    status: "Needs Verification" },
      { id: "att-set",   label: "Attendance Settings", status: "Needs Verification" },
    ],
  },
  {
    id: "exit", label: "Exit Management", category: "ops", icon: LogOut, status: "Partially Documented",
    description: "End-to-end employee exit management module covering resignation, termination, and offboarding processes.",
    purpose: "Ensures a structured, compliant, and auditable exit process for all types of employee departures.",
    keyCapabilities: ["Exit policy management", "Termination processing", "Exit request handling", "Exit template management", "Exit configuration"],
    typicalUsers: ["HR Admin", "HR Manager", "Line Managers"],
    relatedModules: ["Employee", "Settings (Approval Workflow)", "Document Management System"],
    mainWorkflows: ["Process resignation request", "Execute termination", "Conduct exit interview", "Manage final settlement"],
    notes: "Exit interview, final benefits, and clearance checklist workflows need verification.",
    submodules: [
      { id: "exit-pol",  label: "Policies",     status: "Needs Verification" },
      { id: "exit-term", label: "Terminations", status: "Needs Verification" },
      { id: "exit-req",  label: "Requests",     status: "Needs Verification" },
      { id: "exit-tmpl", label: "Templates",    status: "Needs Verification" },
      { id: "exit-set",  label: "Settings",     status: "Needs Verification" },
    ],
  },
  {
    id: "leave", label: "Leave", category: "time", icon: CalendarDays, status: "Partially Documented",
    description: "Employee leave management module handling leave applications and policy configuration.",
    purpose: "Streamlines the leave request and approval process while ensuring compliance with leave policies.",
    keyCapabilities: ["Leave application submission", "Leave type configuration", "Approval workflows (via Settings)", "Leave balance tracking"],
    typicalUsers: ["Employees (apply)", "HR Admin (configure)", "Line Managers (approve)"],
    relatedModules: ["Attendance", "Settings (Approval Workflow)", "Employee"],
    mainWorkflows: ["Employee applies for leave", "Manager reviews and approves/rejects", "HR reviews leave balances"],
    notes: "Leave types, accrual rules, and carryover configuration detail needs verification.",
    submodules: [
      { id: "leave-app", label: "Leave Application", status: "Partially Documented" },
      { id: "leave-set", label: "Setup",             status: "Needs Verification" },
    ],
  },
  {
    id: "promotions", label: "Promotions", category: "people", icon: TrendingUp, status: "Partially Documented",
    description: "Employee promotion management module with policy definition, request handling, committee management, and reporting.",
    purpose: "Provides a structured and transparent process for managing employee promotions across the organization.",
    keyCapabilities: ["Promotion policy management", "Promotion request processing", "Promotion committee management", "Promotion reporting", "Promotion settings"],
    typicalUsers: ["HR Admin", "HR Manager", "Promotion Committee Members"],
    relatedModules: ["Employee", "Performance", "Settings (Approval Workflow)"],
    mainWorkflows: ["Define promotion policy", "Nominate employee for promotion", "Committee review", "Approve and process promotion"],
    notes: "Promotion eligibility criteria and committee structure need verification.",
    submodules: [
      { id: "promo-pol", label: "Policies",  status: "Needs Verification" },
      { id: "promo-req", label: "Requests",  status: "Needs Verification" },
      { id: "promo-rep", label: "Report",    status: "Needs Verification" },
      { id: "promo-com", label: "Committee", status: "Needs Verification" },
      { id: "promo-set", label: "Settings",  status: "Needs Verification" },
    ],
  },
  {
    id: "timetracker", label: "Time Tracker", category: "time", icon: Timer, status: "Partially Documented",
    description: "Comprehensive time tracking module with real-time monitoring, employee dashboards, timeline views, payroll integration, and detailed reporting.",
    purpose: "Provides accurate time tracking data for payroll processing, project billing, and workforce productivity analysis.",
    keyCapabilities: [
      "Administrator and employee time dashboards", "Real-time time tracking", "Comprehensive time reports",
      "Timeline and capture views", "Time editing capability", "Payroll integration", "Time tracker settings",
    ],
    typicalUsers: ["HR Admin", "Employees (track time)", "Managers (review)", "Finance (payroll)"],
    relatedModules: ["Attendance", "Payments", "Projects", "Settings (Approval Workflow)"],
    mainWorkflows: ["Employee logs time", "Manager reviews time entries", "Edit and correct time records", "Process time for payroll"],
    notes: "Integration with payroll system and specific capture methods (GPS, screenshots, etc.) need verification.",
    submodules: [
      { id: "tt-dash",  label: "Dashboard",          status: "Partially Documented" },
      { id: "tt-emp",   label: "Employee Dashboard", status: "Needs Verification" },
      { id: "tt-real",  label: "Real Time",          status: "Needs Verification" },
      { id: "tt-rep",   label: "Reports",            status: "Needs Verification" },
      { id: "tt-time",  label: "Timeline",           status: "Needs Verification" },
      { id: "tt-cap",   label: "Captures",           status: "Needs Verification" },
      { id: "tt-edit",  label: "Edit Time",          status: "Needs Verification" },
      { id: "tt-pay",   label: "Payroll",            status: "Needs Verification" },
      { id: "tt-set",   label: "Settings",           status: "Needs Verification" },
    ],
  },
  {
    id: "projects", label: "Projects", category: "ops", icon: Briefcase, status: "Content Required",
    description: "Project tracking and management module.",
    purpose: "Enables teams to create, track, and manage company projects and deliverables.",
    keyCapabilities: ["Content Required — submodule structure not available in source file"],
    typicalUsers: ["HR Admin", "Project Managers", "Team Members"],
    relatedModules: ["Time Tracker", "Employee"],
    mainWorkflows: ["Content Required"],
    notes: "No submodule detail available in source file. Full module structure requires verification.",
    submodules: [],
  },
  {
    id: "approvals", label: "Pending Approvals", category: "ops", icon: CheckSquare, status: "Content Required",
    description: "Centralized approval inbox for reviewing and actioning all pending approval requests across NotchHR.",
    purpose: "Provides approvers (managers, HR, finance) with a single location to review all items awaiting their action.",
    keyCapabilities: ["Consolidated approval queue", "Multi-module approval handling", "Approve/reject with comments"],
    typicalUsers: ["Line Managers", "HR Admin", "Finance", "Leadership"],
    relatedModules: ["Settings (Approval Workflow)", "Leave", "Requisition", "Recruitment", "Employee"],
    mainWorkflows: ["Review pending items", "Approve with one-click", "Reject with reason", "Delegate approval"],
    notes: "Detailed workflow and approval routing logic governed by Settings > Approval Workflow. See that module.",
    submodules: [],
  },
  {
    id: "recruitment", label: "Recruitment", category: "recruit", icon: UserPlus, status: "Partially Documented",
    description: "End-to-end recruitment and talent acquisition module covering the full hiring pipeline from job posting to employee onboarding.",
    purpose: "Manages the complete recruitment lifecycle, enabling HR to attract, evaluate, and hire qualified candidates efficiently.",
    keyCapabilities: [
      "Job opportunity posting and management", "Application form configuration", "Job request handling",
      "Talent pool management", "Interview scheduling and management", "Pre-employment testing",
      "Onboarding process initiation", "Recruitment module settings",
    ],
    typicalUsers: ["HR Admin", "Recruiters", "Hiring Managers", "Candidates (external)"],
    relatedModules: ["Employee", "Requisition", "Settings (Approval Workflow)", "Job Roles & Competency"],
    mainWorkflows: ["Post job opportunity", "Receive and screen applications", "Conduct interviews", "Run pre-employment tests", "Offer and onboard"],
    notes: "External candidate portal integration and specific ATS features need verification.",
    submodules: [
      { id: "rec-jobs", label: "Job Opportunities",  status: "Partially Documented" },
      { id: "rec-form", label: "Application Form",   status: "Needs Verification" },
      { id: "rec-req",  label: "Job Requests",       status: "Needs Verification" },
      { id: "rec-pool", label: "Talent Pool",        status: "Needs Verification" },
      { id: "rec-int",  label: "Interviews",         status: "Needs Verification" },
      { id: "rec-test", label: "Pre-Employment Test",status: "Needs Verification" },
      { id: "rec-onb",  label: "Onboarding",         status: "Needs Verification" },
      { id: "rec-set",  label: "Settings",           status: "Needs Verification" },
    ],
  },
  {
    id: "requisition", label: "Requisition", category: "recruit", icon: ShoppingBag, status: "Partially Documented",
    description: "Procurement requisition module for managing requests across work tools, consumables, cash, and other categories.",
    purpose: "Provides employees and managers with a structured process for requesting resources and managing procurement approvals.",
    keyCapabilities: ["Work tool requisition", "Consumables requisition", "Cash requisition management", "Other requisition types"],
    typicalUsers: ["Employees (request)", "Managers (approve)", "Finance (process)", "HR Admin"],
    relatedModules: ["Pending Approvals", "Settings (Approval Workflow)", "Payments"],
    mainWorkflows: ["Employee submits requisition", "Manager approves", "Finance processes", "Track requisition status"],
    notes: "Approval routing for each requisition type is configured in Settings > Approval Workflow.",
    submodules: [
      { id: "req-tools", label: "Work Tools",         status: "Needs Verification" },
      { id: "req-cons",  label: "Consumables",        status: "Needs Verification" },
      { id: "req-cash",  label: "Cash Requisitions",  status: "Needs Verification" },
      { id: "req-other", label: "Other Requisitions", status: "Needs Verification" },
    ],
  },
  {
    id: "meetings", label: "Meetings", category: "comms", icon: Video, status: "Content Required",
    description: "Meeting scheduling and management module.",
    purpose: "Enables teams to schedule, manage, and track internal meetings within the NotchHR platform.",
    keyCapabilities: ["Content Required — submodule structure not available in source file"],
    typicalUsers: ["All employees", "HR Admin", "Managers"],
    relatedModules: ["Events", "Chats & Announcements"],
    mainWorkflows: ["Content Required"],
    notes: "No submodule detail available in source file. Full module structure requires verification.",
    submodules: [],
  },
  {
    id: "health", label: "Health", category: "culture", icon: Activity, status: "Partially Documented",
    description: "Employee health plan management module providing access to health insurance purchasing and claims via MyXalary integration.",
    purpose: "Enables employees to access, purchase, and manage health insurance and wellness benefits through the platform.",
    keyCapabilities: ["MyXalary health plan payment", "Health plan purchasing", "Purchase history tracking"],
    typicalUsers: ["Employees (individual plans)", "HR Admin (company plans)"],
    relatedModules: ["Employee", "Payments"],
    mainWorkflows: ["Employee browses health plans", "Purchases selected plan", "Views purchase history"],
    notes: "MyXalary integration details, plan types, and claims process need verification.",
    submodules: [
      { id: "hlth-pay",  label: "Pay Via MyXalary",  status: "Needs Verification" },
      { id: "hlth-buy",  label: "Buy a Health Plan", status: "Needs Verification" },
      { id: "hlth-hist", label: "Purchase History",  status: "Needs Verification" },
    ],
  },
  {
    id: "performance", label: "Performance", category: "talent", icon: Target, status: "Partially Documented",
    description: "Comprehensive performance management module covering assessment cycles, goal setting, KPI tracking, and performance reporting.",
    purpose: "Enables structured performance measurement across the organization, supporting employee development and compensation decisions.",
    keyCapabilities: [
      "Performance assessment cycle management", "Goal creation and tracking", "AI or manual recommendations",
      "Assessment configuration", "Goal settings and frameworks", "KPI library management", "Goal progress reporting",
    ],
    typicalUsers: ["HR Admin", "HR Manager", "Employees (self-assessment)", "Line Managers (assessor)"],
    relatedModules: ["Learning & Development", "Talent Management", "Promotions", "Reports", "Settings (Approval Workflow)"],
    mainWorkflows: ["Define assessment cycle", "Set employee goals", "Conduct performance review", "Review KPI achievement", "Generate performance report"],
    notes: "Assessment methodology, rating scales, and recommendation logic need verification.",
    submodules: [
      { id: "perf-cycle", label: "Assessment Cycle",    status: "Needs Verification" },
      { id: "perf-goals", label: "Goals",               status: "Needs Verification" },
      { id: "perf-rec",   label: "Recommendations",     status: "Needs Verification" },
      { id: "perf-aset",  label: "Assessment Settings", status: "Needs Verification" },
      { id: "perf-gset",  label: "Goal Settings",       status: "Needs Verification" },
      { id: "perf-kpi",   label: "KPI Library",         status: "Needs Verification" },
      { id: "perf-grep",  label: "Goal Reports",        status: "Needs Verification" },
    ],
  },
  {
    id: "chats", label: "Chats & Announcements", category: "comms", icon: MessageSquare, status: "Partially Documented",
    description: "Internal communication module for employee messaging, announcements, and broadcast communications.",
    purpose: "Provides a native communication channel within NotchHR for announcements and team messaging.",
    keyCapabilities: ["Internal messaging", "Company-wide announcements", "Communication settings"],
    typicalUsers: ["All employees", "HR Admin (announcements)", "Managers (team comms)"],
    relatedModules: ["Events", "Meetings", "Dashboard"],
    mainWorkflows: ["Send announcement", "Employee reads notification", "Direct or team messaging"],
    notes: "Chat features, notification types, and announcement targeting options need verification.",
    submodules: [
      { id: "chat-set", label: "Settings", status: "Needs Verification" },
    ],
  },
  {
    id: "jobroles", label: "Job Roles & Competency", category: "people", icon: Award, status: "Content Required",
    description: "Job role and competency framework management module.",
    purpose: "Enables organizations to define job roles, required competencies, and skill frameworks used across HR processes.",
    keyCapabilities: ["Content Required — submodule structure not available in source file"],
    typicalUsers: ["HR Admin", "HR Manager"],
    relatedModules: ["Recruitment", "Performance", "Learning & Development", "Employee"],
    mainWorkflows: ["Content Required"],
    notes: "No submodule detail available in source file. Full module structure requires verification.",
    submodules: [],
  },
  {
    id: "lnd", label: "Learning & Development", category: "talent", icon: BookOpen, status: "Partially Documented",
    description: "Corporate learning and development module managing training programs, budgets, ROI tracking, and learning provider relationships.",
    purpose: "Enables HR to plan, deliver, and measure the impact of employee training and development initiatives.",
    keyCapabilities: [
      "Training program management", "Training request handling", "Participant feedback collection",
      "Course catalogue management", "Budget and expenditure tracking", "Return on investment reporting", "Training provider management",
    ],
    typicalUsers: ["HR Admin (L&D)", "Employees (trainees)", "Managers (nominate)", "Finance (budget approval)"],
    relatedModules: ["E-Learning", "Performance", "Talent Management", "Settings (Approval Workflow)"],
    mainWorkflows: ["Plan training program", "Employee requests training", "Manager approves", "Training delivered", "Collect feedback", "Measure ROI"],
    notes: "Integration with external training providers and specific budget approval workflows need verification.",
    submodules: [
      { id: "lnd-train",  label: "Trainings",              status: "Needs Verification" },
      { id: "lnd-req",    label: "Requests",               status: "Needs Verification" },
      { id: "lnd-feed",   label: "Feedback",               status: "Needs Verification" },
      { id: "lnd-cours",  label: "Courses",                status: "Needs Verification" },
      { id: "lnd-budget", label: "Budget & Expenditure",   status: "Needs Verification" },
      { id: "lnd-roi",    label: "ROI",                    status: "Needs Verification" },
      { id: "lnd-prov",   label: "Training Providers",     status: "Needs Verification" },
    ],
  },
  {
    id: "elearning", label: "E-Learning", category: "talent", icon: Monitor, status: "Partially Documented",
    description: "Digital learning platform supporting course creation, external course import, learning paths, and learner progress tracking.",
    purpose: "Extends L&D capabilities with self-paced digital learning, enabling employees to learn on demand.",
    keyCapabilities: [
      "Course upload and creation", "Organization-specific course library", "Notch course marketplace",
      "Learning path creation", "Learner progress reports", "Course recommendations",
      "Published and unpublished course management", "Attempt tracking",
    ],
    typicalUsers: ["HR Admin (publish courses)", "Employees (learn)", "L&D Manager (curate)"],
    relatedModules: ["Learning & Development", "Performance", "Talent Management"],
    mainWorkflows: ["Upload or create course", "Publish to employees", "Employee completes course", "Track completion and progress"],
    notes: "Notch course marketplace details and SCORM/LMS integration need verification.",
    submodules: [
      { id: "el-upload",  label: "Upload Course",          status: "Needs Verification" },
      { id: "el-org",     label: "Organization Courses",   status: "Needs Verification" },
      { id: "el-notch",   label: "Courses from Notch",     status: "Needs Verification" },
      { id: "el-paths",   label: "Learning Paths",         status: "Needs Verification" },
      { id: "el-study",   label: "Study Reports",          status: "Needs Verification" },
      { id: "el-rec",     label: "Recommendations",        status: "Needs Verification" },
      { id: "el-pub",     label: "Published Courses",      status: "Needs Verification" },
      { id: "el-unpub",   label: "Unpublished Courses",    status: "Needs Verification" },
      { id: "el-attempt", label: "Attempts",               status: "Needs Verification" },
    ],
  },
  {
    id: "talent", label: "Talent Management", category: "talent", icon: Star, status: "Partially Documented",
    description: "Strategic talent management module covering career development planning, succession planning, and periodic talent reviews.",
    purpose: "Helps organizations identify, develop, and retain high-potential employees for long-term organizational success.",
    keyCapabilities: ["Career development planning", "Succession planning", "Talent review processes", "Talent module settings"],
    typicalUsers: ["HR Admin", "HR Manager", "Senior Leadership"],
    relatedModules: ["Performance", "Learning & Development", "Employee", "Settings (Approval Workflow)"],
    mainWorkflows: ["Identify high-potential employees", "Create career development plan", "Plan succession for key roles", "Conduct talent review"],
    notes: "Specific talent review methodology and succession planning frameworks need verification.",
    submodules: [
      { id: "tal-career", label: "Career Development",  status: "Needs Verification" },
      { id: "tal-succ",   label: "Succession Planning", status: "Needs Verification" },
      { id: "tal-rev",    label: "Talent Review",       status: "Needs Verification" },
      { id: "tal-set",    label: "Settings",            status: "Needs Verification" },
    ],
  },
  {
    id: "reports", label: "Reports", category: "analytics", icon: BarChart2, status: "Partially Documented",
    description: "Comprehensive analytics and reporting module covering performance, recruitment, payroll, employee, and strategic KPI reports.",
    purpose: "Provides leadership and HR with data-driven insights across all major HR domains to support decision-making.",
    keyCapabilities: [
      "Performance analytics", "Recruitment funnel analytics", "Payroll report generation",
      "Employee data reports", "Compensation KPI dashboards", "Culture KPI tracking", "Employment KPI reporting",
    ],
    typicalUsers: ["HR Admin", "HR Manager", "Leadership", "Finance (payroll reports)"],
    relatedModules: ["Performance", "Recruitment", "Employee", "Payments", "ENPS", "Attendance"],
    mainWorkflows: ["Generate performance report", "Review recruitment analytics", "Export payroll summary", "Monitor KPIs"],
    notes: "Report export formats, data range filters, and scheduling capabilities need verification.",
    submodules: [
      { id: "rep-perf", label: "Performance Report",  status: "Needs Verification" },
      { id: "rep-rec",  label: "Recruitment Report",  status: "Needs Verification" },
      { id: "rep-pay",  label: "Payroll Report",      status: "Needs Verification" },
      { id: "rep-emp",  label: "Employee Report",     status: "Needs Verification" },
      { id: "rep-comp", label: "Compensation KPI",    status: "Needs Verification" },
      { id: "rep-cult", label: "Culture KPI",         status: "Needs Verification" },
      { id: "rep-empl", label: "Employment KPI",      status: "Needs Verification" },
    ],
  },
  {
    id: "dms", label: "Document Management System", category: "docs", icon: FolderOpen, status: "Partially Documented",
    description: "Centralized document management module for storing, organizing, and controlling access to company and employee documents.",
    purpose: "Provides a secure, organized repository for all HR-related documents with access control and settings management.",
    keyCapabilities: ["Document storage and organization", "Document access control", "Document settings configuration"],
    typicalUsers: ["HR Admin", "Employees (own documents)", "Managers (team documents)"],
    relatedModules: ["Employee", "Settings (Approval Workflow)", "Exit Management"],
    mainWorkflows: ["Upload document", "Set access permissions", "Employee views own documents", "HR retrieves employee document"],
    notes: "Document categories, version control, and retention policies need verification.",
    submodules: [
      { id: "dms-docs", label: "Documents",          status: "Needs Verification" },
      { id: "dms-set",  label: "Document Settings",  status: "Needs Verification" },
    ],
  },
  {
    id: "organogram", label: "Organogram", category: "people", icon: GitBranch, status: "Partially Documented",
    description: "Visual organizational chart module showing the company structure through both reporting lines and departmental views.",
    purpose: "Enables employees and management to understand and visualize the organizational hierarchy and reporting relationships.",
    keyCapabilities: ["Reporting line org chart", "Department-based org chart"],
    typicalUsers: ["All employees (view)", "HR Admin (manage)"],
    relatedModules: ["Employee", "Promotions", "Confirmation"],
    mainWorkflows: ["View company organogram", "Navigate reporting relationships", "Identify department structure"],
    notes: "Dynamic org chart generation logic and update triggers (e.g., when employee records change) need verification.",
    submodules: [
      { id: "org-rep",  label: "Reporting Line Organogram", status: "Needs Verification" },
      { id: "org-dept", label: "Department Organogram",     status: "Needs Verification" },
    ],
  },
  {
    id: "settings", label: "Settings", category: "admin", icon: Settings, status: "Partially Documented",
    description: "System administration and configuration module covering approval workflows, user management, permissions, payroll configuration, integrations, and system logs.",
    purpose: "Provides administrators with full control over how NotchHR behaves, who can access it, and how workflows are routed.",
    keyCapabilities: [
      "Approval workflow configuration (29 workflow types)",
      "License and subscription management",
      "Admin user management",
      "Role and permission configuration",
      "Payroll settings",
      "Wallet management",
      "Third-party integrations",
      "Custom field creation",
      "Activity and system logging",
    ],
    typicalUsers: ["HR Admin", "Super Admin", "IT/System Administrator"],
    relatedModules: ["All modules that use approval workflows"],
    mainWorkflows: [
      "Configure approval workflow routing",
      "Create admin user",
      "Assign role and permissions",
      "Set up integrations",
      "Review activity logs",
    ],
    notes: "The 29 Approval Workflow types are well-documented from the source file. Other Settings submodules need further verification.",
    submodules: [
      { id: "set-wf", label: "Approval Workflow", status: "Documented",
        children: [
          "Employee Information Updates", "Leave Request", "Recall From Leave Request",
          "Employee Employment Status Updates", "Employee Compensation Updates",
          "Requisition - Cash Advance", "Requisition - Work Tools & Consumables",
          "Requisition - Cash Reimbursement", "Requisition - Other Requisitions",
          "Training Request", "Employee Bank Information Updates", "Performance Goals",
          "Job Request", "Employee Final Benefits", "Employee Termination/Resignation Request",
          "Shift Swap/Change Request", "Re-employment Request", "Attendance Escalation Request",
          "Employee Transfer Request", "Employee Identification Updates",
          "Volunteering Event Creation", "Volunteering Hours Submission", "Volunteering Event Application",
          "Document Upload Request", "Employee Tax Relief Application",
          "Employee Next of Kin and Beneficiary Information Updates",
          "KPI Library", "Time Tracker Manual Time Request", "Talent Nomination",
        ],
      },
      { id: "set-lic",   label: "License",              status: "Needs Verification" },
      { id: "set-admin", label: "Admin Users",           status: "Needs Verification" },
      { id: "set-roles", label: "Roles and Permissions", status: "Needs Verification" },
      { id: "set-pay",   label: "Payroll",               status: "Needs Verification" },
      { id: "set-wall",  label: "Wallets",               status: "Needs Verification" },
      { id: "set-int",   label: "Integrations",          status: "Needs Verification" },
      { id: "set-cust",  label: "Custom Fields",         status: "Needs Verification" },
      { id: "set-act",   label: "Activity Logs",         status: "Needs Verification" },
      { id: "set-sys",   label: "System Logs",           status: "Needs Verification" },
    ],
  },
];

// ─── Computed stats ───────────────────────────────────────────────────────────

const TOTAL_MODULES = MODULES.length;
const TOTAL_SUBMODULES = MODULES.reduce((n, m) => n + m.submodules.length, 0);
const TOTAL_WORKFLOWS = 29; // Settings > Approval Workflow
const TODAY = "25 September 2026";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getCat(id: string): DocCategory { return CATEGORIES.find(c => c.id === id) ?? CATEGORIES[0]; }
function getMod(id: string): DocModule | undefined { return MODULES.find(m => m.id === id); }

// ─── Status badge ─────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<DocStatus, { bg: string; color: string }> = {
  "Documented":           { bg: "#ECFDF5", color: "#059669" },
  "Partially Documented": { bg: "#EFF6FF", color: "#0369A1" },
  "Needs Verification":   { bg: "#FFFBEB", color: "#D97706" },
  "Content Required":     { bg: "#FEF2F2", color: "#DC2626" },
  "Under Review":         { bg: "#F5F3FF", color: "#7C3AED" },
  "Approved":             { bg: "#F3EFF9", color: "#440F7C" },
};

function StatusBadge({ status }: { status: DocStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold mb-1" style={{ color: "#1A1A2E" }}>{title}</h2>
      {subtitle && <p className="text-sm" style={{ color: "#5E5873" }}>{subtitle}</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOME VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function HomeView({ onNavigate }: { onNavigate: (v: DocView, modId?: string) => void }) {
  const sections = [
    { id: "sitemap",               icon: Map,          label: "NotchHR Sitemap",          desc: "Diagram of the exact product structure from the source file. NotchHR → Module → Submodule. No invented groupings.", color: "#440F7C", bg: "#F3EFF9" },
    { id: "flowchart",             icon: GitCommit,    label: "User & Navigation Flow",   desc: "Directional flowcharts of documented workflows (Leave, Recruitment, Approval). Conceptual — needs verification.",      color: "#0369A1", bg: "#EFF6FF" },
    { id: "docs-overview",         icon: BookMarked,   label: "Documentation Hub",         desc: "Module-level documentation. Modules listed in source file order. No grouping applied.",                               color: "#0D9488", bg: "#F0FDFA" },
    { id: "sales-overview",        icon: Package,      label: "Sales & Product Docs",      desc: "Templates for sales and customer-facing explanations. Content gaps marked clearly.",                                   color: "#059669", bg: "#ECFDF5" },
    { id: "docs-reference",        icon: Database,     label: "Product Reference",         desc: "Searchable reference table for every item in NotchHR as documented in the source file.",                               color: "#9333EA", bg: "#FAF5FF" },
    { id: "stakeholder-decisions", icon: CheckSquare,  label: "Stakeholder Decisions",     desc: "Open questions for the stakeholder meeting. No decisions recorded yet — all pending.",                                 color: "#D62196", bg: "#FDF2F9" },
    { id: "changelog",             icon: RefreshCw,    label: "Documentation Change Log",  desc: "Track all updates, verifications, and changes to this documentation.",                                                color: "#D97706", bg: "#FFFBEB" },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="rounded-2xl p-6 mb-8" style={{ background: "#440F7C" }}>
        <div className="flex items-center gap-2 mb-3">
          <Layers size={14} className="text-white opacity-60" />
          <span className="text-xs text-white opacity-60 uppercase tracking-widest font-medium">Living Documentation System</span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">NotchHR Product Docs</h1>
        <p className="text-white opacity-70 text-sm max-w-xl mb-6">
          A structured, evolving documentation foundation for NotchHR. Built from verified product data —
          marked clearly where information is partial or requires confirmation.
        </p>
        <div className="flex flex-wrap gap-6">
          {[{ n: TOTAL_MODULES, l: "Modules" }, { n: TOTAL_SUBMODULES, l: "Submodules" }, { n: CATEGORIES.length, l: "Categories" }, { n: TOTAL_WORKFLOWS, l: "Approval Workflows" }].map(s => (
            <div key={s.l}>
              <div className="text-2xl font-bold text-white">{s.n}</div>
              <div className="text-xs text-white opacity-50">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map(sec => {
          const Icon = sec.icon;
          return (
            <button key={sec.id} onClick={() => onNavigate(sec.id as DocView)}
              className="text-left p-5 rounded-2xl border border-border hover:shadow-md transition-all group"
              style={{ background: "white" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: sec.bg }}>
                <Icon size={18} style={{ color: sec.color }} />
              </div>
              <div className="text-sm font-bold mb-1" style={{ color: "#1A1A2E" }}>{sec.label}</div>
              <div className="text-xs leading-relaxed mb-3" style={{ color: "#5E5873" }}>{sec.desc}</div>
              <div className="flex items-center gap-1 text-xs font-medium" style={{ color: sec.color }}>
                Open <ArrowRight size={11} />
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-6 p-4 rounded-xl border border-border" style={{ background: "#F8F7FA" }}>
        <div className="flex items-start gap-3">
          <AlertCircle size={16} style={{ color: "#D97706", marginTop: 1 }} />
          <div>
            <div className="text-sm font-semibold mb-1" style={{ color: "#1A1A2E" }}>Documentation Status Note</div>
            <p className="text-xs" style={{ color: "#5E5873" }}>
              This documentation is based on <strong>notchhr-IA.txt</strong> (the primary source of truth).
              Items without source confirmation are marked <strong>"Needs Verification"</strong> or <strong>"Content Required"</strong>.
              Do not treat unverified items as confirmed product facts. Update status as information is verified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// IA VISUAL MAP  —  full-canvas architecture diagram, everything visible at once
// ═══════════════════════════════════════════════════════════════════════════════

interface MapItem { label: string; sub?: boolean; section?: boolean; }
interface MapMod  { id: string; label: string; note?: string; items: MapItem[]; }

// Source: notchhr-IA.txt — exact source-file order, no grouping or reordering
const IA_MODS: MapMod[] = [
  { id: "dashboard",        label: "Dashboard",                items: [] },
  { id: "events",           label: "Events",                   items: [] },
  {
    id: "volunteer1",       label: "Volunteer",
    items: [
      { label: "Dashboard" }, { label: "Categories" },
      { label: "Volunteering Event" }, { label: "Event Requests" },
    ],
  },
  { id: "volunteer2", label: "Volunteer", note: "Second occurrence in source file", items: [] },
  {
    id: "employee",         label: "Employee",
    items: [
      { label: "All Employees" }, { label: "Department" }, { label: "Branch" },
      { label: "Business Unit" }, { label: "Division" }, { label: "Add Employee" },
      { label: "Setup Teams" }, { label: "Bonuses" }, { label: "Deductions" },
      { label: "Tax Reliefs" }, { label: "Benefits" }, { label: "Cadre" },
      { label: "Employee Transfer" },
    ],
  },
  {
    id: "confirmation",     label: "Confirmation",
    items: [{ label: "Policies" }, { label: "Evaluations" }],
  },
  { id: "enps",             label: "ENPS",                     items: [{ label: "Surveys" }] },
  { id: "safety",           label: "Safety Incident Reports",  items: [{ label: "Reports" }] },
  { id: "payments",         label: "Payments",                 items: [] },
  {
    id: "grievance",        label: "Grievance & Disciplinary",
    items: [{ label: "Policy" }, { label: "Reports" }, { label: "Query & Response" }, { label: "Case" }],
  },
  {
    id: "attendance",       label: "Attendance",
    items: [
      { label: "Attendance List" }, { label: "Devices List" },
      { label: "Shift Management" }, { label: "Attendance Settings" },
    ],
  },
  {
    id: "exit",             label: "Exit Management",
    items: [
      { label: "Policies" }, { label: "Terminations" }, { label: "Requests" },
      { label: "Templates" }, { label: "Settings" },
    ],
  },
  {
    id: "leave",            label: "Leave",
    items: [{ label: "Leave Application" }, { label: "Setup" }],
  },
  {
    id: "promotions",       label: "Promotions",
    items: [{ label: "Policies" }, { label: "Requests" }, { label: "Report" }, { label: "Committee" }, { label: "Settings" }],
  },
  {
    id: "timetracker",      label: "Time Tracker",
    items: [
      { label: "Dashboard" }, { label: "Employee Dashboard" }, { label: "Real Time" },
      { label: "Reports" }, { label: "Timeline" }, { label: "Captures" },
      { label: "Edit Time" }, { label: "Payroll" }, { label: "Settings" },
    ],
  },
  { id: "projects",         label: "Projects",                 items: [] },
  { id: "pendingapprovals", label: "Pending Approvals",        items: [] },
  {
    id: "recruitment",      label: "Recruitment",
    items: [
      { label: "Job Opportunities" }, { label: "Application Form" }, { label: "Job Requests" },
      { label: "Talent Pool" }, { label: "Interviews" }, { label: "Pre-Employment Test" },
      { label: "Onboarding" }, { label: "Settings" },
    ],
  },
  {
    id: "requisition",      label: "Requisition",
    items: [{ label: "Work Tools" }, { label: "Consumables" }, { label: "Cash Requisitions" }, { label: "Other Requisitions" }],
  },
  { id: "meetings",         label: "Meetings",                 items: [] },
  {
    id: "health",           label: "Health",
    items: [{ label: "Pay Via MyXalary" }, { label: "Buy a Health Plan" }, { label: "Purchase History" }],
  },
  {
    id: "performance",      label: "Performance",
    items: [
      { label: "Assessment Cycle" }, { label: "Goals" }, { label: "Recommendations" },
      { label: "Assessment Settings" }, { label: "Goal Settings" }, { label: "KPI Library" }, { label: "Goal Reports" },
    ],
  },
  { id: "chats",            label: "Chats & Announcements",    items: [{ label: "Settings" }] },
  { id: "jobRoles",         label: "Job Roles & Competency",   items: [] },
  {
    id: "ld",               label: "Learning & Development",
    items: [
      { label: "Trainings" }, { label: "Requests" }, { label: "Feedback" }, { label: "Courses" },
      { label: "Budget & Expenditure" }, { label: "ROI" }, { label: "Training Providers" },
    ],
  },
  {
    id: "elearning",        label: "E-Learning",
    items: [
      { label: "Upload Course" }, { label: "Organization Courses" }, { label: "Courses from Notch" },
      { label: "Learning Paths" }, { label: "Study Reports" }, { label: "Recommendations" },
      { label: "Published Courses" }, { label: "Unpublished Courses" }, { label: "Attempts" },
    ],
  },
  {
    id: "talent",           label: "Talent Management",
    items: [{ label: "Career Development" }, { label: "Succession Planning" }, { label: "Talent Review" }, { label: "Settings" }],
  },
  {
    id: "reports",          label: "Reports",
    items: [
      { label: "Performance Report" }, { label: "Recruitment Report" }, { label: "Payroll Report" },
      { label: "Employee Report" }, { label: "Compensation KPI" }, { label: "Culture KPI" }, { label: "Employment KPI" },
    ],
  },
  {
    id: "dms",              label: "Document Management System",
    items: [{ label: "Documents" }, { label: "Document Settings" }],
  },
  {
    id: "organogram",       label: "Organogram",
    items: [{ label: "Reporting Line Organogram" }, { label: "Department Organogram" }],
  },
  {
    id: "settings",         label: "Settings",
    items: [
      { label: "Approval Workflow", section: true },
      { label: "Employee Information Updates",                              sub: true },
      { label: "Leave Request",                                             sub: true },
      { label: "Recall From Leave Request",                                 sub: true },
      { label: "Employee Employment Status Updates",                        sub: true },
      { label: "Employee Compensation Updates",                             sub: true },
      { label: "Requisition - Cash Advance",                                sub: true },
      { label: "Requisition - Work Tools & Consumables",                    sub: true },
      { label: "Requisition - Cash Reimbursement",                          sub: true },
      { label: "Requisition - Other Requisitions",                          sub: true },
      { label: "Training Request",                                          sub: true },
      { label: "Employee Bank Information Updates",                         sub: true },
      { label: "Performance Goals",                                         sub: true },
      { label: "Job Request",                                               sub: true },
      { label: "Employee Final Benefits",                                   sub: true },
      { label: "Employee Termination/Resignation Request",                  sub: true },
      { label: "Shift Swap/Change Request",                                 sub: true },
      { label: "Re-employment Request",                                     sub: true },
      { label: "Attendance Escalation Request",                             sub: true },
      { label: "Employee Transfer Request",                                 sub: true },
      { label: "Employee Identification Updates",                           sub: true },
      { label: "Volunteering Event Creation",                               sub: true },
      { label: "Volunteering Hours Submission",                             sub: true },
      { label: "Volunteering Event Application",                            sub: true },
      { label: "Document Upload Request",                                   sub: true },
      { label: "Employee Tax Relief Application",                           sub: true },
      { label: "Employee Next of Kin and Beneficiary Information Updates",  sub: true },
      { label: "KPI Library",                                               sub: true },
      { label: "Time Tracker Manual Time Request",                          sub: true },
      { label: "Talent Nomination",                                         sub: true },
      { label: "License" },
      { label: "Admin Users" },
      { label: "Roles and Permissions" },
      { label: "Payroll" },
      { label: "Wallets" },
      { label: "Integrations" },
      { label: "Custom Fields" },
      { label: "Activity Logs" },
      { label: "System Logs" },
    ],
  },
];

// ── Canvas layout constants ────────────────────────────────────────────────────
const IA_NW     = 200;   // node width
const IA_HDR    = 36;    // node header height
const IA_IR     = 20;    // item-row height
const IA_IPT    = 12;    // items-area padding top
const IA_IPB    = 12;    // items-area padding bottom
const IA_COLS   = 6;
const IA_GAP    = 42;    // gap between columns
const IA_STRIDE = IA_NW + IA_GAP;  // 242

const IA_COL_X  = Array.from({ length: IA_COLS }, (_, i) => 50 + i * IA_STRIDE);
// = [50, 292, 534, 776, 1018, 1260]
const IA_COL_CX = IA_COL_X.map(x => x + IA_NW / 2);
// = [150, 392, 634, 876, 1118, 1360]
const IA_TRUNK_X = Math.round((IA_COL_CX[0] + IA_COL_CX[IA_COLS - 1]) / 2);  // 755
const IA_ROOT_W  = 268;
const IA_ROOT_H  = 58;
const IA_ROOT_Y  = 30;
const IA_ROOT_X  = IA_TRUNK_X - IA_ROOT_W / 2;

function iaNodeH(m: MapMod) {
  return m.items.length === 0 ? IA_HDR + 44 : IA_HDR + IA_IPT + m.items.length * IA_IR + IA_IPB;
}

const IA_ROWS = [
  IA_MODS.slice(0, 6),
  IA_MODS.slice(6, 12),
  IA_MODS.slice(12, 18),
  IA_MODS.slice(18, 24),
  IA_MODS.slice(24, 30),
  IA_MODS.slice(30),   // Settings alone
];

interface IARowLayout { mods: MapMod[]; busY: number; modY: number; maxH: number; }

function computeIALayout() {
  const rows: IARowLayout[] = [];
  let y = IA_ROOT_Y + IA_ROOT_H;
  for (const rowMods of IA_ROWS) {
    const maxH = Math.max(...rowMods.map(iaNodeH));
    const busY  = y + 66;
    const modY  = busY + 22;
    rows.push({ mods: rowMods, busY, modY, maxH });
    y = modY + maxH;
  }
  return { rows, canvasH: y + 80 };
}

const IA_LAYOUT   = computeIALayout();
const IA_CANVAS_W = IA_COL_X[IA_COLS - 1] + IA_NW + 60;   // 1520
const IA_CANVAS_H = IA_LAYOUT.canvasH;

function trunc(s: string, n: number) { return s.length > n ? s.slice(0, n - 1) + "…" : s; }

// ── Module node (browser-window style) ────────────────────────────────────────
function IANode({ mod, x, y, w }: { mod: MapMod; x: number; y: number; w: number }) {
  const h       = iaNodeH(mod);
  const isEmpty = mod.items.length === 0;

  return (
    <g transform={`translate(${x},${y})`}>
      {/* Drop shadow */}
      <rect x={2} y={3} width={w} height={h} rx={8} fill="rgba(68,15,124,0.10)" />
      {/* White body */}
      <rect x={0} y={0} width={w} height={h} rx={8} fill="white" stroke="#DDD5EE" strokeWidth={1} />
      {/* Purple header */}
      <rect x={0} y={0} width={w} height={IA_HDR} rx={8} fill="#440F7C" />
      {/* Square off header bottom corners */}
      <rect x={0} y={IA_HDR - 8} width={w} height={8} fill="#440F7C" />
      {/* Three dots (pink · ghost · ghost) */}
      <circle cx={12}  cy={12} r={4.5} fill="#D62196" />
      <circle cx={25}  cy={12} r={4.5} fill="rgba(255,255,255,0.38)" />
      <circle cx={38}  cy={12} r={4.5} fill="rgba(255,255,255,0.16)" />
      {/* Module name */}
      <text x={10} y={30} fontSize={10} fontWeight={700} fill="white" fontFamily="Poppins,ui-sans-serif,sans-serif">
        {trunc(mod.label, 24)}
      </text>

      {/* Empty state */}
      {isEmpty && (
        <>
          <text x={w / 2} y={IA_HDR + 20} textAnchor="middle" fontSize={8} fill="#C4AEDB" fontFamily="Poppins,sans-serif">
            {mod.note ?? "No submodules documented"}
          </text>
          <text x={w / 2} y={IA_HDR + 33} textAnchor="middle" fontSize={7} fill="#DDD5EE" fontFamily="Poppins,sans-serif">
            Needs Stakeholder Clarification
          </text>
        </>
      )}

      {/* Item rows */}
      {!isEmpty && mod.items.map((item, i) => {
        const iy        = IA_HDR + IA_IPT + i * IA_IR;
        const isSection = !!item.section;
        const isSub     = !!item.sub;
        return (
          <g key={i}>
            {/* Row divider */}
            {i > 0 && !isSection && (
              <line x1={isSub ? 18 : 8} y1={iy} x2={w - 6} y2={iy} stroke="#F0EDF5" strokeWidth={0.75} />
            )}
            {/* Section header pill */}
            {isSection && (
              <rect x={6} y={iy + 1} width={w - 12} height={IA_IR - 2} rx={3} fill="#F3EFF9" />
            )}
            {/* Label */}
            <text
              x={isSub ? 20 : 10}
              y={iy + 14}
              fontSize={isSection ? 8.5 : (isSub ? 8 : 9)}
              fontWeight={isSection ? 700 : 400}
              fill={isSection ? "#440F7C" : (isSub ? "#7C6FA0" : "#2D2B3D")}
              fontFamily="Poppins,sans-serif"
            >
              {trunc(item.label, isSub ? 30 : 26)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ── SitemapView ── full IA canvas, no expand/collapse, all content visible ─────
function SitemapView() {
  const [panX, setPanX]         = useState(0);
  const [panY, setPanY]         = useState(0);
  const [zoom, setZoom]         = useState(1);
  const [dragging, setDragging] = useState(false);
  const [drag0, setDrag0]       = useState({ mx: 0, my: 0, px: 0, py: 0 });
  const containerRef            = useRef<HTMLDivElement>(null);

  const fitToScreen = () => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    const pad = 40;
    const s   = Math.min(0.97, (width - pad) / IA_CANVAS_W, (height - pad) / IA_CANVAS_H);
    const cx  = Math.max(pad / 2, (width - IA_CANVAS_W * s) / 2);
    setZoom(s);
    setPanX(cx);
    setPanY(pad / 2);
  };

  useEffect(() => { fitToScreen(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const f = e.deltaY < 0 ? 1.12 : 0.9;
    setZoom(p => Math.max(0.05, Math.min(6, p * f)));
  };
  const onMDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setDragging(true);
    setDrag0({ mx: e.clientX, my: e.clientY, px: panX, py: panY });
  };
  const onMMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setPanX(drag0.px + e.clientX - drag0.mx);
    setPanY(drag0.py + e.clientY - drag0.my);
  };
  const onMUp = () => setDragging(false);

  const LC = "#C0A9D8";  // connector line color
  const ROOT_BOTTOM  = IA_ROOT_Y + IA_ROOT_H;
  const LAST_BUS_Y   = IA_LAYOUT.rows[IA_LAYOUT.rows.length - 1].busY;

  return (
    <div className="flex flex-col" style={{ height: "100%", overflow: "hidden" }}>

      {/* Header */}
      <div className="flex items-center justify-between shrink-0 px-4 py-2 border-b border-border" style={{ background: "white" }}>
        <div>
          <div className="font-bold text-sm" style={{ color: "#1A1A2E" }}>NotchHR Information Architecture</div>
          <div className="text-xs" style={{ color: "#5E5873" }}>
            {IA_MODS.length} modules · all submodules visible · source: notchhr-IA.txt · no grouping applied
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={fitToScreen}
            className="text-xs px-3 py-1.5 rounded-lg border border-border font-medium hover:bg-purple-50"
            style={{ color: "#440F7C" }}>Fit to screen</button>
          <button onClick={() => setZoom(p => Math.min(6, p * 1.25))}
            className="w-7 h-7 rounded-lg border border-border flex items-center justify-center font-bold text-lg leading-none"
            style={{ color: "#440F7C" }}>+</button>
          <button onClick={() => setZoom(p => Math.max(0.05, p / 1.25))}
            className="w-7 h-7 rounded-lg border border-border flex items-center justify-center font-bold text-lg leading-none"
            style={{ color: "#440F7C" }}>−</button>
          <button onClick={() => { setZoom(1); setPanX(20); setPanY(20); }}
            className="text-xs px-2 py-1.5 rounded-lg border border-border"
            style={{ color: "#9CA3AF" }}>1:1</button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        style={{ flex: 1, overflow: "hidden", background: "#F7F4FB", cursor: dragging ? "grabbing" : "grab" }}
        onWheel={onWheel}
        onMouseDown={onMDown}
        onMouseMove={onMMove}
        onMouseUp={onMUp}
        onMouseLeave={onMUp}
      >
        <svg width="100%" height="100%" style={{ display: "block" }}>
          <g transform={`translate(${panX},${panY}) scale(${zoom})`}>

            {/* Root node */}
            <g>
              <rect x={IA_ROOT_X + 3} y={IA_ROOT_Y + 4} width={IA_ROOT_W} height={IA_ROOT_H} rx={12} fill="rgba(68,15,124,0.2)" />
              <rect x={IA_ROOT_X} y={IA_ROOT_Y} width={IA_ROOT_W} height={IA_ROOT_H} rx={12} fill="#440F7C" />
              <text x={IA_TRUNK_X} y={IA_ROOT_Y + 26} textAnchor="middle"
                fontSize={16} fontWeight={800} fill="white"
                fontFamily="Poppins,ui-sans-serif,sans-serif" letterSpacing="0.5">NotchHR</text>
              <text x={IA_TRUNK_X} y={IA_ROOT_Y + 44} textAnchor="middle"
                fontSize={8.5} fill="rgba(255,255,255,0.58)"
                fontFamily="Poppins,sans-serif">Information Architecture · Current State · {IA_MODS.length} modules</text>
            </g>

            {/* Trunk (vertical spine from root through all buses) */}
            <line x1={IA_TRUNK_X} y1={ROOT_BOTTOM} x2={IA_TRUNK_X} y2={LAST_BUS_Y} stroke={LC} strokeWidth={2} />

            {/* Each row: bus line + junction dots + drop lines + nodes */}
            {IA_LAYOUT.rows.map((row, ri) => {
              const isLast   = ri === IA_LAYOUT.rows.length - 1;
              const busCols  = Math.min(row.mods.length, IA_COLS);
              const busLeft  = isLast ? IA_TRUNK_X : IA_COL_CX[0];
              const busRight = isLast ? IA_TRUNK_X : IA_COL_CX[busCols - 1];

              return (
                <g key={ri}>
                  {/* Horizontal bus */}
                  <line x1={busLeft} y1={row.busY} x2={busRight} y2={row.busY} stroke={LC} strokeWidth={1.5} />

                  {row.mods.map((mod, ci) => {
                    const cx = isLast ? IA_TRUNK_X : IA_COL_CX[ci];
                    const nx = isLast ? IA_TRUNK_X - IA_NW / 2 : IA_COL_X[ci];

                    return (
                      <g key={mod.id}>
                        {/* Junction dot on bus */}
                        <circle cx={cx} cy={row.busY} r={4} fill={LC} />
                        {/* Drop from bus to node top */}
                        <line x1={cx} y1={row.busY} x2={cx} y2={row.modY} stroke={LC} strokeWidth={1.5} />
                        {/* Node */}
                        <IANode mod={mod} x={nx} y={row.modY} w={IA_NW} />
                      </g>
                    );
                  })}
                </g>
              );
            })}

          </g>
        </svg>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-3 shrink-0 px-4 py-1.5 border-t border-border text-xs" style={{ background: "white", color: "#9CA3AF" }}>
        <span>Scroll to zoom · drag to pan</span>
        <span>·</span>
        <span style={{ color: "#440F7C", fontWeight: 600 }}>■</span>
        <span>Module</span>
        <span>·</span>
        <span style={{ color: "#D62196" }}>●</span>
        <span>Items visible inside each node (no expand required)</span>
        <span>·</span>
        <span>No grouping or categorization applied · source: notchhr-IA.txt</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// FLOWCHART VIEW
// ═══════════════════════════════════════════════════════════════════════════════

// ── Flowchart diagram types & data ────────────────────────────────────────────

interface FNode { id: string; label: string; sub?: string; type: "start" | "end" | "process" | "decision"; x: number; y: number; w: number; h: number; }
interface FEdge { from: string; to: string; fromPort?: string; toPort?: string; label?: string; }
interface FlowDef { id: string; title: string; nodes: FNode[]; edges: FEdge[]; cw: number; ch: number; }

const NW = 210;

const FLOW_MAIN: FlowDef = {
  id: "main", title: "Main Navigation Flow", cw: 460, ch: 660,
  nodes: [
    { id: "f0", label: "Login",               sub: "User authenticates",               type: "start",    x: 125, y: 0,   w: NW, h: 38 },
    { id: "f1", label: "NotchHR Dashboard",   sub: "Overview · metrics · pending items", type: "process",  x: 125, y: 78,  w: NW, h: 46 },
    { id: "f2", label: "Select Module",        sub: "App Launcher or nav menu — 30 modules", type: "decision", x: 125, y: 174, w: NW, h: 54 },
    { id: "f3", label: "Module Home Page",     sub: "Module-specific landing page",     type: "process",  x: 125, y: 278, w: NW, h: 46 },
    { id: "f4", label: "Submodule / Section",  sub: "Specific feature area",            type: "process",  x: 125, y: 364, w: NW, h: 46 },
    { id: "f5", label: "Page / Feature",       sub: "Task destination page",            type: "process",  x: 125, y: 450, w: NW, h: 46 },
    { id: "f6", label: "User Action",          sub: "Create · Edit · View · Approve",   type: "process",  x: 125, y: 536, w: NW, h: 46 },
    { id: "f7", label: "Result",               sub: "Saved · Pending · Confirmed",      type: "end",      x: 125, y: 622, w: NW, h: 38 },
  ],
  edges: [
    { from: "f0", to: "f1", fromPort: "bottom", toPort: "top" },
    { from: "f1", to: "f2", fromPort: "bottom", toPort: "top" },
    { from: "f2", to: "f3", fromPort: "bottom", toPort: "top" },
    { from: "f3", to: "f4", fromPort: "bottom", toPort: "top" },
    { from: "f4", to: "f5", fromPort: "bottom", toPort: "top" },
    { from: "f5", to: "f6", fromPort: "bottom", toPort: "top" },
    { from: "f6", to: "f7", fromPort: "bottom", toPort: "top" },
  ],
};

const FLOW_LEAVE: FlowDef = {
  id: "leave", title: "Leave Request Flow", cw: 520, ch: 590,
  nodes: [
    { id: "l0",  label: "Employee — Dashboard",    sub: "Logged-in employee",              type: "start",    x: 155, y: 0,   w: NW, h: 38 },
    { id: "l1",  label: "Leave Module",             sub: "Navigates from dashboard",        type: "process",  x: 155, y: 78,  w: NW, h: 46 },
    { id: "l2",  label: "Leave Application",        sub: "Fills date range · leave type",   type: "process",  x: 155, y: 164, w: NW, h: 46 },
    { id: "l3",  label: "Submit Request",            sub: "Request enters approval queue",   type: "process",  x: 155, y: 250, w: NW, h: 46 },
    { id: "l4",  label: "Pending Approvals Queue",  sub: "Appears in manager's inbox",      type: "process",  x: 155, y: 336, w: NW, h: 46 },
    { id: "l5",  label: "Approve or Reject?",        sub: "Manager reviews and decides",     type: "decision", x: 155, y: 422, w: NW, h: 56 },
    { id: "l6a", label: "Approved",                 sub: "Leave recorded · employee notified", type: "end",   x: 10,  y: 538, w: 180, h: 38 },
    { id: "l6b", label: "Rejected",                 sub: "Reason given · employee notified",  type: "end",   x: 330, y: 538, w: 180, h: 38 },
  ],
  edges: [
    { from: "l0", to: "l1",  fromPort: "bottom", toPort: "top" },
    { from: "l1", to: "l2",  fromPort: "bottom", toPort: "top" },
    { from: "l2", to: "l3",  fromPort: "bottom", toPort: "top" },
    { from: "l3", to: "l4",  fromPort: "bottom", toPort: "top" },
    { from: "l4", to: "l5",  fromPort: "bottom", toPort: "top" },
    { from: "l5", to: "l6a", fromPort: "left",   toPort: "top", label: "Approve" },
    { from: "l5", to: "l6b", fromPort: "right",  toPort: "top", label: "Reject" },
  ],
};

const FLOW_RECRUIT: FlowDef = {
  id: "recruitment", title: "Recruitment Flow", cw: 500, ch: 840,
  nodes: [
    { id: "r0",  label: "HR / Recruiter",          sub: "Initiates recruitment process",    type: "start",    x: 145, y: 0,   w: NW, h: 38 },
    { id: "r1",  label: "Recruitment Module",       sub: "Module home page",                 type: "process",  x: 145, y: 78,  w: NW, h: 46 },
    { id: "r2",  label: "Job Opportunities",         sub: "Create or manage job listings",    type: "process",  x: 145, y: 164, w: NW, h: 46 },
    { id: "r3",  label: "Post Job Listing",          sub: "Internal or external publication", type: "process",  x: 145, y: 250, w: NW, h: 46 },
    { id: "r4",  label: "Applications Received",     sub: "Via Application Form submodule",   type: "process",  x: 145, y: 336, w: NW, h: 46 },
    { id: "r5",  label: "Screen → Talent Pool",      sub: "Qualified candidates shortlisted", type: "process",  x: 145, y: 422, w: NW, h: 46 },
    { id: "r6",  label: "Interviews",                sub: "Scheduled · conducted · scored",   type: "process",  x: 145, y: 508, w: NW, h: 46 },
    { id: "r7",  label: "Pre-Employment Test",        sub: "Assigned and results recorded",    type: "process",  x: 145, y: 594, w: NW, h: 46 },
    { id: "r8",  label: "Candidate Selected?",        sub: "Hiring decision made",             type: "decision", x: 145, y: 680, w: NW, h: 56 },
    { id: "r9a", label: "Onboarding",                sub: "Employee record initiated",        type: "end",      x: 10,  y: 796, w: 180, h: 38 },
    { id: "r9b", label: "Not Selected",              sub: "Candidate notified",               type: "end",      x: 310, y: 796, w: 180, h: 38 },
  ],
  edges: [
    { from: "r0", to: "r1",  fromPort: "bottom", toPort: "top" },
    { from: "r1", to: "r2",  fromPort: "bottom", toPort: "top" },
    { from: "r2", to: "r3",  fromPort: "bottom", toPort: "top" },
    { from: "r3", to: "r4",  fromPort: "bottom", toPort: "top" },
    { from: "r4", to: "r5",  fromPort: "bottom", toPort: "top" },
    { from: "r5", to: "r6",  fromPort: "bottom", toPort: "top" },
    { from: "r6", to: "r7",  fromPort: "bottom", toPort: "top" },
    { from: "r7", to: "r8",  fromPort: "bottom", toPort: "top" },
    { from: "r8", to: "r9a", fromPort: "left",   toPort: "top", label: "Yes" },
    { from: "r8", to: "r9b", fromPort: "right",  toPort: "top", label: "No" },
  ],
};

const FLOW_APPROVAL: FlowDef = {
  id: "approval", title: "Approval Workflow Flow", cw: 560, ch: 520,
  nodes: [
    { id: "a0",  label: "Request Submitted",           sub: "Leave · Requisition · Transfer · Training…", type: "process",  x: 175, y: 0,   w: NW, h: 46 },
    { id: "a1",  label: "Settings: Approval Workflow", sub: "Routes request to correct approver(s)",       type: "process",  x: 175, y: 86,  w: NW, h: 46 },
    { id: "a2",  label: "Pending Approvals Queue",     sub: "Item appears in approver's inbox",            type: "process",  x: 175, y: 172, w: NW, h: 46 },
    { id: "a3",  label: "Approver Reviews",            sub: "Details · history · context",                 type: "process",  x: 175, y: 258, w: NW, h: 46 },
    { id: "a4",  label: "Approve or Reject?",           sub: "Approver makes decision",                     type: "decision", x: 175, y: 344, w: NW, h: 56 },
    { id: "a5a", label: "Approved",                    sub: "Process continues · requestor notified",      type: "end",      x: 20,  y: 460, w: 190, h: 46 },
    { id: "a5b", label: "Rejected",                    sub: "Rejection logged · requestor notified",       type: "end",      x: 350, y: 460, w: 190, h: 46 },
  ],
  edges: [
    { from: "a0", to: "a1",  fromPort: "bottom", toPort: "top" },
    { from: "a1", to: "a2",  fromPort: "bottom", toPort: "top" },
    { from: "a2", to: "a3",  fromPort: "bottom", toPort: "top" },
    { from: "a3", to: "a4",  fromPort: "bottom", toPort: "top" },
    { from: "a4", to: "a5a", fromPort: "left",   toPort: "top", label: "Approve" },
    { from: "a4", to: "a5b", fromPort: "right",  toPort: "top", label: "Reject" },
  ],
};

const ALL_FLOWS = [FLOW_MAIN, FLOW_LEAVE, FLOW_RECRUIT, FLOW_APPROVAL];

// Flowchart node colour tokens
const FC: Record<string, { fill: string; stroke: string; text: string; sub: string }> = {
  start:    { fill: "#440F7C", stroke: "#440F7C", text: "white",   sub: "rgba(255,255,255,0.6)" },
  end:      { fill: "#F3EFF9", stroke: "#440F7C", text: "#440F7C", sub: "#7C3AED" },
  process:  { fill: "white",   stroke: "#D1D5DB", text: "#1A1A2E", sub: "#9CA3AF" },
  decision: { fill: "#FDF2F9", stroke: "#D62196", text: "#D62196", sub: "#D6219870" },
};
const FC_SEL: Record<string, { fill: string; stroke: string; text: string }> = {
  start:    { fill: "#2D0961",  stroke: "#2D0961", text: "white"   },
  end:      { fill: "#EDE9FF",  stroke: "#440F7C", text: "#440F7C" },
  process:  { fill: "#F3EFF9",  stroke: "#440F7C", text: "#440F7C" },
  decision: { fill: "#FCE7F3",  stroke: "#9D174D", text: "#9D174D" },
};

function fcPort(n: FNode, port: string): [number, number] {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2;
  if (port === "bottom") return [cx, n.y + n.h];
  if (port === "top")    return [cx, n.y];
  if (port === "left")   return [n.x, cy];
  if (port === "right")  return [n.x + n.w, cy];
  return [cx, n.y + n.h];
}

function fcPath(fn: FNode, tn: FNode, fp: string, tp: string): string {
  const [fx, fy] = fcPort(fn, fp);
  const [tx2, ty2] = fcPort(tn, tp);
  const AO = 8;
  let ex = tx2, ey = ty2;
  if (tp === "top")    ey -= AO;
  if (tp === "bottom") ey += AO;
  if (tp === "left")   ex -= AO;
  if (tp === "right")  ex += AO;

  if (Math.abs(fx - ex) < 2) return `M ${fx} ${fy} L ${ex} ${ey}`;
  if (fp === "bottom" || fp === "top") {
    const mY = (fy + ey) / 2;
    return `M ${fx} ${fy} V ${mY} H ${ex} V ${ey}`;
  }
  return `M ${fx} ${fy} H ${ex} V ${ey}`;
}

function FlowDiagram({ flow, selId, onSel }: { flow: FlowDef; selId: string | null; onSel: (id: string | null) => void }) {
  const selEdgeKeys = useMemo(() => {
    if (!selId) return new Set<string>();
    const s = new Set<string>();
    flow.edges.forEach(e => { if (e.from === selId || e.to === selId) s.add(e.from + "→" + e.to); });
    return s;
  }, [selId, flow.edges]);
  const selNodeIds = useMemo(() => {
    if (!selId) return new Set<string>();
    const s = new Set<string>([selId]);
    flow.edges.forEach(e => { if (e.from === selId) s.add(e.to); if (e.to === selId) s.add(e.from); });
    return s;
  }, [selId, flow.edges]);

  const PAD = 28;
  return (
    <svg width={flow.cw + PAD * 2} height={flow.ch + PAD * 2} style={{ display: "block", margin: "0 auto" }}>
      <defs>
        <marker id="fca"  markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M1,1 L7,4 L1,7 Z" fill="#94A3B8" /></marker>
        <marker id="fcah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M1,1 L7,4 L1,7 Z" fill="#440F7C" /></marker>
      </defs>
      <g transform={`translate(${PAD},${PAD})`}>

        {/* ── Edges ── */}
        {flow.edges.map(e => {
          const fn = flow.nodes.find(n => n.id === e.from)!;
          const tn = flow.nodes.find(n => n.id === e.to)!;
          const key = e.from + "→" + e.to;
          const isHi = selEdgeKeys.has(key);
          const dim  = !!selId && !isHi;
          const fp = e.fromPort ?? "bottom";
          const tp = e.toPort ?? "top";
          const d = fcPath(fn, tn, fp, tp);

          // Label position: midpoint of path, offset
          const [fx, fy] = fcPort(fn, fp);
          const [tx2, ty2] = fcPort(tn, tp);
          const lx = (fp === "left" || fp === "right") ? (fn.x + tn.x + tn.w) / 2 + (fp === "left" ? -38 : 8) : (fx + tx2) / 2 + 10;
          const ly = (fp === "left" || fp === "right") ? (fy + ty2) / 2 - 6 : (fy + ty2) / 2 - 6;

          return (
            <g key={key} opacity={dim ? 0.15 : 1}>
              <path d={d} fill="none" stroke={isHi ? "#440F7C" : "#94A3B8"} strokeWidth={isHi ? 2 : 1.5}
                markerEnd={isHi ? "url(#fcah)" : "url(#fca)"} />
              {e.label && (
                <text x={lx} y={ly} fontSize={9} fontWeight={600} fontFamily="Poppins,sans-serif"
                  fill={isHi ? "#440F7C" : "#94A3B8"} textAnchor="middle">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}

        {/* ── Nodes ── */}
        {flow.nodes.map(node => {
          const isSel = node.id === selId;
          const isHi  = selNodeIds.has(node.id);
          const dim   = !!selId && !isHi;
          const c  = FC[node.type];
          const cs = FC_SEL[node.type];
          const cx = node.x + node.w / 2;
          const cy = node.y + node.h / 2;

          return (
            <g key={node.id} opacity={dim ? 0.18 : 1} style={{ cursor: "pointer" }}
              onClick={() => onSel(isSel ? null : node.id)}>
              {/* Node shape */}
              {node.type === "decision" ? (
                <polygon
                  points={`${cx},${node.y} ${node.x + node.w},${cy} ${cx},${node.y + node.h} ${node.x},${cy}`}
                  fill={isSel ? cs.fill : c.fill}
                  stroke={isSel ? cs.stroke : isHi ? "#440F7C" : c.stroke}
                  strokeWidth={isSel || isHi ? 2 : 1.5}
                />
              ) : (
                <rect x={node.x} y={node.y} width={node.w} height={node.h}
                  rx={node.type === "start" || node.type === "end" ? 19 : 7}
                  fill={isSel ? cs.fill : c.fill}
                  stroke={isSel ? cs.stroke : isHi ? "#440F7C" : c.stroke}
                  strokeWidth={isSel || isHi ? 2 : 1.5}
                />
              )}
              {/* Label */}
              <text x={cx} y={cy + (node.sub ? -6 : 0)}
                fontSize={10} fontWeight={700} textAnchor="middle" dominantBaseline="middle"
                fill={isSel ? cs.text : c.text}
                fontFamily="Poppins,sans-serif">
                {node.label}
              </text>
              {/* Sub-label */}
              {node.sub && (
                <text x={cx} y={cy + 9}
                  fontSize={7.5} textAnchor="middle" dominantBaseline="middle"
                  fill={isSel ? cs.text + "99" : c.sub}
                  fontFamily="Poppins,sans-serif">
                  {node.sub}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function FlowchartView() {
  const [activeId, setActiveId] = useState("main");
  const [selId, setSelId] = useState<string | null>(null);
  const flow = ALL_FLOWS.find(f => f.id === activeId) ?? FLOW_MAIN;

  return (
    <div className="flex flex-col p-4" style={{ minHeight: 600 }}>
      <div className="mb-3">
        <h2 className="text-xl font-bold" style={{ color: "#1A1A2E" }}>NotchHR User & Navigation Flow</h2>
        <p className="text-xs" style={{ color: "#5E5873" }}>
          Directed flowcharts showing how users move through key processes. Click any node to highlight its connections.
        </p>
      </div>

      {/* Flow tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {ALL_FLOWS.map(f => (
          <button key={f.id} onClick={() => { setActiveId(f.id); setSelId(null); }}
            className="text-xs px-4 py-1.5 rounded-full font-medium transition-colors"
            style={{ background: activeId === f.id ? "#440F7C" : "#F3EFF9", color: activeId === f.id ? "white" : "#440F7C" }}>
            {f.title}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mb-4">
        {[
          { label: "Start / Actor",    fill: "#440F7C", stroke: "#440F7C" },
          { label: "Process / Page",   fill: "white",   stroke: "#D1D5DB" },
          { label: "Decision Point",   fill: "#FDF2F9", stroke: "#D62196", diamond: true },
          { label: "End State",        fill: "#F3EFF9", stroke: "#440F7C" },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5 text-xs" style={{ color: "#5E5873" }}>
            {l.diamond ? (
              <svg width="14" height="14"><polygon points="7,1 13,7 7,13 1,7" fill={l.fill} stroke={l.stroke} strokeWidth="1.5" /></svg>
            ) : (
              <div className="w-3.5 h-3.5 rounded border" style={{ background: l.fill, borderColor: l.stroke }} />
            )}
            {l.label}
          </div>
        ))}
        <div className="flex items-center gap-1.5 text-xs" style={{ color: "#5E5873" }}>
          <svg width="28" height="12">
            <defs><marker id="leg-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M1,1 L6,3.5 L1,6 Z" fill="#94A3B8" /></marker></defs>
            <line x1="2" y1="6" x2="21" y2="6" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#leg-arr)" />
          </svg>
          Flow direction
        </div>
      </div>

      {/* Diagram canvas */}
      <div className="rounded-2xl border border-border overflow-auto flex-1"
        style={{ background: "#FAFAF9", minHeight: 400 }}>
        <FlowDiagram flow={flow} selId={selId} onSel={setSelId} />
      </div>

      <div className="mt-3 p-3 rounded-xl border border-border text-xs" style={{ background: "#F8F7FA", color: "#5E5873" }}>
        <strong style={{ color: "#1A1A2E" }}>Note:</strong> Conceptual flows based on the product structure (notchhr-IA.txt).
        Exact screen transitions and decision logic require verification. Mark as <StatusBadge status="Needs Verification" /> until confirmed.
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DOCUMENTATION HUB VIEWS
// ═══════════════════════════════════════════════════════════════════════════════

function DocsOverviewView({ onNavigate }: { onNavigate: (v: DocView, modId?: string) => void }) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <SectionHeader title="NotchHR Documentation Hub" subtitle="Structured documentation for the NotchHR product. All items are status-tagged based on verification level." />

      <div className="p-5 rounded-2xl border border-border mb-6" style={{ background: "white" }}>
        <h3 className="text-sm font-bold mb-2" style={{ color: "#440F7C" }}>What is NotchHR?</h3>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "#5E5873" }}>
          NotchHR is a Human Resource Management System (HRMS). Based on the available product structure,
          it includes {TOTAL_MODULES} modules with {TOTAL_SUBMODULES} documented submodules
          and {TOTAL_WORKFLOWS} configurable approval workflow types.
        </p>
        <StatusBadge status="Partially Documented" />
        <p className="text-xs mt-2" style={{ color: "#9CA3AF" }}>
          Source: notchhr-IA.txt · Product description needs verification from stakeholders
        </p>
      </div>

      {/* Source-file disclaimer */}
      <div className="flex items-start gap-2 p-3 rounded-xl mb-4" style={{ background: "#FFFBEB", border: "1px solid #FDE68A" }}>
        <AlertCircle size={13} style={{ color: "#D97706", marginTop: 1, flexShrink: 0 }} />
        <p className="text-xs" style={{ color: "#5E5873" }}>
          Modules are listed in the order they appear in the source file (notchhr-IA.txt).
          No grouping, categorization, or reordering has been applied.
          Organizational structure is a pending stakeholder decision.
        </p>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#5E5873" }}>
          Modules — as listed in source file ({TOTAL_MODULES})
        </div>
      </div>

      <div className="rounded-xl border border-border overflow-hidden" style={{ background: "white" }}>
        {MODULES.map((mod, i) => {
          const Icon = mod.icon;
          return (
            <button key={mod.id} onClick={() => onNavigate("docs-module", mod.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
              style={{ borderTop: i > 0 ? "1px solid #F1F5F9" : undefined }}>
              <div className="w-5 h-5 shrink-0 flex items-center justify-center">
                <Icon size={14} style={{ color: "#440F7C" }} />
              </div>
              <span className="text-xs font-medium w-5 shrink-0 text-right" style={{ color: "#9CA3AF" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 text-sm font-medium" style={{ color: "#1A1A2E" }}>{mod.label}</span>
              {mod.submodules.length > 0 && (
                <span className="text-xs" style={{ color: "#9CA3AF" }}>{mod.submodules.length} submodules</span>
              )}
              <StatusBadge status={mod.status} />
              <ChevronRight size={13} style={{ color: "#9CA3AF" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DocModuleView({ moduleId, onBack }: { moduleId: string; onBack: () => void }) {
  const mod = getMod(moduleId);
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  if (!mod) return <div className="p-6 text-sm" style={{ color: "#5E5873" }}>Module not found.</div>;
  const Icon = mod.icon;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium mb-4 hover:opacity-70 transition-opacity" style={{ color: "#440F7C" }}>
        <ArrowLeft size={13} /> All Modules
      </button>
      {/* Module header */}
      <div className="flex items-start gap-4 p-5 rounded-2xl mb-6" style={{ background: "#F3EFF9" }}>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "#440F7C" }}>
          <Icon size={22} className="text-white" />
        </div>
        <div className="flex-1">
          <div className="text-xs font-medium uppercase tracking-widest mb-0.5" style={{ color: "#440F7C" }}>NotchHR Module</div>
          <h2 className="text-xl font-bold mb-1" style={{ color: "#1A1A2E" }}>{mod.label}</h2>
          <p className="text-sm mb-3" style={{ color: "#5E5873" }}>{mod.description}</p>
          <StatusBadge status={mod.status} />
        </div>
      </div>

      <div className="space-y-4">
        {/* Purpose */}
        <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Purpose</div>
          <p className="text-sm" style={{ color: "#5E5873" }}>{mod.purpose}</p>
        </div>

        {/* Key capabilities */}
        <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Key Capabilities</div>
          <ul className="space-y-1">
            {mod.keyCapabilities.map((cap, i) => (
              <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#5E5873" }}>
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: "#440F7C" }} />{cap}
              </li>
            ))}
          </ul>
        </div>

        {/* Submodules */}
        {mod.submodules.length > 0 && (
          <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#440F7C" }}>
              Submodules <span className="font-normal opacity-60">({mod.submodules.length})</span>
            </div>
            <div className="space-y-1">
              {mod.submodules.map(sub => {
                const isExp = expandedSub === sub.id;
                return (
                  <div key={sub.id}>
                    <button onClick={() => setExpandedSub(isExp ? null : sub.id)}
                      className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <ChevronRight size={12} style={{ color: "#440F7C" }} className={`transition-transform ${isExp ? "rotate-90" : ""}`} />
                      <span className="flex-1 text-left text-sm font-medium" style={{ color: "#1A1A2E" }}>{sub.label}</span>
                      <StatusBadge status={sub.status} />
                      {sub.children && <span className="text-xs" style={{ color: "#9CA3AF" }}>{sub.children.length} workflow types</span>}
                    </button>
                    {isExp && sub.children && (
                      <div className="ml-6 mb-2 p-3 rounded-lg" style={{ background: "#F8F7FA" }}>
                        <div className="text-xs font-semibold mb-2" style={{ color: "#5E5873" }}>Configurable workflow types:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                          {sub.children.map((child, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-xs" style={{ color: "#5E5873" }}>
                              <div className="w-1 h-1 rounded-full shrink-0" style={{ background: "#440F7C" }} />{child}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Grid: Users, Related, Workflows */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Typical Users</div>
            {mod.typicalUsers.map((u, i) => <div key={i} className="text-xs py-0.5" style={{ color: "#5E5873" }}>· {u}</div>)}
            <div className="mt-2"><StatusBadge status="Needs Verification" /></div>
          </div>
          <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Related Modules</div>
            {mod.relatedModules.map((r, i) => <div key={i} className="text-xs py-0.5" style={{ color: "#5E5873" }}>· {r}</div>)}
            <div className="mt-2"><StatusBadge status="Needs Verification" /></div>
          </div>
          <div className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Main Workflows</div>
            {mod.mainWorkflows.map((w, i) => <div key={i} className="text-xs py-0.5" style={{ color: "#5E5873" }}>· {w}</div>)}
            <div className="mt-2"><StatusBadge status="Needs Verification" /></div>
          </div>
        </div>

        {/* Notes */}
        {mod.notes && (
          <div className="p-4 rounded-xl border border-border" style={{ background: "#FFFBEB" }}>
            <div className="flex items-start gap-2">
              <AlertCircle size={14} style={{ color: "#D97706", marginTop: 1 }} />
              <div>
                <div className="text-xs font-bold mb-1" style={{ color: "#D97706" }}>Documentation Notes</div>
                <p className="text-xs" style={{ color: "#5E5873" }}>{mod.notes}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SALES DOCUMENTATION VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function SalesOverviewView({ onNavigate }: { onNavigate: (v: DocView, modId?: string) => void }) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <SectionHeader title="Sales & Product Explanation" subtitle="Reference documentation for sales teams and customer-facing explanations." />

      <div className="p-5 rounded-2xl border-2 mb-6" style={{ background: "#F8F7FA", borderColor: "#E5E7EB" }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Product Overview — What is NotchHR?</div>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "#5E5873" }}>
          NotchHR is an all-in-one Human Resource Management System designed to manage the complete employee lifecycle and core HR functions from a single platform.
          The platform covers workforce management, time and attendance, recruitment, performance, learning, payroll processing, and administration.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          {[{ n: TOTAL_MODULES, l: "Modules" }, { n: TOTAL_SUBMODULES, l: "Submodules" }, { n: TOTAL_WORKFLOWS, l: "Configurable Workflows" }, { n: CATEGORIES.length, l: "Functional Areas" }].map(s => (
            <div key={s.l} className="p-3 rounded-xl text-center" style={{ background: "white", border: "1px solid #E5E7EB" }}>
              <div className="text-xl font-bold" style={{ color: "#440F7C" }}>{s.n}</div>
              <div className="text-xs" style={{ color: "#5E5873" }}>{s.l}</div>
            </div>
          ))}
        </div>
        <StatusBadge status="Partially Documented" />
        <span className="text-xs ml-2" style={{ color: "#9CA3AF" }}>Marketing copy and positioning statements require additional review.</span>
      </div>

      <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#5E5873" }}>Module Explainers</div>
      <div className="space-y-2">
        {MODULES.map(mod => {
          const Icon = mod.icon;
          return (
            <button key={mod.id} onClick={() => onNavigate("sales-modules", mod.id)}
              className="w-full flex items-center gap-3 p-4 rounded-xl border border-border hover:shadow-sm hover:border-purple-200 transition-all text-left"
              style={{ background: "white" }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "#F3EFF9" }}>
                <Icon size={14} style={{ color: "#440F7C" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold" style={{ color: "#1A1A2E" }}>{mod.label}</div>
                <div className="text-xs truncate" style={{ color: "#5E5873" }}>{mod.description}</div>
              </div>
              <StatusBadge status={mod.status} />
              <ChevronRight size={13} style={{ color: "#9CA3AF" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SalesModuleView({ moduleId, onBack }: { moduleId: string; onBack: () => void }) {
  const mod = getMod(moduleId);
  if (!mod) return null;
  const Icon = mod.icon;

  const sections = [
    { label: "What it is", content: mod.description },
    { label: "What it does", content: mod.purpose },
    { label: "Who it is for", content: mod.typicalUsers.join(", ") || "Content Required", status: "Needs Verification" as DocStatus },
    { label: "Key capabilities", list: mod.keyCapabilities },
    { label: "Business problem it addresses", content: "Content Required — requires input from product/sales team.", status: "Content Required" as DocStatus },
    { label: "How it fits into NotchHR", content: `${mod.label} is a module in NotchHR. It works alongside: ${mod.relatedModules.join(", ")}.`, status: "Needs Verification" as DocStatus },
    { label: "Typical customer explanation", content: "Content Required — sales script to be developed with sales team.", status: "Content Required" as DocStatus },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium mb-4 hover:opacity-70 transition-opacity" style={{ color: "#440F7C" }}>
        <ArrowLeft size={13} /> Sales Docs
      </button>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#F3EFF9" }}>
          <Icon size={18} style={{ color: "#440F7C" }} />
        </div>
        <div>
          <div className="text-xs" style={{ color: "#440F7C" }}>NotchHR Module</div>
          <h2 className="text-xl font-bold" style={{ color: "#1A1A2E" }}>Understanding {mod.label}</h2>
        </div>
      </div>
      <p className="text-xs mb-5" style={{ color: "#9CA3AF" }}>Sales & Customer Explanation Document · <StatusBadge status={mod.status} /></p>

      <div className="space-y-3">
        {sections.map((sec, i) => (
          <div key={i} className="p-4 rounded-xl border border-border" style={{ background: "white" }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>{sec.label}</div>
            {sec.list ? (
              <ul className="space-y-1">
                {sec.list.map((item, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm" style={{ color: "#5E5873" }}>
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: "#440F7C" }} />{item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm" style={{ color: "#5E5873" }}>{sec.content}</p>
            )}
            {sec.status && <div className="mt-2"><StatusBadge status={sec.status} /></div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT REFERENCE VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function ProductReferenceView() {
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "module" | "submodule" | "workflow">("all");
  const [filterStatus, setFilterStatus] = useState<DocStatus | "all">("all");

  interface RefRow {
    name: string; type: string; parent: string; description: string;
    status: DocStatus; source: string; lastUpdated: string;
  }

  const allRows = useMemo<RefRow[]>(() => {
    const rows: RefRow[] = [];
    MODULES.forEach(mod => {
      rows.push({
        name: mod.label, type: "Module", parent: "NotchHR",
        description: mod.description, status: mod.status,
        source: "notchhr-IA.txt", lastUpdated: TODAY,
      });
      mod.submodules.forEach(sub => {
        rows.push({
          name: sub.label, type: "Submodule", parent: mod.label,
          description: sub.children ? `${sub.children.length} configurable workflow types` : "Navigation destination within " + mod.label,
          status: sub.status, source: "notchhr-IA.txt", lastUpdated: TODAY,
        });
        sub.children?.forEach(child => {
          rows.push({
            name: child, type: "Workflow", parent: `${mod.label} > ${sub.label}`,
            description: "Configurable approval workflow type",
            status: "Documented", source: "notchhr-IA.txt", lastUpdated: TODAY,
          });
        });
      });
    });
    return rows;
  }, []);

  const filtered = useMemo(() => {
    let rows = allRows;
    if (filterType !== "all") rows = rows.filter(r => r.type.toLowerCase() === filterType);
    if (filterStatus !== "all") rows = rows.filter(r => r.status === filterStatus);
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(r => r.name.toLowerCase().includes(q) || r.parent.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
    }
    return rows;
  }, [allRows, query, filterType, filterStatus]);

  const statusOptions: DocStatus[] = ["Documented", "Partially Documented", "Needs Verification", "Content Required"];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <SectionHeader title="Product Reference" subtitle={`Searchable reference for all ${allRows.length} documented items in NotchHR. Source: notchhr-IA.txt.`} />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" style={{ color: "#440F7C" }} />
          <input value={query} onChange={e => setQuery(e.target.value)}
            className="text-xs rounded-lg pl-8 pr-8 py-2 border border-border outline-none" style={{ background: "white", width: 240 }}
            placeholder="Search items..." />
          {query && <button onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2"><X size={12} style={{ color: "#5E5873" }} /></button>}
        </div>
        <div className="flex gap-1">
          {(["all", "module", "submodule", "workflow"] as const).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className="text-xs px-3 py-1.5 rounded-lg border border-border capitalize"
              style={{ background: filterType === t ? "#440F7C" : "white", color: filterType === t ? "white" : "#5E5873" }}>
              {t}
            </button>
          ))}
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as DocStatus | "all")}
          className="text-xs px-3 py-1.5 rounded-lg border border-border outline-none" style={{ background: "white", color: "#5E5873" }}>
          <option value="all">All statuses</option>
          {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="text-xs mb-2" style={{ color: "#9CA3AF" }}>Showing {filtered.length} of {allRows.length} items</div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden" style={{ background: "white" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: "#F8F7FA" }}>
                {["Name", "Type", "Parent", "Description", "Status", "Source", "Last Updated"].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 font-semibold" style={{ color: "#5E5873", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 200).map((row, i) => (
                <tr key={i} className="border-t border-border hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 font-medium" style={{ color: "#1A1A2E", maxWidth: 180 }}>{row.name}</td>
                  <td className="px-3 py-2">
                    <span className="px-2 py-0.5 rounded-full text-xs" style={{
                      background: row.type === "Module" ? "#F3EFF9" : row.type === "Submodule" ? "#EFF6FF" : "#F0FDFA",
                      color: row.type === "Module" ? "#440F7C" : row.type === "Submodule" ? "#0369A1" : "#0D9488",
                    }}>{row.type}</span>
                  </td>
                  <td className="px-3 py-2" style={{ color: "#5E5873", maxWidth: 160 }}><span className="truncate block">{row.parent}</span></td>
                  <td className="px-3 py-2" style={{ color: "#5E5873", maxWidth: 240 }}><span className="line-clamp-2 block">{row.description}</span></td>
                  <td className="px-3 py-2 whitespace-nowrap"><StatusBadge status={row.status} /></td>
                  <td className="px-3 py-2" style={{ color: "#9CA3AF" }}>{row.source}</td>
                  <td className="px-3 py-2 whitespace-nowrap" style={{ color: "#9CA3AF" }}>{row.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 200 && (
            <div className="px-4 py-3 text-center text-xs" style={{ color: "#9CA3AF", borderTop: "1px solid #E5E7EB" }}>
              Showing first 200 of {filtered.length} results. Refine your search to see more.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHANGE LOG VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function ChangeLogView() {
  const entries = [
    {
      date: TODAY, area: "Documentation System", status: "Approved",
      change: "Initial documentation system created.",
      reason: "NotchHR requires a structured, living documentation foundation to support IA exploration, sales, and product understanding.",
      source: "Product team request + notchhr-IA.txt",
      details: [
        "Created NotchHR Sitemap from notchhr-IA.txt",
        "Created User & Navigation Flow diagrams (main, leave, recruitment, approval flows)",
        "Created Documentation Hub with module-level documentation for all 30 modules",
        "Created Sales & Product Explanation templates for all 30 modules",
        "Created Product Reference table (modules, submodules, 29 approval workflow types)",
        "All documentation tagged with status: Documented / Partially Documented / Needs Verification / Content Required",
        "Change Log initialized",
        "Documentation connected to existing Information Architecture exploration (8 IA design samples)",
      ],
    },
  ];

  const statusStyles = STATUS_STYLES;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <SectionHeader title="Documentation Change Log" subtitle="All major documentation updates, verifications, and structural changes." />

      <div className="p-4 rounded-xl border border-border mb-6" style={{ background: "#F8F7FA" }}>
        <p className="text-xs" style={{ color: "#5E5873" }}>
          This log tracks changes to the NotchHR documentation system. Each entry records what changed, why, the source of the information, and the current status.
          Begin each entry only when a documented change is confirmed — do not fabricate historical entries.
        </p>
      </div>

      <div className="space-y-4">
        {entries.map((entry, i) => {
          const st = statusStyles[entry.status as DocStatus] ?? statusStyles["Approved"];
          return (
            <div key={i} className="rounded-2xl border border-border overflow-hidden" style={{ background: "white" }}>
              <div className="flex items-center justify-between px-5 py-3 border-b border-border" style={{ background: "#F8F7FA" }}>
                <div className="flex items-center gap-3">
                  <div className="text-sm font-bold" style={{ color: "#1A1A2E" }}>{entry.date}</div>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#F3EFF9", color: "#440F7C" }}>{entry.area}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: st.bg, color: st.color }}>{entry.status}</span>
              </div>
              <div className="p-5 space-y-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#440F7C" }}>What changed</div>
                  <p className="text-sm" style={{ color: "#1A1A2E" }}>{entry.change}</p>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#440F7C" }}>Reason</div>
                  <p className="text-sm" style={{ color: "#5E5873" }}>{entry.reason}</p>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#440F7C" }}>Source</div>
                  <p className="text-sm" style={{ color: "#5E5873" }}>{entry.source}</p>
                </div>
                {entry.details && (
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#440F7C" }}>Details</div>
                    <ul className="space-y-1">
                      {entry.details.map((d, j) => (
                        <li key={j} className="flex items-start gap-2 text-xs" style={{ color: "#5E5873" }}>
                          <CheckCheck size={12} style={{ color: "#059669", marginTop: 1, flexShrink: 0 }} />{d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 rounded-xl border border-dashed border-border" style={{ background: "#F8F7FA" }}>
        <div className="text-xs font-semibold mb-1" style={{ color: "#5E5873" }}>Adding New Entries</div>
        <p className="text-xs" style={{ color: "#9CA3AF" }}>
          When new information is verified or documentation is updated, add a new entry here with: Date · Area · What changed · Reason · Source · Status.
          Never backfill historical entries. The log starts from the point of this documentation system's creation.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STAKEHOLDER DECISIONS VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function StakeholderDecisionsView() {
  const questions = [
    { area: "Module Organisation",     question: "Should modules be grouped or categorized?",             current: "Not grouped — listed flat as per source file",              status: "Pending" },
    { area: "Module Organisation",     question: "If grouped, what groupings should be used?",            current: "No groupings defined in source file",                        status: "Pending" },
    { area: "Navigation Model",        question: "Which of the 8 IA design prototypes (if any) should be adopted?", current: "8 concepts available for review — none approved",   status: "Pending" },
    { area: "Navigation Model",        question: "Should navigation be sidebar-based, hub-based, search-first, or task-based?", current: "Under exploration — see IA Designs 1–8", status: "Pending" },
    { area: "Navigation Model",        question: "What is the primary navigation pattern for end users?", current: "Needs stakeholder clarification",                            status: "Pending" },
    { area: "Information Architecture","question": "What hierarchy level(s) does the product actually support?", current: "Source file confirms: Module → Submodule. Additional levels not documented.", status: "Pending" },
    { area: "Information Architecture","question": "Are there any relationships between modules not captured in the source file?", current: "Approval Workflow in Settings governs 29 cross-module workflows", status: "Pending" },
    { area: "Module Completeness",     question: "Which modules are missing submodule documentation?",    current: "Dashboard, Events, Payments, Projects, Meetings, Job Roles & Competency have no documented submodules", status: "Pending" },
    { area: "Module Completeness",     question: "Are there additional modules not listed in the source file?", current: "Needs verification — source file may be incomplete",    status: "Pending" },
    { area: "User Types",              question: "What user roles access the product?",                   current: "Needs Stakeholder Clarification — not in source file",       status: "Pending" },
    { area: "User Types",              question: "Are there different navigation experiences per role?",  current: "Needs Stakeholder Clarification",                            status: "Pending" },
    { area: "Terminology",             question: "Are the current module names the final product names?", current: "Using source file names exactly as supplied",               status: "Pending" },
    { area: "Documentation",           question: "Who owns and maintains this documentation going forward?", current: "Unassigned",                                             status: "Pending" },
    { area: "Documentation",           question: "What is the target audience for this documentation?",   current: "Needs Stakeholder Clarification",                            status: "Pending" },
    { area: "IA Exploration",          question: "Which IA design prototypes should be shortlisted for user testing?", current: "8 designs built — none selected",              status: "Pending" },
  ];

  const areas = [...new Set(questions.map(q => q.area))];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <SectionHeader
        title="Stakeholder Decisions"
        subtitle="Open questions requiring stakeholder input. Decisions will be recorded here after the stakeholder meeting."
      />

      <div className="flex items-start gap-3 p-4 rounded-xl mb-6" style={{ background: "#F3EFF9", border: "1px solid #D8B4FE" }}>
        <AlertCircle size={15} style={{ color: "#440F7C", marginTop: 1, flexShrink: 0 }} />
        <div>
          <div className="text-sm font-semibold mb-1" style={{ color: "#440F7C" }}>No decisions have been made yet</div>
          <p className="text-xs leading-relaxed" style={{ color: "#5E5873" }}>
            This section records decisions that will be made during the stakeholder meeting.
            Do not fill in decisions without explicit stakeholder input.
            All "Stakeholder Decision" cells are intentionally blank until that meeting occurs.
          </p>
        </div>
      </div>

      {areas.map(area => (
        <div key={area} className="mb-6">
          <div className="text-xs font-bold uppercase tracking-widest mb-2 px-1" style={{ color: "#440F7C" }}>{area}</div>
          <div className="rounded-xl border border-border overflow-hidden" style={{ background: "white" }}>
            <div className="grid text-xs font-semibold px-4 py-2" style={{ gridTemplateColumns: "2fr 1.5fr 1.5fr 80px", background: "#F8F7FA", color: "#5E5873", gap: "0 16px" }}>
              <div>Question</div>
              <div>Current State</div>
              <div>Stakeholder Decision</div>
              <div>Status</div>
            </div>
            {questions.filter(q => q.area === area).map((q, i) => (
              <div key={i} className="grid px-4 py-3 text-xs"
                style={{ gridTemplateColumns: "2fr 1.5fr 1.5fr 80px", gap: "0 16px", borderTop: i > 0 ? "1px solid #F1F5F9" : undefined, alignItems: "start" }}>
                <div style={{ color: "#1A1A2E", lineHeight: 1.5 }}>{q.question}</div>
                <div style={{ color: "#5E5873", lineHeight: 1.5 }}>{q.current}</div>
                <div className="italic" style={{ color: "#9CA3AF" }}>— awaiting stakeholder input</div>
                <div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: "#FFFBEB", color: "#D97706" }}>
                    {q.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="p-4 rounded-xl border border-dashed border-border mt-4" style={{ background: "#F8F7FA" }}>
        <div className="text-xs font-semibold mb-1" style={{ color: "#5E5873" }}>Recording Decisions</div>
        <p className="text-xs" style={{ color: "#9CA3AF" }}>
          After the stakeholder meeting, update each row with the decision made, change the Status to "Decided", and record
          the decision date in the Change Log. Do not interpret or assume decisions — record them verbatim.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SIDEBAR NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════════

interface NavItem { id: DocView; label: string; icon: React.ElementType; sub?: { id: DocView; label: string; modId?: string }[]; }

const NAV: NavItem[] = [
  { id: "home",                  label: "Overview",             icon: Home },
  { id: "sitemap",               label: "Sitemap",              icon: Map },
  { id: "flowchart",             label: "User Flow",            icon: GitCommit },
  { id: "docs-overview",         label: "Documentation",        icon: BookMarked },
  { id: "docs-reference",        label: "Product Reference",    icon: Database },
  { id: "sales-overview",        label: "Sales Docs",           icon: Package },
  { id: "stakeholder-decisions", label: "Stakeholder Decisions",icon: CheckSquare },
  { id: "changelog",             label: "Change Log",           icon: RefreshCw },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export function DocsPage({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<DocView>("home");
  const [activeModId, setActiveModId] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = (v: DocView, modId?: string) => {
    setView(v);
    if (modId) setActiveModId(modId);
    setSidebarOpen(false);
  };

  const renderContent = () => {
    switch (view) {
      case "home":          return <HomeView onNavigate={navigate} />;
      case "sitemap":       return <SitemapView />;
      case "flowchart":     return <FlowchartView />;
      case "docs-overview": return <DocsOverviewView onNavigate={navigate} />;
      case "docs-modules":  return <DocsOverviewView onNavigate={navigate} />;
      case "docs-module":   return <DocModuleView moduleId={activeModId} onBack={() => setView("docs-overview")} />;
      case "docs-reference":return <ProductReferenceView />;
      case "sales-overview":return <SalesOverviewView onNavigate={navigate} />;
      case "sales-modules": return <SalesModuleView moduleId={activeModId} onBack={() => setView("sales-overview")} />;
      case "changelog":              return <ChangeLogView />;
      case "stakeholder-decisions": return <StakeholderDecisionsView />;
      default:                      return <HomeView onNavigate={navigate} />;
    }
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full" style={{ width: 220 }}>
      <div className="px-3 py-4 border-b border-border">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70 transition-opacity mb-3" style={{ color: "#440F7C" }}>
          <ArrowLeft size={13} /> Dashboard
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#440F7C" }}>
            <FileText size={13} className="text-white" />
          </div>
          <div>
            <div className="text-xs font-bold" style={{ color: "#1A1A2E" }}>NotchHR Docs</div>
            <div className="text-xs" style={{ color: "#9CA3AF" }}>Living documentation</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {NAV.map(item => {
          const Icon = item.icon;
          const isActive = view === item.id || (item.id === "docs-overview" && (view === "docs-module" || view === "docs-modules")) || (item.id === "sales-overview" && view === "sales-modules");
          return (
            <button key={item.id} onClick={() => navigate(item.id)}
              className="w-full flex items-center gap-2.5 px-3 py-2 mx-1 rounded-lg text-xs transition-colors hover:bg-purple-50"
              style={{ color: isActive ? "#440F7C" : "#5E5873", fontWeight: isActive ? 600 : 400, background: isActive ? "#F3EFF9" : "transparent", width: "calc(100% - 8px)" }}>
              <Icon size={14} />
              {item.label}
            </button>
          );
        })}

        {/* Module quick-nav — flat list in source file order, no grouping */}
        <div className="mt-2 mb-1 px-3">
          <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9CA3AF", fontSize: 10 }}>Modules</div>
        </div>
        {MODULES.map((mod, i) => (
          <button key={mod.id} onClick={() => navigate("docs-module", mod.id)}
            className="w-full text-left px-3 py-0.5 text-xs transition-colors hover:bg-purple-50 mx-1 rounded flex items-center gap-1.5"
            style={{ color: view === "docs-module" && activeModId === mod.id ? "#D62196" : "#5E5873", fontSize: 11, fontWeight: view === "docs-module" && activeModId === mod.id ? 600 : 400, width: "calc(100% - 8px)" }}>
            <span style={{ color: "#CBD5E1", flexShrink: 0, minWidth: 16 }}>{String(i + 1).padStart(2, "0")}</span>
            {mod.label}
          </button>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-border">
        <div className="text-xs" style={{ color: "#9CA3AF" }}>Source: notchhr-IA.txt</div>
        <div className="text-xs" style={{ color: "#9CA3AF" }}>Created: {TODAY}</div>
      </div>
    </div>
  );

  return (
    <div className="flex" style={{ height: "100vh", background: "#FAFAF9" }}>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col border-r border-border shrink-0 overflow-hidden" style={{ background: "white" }}>
        <Sidebar />
      </aside>

      {/* Mobile sidebar toggle */}
      <button className="md:hidden fixed bottom-4 left-4 z-30 w-12 h-12 rounded-full shadow-lg flex items-center justify-center" style={{ background: "#440F7C" }} onClick={() => setSidebarOpen(o => !o)}>
        {sidebarOpen ? <X size={18} className="text-white" /> : <FileText size={18} className="text-white" />}
      </button>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-20 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 border-r border-border overflow-hidden" style={{ background: "white" }}>
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
}
