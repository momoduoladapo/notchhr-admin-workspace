import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Bell, BookOpen, Calendar, Clock, FileText, DollarSign, Banknote,
  AlertCircle, Eye, EyeOff, Plus, ChevronDown,
  LayoutDashboard, Users, Briefcase, Award,
  User, Upload, Shield, Coffee, Laptop, ArrowRight,
  Monitor, Tablet, Smartphone, CheckSquare, Lock,
  Target, Star, GraduationCap, Heart, AlertTriangle, TrendingUp,
  LayoutGrid, Globe, HelpCircle, LogOut, Check, Settings,
  Command, X, Info, Sliders, GripVertical, Pencil, RotateCcw, MessageCircle,
  ExternalLink, ChevronRight, ChevronLeft, Pin, Bookmark, Building2, BadgeCheck, Phone, CheckCircle,
  UserPlus, BarChart2, Send, Wallet, Moon, Sun, Download, CreditCard, Receipt, Sparkles,
  Building, Layers, MinusCircle, ArrowLeftRight, Settings2, XCircle, Inbox, Copy,
} from "lucide-react";
import { toast, Toaster } from "./lib/toast";
import { DonutChart, SimpleAreaChart } from "./lib/charts";
import imgLogo from "@/imports/Header/1e98815916c2da691000efb84bd865b81ff2aff7.png";
import { ProductSwitcher } from "./components/ProductSwitcher";
import { OrganisationSwitcherContext } from "./components/OrganisationSwitcher";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { ExperienceSwitchLink, ModuleHeaderControls } from "./components/ExperienceSwitch";
import { attendanceConceptPath, attendanceExistingPath, confirmationConceptPath, confirmationExistingPath, enpsConceptPath, enpsExistingPath, eventsConceptPath, ldConceptPath, ldExistingPath, lmsConceptPath, lmsExistingPath, payrollConceptPathFor, payrollExistingPathFor, eventsExistingPath, volunteeringConceptPath, volunteeringExistingPath } from "./moduleExperiences";
import svgPaths from "@/imports/Header/svg-dsmq9ulj5k";

import { C, S, type PlanId, type ScenarioId, type ViewMode, MODULES, has, PLAN_META, SCENARIO_META } from "./tokens";
import { ManageSubscriptionPage } from "./ManageSubscription";
import { EmployeeModulePage } from "./EmployeeModule";
import { ATTENDANCE_SLUGS, AttendanceModule, attendancePageFromPath, type AttendancePage } from "./attendance/AttendanceModule";
import { AllEmployeesPage } from "./AllEmployeesPage";
import { ALL_EMPLOYEES, EMPLOYEES, PUBLIC_HOLIDAYS, TODAY, daysBetween, formatDate, fullName, headcountOn, joinedBetween, leftBetween, upcomingAnniversaries, upcomingBirthdays } from "./workforce";
import { useBackHistoryFloor } from "./components/BackButton";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { HoverTip } from "./components/InfoTip";
import { Button } from "./components/ui/button";
import {
  APPROVAL_GROUPS, APPROVAL_TOTAL, CURRENTLY_ON_LEAVE, CURRENT_MONTH, CURRENT_YEAR, dashboardKpis, DIRECTORY_PREVIEW, ENPS, LEARNING,
  NOTIFICATION_TEXT, PERFORMANCE, SPARK_LABELS, WALLET_BALANCE, attendanceData, dashboardPeriod, demographicData, departmentData,
  formatNaira, growthData, isFutureMonth, leaveData, payrollData, signed, type Slice,
} from "./dashboardMetrics";
import { EmployeeProfilePage } from "./EmployeeProfilePage";
import { PROFILE_SUBPAGE_PATHS, profileSubpageFromPath } from "./EmployeeProfileSubpages";
import { DepartmentDetailsPage, DepartmentManageEmployeesPage, DepartmentPage } from "./DepartmentPage";
import { AllDepartmentsPage } from "./AllDepartmentsPage";
import { AddDepartmentPage } from "./AddDepartmentPage";
import { AddEmployeePage } from "./AddEmployeePage";
import { DEFAULT_DEPARTMENTS, assignDepartmentEmployees, assignEmployeesToDepartment, departmentEmployeeIds, type DepartmentRecord } from "./departments";
import { statusWithChanges, useAllEmployeeRecords, useEmployees, useMembershipHistory } from "./employeeStore";
import { BranchDetailsPage, BranchManageEmployeesPage, BranchPage } from "./BranchPage";
import { DEFAULT_BRANCHES, moveEmployeeTo, type BranchRecord } from "./branches";
import { BusinessUnitDetailsPage, BusinessUnitPage } from "./BusinessUnitPage";
import { DEFAULT_BUSINESS_UNITS, type BusinessUnitRecord } from "./businessUnits";
import { DivisionDetailsPage, DivisionPage } from "./DivisionPage";
import { DEFAULT_DIVISIONS, type DivisionRecord } from "./divisions";
import { TeamDetailsPage, TeamPage } from "./TeamPage";
import { replaceTeamMembership, DEFAULT_TEAMS, type TeamRecord } from "./teams";
import { BonusesPage } from "./BonusesPage";
import { DeductionsPage } from "./DeductionsPage";
import { TaxReliefsPage } from "./TaxReliefsPage";
import { BenefitsPage } from "./BenefitsPage";
import { CadrePage } from "./CadrePage";
import { DEFAULT_CADRES, normaliseCadres, type CadreRecord } from "./cadres";
import { EmployeeTransferPage } from "./EmployeeTransferPage";
import {
  storeEmployeeProfileReference,
  type EmployeeProfileReference,
} from "./employeeProfileNavigation";
import {
  EMPLOYEE_NAV_ITEMS,
  EmployeeHorizontalNavigation,
  EmployeeNavigationShell,
  EmployeeNavigationStyleControl,
  type EmployeeNavigationPreference,
} from "./EmployeeNavigation";
import {
  MODULE_DISPLAY, ALL_MODULE_IDS, SUBSCRIPTION_PLANS,
  APP_MODULES, BASE, PHOTOS, EMPLOYEE, ORG_ACCOUNTS, type OrgAccount,
  
  
  DEMO_CATEGORY_LABELS,
  ADMIN_QUICK_ACTIONS,
  AVAILABLE_MODULES, CAL_EVENTS, ONBOARDING_STEPS, 
  type AnnouncementIcon, ANNOUNCEMENTS, ANNOUNCEMENT_ICON_MAP,
  EVENTS, PENDING_TASKS,
  type QA, QA_BASIC, QA_STANDARD, QA_PREMIUM,
  type ApprovalStatus, APPROVALS, APPROVALS_STANDARD, APPROVALS_BASIC,
  TEAM, 
  KPI_DATA, DOCS_DATA, PERF_DATA, LEARNING_DATA, ENPS_DATA,
  ANNOUNCEMENT_UNREAD,
  type SalaryOnDemandRecord, SALARY_DEMAND_DATA,
  type TaxReliefRecord, TAX_RELIEF_DATA,
  MEMBER_ONLINE, MEMBER_BIRTHDAY_TODAY, MEMBER_ON_LEAVE, SUBORDINATES,
  ABOUT_ME_DEFAULTS, COMPETENCY_DATA, WORK_HISTORY_DATA, ACADEMIC_HIST,
  PENSION_DATA, TAX_DATA, EMPLOYMENT_DETAILS_DATA,
  MODULE_CATALOG, ADDABLE_CARD_IDS,
  ADMIN_TOUR_STEPS, type TourStepDef,
} from "./data";
import { AuthFlow } from "./auth";
import { saveLastUsedOrganisation } from "./authPreferences";
import { IAPage } from "./IAPage";
import { IA1Page } from "./IA1Page";
import { IAActualPage } from "./IAActualPage";
import { DocsPage } from "./DocsPage";
import { Sitemap2Page } from "./Sitemap2Page";
import { BrowserRouter, useNavigate, useLocation } from "react-router";
import { useAuth, AuthProvider } from "@/lib/authContext";
import { buildMockSession } from "@/fixtures/auth";
import { env } from "@/config/env";
import AuthCallback from "@/pages/AuthCallback";
// Attendance Concept Prototype (frontend-only presentation prototype, isolated in its own folder)
import { ConceptModule, conceptPageFromPath } from "./attendance-concept/ConceptModule";
import { EventsModule } from "./events/EventsModule";
import { EventsConceptModule, eventsConceptPageFromPath, type EventsConceptPage } from "./events-concept/EventsConceptModule";
import { VolunteeringModule, volunteeringPageFromPath, type VolunteeringPage } from "./volunteering/VolunteeringModule";
import { VolunteeringConceptModule, volunteeringConceptPageFromPath, type VolunteeringConceptPage } from "./volunteering-concept/VolunteeringConceptModule";
import { ConfirmationModule, confirmationPageFromPath, type ConfirmationPage } from "./confirmation/ConfirmationModule";
import { ConfirmationConceptModule, confirmationConceptPageFromPath, type ConfirmationConceptPage } from "./confirmation-concept/ConfirmationConceptModule";
import { EnpsModule, enpsPageFromPath, type EnpsPage } from "./enps/EnpsModule";
import { EnpsConceptModule, enpsConceptPageFromPath, type EnpsConceptPage } from "./enps-concept/EnpsConceptModule";
import { LdModule, ldPageFromPath, type LdPage } from "./learning-development/LdModule";
import { LdConceptModule, ldConceptPageFromPath, type LdConceptPage } from "./learning-development-concept/LdConceptModule";
import { PayrollModule } from "./payroll/PayrollModule";
import { PayrollConceptModule } from "./payroll-concept/PayrollConceptModule";
import { DisciplinaryModule } from "./disciplinary/DisciplinaryModule";
import { GrievanceConceptModule, grievanceConceptPageFromPath, grievanceConceptPath } from "./grievance-concept/GrievanceConceptModule";
import { DG_LEGACY_BASE, dgPath, dgRouteFromPath } from "./disciplinary/dgRoutes";
import { LmsModule, lmsPageFromPath, type LmsPage } from "./lms/LmsModule";
import { LmsConceptModule, lmsConceptPageFromPath, type LmsConceptPage } from "./lms-concept/LmsConceptModule";
import type { ConceptPage } from "./attendance-concept/state/conceptStore";


// ─── Low-level components ─────────────────────────────────────────────────────
function Av({ name, color = C.purple, size = "md" }: { name: string; color?: string; size?: "xs" | "sm" | "md" | "lg" }) {
  const s = { xs: "w-5 h-5", sm: "w-7 h-7", md: "w-9 h-9", lg: "w-11 h-11" };
  const t = { xs: "text-[8px]", sm: "text-[10px]", md: "text-xs", lg: "text-sm" };
  const photo = PHOTOS[name];
  if (photo) return <img src={photo} alt={name} className={`${s[size]} rounded-full object-cover flex-shrink-0 border-2 border-[var(--c-white)]`} />;
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  return (
    // Dark mode: some avatar colours are light there, so initials use the shared selected treatment to stay readable.
    <div className={`${s[size]} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0 dark:!bg-selected dark:!text-primary-text`} style={{ backgroundColor: color }}>
      <span className={t[size]}>{initials}</span>
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl p-4 shadow-sm border border-border h-full ${className}`} style={{ background: "var(--c-white)" }}>{children}</div>;
}

function SecHead({ title, link, onLink }: { title: string; link?: string; onLink?: () => void }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <span className="text-[13px] font-semibold" style={{ color: C.tertiary }}>{title}</span>
      {link && <button onClick={onLink} className="text-[12px] font-medium" style={{ color: C.magenta }}>{link}</button>}
    </div>
  );
}

function EmptyCard({ icon: Icon, title, body, cta }: { icon: React.ElementType; title: string; body: string; cta?: string }) {
  return (
    <div className="flex flex-col items-center text-center py-3">
      <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-2.5 flex-shrink-0" style={{ background: C.purple100 }}>
        <Icon size={18} style={{ color: C.purpleIcon }} />
      </div>
      <div className="text-[12px] font-semibold mb-1" style={{ color: C.tertiary }}>{title}</div>
      <div className="text-[10px] leading-relaxed mb-3 max-w-[200px]" style={{ color: C.tertiary }}>{body}</div>
      {cta && (
        <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-semibold text-white" style={{ background: C.purple }}>
          {cta} <ArrowRight size={10} />
        </button>
      )}
    </div>
  );
}

function ProfileProgress({ pct }: { pct: number }) {
  return (
    <div className="mb-3 px-3 py-2.5 rounded-xl" style={{ background: S.warning50, border: `1px solid ${S.warning100}` }}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>Profile Completion</span>
        <span className="text-[10px] font-bold" style={{ color: C.tertiary }}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: S.warning100 }}>
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: S.warning }} />
      </div>
      <div className="text-[9px] mt-1" style={{ color: C.tertiary }}>Complete your profile to unlock all features</div>
    </div>
  );
}

// ─── Feature Gate (removed — employees do not see upgrade content) ─────────────



// ─── App Launcher ─────────────────────────────────────────────────────────────
function AppLauncher({ plan, isOpen, onToggle, nudge = false }: { plan: PlanId; isOpen: boolean; onToggle: () => void; nudge?: boolean }) {
  return (
    <div id="tour-launcher" style={{ position: "relative", flexShrink: 0 }}>
      {/* Gradient ring — visible only during nudge */}
      {nudge && (
        <div style={{
          position: "absolute", inset: -3, borderRadius: "50%", zIndex: 0, pointerEvents: "none",
          background: `conic-gradient(${C.purple}, ${C.magenta}, #f97316, ${C.purple})`,
          animation: "spin 2s linear infinite",
        }} />
      )}
      {nudge && (
        <div style={{ position: "absolute", inset: -1, borderRadius: "50%", zIndex: 1, background: "var(--c-white)", pointerEvents: "none" }} />
      )}
      <button onClick={onToggle}
        aria-label="App Launcher"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="flex items-center justify-center w-[36px] h-[36px] rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ background: isOpen ? C.purple100 : "var(--c-bg-soft)", position: "relative", zIndex: 2 }}
        title="App Launcher">
        <LayoutGrid size={17} style={{ color: isOpen ? C.purpleAccent : nudge ? C.purpleIcon : C.tertiary }} />
      </button>
      {nudge && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
          zIndex: 55, pointerEvents: "none", whiteSpace: "nowrap",
          display: "flex", alignItems: "center", gap: 6,
          borderRadius: 999, padding: "5px 12px",
          fontSize: 11, fontWeight: 600, color: "white",
          background: `linear-gradient(135deg, ${C.purple} 0%, ${C.magenta} 100%)`,
          boxShadow: "0 4px 16px rgba(68,15,124,0.28)",
        }}>
          <LayoutGrid size={12} style={{ color: "rgba(255,255,255,0.85)" }} />
          Click here to get started
        </div>
      )}
    </div>
  );
}

// Inline tooltip wrapper — shows a floating list on hover
function HoverTooltip({ label, children, content }: { label: string; children: React.ReactNode; content: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {children}
      {open && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 min-w-[160px] max-w-[220px]"
          style={{ filter: "drop-shadow(0 4px 16px rgba(68,15,124,0.18))" }}>
          <div className="rounded-xl border border-border p-2.5" style={{ background: "var(--c-white)" }}>
            <div className="text-[9px] font-bold uppercase tracking-wider mb-1.5" style={{ color: C.tertiary400 }}>{label}</div>
            {content}
          </div>
          <div className="w-2.5 h-2.5 border-r border-b border-border rotate-45 mx-auto -mt-1.5" style={{ background: "var(--c-white)" }} />
        </div>
      )}
    </div>
  );
}

function AppLauncherPanel({ plan: currentPlan, activeModule, viewMode, onPlanChange, onManageSub, onNavigate }: { plan: PlanId; activeModule: string; viewMode: ViewMode; onClose: () => void; onPlanChange?: (p: PlanId) => void; onManageSub?: () => void; onNavigate?: (mod: string) => void }) {
  const defaultIdx = SUBSCRIPTION_PLANS.findIndex(s => s.planId === currentPlan);
  const [idx, setIdx] = useState(defaultIdx >= 0 ? defaultIdx : 1);
  const total = SUBSCRIPTION_PLANS.length;
  const sub = SUBSCRIPTION_PLANS[idx];
  const pct = Math.round((sub.employeeUsed / sub.employeeLimit) * 100);
  const goTo = (i: number) => { setIdx(i); onPlanChange?.(SUBSCRIPTION_PLANS[i].planId); };
  const prev = () => goTo((idx - 1 + total) % total);
  const next = () => goTo((idx + 1) % total);
  const isPremium = sub.planId === "premium";
  const isConstrained = viewMode !== "desktop";

  // Subscribed modules resolved from IDs — show ALL, no truncation
  const subscribedMods = sub.subscribedModuleIds
    .map(id => ({ id, ...MODULE_DISPLAY[id] }))
    .filter(m => m.label)
    .sort((a, b) => a.id === "dashboard" ? -1 : b.id === "dashboard" ? 1 : 0);

  // Available = all modules not in subscribed set
  const subscribedSet = new Set(sub.subscribedModuleIds);
  const availableMods = ALL_MODULE_IDS
    .filter(id => !subscribedSet.has(id))
    .map(id => MODULE_DISPLAY[id])
    .filter(Boolean);
  const visibleAvailMods = availableMods.slice(0, 2);
  const extraAvailMods = availableMods.slice(2);

  // Employee preview

  const empColor = (name: string) => {
    const found = [
      { name: "Shola Adeleke", color: C.magenta },
      { name: "John Adewale", color: C.purple },
      { name: "Grace Okafor", color: C.tertiary400 },
      { name: "Natalie Cooper", color: C.purple300 },
      { name: "James Obi", color: C.purple },
      { name: "Sarah Mensah", color: C.magenta },
      { name: "Emeka Peters", color: C.tertiary },
      { name: "Amaka Eze", color: C.purple },
      { name: "Daniel Eze", color: C.purple800 },
      { name: "Tolu Fashola", color: C.magenta800 },
      { name: "Chidi Nwosu", color: C.purple },
      { name: "Tunde Balogun", color: C.magenta },
    ].find(e => e.name === name);
    return found?.color ?? C.purple;
  };

  return (
    <div className="rounded-2xl border border-border overflow-hidden"
      onClick={event => event.stopPropagation()}
      role="dialog"
      aria-label="App Launcher"
      style={{ background: "var(--c-white)", boxShadow: "0 8px 40px rgba(68,15,124,0.16), 0 2px 8px rgba(0,0,0,0.06)", maxHeight: isConstrained ? "calc(100vh - 88px)" : undefined }}>

      {/* Header — full width */}
      <div className="px-5 pt-5 pb-4 border-b border-border">
        <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>My Subscription & Module</div>
      </div>

      {/* Mega menu body — 3 columns */}
      <div className={`${isConstrained ? "flex flex-col overflow-y-auto" : "flex items-start divide-x divide-border"}`}>

        {/* ── Column 1: Subscription + Employee Preview ───────────────── */}
        <div className={`flex flex-col gap-4 p-4 flex-shrink-0 ${isConstrained ? "order-2 border-t border-border" : ""}`} style={{ width: isConstrained ? "100%" : 300 }}>

          {/* Current Plan Card */}
          <div className="rounded-2xl border p-4 flex flex-col gap-3" style={{ background: "var(--c-purple-card-bg)", borderColor: C.purple100 }}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                  <Award size={16} style={{ color: C.purpleIcon }} />
                </div>
                <div>
                  <div className="text-[10px] mb-0.5" style={{ color: C.tertiary400 }}>Current Plan</div>
                  <div className="text-[14px] font-bold leading-tight" style={{ color: C.tertiary }}>{sub.label}</div>
                </div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-1" style={{ background: S.success50, color: S.success }}>Active</span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.tertiary100 }}>
                <Users size={13} style={{ color: C.tertiary400 }} />
              </div>
              <div className="flex-1 min-w-0">
                {/* Internal note: seat figures and names come from SUBSCRIPTION_PLANS in data.ts (illustrative, not linked to employee records). */}
                <div className="text-[9px] mb-1" style={{ color: C.tertiary400 }}>Seats Used</div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-bold" style={{ color: C.tertiary }}>{sub.employeeUsed}</span>
                  <span className="text-[10px]" style={{ color: C.tertiary300 }}>of {sub.employeeLimit}</span>
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: C.tertiary100 }}>
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: C.purpleAccent }} />
                  </div>
                  <span className="text-[10px] font-semibold flex-shrink-0" style={{ color: C.tertiary }}>{pct}%</span>
                </div>
              </div>
            </div>

            <div className="border-t border-border" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[9px] mb-0.5" style={{ color: C.tertiary400 }}>Renewal Date</div>
                <div className="text-[12px] font-bold" style={{ color: C.tertiary }}>{sub.renewalDate}</div>
              </div>
              <button className="text-[10px] font-semibold px-3 py-1.5 rounded-lg border border-border flex-shrink-0 hover:bg-muted transition-colors"
                style={{ color: C.purple, borderColor: C.purple200, background: C.purple100 }}
                onClick={() => onManageSub?.()}>
                Manage Subscription
              </button>
            </div>
          </div>

          {/* Employee Preview */}
          <div>
            <div className="text-[11px] font-semibold mb-2" style={{ color: C.tertiary }}>People on this plan</div>
            <div className="flex flex-col gap-1.5 overflow-y-auto" style={{ maxHeight: 148 }}>
              {sub.employeeNames.map(name => (
                <div key={name} className="flex items-center gap-2 flex-shrink-0">
                  <Av name={name} color={empColor(name)} size="xs" />
                  <span className="text-[11px] font-medium truncate" style={{ color: C.tertiary }}>{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel navigation */}
          <div className="flex items-center justify-between gap-2">
            <button className="w-7 h-7 rounded-full border border-border flex items-center justify-center flex-shrink-0 hover:bg-muted transition-colors" onClick={prev}>
              <ChevronLeft size={14} style={{ color: C.tertiary400 }} />
            </button>
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-medium" style={{ color: C.tertiary }}>{idx + 1} of {total} Subscriptions</span>
              <div className="flex items-center gap-1.5">
                {SUBSCRIPTION_PLANS.map((_, i) => (
                  <button key={i} onClick={() => goTo(i)}
                    className="rounded-full transition-all duration-200"
                    style={{ width: 7, height: 7, background: i === idx ? C.purpleAccent : C.tertiary200 }} />
                ))}
              </div>
            </div>
            <button className="w-7 h-7 rounded-full border border-border flex items-center justify-center flex-shrink-0 hover:bg-muted transition-colors" onClick={next}>
              <ChevronRight size={14} style={{ color: C.tertiary400 }} />
            </button>
          </div>

        </div>

        {/* ── Column 2: Modules ───────────────────────────────────────── */}
        <div className={`flex flex-col gap-4 p-4 flex-shrink-0 ${isConstrained ? "order-1" : ""}`} style={{ width: isConstrained ? "100%" : 380 }}>

          {/* Subscribed Modules */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12px] font-bold" style={{ color: C.tertiary }}>
                Subscribed Modules ({subscribedMods.length})
              </span>
              <button className="text-[10px] font-semibold flex items-center gap-0.5" style={{ color: C.magenta }}
                onClick={() => toast("Manage Modules", { duration: 1500 })}>
                Manage Modules <ChevronRight size={11} />
              </button>
            </div>
            <div className="rounded-xl border border-border p-3">
              <div className="grid grid-cols-4 gap-x-2 gap-y-3">
                {subscribedMods.map(mod => {
                  const isSelected = activeModule === mod.id;
                  return (
                    <button key={mod.label}
                      onClick={() => onNavigate?.(mod.id)}
                      aria-current={isSelected ? "page" : undefined}
                      className="flex flex-col items-center gap-1 rounded-xl p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring relative"
                      style={{ background: isSelected ? "var(--c-purple-card-bg)" : undefined }}>
                      {isSelected && <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full" style={{ background: C.purpleAccent }} />}
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: mod.iconBg }}>
                        <mod.icon size={18} style={{ color: mod.iconFg }} />
                      </div>
                      <span className="text-[9px] font-medium text-center leading-tight w-full" style={{ color: isSelected ? C.purpleAccent : C.tertiary }}>{mod.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* ── Column 3: Recently Used + Available Modules + Upgrade + Support ─── */}
        <div className={`flex flex-col gap-4 p-4 flex-shrink-0 ${isConstrained ? "order-3 border-t border-border" : ""}`} style={{ width: isConstrained ? "100%" : 340 }}>

          {/* Recently Used */}
          {(() => {
            const RECENT_IDS = ["employee", "payroll", "attendance", "leave", "approvals", "announcements"];
            const recentMods = RECENT_IDS
              .filter(id => subscribedSet.has(id))
              .map(id => ({ id, ...MODULE_DISPLAY[id] }))
              .filter(mod => mod.label)
              .slice(0, 6);
            return (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[12px] font-bold" style={{ color: C.tertiary }}>Recently Used</span>
                  <span className="text-[9px] font-medium" style={{ color: C.tertiary400 }}>Last 7 days</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {recentMods.map(mod => (
                    <button key={mod.id} onClick={() => onNavigate?.(mod.id)}
                      aria-current={activeModule === mod.id ? "page" : undefined}
                      className="flex flex-col items-center gap-1 rounded-xl p-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      style={{ background: activeModule === mod.id ? "var(--c-purple-card-bg)" : undefined }}>
                      <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: mod.iconBg }}>
                        <mod.icon size={16} style={{ color: mod.iconFg }} />
                      </div>
                      <span className="text-[9px] font-medium text-center leading-tight" style={{ color: C.tertiary }}>{mod.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          <div className="border-t border-border" />

          {/* Available Modules — only shown for non-Premium plans */}
          {!isPremium && (
            <div>
              <div className="text-[12px] font-bold mb-0.5" style={{ color: C.tertiary }}>Available Modules</div>
              <div className="text-[10px] mb-2.5" style={{ color: C.tertiary400 }}>Upgrade to unlock more powerful features</div>
              <div className="grid grid-cols-3 gap-1.5">
                {visibleAvailMods.map(mod => (
                  <div key={mod.label} className="flex flex-col items-center gap-1 rounded-xl border border-border p-2 relative">
                    <Lock size={9} className="absolute top-1.5 right-1.5" style={{ color: C.tertiary300 }} />
                    <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: C.tertiary100 }}>
                      <mod.icon size={16} style={{ color: C.tertiary300 }} />
                    </div>
                    <span className="text-[9px] font-medium text-center leading-tight" style={{ color: C.tertiary }}>{mod.label}</span>
                  </div>
                ))}
                {extraAvailMods.length > 0 && (
                  <HoverTooltip label="" content={
                    <div className="flex flex-col gap-1">
                      {extraAvailMods.map(m => (
                        <div key={m.label} className="flex items-center gap-1.5">
                          <Lock size={8} style={{ color: C.tertiary300 }} />
                          <span className="text-[10px]" style={{ color: C.tertiary }}>{m.label}</span>
                        </div>
                      ))}
                    </div>
                  }>
                    <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-border p-2 relative cursor-pointer hover:bg-muted transition-colors">
                      <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: C.tertiary100 }}>
                        <span className="text-[11px] font-bold" style={{ color: C.tertiary400 }}>+{extraAvailMods.length}</span>
                      </div>
                      <span className="text-[9px] font-medium text-center leading-tight" style={{ color: C.tertiary400 }}>more</span>
                    </div>
                  </HoverTooltip>
                )}
              </div>
            </div>
          )}

          {isPremium ? (
            <div className="rounded-2xl p-4" style={{ background: C.purple100 }}>
              <div className="flex items-start gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple }}>
                  <Award size={15} style={{ color: "white" }} />
                </div>
                <div>
                  <div className="text-[12px] font-bold leading-snug" style={{ color: C.purpleAccent }}>You"re on the Premium plan</div>
                  <div className="text-[10px] mt-0.5 leading-snug" style={{ color: C.tertiary400 }}>HR Premium includes every module in the NotchHR catalogue.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-4" style={{ background: C.purple100 }}>
              <div className="flex items-start gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple }}>
                  <Lock size={15} style={{ color: "white" }} />
                </div>
                <div>
                  <div className="text-[12px] font-bold leading-snug" style={{ color: C.purpleAccent }}>Unlock more features with an upgrade</div>
                  <div className="text-[10px] mt-0.5 leading-snug" style={{ color: C.tertiary400 }}>Enhance productivity and simplify HR operations with more modules.</div>
                </div>
              </div>
              <button className="w-full py-2 rounded-xl text-[11px] font-semibold text-white"
                style={{ background: C.purple }}
                onClick={() => toast("Upgrade Plan", { duration: 1500 })}>
                Upgrade Plan
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px]" style={{ color: C.tertiary400 }}>Need Help choosing the right plan?</span>
            <button className="flex items-center justify-center gap-1.5 text-[10px] font-semibold px-2.5 py-1.5 rounded-full w-full"
              style={{ background: C.magenta, color: "white" }}
              onClick={() => toast("Contact Support", { duration: 1500 })}>
              <Globe size={10} />
              Contact Support
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

// ─── Global Search (Admin) ────────────────────────────────────────────────────
const RECENT_SEARCHES = [fullName(EMPLOYEES[0]), "Annual Leave Policy", "Engineering", "Performance Review", "November Payslip"];
const SEARCH_DATA = {
  documents: [
    { name: "Annual Leave Policy", type: "Policy Document",  date: "HR" },
    { name: "November Payslip",    type: "Payroll · November 2026", date: "" },
    { name: "Performance Review",  type: "Performance · Q4 2026", date: "" },
    // The employee count is worked out from the current records when the search opens.
    { name: "Engineering",         type: "Department", date: "", department: "Engineering" },
  ],
  modules: [
    { name: "Payroll",      icon: DollarSign  },
    { name: "Recruitment",  icon: Briefcase   },
    { name: "Reports",      icon: BarChart2   },
  ],
  quickActions: [
    { label: "Apply for Leave",   icon: Clock      },
    { label: "Download Payslip",  icon: FileText   },
    { label: "Clock In",          icon: CheckCircle},
    { label: "Submit Expense",    icon: DollarSign },
    { label: "Add Employee",      icon: UserPlus   },
    { label: "Generate Report",   icon: BarChart2  },
  ],
};

function GlobalSearch({ isOpen, onClose, scenario, walletState, attendanceState }: {
  isOpen: boolean; onClose: () => void;
  scenario: ScenarioId;
  walletState: "pre-wallet" | "creating" | "wallet-created";
  attendanceState: "pre-config" | "configured";
}) {
  const [query, setQuery] = useState("");
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const employees = useEmployees();
  const searchEmployees = useMemo(() => employees.map(employee => ({ name: fullName(employee), role: employee.jobRole, dept: employee.department, color: C.purple })), [employees]);
  /** People still employed in a department, active or inactive (the Total Employees rule). */
  const departmentCount = (name: string) => employees.filter(employee => employee.department === name).length;
  const hasQuery = query.trim().length > 0;
  const filtered = hasQuery
    ? searchEmployees.filter(e =>
        e.name.toLowerCase().includes(query.toLowerCase()) ||
        e.role.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : searchEmployees.slice(0, 3);

  // State-aware HR Admin quick actions
  const quickActions = [
    { label: "Add Employee",         icon: UserPlus,    show: true },
    { label: "Import Employees",     icon: Upload,      show: true },
    { label: "Configure Attendance", icon: Clock,       show: attendanceState === "pre-config" },
    { label: "Create Wallet",        icon: Banknote,    show: scenario !== 3 && walletState === "pre-wallet" },
    { label: "Create Payroll",       icon: FileText,    show: scenario !== 3 && walletState === "wallet-created" },
    { label: "Add Leave Policy",     icon: Calendar,    show: true },
    { label: "Review Approvals",     icon: CheckSquare, show: true },
    { label: "Add Additional Admin", icon: Users,       show: true },
  ].filter(a => a.show);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!searchPanelRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={searchPanelRef}
      className="absolute left-0 top-full z-50 flex w-full flex-col overflow-hidden rounded-b-2xl border border-border"
      style={{ background: "var(--c-white)", boxShadow: "0 16px 48px rgba(68,15,124,0.18)", maxHeight: "56vh" }}>

        {/* Input row */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border">
          <svg className="w-[18px] h-[18px] flex-shrink-0" fill="none" viewBox="0 0 24 24">
            <path d={svgPaths.p32697080} stroke={C.tertiary400} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Escape" && onClose()}
            placeholder="Search employees, documents, modules, actions…"
            className="flex-1 text-[13px] outline-none bg-transparent"
            style={{ color: C.tertiary, caretColor: C.purple, fontFamily: "'Poppins', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" }}
          />
          {hasQuery && (
            <button onClick={() => setQuery("")}
              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-muted transition-colors">
              <X size={12} style={{ color: C.tertiary }} />
            </button>
          )}
        </div>

        {/* Results body */}
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {!hasQuery ? (
            <div className="flex divide-x divide-border">
              {/* Recent searches */}
              <div className="flex-1 px-5 py-4">
                <div className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: C.tertiary400 }}>Recent Searches</div>
                <div className="space-y-0.5">
                  {RECENT_SEARCHES.map(s => (
                    <button key={s} onClick={() => setQuery(s)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-muted text-left transition-colors">
                      <Clock size={12} style={{ color: C.tertiary400, flexShrink: 0 }} />
                      <span className="text-[12px]" style={{ color: C.tertiary }}>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
              {/* Quick Actions */}
              <div className="flex-1 px-5 py-4">
                <div className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: C.tertiary400 }}>Quick Actions</div>
                <div className="space-y-0.5">
                  {quickActions.map(a => (
                    <button key={a.label} onClick={onClose}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-muted text-left transition-colors">
                      <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                        <a.icon size={12} style={{ color: C.purpleIcon }} />
                      </div>
                      <span className="text-[12px]" style={{ color: C.tertiary }}>{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-2">
              {/* Employees */}
              <div className="px-5 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary400 }}>Employees</div>
              {filtered.length > 0 ? filtered.map(emp => (
                <button key={emp.name} onClick={onClose}
                  className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-muted text-left transition-colors">
                  <Av name={emp.name} color={emp.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{emp.name}</div>
                    <div className="text-[10px]" style={{ color: C.tertiary }}>{emp.role} · {emp.dept}</div>
                  </div>
                  <ArrowRight size={13} style={{ color: C.tertiary400, flexShrink: 0 }} />
                </button>
              )) : (
                <div className="px-5 py-2 text-[12px]" style={{ color: C.tertiary400 }}>No employees match "{query}"</div>
              )}

              {/* Documents */}
              <div className="px-5 pt-4 pb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary400 }}>Documents</div>
              {SEARCH_DATA.documents.map(doc => (
                <button key={doc.name} onClick={onClose}
                  className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-muted text-left transition-colors">
                  <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                    <FileText size={13} style={{ color: C.purpleIcon }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{doc.name}</div>
                    <div className="text-[10px]" style={{ color: C.tertiary }}>{"department" in doc && doc.department ? `${doc.type} · ${departmentCount(doc.department)} ${departmentCount(doc.department) === 1 ? "employee" : "employees"}` : doc.type}{doc.date ? ` · ${doc.date}` : ""}</div>
                  </div>
                  <ArrowRight size={13} style={{ color: C.tertiary400, flexShrink: 0 }} />
                </button>
              ))}

              {/* Modules */}
              <div className="px-5 pt-4 pb-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary400 }}>Modules</div>
              <div className="flex flex-wrap gap-2 px-5 pb-3">
                {SEARCH_DATA.modules.map(mod => (
                  <button key={mod.name} onClick={onClose}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border hover:opacity-80 transition-opacity"
                    style={{ background: C.purple100 }}>
                    <mod.icon size={13} style={{ color: C.purpleIcon }} />
                    <span className="text-[11px] font-semibold" style={{ color: C.tertiary }}>{mod.name}</span>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="px-5 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary400 }}>Quick Actions</div>
              {quickActions.map(a => (
                <button key={a.label} onClick={onClose}
                  className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-muted text-left transition-colors">
                  <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                    <a.icon size={13} style={{ color: C.purpleIcon }} />
                  </div>
                  <span className="text-[12px]" style={{ color: C.tertiary }}>{a.label}</span>
                  <ArrowRight size={13} className="ml-auto" style={{ color: C.tertiary400, flexShrink: 0 }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-2.5 border-t border-border" style={{ background: C.tertiary50 }}>
          <div className="flex items-center gap-5 text-[10px]" style={{ color: C.tertiary400 }}>
            <span><span className="font-mono font-bold">↑↓</span> Navigate</span>
            <span><span className="font-mono font-bold">↵</span> Select</span>
            <span><span className="font-mono font-bold">Esc</span> Close</span>
          </div>
          <span className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>Global Search · NotchHR</span>
        </div>
    </div>
  );
}

// ─── Language Selector ────────────────────────────────────────────────────────
const LANGUAGES = [
  { code: "en", flag: "🇬🇧", label: "English", native: "English" },
  { code: "fr", flag: "🇫🇷", label: "French",  native: "Français" },
];

function LanguageTrigger({ selectedCode, isOpen, onToggle }: { selectedCode: string; isOpen: boolean; onToggle: () => void }) {
  const current = LANGUAGES.find(l => l.code === selectedCode)!;
  return (
    <button onClick={onToggle}
      className="flex items-center gap-1 h-[32px] px-[9px] rounded-full border transition-all flex-shrink-0"
      style={{ borderColor: isOpen ? C.purple300 : "var(--c-border-solid)", background: isOpen ? C.purple100 : "var(--c-white)" }}>
      <span className="text-base leading-none">{current.flag}</span>
      <span className="text-[12px] font-semibold" style={{ color: isOpen ? C.tertiary800 : C.tertiary }}>{current.code.toUpperCase()}</span>
    </button>
  );
}

function LanguageSelectorPanel({ selectedCode, onSelect }: { selectedCode: string; onSelect: (code: string) => void }) {
  const current = LANGUAGES.find(l => l.code === selectedCode)!;
  return (
    <div className="rounded-2xl border border-border overflow-hidden"
      style={{ background: "var(--c-white)", boxShadow: "0 8px 32px rgba(68,15,124,0.14)" }}>
      <div className="py-1.5 max-h-[320px] overflow-y-auto">
        {LANGUAGES.map(lang => {
          const active = selectedCode === lang.code;
          return (
            <button key={lang.code} onClick={() => onSelect(lang.code)}
              className="w-full flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted"
              style={{ background: active ? C.purple100 : "transparent" }}>
              <span className="text-xl leading-none flex-shrink-0">{lang.flag}</span>
              <div className="flex-1 text-left min-w-0">
                <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{lang.label}</div>
                <div className="text-[10px]" style={{ color: C.tertiary, direction: lang.code === "ar" ? "rtl" : "ltr" }}>{lang.native}</div>
              </div>
              {active && <Check size={14} style={{ color: C.purpleAccent, flexShrink: 0 }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Notification Center ──────────────────────────────────────────────────────
type NotifItem = {
  id: number; group: string; icon: React.ElementType;
  iconBg: string; iconFg: string; title: string; desc: string; time: string;
  read: boolean; badge: string | null; badgeBg: string; badgeFg: string;
};
const NOTIFS: NotifItem[] = [
  { id:1, group:"Today",     icon:CheckCircle, iconBg:S.warning50,  iconFg:S.warning, title:"Leave approvals pending",       desc:NOTIFICATION_TEXT.leave,   time:"2 min ago",  read:false, badge:"Action",   badgeBg:S.warning50, badgeFg:S.warning },
  { id:2, group:"Today",     icon:AlertCircle, iconBg:S.warning50,  iconFg:S.warning, title:"December payroll opens soon",   desc:NOTIFICATION_TEXT.payroll, time:"1 hr ago",   read:false, badge:"Action",   badgeBg:S.warning50, badgeFg:S.warning },
  { id:3, group:"Today",     icon:UserPlus,    iconBg:C.purple100,  iconFg:C.purple,  title:"New employee onboarded",       desc:NOTIFICATION_TEXT.onboarded,            time:"3 hrs ago",  read:false, badge:null,       badgeBg:"",         badgeFg:""        },
  { id:4, group:"Yesterday", icon:DollarSign,  iconBg:S.success50,  iconFg:S.success, title:"Expense claim submitted",      desc:NOTIFICATION_TEXT.expense,     time:"Yesterday",  read:true,  badge:"Pending",  badgeBg:S.warning50, badgeFg:S.warning },
  { id:5, group:"Earlier",   icon:Info,        iconBg:S.info50,     iconFg:S.info,    title:"System maintenance scheduled", desc:NOTIFICATION_TEXT.maintenance, time:"2 days ago", read:true,  badge:null,       badgeBg:"",         badgeFg:""        },
];

function NotifTrigger({ unreadCount, isOpen, onToggle }: { unreadCount: number; isOpen: boolean; onToggle: () => void }) {
  return (
    <button id="tour-notif-btn" onClick={onToggle}
      className="relative flex items-center justify-center w-[36px] h-[36px] rounded-full transition-colors flex-shrink-0"
      style={{ background: isOpen ? C.purple100 : "var(--c-bg-soft)" }}>
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 17 17">
        <path d={svgPaths.p11013580} stroke={isOpen ? C.purpleAccent : C.tertiary} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.41667" />
        <path d={svgPaths.p12c36f00} stroke={isOpen ? C.purpleAccent : C.tertiary} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.41667" />
      </svg>
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold text-white leading-none"
          style={{ background: C.magenta }}>{unreadCount}</span>
      )}
    </button>
  );
}

function NotificationPanel({ markedAll, onMarkAll, onClose }: { markedAll: boolean; onMarkAll: () => void; onClose: () => void }) {
  const unreadCount = markedAll ? 0 : NOTIFS.filter(n => !n.read).length;
  const groups = ["Today", "Yesterday", "Earlier"] as const;
  return (
    <div className="rounded-2xl border border-border"
      style={{ background: "var(--c-white)", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 40px rgba(68,15,124,0.16)" }}>
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold" style={{ color: C.tertiary }}>Notifications</span>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: C.magenta }}>{unreadCount} new</span>
          )}
        </div>
        <button onClick={onMarkAll}
          className="text-[11px] font-semibold transition-opacity"
          style={{ color: unreadCount > 0 ? C.purpleAccent : C.tertiary400, opacity: unreadCount > 0 ? 1 : 0.5 }}
          disabled={unreadCount === 0}>
          Mark all as read
        </button>
      </div>
      <div className="overflow-y-auto flex-1 py-1">
        {groups.map(group => {
          const items = NOTIFS.filter(n => n.group === group);
          if (!items.length) return null;
          return (
            <div key={group}>
              <div className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest sticky top-0 border-b border-border"
                style={{ background: "var(--c-white)", color: C.tertiary400 }}>{group}</div>
              {items.map(n => {
                const unread = !markedAll && !n.read;
                return (
                  <button key={n.id} onClick={onClose}
                    className="w-full flex items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-muted relative"
                    style={{ background: unread ? "var(--c-purple-unread)" : "transparent" }}>
                    {unread && (
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: C.purpleAccent }} />
                    )}
                    <div className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: n.iconBg }}>
                      <n.icon size={16} style={{ color: n.iconFg }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-[12px] font-semibold truncate" style={{ color: C.tertiary }}>{n.title}</span>
                        {n.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                            style={{ background: n.badgeBg, color: n.badgeFg }}>{n.badge}</span>
                        )}
                      </div>
                      <div className="text-[11px] leading-snug mb-1 line-clamp-2" style={{ color: C.tertiary }}>{n.desc}</div>
                      <div className="text-[10px]" style={{ color: C.tertiary400 }}>{n.time}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="border-t border-border px-5 py-3 flex items-center justify-between flex-shrink-0" style={{ background: C.tertiary50 }}>
        <button onClick={onClose} className="flex items-center gap-1.5 text-[11px] font-medium hover:opacity-80 transition-opacity"
          style={{ color: C.tertiary }}>
          <Settings size={12} /> Notification Settings
        </button>
        <button onClick={onClose} className="text-[11px] font-semibold hover:opacity-80 transition-opacity"
          style={{ color: C.tertiary }}>View All →</button>
      </div>
    </div>
  );
}

// ─── Profile Menu ─────────────────────────────────────────────────────────────
type PMenuItem = { id: string; label: string; icon: React.ElementType; danger?: boolean };
const PROFILE_GROUPS: Array<{ label: string; items: PMenuItem[] }> = [
  { label: "Account", items: [
    { id: "profile",   label: "My Profile",    icon: User            },
    { id: "switchorg", label: "Switch Organisation", icon: Building2 },
    { id: "settings",  label: "Settings",      icon: Settings        },
    { id: "prefs",     label: "Preferences",   icon: Sliders         },
  ]},
  { label: "Personalization", items: [
    { id: "language",  label: "Change Language",           icon: Globe    },
    { id: "notifpref", label: "Notification Preferences",  icon: Bell     },
    { id: "security",  label: "Security",                  icon: Shield   },
  ]},
  { label: "Support", items: [
    { id: "help",      label: "Help & Support",          icon: HelpCircle },
    { id: "tour",      label: "Take a Guided Tour",      icon: Sparkles   },
    { id: "rewind",    label: "2025 NotchHR Rewind",     icon: Sparkles   },
    { id: "ia",           label: "Nav Menu Design 1",        icon: Layers },
    { id: "ia1",          label: "Nav Menu Design 2",        icon: Layers },
    { id: "ia-actual",    label: "Information Architecture", icon: Layers },
    { id: "docs",         label: "Docs & Sitemap",          icon: FileText },
    { id: "sitemap2",    label: "Sitemap 2",               icon: Layers   },
    { id: "about",     label: "About NotchHR",           icon: Info       },
  ]},
  { label: "Session", items: [
    { id: "signout",   label: "Sign Out",   icon: LogOut, danger: true },
  ]},
];

function ProfileTrigger({ scenario: _scenario, isOpen, onToggle }: { scenario: ScenarioId; isOpen: boolean; onToggle: () => void }) {
  const photo = PHOTOS["Amaka Eze"];
  return (
    <button onClick={onToggle}
      className="flex items-center gap-1.5 rounded-full transition-all p-0.5 flex-shrink-0"
      style={{ outline: isOpen ? `2px solid ${C.purple300}` : "2px solid transparent", outlineOffset: 1 }}>
      {photo
        ? <img src={photo} alt="Amaka Eze" className="w-[34px] h-[34px] rounded-full object-cover border border-border" />
        : <div className="w-[34px] h-[34px] rounded-full flex items-center justify-center font-bold text-white text-xs border border-border" style={{ background: C.purple }}>AE</div>
      }
      <svg className="w-[14px] h-[14px] hidden sm:block" fill="none" viewBox="0 0 14 14">
        <path d="M3.5 5.25L7 8.75L10.5 5.25" stroke={C.tertiary} strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
      </svg>
    </button>
  );
}

// ─── Help & Support Panel ─────────────────────────────────────────────────────
const HELP_ARTICLES = [
  { icon: "🚀", category: "Getting Started", title: "Setting up your Admin Workspace",       time: "3 min read" },
  { icon: "📅", category: "Leave",            title: "Managing employee leave policies",      time: "2 min read" },
  { icon: "💳", category: "Payroll",          title: "Running and configuring payroll",       time: "4 min read" },
  { icon: "✅", category: "Approvals",        title: "Configuring approval workflows",        time: "3 min read" },
  { icon: "🔔", category: "Notifications",   title: "Managing notification preferences",     time: "2 min read" },
  { icon: "👥", category: "Workforce",        title: "Adding and onboarding employees",       time: "3 min read" },
];

const HELP_FAQS = [
  { q: "How do I reset my password?",              a: "Go to the login page and click 'Forgot Password'. A reset link will be sent to your registered email." },
  { q: "How do I add and manage employees?",       a: "Navigate to the Workforce module. Use 'Add Employee' to onboard new staff, and manage existing records from the employee directory." },
  { q: "Can I access NotchHR on mobile?",          a: "Yes — download the NotchHR mobile app on iOS or Android for full access." },
];

function HelpSupportPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"guides" | "faq" | "contact">("guides");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="rounded-2xl border border-border flex flex-col"
      style={{ background: "var(--c-white)", maxHeight: "80vh", boxShadow: "0 8px 40px rgba(68,15,124,0.16)" }}>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border flex-shrink-0"
        style={{ background: `linear-gradient(135deg, ${C.purple100} 0%, ${C.magenta100} 100%)` }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: C.purple200 }}>
            <HelpCircle size={15} style={{ color: C.purpleAccent }} />
          </div>
          <div>
            <div className="text-[13px] font-bold" style={{ color: C.tertiary }}>Help & Support</div>
            <div className="text-[10px]" style={{ color: C.tertiary300 }}>Find answers and get in touch</div>
          </div>
        </div>
        <button onClick={onClose} className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-muted transition-colors" style={{ color: C.tertiary }}>
          <X size={13} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border flex-shrink-0 px-5">
        {(["guides", "faq", "contact"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="pb-2.5 pt-2.5 mr-5 text-[12px] font-medium capitalize transition-colors whitespace-nowrap"
            style={{ color: tab === t ? C.purpleAccent : C.tertiary300, borderBottom: tab === t ? `2px solid ${C.purpleAccent}` : "2px solid transparent" }}>
            {t === "guides" ? "Guides" : t === "faq" ? "FAQ" : "Contact Us"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">

        {/* Guides */}
        {tab === "guides" && (
          <div className="p-4 space-y-2">
            <p className="text-[11px] mb-3" style={{ color: C.tertiary300 }}>Step-by-step guides to help you get the most out of NotchHR.</p>
            {HELP_ARTICLES.map(a => (
              <button key={a.title}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left border border-border hover:border-purple-200 transition-colors group"
                style={{ background: "var(--c-tertiary50)" }}
                onClick={() => toast(`Opening: ${a.title}`, { duration: 2000 })}>
                <span className="text-xl flex-shrink-0">{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: C.tertiary400 }}>{a.category}</div>
                  <div className="text-[12px] font-semibold truncate" style={{ color: C.tertiary }}>{a.title}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: C.tertiary400 }}>{a.time}</div>
                </div>
                <ExternalLink size={12} style={{ color: C.tertiary400 }} className="flex-shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* FAQ */}
        {tab === "faq" && (
          <div className="p-4 space-y-2">
            <p className="text-[11px] mb-3" style={{ color: C.tertiary300 }}>Answers to the most common questions.</p>
            {HELP_FAQS.map((faq, i) => (
              <div key={i} className="border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left"
                  style={{ background: openFaq === i ? C.purple100 : "var(--c-white)" }}>
                  <span className="flex-1 text-[12px] font-semibold" style={{ color: C.tertiary }}>{faq.q}</span>
                  <ChevronRight size={13} style={{ color: C.tertiary300, transform: openFaq === i ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-3 pt-1 text-[11px] leading-relaxed" style={{ color: C.tertiary, background: C.purple100 }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Contact */}
        {tab === "contact" && (
          <div className="p-4 space-y-3">
            <p className="text-[11px] mb-1" style={{ color: C.tertiary300 }}>Can't find what you need? Reach out and we'll help.</p>
            {[
              { icon: "💬", label: "Live Chat", sub: "Typically replies in minutes", action: "Start Chat", color: C.purple, tintBg: "var(--c-purple-contact-bg)", tintBd: "var(--c-purple-contact-bd)" },
              { icon: "📧", label: "Email Support", sub: "support@notchhr.io", action: "Send Email", color: C.magenta, tintBg: "var(--c-magenta-contact-bg)", tintBd: "var(--c-magenta-contact-bd)" },
              { icon: "📚", label: "Knowledge Base", sub: "Browse 200+ articles", action: "Open Docs", color: "#f97316", tintBg: "rgba(249,115,22,0.08)", tintBd: "rgba(249,115,22,0.15)" },
            ].map(item => (
              <button key={item.label}
                onClick={() => toast(`${item.action} coming soon`, { duration: 2000 })}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-opacity hover:opacity-90"
                style={{ background: item.tintBg, border: `1px solid ${item.tintBd}` }}>
                <span className="text-2xl flex-shrink-0">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-bold" style={{ color: C.tertiary }}>{item.label}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>{item.sub}</div>
                </div>
                <span className="text-[10px] font-semibold px-3 py-1.5 rounded-lg flex-shrink-0 text-white" style={{ background: item.color }}>{item.action}</span>
              </button>
            ))}
            <div className="mt-4 px-4 py-3 rounded-xl text-center" style={{ background: C.purple100, border: `1px solid ${C.purple200}` }}>
              <div className="text-[11px] font-semibold mb-0.5" style={{ color: C.tertiary }}>Support hours</div>
              <div className="text-[10px]" style={{ color: C.tertiary300 }}>Mon – Fri, 8 AM – 6 PM (WAT)</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function ProfileMenuPanel({ scenario: _scenario, activeOrgId, onClose, onLogout, onSwitchOrg, onStartTour, onOpenRewind, onOpenIA, onOpenIA1, onOpenIAActual, onOpenDocs, onOpenSitemap2 }: { scenario: ScenarioId; activeOrgId: string; onClose: () => void; onLogout: () => void; onSwitchOrg: (org: OrgAccount) => void; onStartTour: () => void; onOpenRewind: () => void; onOpenIA: () => void; onOpenIA1: () => void; onOpenIAActual: () => void; onOpenDocs: () => void; onOpenSitemap2: () => void }) {
  const photo = PHOTOS["Amaka Eze"];
  const activeOrg = ORG_ACCOUNTS.find(org => org.id === activeOrgId) ?? ORG_ACCOUNTS[0];
  const [switchOrgFlyoutOpen, setSwitchOrgFlyoutOpen] = useState(false);
  const switchOrgButtonRef = useRef<HTMLButtonElement>(null);
  const [, refreshFlyoutPosition] = useState(0);

  useEffect(() => {
    if (!switchOrgFlyoutOpen) return;
    const updatePosition = () => refreshFlyoutPosition(version => version + 1);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSwitchOrgFlyoutOpen(false);
    };
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [switchOrgFlyoutOpen]);

  const getFlyoutPosition = () => {
    const rect = switchOrgButtonRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const viewportPadding = 12;
    const gap = 8;
    const width = Math.min(300, window.innerWidth - viewportPadding * 2);
    const maxHeight = Math.min(400, window.innerHeight - viewportPadding * 2);
    const leftPosition = rect.left - width - gap;
    const opensToSide = leftPosition >= viewportPadding;
    const left = opensToSide
      ? leftPosition
      : Math.max(viewportPadding, Math.min(rect.left, window.innerWidth - width - viewportPadding));
    const preferredTop = opensToSide ? rect.top : rect.bottom + gap;
    const top = Math.max(
      viewportPadding,
      Math.min(preferredTop, window.innerHeight - maxHeight - viewportPadding)
    );
    return { left, top, width, maxHeight };
  };

  const handleItem = (itemId: string) => {
    if (itemId === "signout") { onClose(); onLogout(); }
    else if (itemId === "switchorg") setSwitchOrgFlyoutOpen(open => !open);
    else if (itemId === "tour") { onClose(); onStartTour(); }
    else if (itemId === "rewind") { onClose(); onOpenRewind(); }
    else if (itemId === "ia") { onClose(); onOpenIA(); }
    else if (itemId === "ia1") { onClose(); onOpenIA1(); }
    else if (itemId === "ia-actual") { onClose(); onOpenIAActual(); }
    else if (itemId === "docs") { onClose(); onOpenDocs(); }
    else if (itemId === "sitemap2") { onClose(); onOpenSitemap2(); }
    else onClose();
  };

  const flyoutPosition = switchOrgFlyoutOpen ? getFlyoutPosition() : null;

  return (
    <>
      <div className="rounded-2xl border border-border overflow-hidden font-['Poppins']"
        style={{ background: "var(--c-white)", boxShadow: "0 8px 40px rgba(68,15,124,0.16)" }}>
      <div className="p-4 border-b border-border" style={{ background: `linear-gradient(135deg, ${C.purple100} 0%, ${C.magenta100} 100%)` }}>
        <div className="flex items-center gap-3 mb-3">
          {photo
            ? <img src={photo} alt="Amaka Eze" className="w-11 h-11 rounded-2xl object-cover border-2 border-[var(--c-white)] shadow-sm flex-shrink-0" />
            : <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm text-white border-2 border-[var(--c-white)] shadow-sm flex-shrink-0" style={{ background: C.purple }}>AE</div>
          }
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <div className="text-[13px] font-bold truncate" style={{ color: C.tertiary }}>Amaka Eze</div>
            </div>
            <div className="text-[11px] truncate" style={{ color: C.tertiary }}>HR Administrator · amaka.eze@notchhr.io</div>
            <div className="text-[10px] truncate mt-0.5" style={{ color: C.tertiary300 }}>{activeOrg.name} · {activeOrg.role}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: S.success }} />
          <span className="text-[10px] font-medium" style={{ color: S.success }}>Active — Online</span>
        </div>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: "55vh" }}>
        {PROFILE_GROUPS.map((group, gi) => (
          <div key={group.label}>
            {gi > 0 && <div className="mx-4 my-0.5 border-t border-border" />}
            <div className="py-1">
              {group.items.map(item => {
                const isOrgSwitcher = item.id === "switchorg";
                return (
                  <div key={item.id}>
                    <button
                      ref={isOrgSwitcher ? switchOrgButtonRef : undefined}
                      onClick={() => handleItem(item.id)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted"
                      aria-expanded={isOrgSwitcher ? switchOrgFlyoutOpen : undefined}
                      aria-haspopup={isOrgSwitcher ? "menu" : undefined}
                    >
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: item.danger ? S.error50 : C.tertiary100 }}>
                        <item.icon size={14} style={{ color: item.danger ? S.error : C.tertiary }} />
                      </div>
                      <span className="text-[12px] font-medium flex-1" style={{ color: item.danger ? S.error : C.tertiary800 }}>{item.label}</span>
                      {isOrgSwitcher && (
                        <ChevronLeft
                          size={13}
                          style={{
                            color: C.tertiary400,
                            transform: switchOrgFlyoutOpen ? "translateX(-2px)" : "none",
                            transition: "transform 0.2s ease",
                          }}
                        />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      </div>

      {flyoutPosition && createPortal(
        <div
          className="fixed z-[60] rounded-2xl border border-border overflow-hidden font-['Poppins']"
          style={{
            left: flyoutPosition.left,
            top: flyoutPosition.top,
            width: flyoutPosition.width,
            maxHeight: flyoutPosition.maxHeight,
            background: "var(--c-white)",
            boxShadow: "0 8px 40px rgba(68,15,124,0.16)",
          }}
          role="menu"
          aria-label="Available organizations"
        >
          <div className="px-3 py-2.5 border-b border-border text-[9px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>
            Available organizations
          </div>
          <div className="overflow-y-auto p-1.5" style={{ maxHeight: flyoutPosition.maxHeight - 38 }}>
            {ORG_ACCOUNTS.map(org => {
              const active = org.id === activeOrgId;
              return (
                <button
                  key={org.id}
                  type="button"
                  role="menuitem"
                  disabled={active}
                  onClick={() => {
                    setSwitchOrgFlyoutOpen(false);
                    onClose();
                    onSwitchOrg(org);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors hover:bg-muted disabled:cursor-default"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-[8px] font-bold"
                    style={{ background: org.avatarBg, color: org.avatarFg }}
                  >
                    {org.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-semibold truncate" style={{ color: active ? C.selectedText : C.tertiary800 }}>{org.name}</div>
                    <div className="text-[8px] truncate" style={{ color: C.tertiary300 }}>{org.role}</div>
                  </div>
                  {active && <Check size={12} style={{ color: C.purple }} />}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function OrganizationSwitchModal({
  currentOrg,
  nextOrg,
  onCancel,
  onConfirm,
}: {
  currentOrg: OrgAccount;
  nextOrg: OrgAccount;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  return createPortal(
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4 font-['Poppins']" role="presentation">
      <button
        type="button"
        className="absolute inset-0"
        style={{ background: "var(--c-overlay)" }}
        onClick={onCancel}
        aria-label="Cancel organization switch"
      />
      <div
        className="light-surface relative w-full max-w-[440px] rounded-2xl border border-border shadow-2xl overflow-hidden"
        style={{ background: "var(--c-white)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="switch-organization-title"
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border">
          <div>
            <div id="switch-organization-title" className="text-[14px] font-bold" style={{ color: C.tertiary800 }}>Switch organization?</div>
            <p className="text-[11px] mt-1 leading-relaxed" style={{ color: C.tertiary400 }}>
              Your session will stay active and this workspace will update to the selected organization.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X size={14} style={{ color: C.tertiary400 }} />
          </button>
        </div>
        <div className="px-5 py-5">
          <div className="flex items-center gap-3">
            {[currentOrg, nextOrg].map((org, index) => (
              <div key={org.id} className="contents">
                {index > 0 && <ArrowRight size={15} className="flex-shrink-0" style={{ color: C.tertiary300 }} />}
                <div className="flex-1 min-w-0 rounded-xl border border-border p-3" style={{ background: index === 0 ? C.bg : C.purple100 }}>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[9px] font-bold mb-2"
                    style={{ background: org.avatarBg, color: org.avatarFg }}
                  >
                    {org.initials}
                  </div>
                  <div className="text-[10px] font-semibold truncate" style={{ color: C.tertiary800 }}>{org.name}</div>
                  <div className="text-[9px] mt-0.5 truncate" style={{ color: C.tertiary300 }}>{index === 0 ? "Current" : org.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-border text-[11px] font-semibold hover:bg-muted transition-colors"
            style={{ color: C.tertiary }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: C.purple }}
          >
            Switch organization
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Extra module cards ───────────────────────────────────────────────────────
function KPICard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const data = KPI_DATA[scenario];
  return (
    <Card>
      <SecHead title="KPI Summary" link="View Goals" />
      {!data ? (
        <EmptyCard icon={Target} title="No KPIs assigned yet" body="Your manager will assign KPI targets once onboarding is confirmed." cta="View KPI Framework" />
      ) : (
        <div className="space-y-0">
          {data.map(item => (
            <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
              <span className="text-[11px]" style={{ color: C.tertiary }}>{item.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold" style={{ color: C.tertiary }}>{item.value}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: item.good === null ? S.warning50 : item.good ? S.success50 : S.error50,
                    color: item.good === null ? S.warning : item.good ? S.success : S.error,
                  }}>
                  {item.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function DocumentsCard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const docs = DOCS_DATA[scenario];
  return (
    <Card>
      <SecHead title="Document Hub" link={scenario === 1 ? "View All" : undefined} />
      {scenario === 2 && (
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl mb-3" style={{ background: S.info50 }}>
          <Info size={13} style={{ color: S.info, flexShrink: 0 }} />
          <span className="text-[10px]" style={{ color: S.info }}>Your onboarding documents are being prepared by HR and will appear here shortly.</span>
        </div>
      )}
      <div className="space-y-0">
        {docs!.map(doc => (
          <div key={doc.name} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
              <FileText size={14} style={{ color: C.purpleIcon }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-semibold truncate" style={{ color: C.tertiary }}>{doc.name}</div>
              <div className="text-[10px]" style={{ color: C.tertiary }}>{doc.type} · {doc.date}</div>
            </div>
            <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
              style={{
                background: doc.status === "approved" ? S.success50 : S.warning50,
                color: doc.status === "approved" ? S.success : S.warning,
              }}>
              {doc.status === "approved" ? "Approved" : "Pending"}
            </span>
          </div>
        ))}
      </div>
      {scenario !== 2 && (
        <button className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold"
          style={{ background: C.purple100, color: C.tertiary }}>
          <Upload size={12} /> Upload Document
        </button>
      )}
    </Card>
  );
}

const DG_CASES: Record<ScenarioId, Array<{ type: string; ref: string; date: string; dtype: string; penalty: string }>> = {
  1: [
    { type: "Case",  ref: "960360", date: "2024-05-28", dtype: "Fraud",       penalty: "Suspension"              },
    { type: "Case",  ref: "528598", date: "2024-06-14", dtype: "Bullying",     penalty: "Write Letter of Apology" },
    { type: "Query", ref: "653193", date: "2024-07-18", dtype: "Bullying",     penalty: "Nil"                     },
  ],
  2: [],
  3: [],
};

// ─── Figma-approved table component (ComponentsSection design) ───────────────
function FigmaTable({ cols, rows, fontSize = 14 }: {
  cols: Array<{ header: string; flex?: number; width?: number; align?: "left" | "right"; mono?: boolean }>;
  rows: React.ReactNode[][];
  fontSize?: number;
}) {
  return (
    <div className="relative rounded-[8px] w-full" style={{ background: "var(--c-white)" }}>
      <div className="flex flex-col overflow-clip rounded-[inherit]">
        {/* Header row — bg-[rgba(68,15,124,0.02)] h-[45px] from Figma */}
        <div className="flex items-center px-4 gap-2 shrink-0 w-full"
          style={{ background: "var(--c-purple-faint)", height: 45, borderBottom: "1px solid var(--c-border-solid)" }}>
          {cols.map((col, i) => (
            <span key={i} style={{
              flex: col.flex != null ? `${col.flex} ${col.flex} 0` : undefined,
              width:    col.flex == null ? col.width : undefined,
              minWidth: col.flex != null ? 0 : col.width,
              textAlign: col.align ?? "left",
              color: "var(--c-tertiary)", fontSize, lineHeight: "20px",
              fontFamily: "'Poppins', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif", fontWeight: 600,
              whiteSpace: "nowrap",
            }}>{col.header}</span>
          ))}
        </div>
        {/* Data rows — h-[45px] with border-b #e4e2ee from Figma */}
        {rows.map((row, ri) => (
          <div key={ri} className="flex items-stretch px-4 gap-2 shrink-0 w-full"
            style={{ minHeight: 45, borderBottom: ri < rows.length - 1 ? "1px solid var(--c-border-solid)" : undefined }}>
            {row.map((cell, ci) => {
              const col = cols[ci];
              return (
                <div key={ci} className="flex items-center"
                  style={{
                    flex: col.flex != null ? `${col.flex} ${col.flex} 0` : undefined,
                    width:    col.flex == null ? col.width : undefined,
                    minWidth: col.flex != null ? 0 : col.width,
                    padding: "12px 0",
                    textAlign: col.align ?? "left",
                    color: "var(--c-tertiary)", fontSize, lineHeight: "20px",
                    fontFamily: "'Poppins', sans-serif",
                    fontWeight: col.mono ? 700 : 400,
                    whiteSpace: col.flex != null ? "normal" : "nowrap",
                  }}>{cell}</div>
              );
            })}
          </div>
        ))}
      </div>
      {/* Outer border overlay — matches Figma's absolute border-border rounded-[8px] */}
      <div aria-hidden className="absolute border border-solid inset-0 pointer-events-none rounded-[8px]" style={{ borderColor: "var(--c-border-solid)" }} />
    </div>
  );
}

function GrievanceCard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const cases = DG_CASES[scenario];
  const fmtDate = (iso: string) => {
    const [y, m, d] = iso.split("-");
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
  };
  return (
    <Card className="flex flex-col">
      <SecHead title="Disciplinary & Grievance History" />
      {cases.length === 0 ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: S.success50 }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: S.success100 }}>
              <CheckSquare size={15} style={{ color: S.success }} />
            </div>
            <div>
              <div className="text-[11px] font-semibold" style={{ color: C.tertiary }}>No active cases</div>
              <div className="text-[10px]" style={{ color: C.tertiary }}>
                {scenario !== 1
                  ? "Grievance submission will be available once onboarding is complete."
                  : "No grievance or disciplinary cases on record"}
              </div>
            </div>
          </div>
          {scenario === 1 && <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold" style={{ background: C.purple100, color: C.tertiary }}><AlertCircle size={12} /> Submit a Grievance</button>}
        </div>
      ) : (
        <div className="flex flex-col gap-3 flex-1">
          <FigmaTable
            cols={[
              { header: "Type",         width: 46 },
              { header: "Ref. No.",     width: 62, mono: true },
              { header: "Date",         width: 104 },
              { header: "Disciplinary", flex: 1 },
              { header: "Penalty",      flex: 2 },
            ]}
            rows={cases.map(c => [c.type, c.ref, fmtDate(c.date), c.dtype, c.penalty])}
          />
          <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold flex-shrink-0" style={{ background: C.purple100, color: C.tertiary }}><AlertCircle size={12} /> Submit a Grievance</button>
        </div>
      )}
    </Card>
  );
}

function PerformanceCard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const data = PERF_DATA[scenario];
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <span className="text-[13px] font-semibold" style={{ color: C.tertiary }}>Performance Overview</span>
        {data && <button className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: C.magenta }}>View Performance <ChevronRight size={12} /></button>}
      </div>
      {!data ? (
        <EmptyCard icon={TrendingUp}
          title={scenario === 2 ? "Performance cycle not yet active." : "Your performance review hasn't started yet."}
          body={scenario === 2 ? "Performance goals and reviews will be assigned after your probation period." : "Your first review will be scheduled once onboarding is confirmed."} />
      ) : (
        <div className="flex flex-col gap-3 flex-1">
          {/* Assessment status banner */}
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: C.purple100 }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
              <TrendingUp size={16} style={{ color: C.purpleIcon }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[9px] font-bold uppercase tracking-widest mb-0.5" style={{ color: C.purpleIcon }}>Assessment Status</div>
              <div className="text-[12px] font-bold" style={{ color: C.tertiary }}>{data.stage}</div>
            </div>
            <div className="flex-shrink-0 text-right">
              <div className="flex items-center gap-1.5 mb-1">
                <Calendar size={11} style={{ color: C.tertiary300 }} />
                <span className="text-[9px]" style={{ color: C.tertiary300 }}>Review Due</span>
              </div>
              <div className="text-[11px] font-bold" style={{ color: C.tertiary }}>{data.reviewDue}</div>
              <div className="text-[10px] font-semibold mt-0.5" style={{ color: C.magenta }}>{data.timeLeft}</div>
            </div>
          </div>

          {/* Middle row: Top Goals */}
          <div className="flex flex-1 min-h-0">
            {/* Top Goals */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="text-[9px] font-bold uppercase tracking-widest mb-2" style={{ color: C.tertiary300 }}>Top Goals</div>
              <div className="flex flex-col gap-4">
                {data.goals.map(g => (
                  <div key={g.label}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: g.color }} />
                      <span className="text-[10px] font-medium flex-1 truncate" style={{ color: C.tertiary }}>{g.label}</span>
                      <span className="text-[10px] font-bold flex-shrink-0" style={{ color: C.tertiary }}>{g.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.tertiary100 }}>
                      <div className="h-full rounded-full" style={{ width: `${g.pct}%`, background: g.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Next assessment date */}
          <div className="flex items-center pt-2.5 border-t border-border flex-shrink-0">
            <button className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: C.purpleAccent }}>
              Next Assessment: {data.nextUpdate} <ChevronRight size={11} />
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

function LearningCard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const courses = LEARNING_DATA[scenario];
  const assigned = courses ? courses.length : 0;
  const inProgress = courses ? courses.filter(c => c.status === "In Progress").length : 0;
  const avgProgress = courses ? Math.round(courses.reduce((s, c) => s + c.progress, 0) / courses.length) : 0;
  return (
    <Card>
      <SecHead title="E-Learning" link={courses ? "Browse Courses" : undefined} />
      {!courses ? (
        <EmptyCard icon={GraduationCap} title="No courses assigned yet." body="Your manager will assign onboarding and development courses once your profile is fully set up." />
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4 p-3 rounded-xl" style={{ background: C.purple100 }}>
            <div className="text-center flex-1">
              <div className="text-xl font-bold" style={{ color: C.tertiary }}>{assigned}</div>
              <div className="text-[10px]" style={{ color: C.tertiary }}>Assigned</div>
            </div>
            <div className="w-px h-8" style={{ background: C.purple200 }} />
            <div className="text-center flex-1">
              <div className="text-xl font-bold" style={{ color: C.tertiary }}>{inProgress}</div>
              <div className="text-[10px]" style={{ color: C.tertiary }}>In Progress</div>
            </div>
            <div className="w-px h-8" style={{ background: C.purple200 }} />
            <div className="text-center flex-1">
              <div className="text-xl font-bold" style={{ color: C.tertiary }}>{avgProgress}%</div>
              <div className="text-[10px]" style={{ color: C.tertiary }}>Completion</div>
            </div>
          </div>
          <div className="space-y-3 mb-3">
            {courses.map(course => {
              const done = course.status === "Completed";
              const pending = course.status === "Not Started";
              return (
                <div key={course.title} className="pb-3 border-b border-border last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold truncate pr-2" style={{ color: C.tertiary }}>{course.title}</span>
                    <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{
                        background: done ? S.success50 : pending ? C.tertiary100 : S.info50,
                        color: done ? S.success : pending ? C.tertiary : S.info,
                      }}>
                      {course.status}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.purple100 }}>
                    <div className="h-full rounded-full" style={{ width: `${course.progress}%`, background: done ? S.success : C.purpleAccent }} />
                  </div>
                  <div className="text-[9px] mt-1" style={{ color: C.tertiary }}>{course.progress}% complete</div>
                </div>
              );
            })}
          </div>
          <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold" style={{ background: C.purple100, color: C.tertiary }}><BookOpen size={12} /> Continue Learning</button>
        </>
      )}
    </Card>
  );
}

function ENPSCard({ scenario, plan }: { scenario: ScenarioId; plan: PlanId }) {
  const data = ENPS_DATA[scenario];
  return (
    <Card>
      <SecHead title="eNPS — Employee Sentiment" />
      {!data ? (
        <EmptyCard icon={Star} title={scenario === 2 ? "Survey arriving Day 30" : "First survey pending"} body={scenario === 2 ? "Your first eNPS survey will be sent 30 days after your start date." : "eNPS survey scheduled for end of your first month."} />
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="relative w-24 h-24 mb-3">
            <DonutChart
              data={[{ value: data.score, color: C.magenta }, { value: 100 - data.score, color: C.magenta200 }]}
              size={96} innerRadius={28} outerRadius={42} startAngle={90}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
              <span className="text-base font-bold leading-none" style={{ color: C.tertiary }}>{data.score}</span>
              <span className="text-[9px] leading-none" style={{ color: C.tertiary }}>Score</span>
            </div>
          </div>
          <span className="text-[13px] font-bold mb-0.5" style={{ color: C.tertiary }}>{data.category}</span>
          <span className="text-[10px] px-2.5 py-1 rounded-full mb-3" style={{ background: S.success50, color: S.success }}>{data.trend}</span>
          <button className="w-full py-2 rounded-xl text-[11px] font-semibold" style={{ background: C.magenta100, color: C.tertiary }}>
            Take Latest Survey
          </button>
        </div>
      )}
    </Card>
  );
}

// ─── New card components ──────────────────────────────────────────────────────
function AboutMeCard({ scenario }: { scenario: ScenarioId }) {
  const defaults = ABOUT_ME_DEFAULTS[scenario];
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState(defaults.summary);
  const [facebook, setFacebook] = useState(defaults.facebook);
  const [linkedin, setLinkedin] = useState(defaults.linkedin);
  const [draftSummary, setDraftSummary] = useState(summary);
  const [draftFacebook, setDraftFacebook] = useState(facebook);
  const [draftLinkedin, setDraftLinkedin] = useState(linkedin);

  const isEmpty = !summary && !facebook && !linkedin;

  const startEdit = () => {
    setDraftSummary(summary);
    setDraftFacebook(facebook);
    setDraftLinkedin(linkedin);
    setEditing(true);
  };
  const cancel = () => setEditing(false);
  const save = () => {
    setSummary(draftSummary);
    setFacebook(draftFacebook);
    setLinkedin(draftLinkedin);
    setEditing(false);
    toast.success("About Me saved");
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <SecHead title="About Me" />
        {!editing && (
          <button onClick={startEdit} className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg" style={{ background: C.purple100, color: C.purple }}>
            <Pencil size={11} /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <div className="flex flex-col gap-3">
          <div>
            <div className="text-[11px] font-semibold mb-1" style={{ color: C.tertiary }}>Professional Summary</div>
            <textarea
              value={draftSummary}
              onChange={e => setDraftSummary(e.target.value)}
              rows={4}
              className="w-full rounded-xl border text-[12px] px-3 py-2 resize-none"
              style={{ borderColor: C.purple200, color: C.tertiary, outline: "none" }}
              placeholder="Write a short professional summary…"
            />
          </div>
          <div>
            <div className="text-[11px] font-semibold mb-1" style={{ color: C.tertiary }}>Facebook URL</div>
            <input
              value={draftFacebook}
              onChange={e => setDraftFacebook(e.target.value)}
              className="w-full rounded-xl border text-[12px] px-3 py-2"
              style={{ borderColor: C.purple200, color: C.tertiary, outline: "none" }}
              placeholder="https://facebook.com/yourprofile"
            />
          </div>
          <div>
            <div className="text-[11px] font-semibold mb-1" style={{ color: C.tertiary }}>LinkedIn URL</div>
            <input
              value={draftLinkedin}
              onChange={e => setDraftLinkedin(e.target.value)}
              className="w-full rounded-xl border text-[12px] px-3 py-2"
              style={{ borderColor: C.purple200, color: C.tertiary, outline: "none" }}
              placeholder="https://linkedin.com/in/yourprofile"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="flex-1 py-2 rounded-xl text-[12px] font-semibold text-white" style={{ background: C.purple }}>Save</button>
            <button onClick={cancel} className="flex-1 py-2 rounded-xl text-[12px] font-semibold" style={{ background: C.purple100, color: C.tertiary }}>Cancel</button>
          </div>
        </div>
      ) : isEmpty ? (
        <EmptyCard icon={User} title="No summary yet" body="Add a professional summary and social links to help your colleagues know you better." cta="Add About Me" />
      ) : (
        <div className="flex flex-col gap-3">
          {summary && <p className="text-[12px] leading-relaxed" style={{ color: C.tertiary }}>{summary}</p>}
          {(facebook || linkedin) && (
            <div className="flex gap-3 pt-1">
              {facebook && (
                <a href={facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-xl" style={{ background: "#e7f0fd", color: "#1877F2" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.514c-1.491 0-1.956.93-1.956 1.887v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>
                  Facebook
                </a>
              )}
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-xl" style={{ background: "#e8f3fc", color: "#0A66C2" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  LinkedIn
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function CompetencyCard({ scenario }: { scenario: ScenarioId }) {
  const data = COMPETENCY_DATA[scenario];
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <span className="text-[13px] font-semibold" style={{ color: C.tertiary }}>My Competency</span>
        <button className="flex items-center gap-1.5 text-[10px] font-semibold px-3 py-1.5 rounded-lg" style={{ background: C.purple100, color: C.tertiary }}><Settings size={12} /> Manage Competency</button>
      </div>
      {!data ? (
        <EmptyCard icon={Star} title="No competencies recorded" body="Your competency profile hasn't been assessed yet. Contact HR after your review." />
      ) : (
        <FigmaTable
          fontSize={11}
          cols={[
            { header: "Competency",      flex: 1 },
            { header: "Employee Score",  width: 112, align: "right", mono: true },
            { header: "Job Role Score",  width: 112, align: "right", mono: true },
          ]}
          rows={data.map(c => [c.name, c.empScore, c.roleScore])}
        />
      )}
    </Card>
  );
}

function WorkHistoryCard({ scenario }: { scenario: ScenarioId }) {
  const data = WORK_HISTORY_DATA[scenario];
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="My Work History" link={data ? "View All" : undefined} />
      {!data ? (
        <EmptyCard icon={Briefcase} title="No work history recorded" body="Your previous employment history will appear here once added to your profile." />
      ) : (
        <div className="relative flex flex-col gap-0 pl-5">
          <div style={{ position: "absolute", left: 7, top: 8, bottom: 8, width: 2, background: C.purple200, borderRadius: 2 }} />
          {data.map((e, i) => (
            <div key={i} className="relative pb-4 last:pb-0">
              <div style={{
                position: "absolute", left: -22, top: 4,
                width: 10, height: 10, borderRadius: "50%",
                background: e.to === "Present" ? C.purple : C.tertiary200,
                border: `2px solid ${e.to === "Present" ? C.purple : C.tertiary200}`,
              }} />
              <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{e.role}</div>
              <div className="text-[11px]" style={{ color: C.tertiary }}>{e.org}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px]" style={{ color: C.tertiary300 }}>{e.from} – {e.to}</span>
                <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full" style={{ background: C.purple100, color: C.purple }}>{e.type}</span>
              </div>
              {e.details && <div className="text-[10px] mt-1 leading-relaxed" style={{ color: C.tertiary300 }}>{e.details}</div>}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function AcademicProfessionalCard({ scenario }: { scenario: ScenarioId }) {
  const [tab, setTab] = useState<"Academic" | "Professional">("Academic");
  const hist = ACADEMIC_HIST[scenario];
  const tabs: Array<"Academic" | "Professional"> = ["Academic", "Professional"];
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="Academic & Professional History" />
      <div className="flex gap-0 border-b border-border">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 text-[11px] font-semibold transition-colors"
            style={{ color: tab === t ? C.magenta : C.tertiary, borderBottom: tab === t ? `2px solid ${C.magenta}` : "2px solid transparent", marginBottom: -1 }}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Academic" ? (
        !hist.academic ? (
          <EmptyCard icon={GraduationCap} title="No academic records" body="Academic qualifications will appear here once added to your profile." />
        ) : (
          <div className="flex flex-col gap-2">
            {hist.academic.map((a, i) => (
              <div key={i} className="rounded-xl p-3" style={{ background: C.purple100 }}>
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{a.qualification}</div>
                <div className="text-[11px]" style={{ color: C.tertiary }}>{a.institution}</div>
                <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>{a.field} · {a.from} – {a.to}</div>
              </div>
            ))}
          </div>
        )
      ) : (
        !hist.professional ? (
          <EmptyCard icon={Award} title="No professional certifications" body="Certifications and professional qualifications will appear here once added." />
        ) : (
          <div className="flex flex-col gap-2">
            {hist.professional.map((p, i) => {
              const expired = p.expires && new Date(p.expires) < new Date();
              return (
                <div key={i} className="rounded-xl p-3 border" style={{ borderColor: C.purple200, background: "var(--c-white)" }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{p.name}</div>
                    {p.expires && (
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{ background: expired ? S.error50 : S.warning50, color: expired ? S.error : S.warning }}>
                        {expired ? "Expired" : `Expires ${p.expires}`}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] mt-0.5" style={{ color: C.tertiary }}>{p.org}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>Issued {p.issued}</div>
                </div>
              );
            })}
          </div>
        )
      )}
    </Card>
  );
}

function PayrollHistoryCard({ scenario }: { scenario: ScenarioId }) {
  const payslips = scenario === 1 ? [
    { month: "May 2025", gross: "₦800,000", net: "₦680,000" },
    { month: "Apr 2025", gross: "₦800,000", net: "₦680,000" },
    { month: "Mar 2025", gross: "₦800,000", net: "₦672,000" },
  ] : null;
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="Payroll History" link={payslips ? "View All Payslips" : undefined} />
      {!payslips ? (
        <EmptyCard icon={DollarSign} title="No payroll records yet" body="Your payslips will appear here once payroll processing is set up for your employment." />
      ) : (
        <div className="flex flex-col gap-2">
          {payslips.map((p, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: S.success50 }}>
                <span className="text-[11px] font-bold" style={{ color: S.success }}>₦</span>
              </div>
              <div className="flex-1">
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{p.month}</div>
                <div className="text-[10px]" style={{ color: C.tertiary300 }}>Gross: {p.gross}</div>
              </div>
              <div className="text-right">
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{p.net}</div>
                <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full" style={{ background: S.success50, color: S.success }}>Paid</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function PensionCard({ scenario }: { scenario: ScenarioId }) {
  const data = PENSION_DATA[scenario];
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="Pension History" link={data ? "View Details" : undefined} />
      {!data ? (
        <EmptyCard icon={Shield} title="No pension records yet" body="Your pension contribution history will appear here once your pension account is linked." />
      ) : (
        <div className="flex flex-col gap-2">
          {data.map((p, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{p.employer}</div>
                <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>{p.period}</div>
                <div className="text-[10px]" style={{ color: C.tertiary300 }}>{p.contribution}</div>
              </div>
              <span className="text-[9px] font-semibold px-2.5 py-1 rounded-full"
                style={{ background: p.status === "Active" ? S.success50 : S.info50, color: p.status === "Active" ? S.success : S.info }}>
                {p.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function TaxHistoryCard({ scenario }: { scenario: ScenarioId }) {
  const data = TAX_DATA[scenario];
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="Tax History" link={data ? "View All" : undefined} />
      {!data ? (
        <EmptyCard icon={FileText} title="No tax records yet" body="Your annual tax records and filings will appear here once available." />
      ) : (
        <div className="flex flex-col gap-2">
          {data.map((t, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{t.year}</div>
                <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>Income: {t.income}</div>
                <div className="text-[10px]" style={{ color: C.tertiary300 }}>Tax Paid: {t.tax}</div>
              </div>
              <span className="text-[9px] font-semibold px-2.5 py-1 rounded-full" style={{ background: S.success50, color: S.success }}>{t.status}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function EmploymentDetailsCard({ scenario }: { scenario: ScenarioId }) {
  const d = EMPLOYMENT_DETAILS_DATA[scenario];
  const emp = EMPLOYEE[scenario];
  const rows = [
    ["Contract Type", d.contractType],
    ["Grade",         d.grade],
    ["Current Cadre", d.cadre],
    ["Cadre Step",    d.cadreStep],
    ["Department",    emp.dept],
    ["Location",      d.location],
  ] as Array<[string, string | null]>;
  return (
    <Card className="flex flex-col gap-3">
      <SecHead title="Employment Details" />
      <div className="space-y-0 text-[11px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between py-1.5 border-b border-border last:border-0">
            <span style={{ color: C.tertiary }}>{k}</span>
            <span className="font-semibold" style={{ color: v ? C.tertiary : S.warning }}>
              {v ?? "Not yet assigned"}
            </span>
          </div>
        ))}
      </div>
      <div className="rounded-xl px-3 py-2 text-[10px]" style={{ background: C.tertiary100, color: C.tertiary }}>
        Employment classification is managed by HR.
      </div>
    </Card>
  );
}

// ─── All workspace modules (Admin) ───────────────────────────────────────────
const ALL_WS_MODULES: Array<{ id: string; label: string; icon: React.ElementType; locked?: boolean; extra?: boolean }> = [
  // Core — shown in "Core Dashboard" section; only kpi-overview is identity-locked
  { id: "kpi-overview",           label: "KPI Overview",             icon: TrendingUp,  locked: true },
  { id: "workforce-growth",       label: "Workforce Growth",         icon: TrendingUp              },
  { id: "payroll-overview",       label: "Payroll Overview",         icon: DollarSign              },
  { id: "workforce-by-dept",      label: "Workforce by Department",  icon: Building2               },
  { id: "attendance-overview",    label: "Attendance Overview",      icon: Clock                   },
  { id: "workforce-demographics", label: "Workforce Demographics",   icon: Users                   },
  { id: "pending-approvals",      label: "Pending Approvals",        icon: CheckSquare             },
  { id: "workforce-highlights",   label: "Workforce Highlights",     icon: Star                    },
  { id: "leave-summary",          label: "Leave Summary",            icon: Calendar                },
  { id: "add-module",             label: "Add Module",               icon: Plus                    },
  // Additional — plan-gated, opt-in via Manage Workspace
  { id: "employee-directory",     label: "Employee Directory",       icon: Users,       extra: true  },
  { id: "announcements-board",    label: "Announcements Board",      icon: Bell,        extra: true  },
  { id: "employees-on-leave",     label: "Employees on Leave",       icon: Calendar,    extra: true  },
  { id: "performance-summary",    label: "Performance Summary",      icon: Award,       extra: true  },
  { id: "learning-summary",       label: "Learning Summary",         icon: GraduationCap, extra: true},
  { id: "enps-card",              label: "eNPS Overview",            icon: Target,      extra: true  },
];

// ─── Dashboard (Admin) ───────────────────────────────────────────────────────
const WS_ROW_SIZES = [1, 3, 4, 3];
const WS_FLAT_DEFAULT: string[] = [
  "kpi-overview",
  "workforce-growth", "payroll-overview", "workforce-by-dept",
  "attendance-overview", "workforce-demographics", "pending-approvals",
  "workforce-highlights", "leave-summary", "add-module",
];
type WsRecord = { id: string; name: string; order: string[] };
const WS_MULTI_KEY = "notchr-workspaces-v1";
const WS_ACTIVE_KEY = "notchr-active-ws-v1";
const makeDefaultWs = (): WsRecord => ({ id: "default", name: "Default Workspace", order: [...WS_FLAT_DEFAULT] });

// 12-column grid. Default spans per admin card.
const CARD_SPAN_DEFAULT: Record<string, number> = {
  "kpi-overview":           12,
  "workforce-growth":        4,
  "payroll-overview":        4,
  "workforce-by-dept":       4,
  "attendance-overview":     4,
  "workforce-demographics":  4,
  "pending-approvals":       4,
  "workforce-highlights":    5,
  "leave-summary":           4,
  "add-module":              3,
  // Additional workspace cards
  "employee-directory":      4,
  "announcements-board":     4,
  "employees-on-leave":      4,
  "performance-summary":     4,
  "learning-summary":        4,
  "enps-card":               4,
};

const CARD_SPAN_MIN: Record<string, number> = {
  "kpi-overview":           12,
  "workforce-growth":        4,
  "payroll-overview":        4,
  "workforce-by-dept":       4,
  "attendance-overview":     4,
  "workforce-demographics":  4,
  "pending-approvals":       3,
  "workforce-highlights":    4,
  "leave-summary":           4,
  "add-module":              3,
  "employee-directory":      3,
  "announcements-board":     3,
  "employees-on-leave":      3,
  "performance-summary":     3,
  "learning-summary":        3,
  "enps-card":               3,
};

const CARD_SPAN_MAX: Record<string, number> = {
  "kpi-overview":           12,
  "workforce-growth":       12,
  "payroll-overview":        4,
  "workforce-by-dept":       6,
  "attendance-overview":     6,
  "workforce-demographics":  6,
  "pending-approvals":       5,
  "workforce-highlights":    8,
  "leave-summary":           6,
  "add-module":              4,
  "employee-directory":      6,
  "announcements-board":     6,
  "employees-on-leave":      6,
  "performance-summary":     6,
  "learning-summary":        6,
  "enps-card":               4,
};

// Unused — kept for backwards compat
const PLAN_CARD_SPAN: Record<string, Partial<Record<string, number>>> = { basic: {}, standard: {}, premium: {} };
const CARD_SPANS: Record<string, number> = {};
const CARD_SIZE: Record<string, string> = {};

// Fluid row-packing algorithm.
// Groups cards into rows and distributes the 12-column budget so every row is fully occupied.
// Respects CARD_SPAN_MIN (floor) and CARD_SPAN_MAX (ceiling) per card.
function packLayout(cards: string[], _plan: PlanId): Array<{ id: string; span: number }> {
  const COLS = 12;
  const def  = (id: string) => CARD_SPAN_DEFAULT[id] ?? 3;
  const min  = (id: string) => CARD_SPAN_MIN[id]  ?? 3;
  const max  = (id: string) => CARD_SPAN_MAX[id]  ?? 12;
  const clamp = (id: string, n: number) => Math.max(min(id), Math.min(max(id), n));

  // ── Step 1: greedy row grouping using default spans ──────────────────────
  const rows: string[][] = [];
  let row: string[] = [];
  let rowSpan = 0;

  for (const id of cards) {
    const d = clamp(id, def(id));
    const m = min(id);
    if (rowSpan + d <= COLS) {
      row.push(id); rowSpan += d;
      if (rowSpan === COLS) { rows.push(row); row = []; rowSpan = 0; }
    } else if (row.length > 0 && rowSpan + m <= COLS) {
      // Fits at min — add to current row; row fill will stretch it later
      row.push(id); rowSpan += m;
      if (rowSpan === COLS) { rows.push(row); row = []; rowSpan = 0; }
    } else {
      if (row.length > 0) rows.push(row);
      row = [id]; rowSpan = d;
    }
  }
  if (row.length > 0) rows.push(row);

  // ── Step 2: fill each row to exactly COLS ────────────────────────────────
  const result: Array<{ id: string; span: number }> = [];

  for (const rowCards of rows) {
    const spans = rowCards.map(id => clamp(id, def(id)));
    let total   = spans.reduce((s, x) => s + x, 0);
    let budget  = COLS - total;

    if (budget > 0) {
      // First pass: bring cards that landed at min up to their default
      for (let i = 0; i < rowCards.length && budget > 0; i++) {
        const want  = clamp(rowCards[i], def(rowCards[i]));
        const grow  = Math.min(want - spans[i], budget);
        if (grow > 0) { spans[i] += grow; budget -= grow; }
      }
      // Second pass: distribute remaining slack to freely-growing cards (largest max first)
      const order = rowCards.map((id, i) => i).sort((a, b) => max(rowCards[b]) - max(rowCards[a]));
      for (const i of order) {
        if (budget <= 0) break;
        const grow = Math.min(max(rowCards[i]) - spans[i], budget);
        if (grow > 0) { spans[i] += grow; budget -= grow; }
      }
    } else if (budget < 0) {
      // Row overflows (shouldn't happen with correct grouping, but handle gracefully)
      let excess = -budget;
      for (let i = rowCards.length - 1; i >= 0 && excess > 0; i--) {
        const shrink = Math.min(spans[i] - min(rowCards[i]), excess);
        if (shrink > 0) { spans[i] -= shrink; excess -= shrink; }
      }
    }

    rowCards.forEach((id, i) => result.push({ id, span: spans[i] }));
  }

  return result;
}

// Maps each workspace card to the plan module it requires (null = always available)
// Core dashboard cards are NOT in this map — they're always visible on every plan.
// Only additional (optional) workspace cards are gated here.
const CARD_MODULE: Partial<Record<string, string>> = {
  "employee-directory":   "employee",
  "announcements-board":  "announcements",
  "employees-on-leave":   "leave",
  "performance-summary":  "performance",
  "learning-summary":     "learning",
  "enps-card":            "enps",
};

// ── Shared period-filter constants ────────────────────────────────────────────
const MONTHS_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const FILTER_YEARS = [2026, 2025, 2024];

function PeriodFilterMenu({
  view, month, year, onView, onMonth, onYear,
}: {
  view: "monthly" | "yearly"; month: number; year: number;
  onView: (v: "monthly" | "yearly") => void;
  onMonth: (m: number) => void;
  onYear: (y: number) => void;
}) {
  return (
    <div className="absolute right-0 top-full mt-1.5 z-50 rounded-2xl border border-border"
      style={{ background: "var(--c-white)", width: 252, boxShadow: "0 8px 32px rgba(68,15,124,0.14), 0 2px 8px rgba(0,0,0,0.06)" }}>
      <div className="p-4">
        <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary400 }}>Period</div>
        <div className="flex gap-1.5 mb-4">
          {(["monthly","yearly"] as const).map(v => (
            <button key={v} onClick={() => onView(v)}
              className="flex-1 py-1.5 rounded-lg text-[12px] font-semibold capitalize transition-colors"
              style={{ background: view === v ? C.purple : C.tertiary100, color: view === v ? "white" : C.tertiary400 }}>
              {v === "monthly" ? "Monthly" : "Yearly"}
            </button>
          ))}
        </div>
        {view === "monthly" ? (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary400 }}>Month</div>
            <div className="grid grid-cols-3 gap-1 mb-4">
              {MONTHS_FULL.map((_, i) => (
                <button key={i} onClick={() => onMonth(i)} disabled={isFutureMonth(year, i)}
                  className="py-1.5 rounded-lg text-[11px] transition-colors text-center disabled:cursor-not-allowed disabled:opacity-30"
                  style={{ background: month === i ? C.purple100 : "transparent", color: month === i ? C.purple : C.tertiary, fontWeight: month === i ? 700 : 500 }}>
                  {MONTHS_SHORT[i]}
                </button>
              ))}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary400 }}>Year</div>
            <div className="flex gap-1.5">
              {FILTER_YEARS.map(y => (
                <button key={y} onClick={() => onYear(y)}
                  className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-colors"
                  style={{ background: year === y ? C.purple100 : "transparent", color: year === y ? C.purple : C.tertiary400, fontWeight: year === y ? 700 : 500 }}>
                  {y}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary400 }}>Year</div>
            <div className="flex flex-col gap-1">
              {FILTER_YEARS.map(y => (
                <button key={y} onClick={() => onYear(y)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12px] font-semibold transition-colors w-full text-left"
                  style={{ background: year === y ? C.purple100 : "transparent", color: year === y ? C.purple : C.tertiary }}>
                  <div className="w-3 h-3 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: year === y ? C.purpleAccent : C.tertiary300 }}>
                    {year === y && <div className="w-1.5 h-1.5 rounded-full" style={{ background: C.purpleAccent }} />}
                  </div>
                  {y}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const WALLET_ACCOUNTS = [
  { bankName: "9PSB", accountNumber: "5036450050", channel: "9psb" },
  { bankName: "Test Bank", accountNumber: "1110035499", channel: "korapay" },
  { bankName: "Wema Bank", accountNumber: "4116647559", channel: "monnify" },
  { bankName: "Sterling Bank", accountNumber: "2240612633", channel: "monnify" },
  { bankName: "Providus Bank", accountNumber: "9948612564", channel: "providus" },
  { bankName: "VFD Microfinance Bank", accountNumber: "1001620788", channel: "vfd" },
  { bankName: "Wema Bank", accountNumber: "8580000007", channel: "wema" },
] as const;

type GeneratedWalletAccount = (typeof WALLET_ACCOUNTS)[number] & { id: string };

const WALLET_BANK_IDENTITIES: Record<string, { mark: string; background: string; color: string }> = {
  "9PSB": { mark: "9P", background: C.purple100, color: C.purple },
  "Test Bank": { mark: "TB", background: C.tertiary100, color: C.tertiary },
  "Wema Bank": { mark: "W", background: C.magenta100, color: C.magenta800 },
  "Sterling Bank": { mark: "S", background: S.success50, color: S.success },
  "Providus Bank": { mark: "P", background: S.info50, color: S.info },
  "VFD Microfinance Bank": { mark: "V", background: S.warning50, color: S.warning },
};

function WalletModal({
  wallets,
  isGenerating,
  progress,
  lastUsedWalletId,
  onGenerate,
  onWalletUsed,
  onClose,
}: {
  wallets: GeneratedWalletAccount[];
  isGenerating: boolean;
  progress: number;
  lastUsedWalletId: string | null;
  onGenerate: () => void;
  onWalletUsed: (walletId: string) => void;
  onClose: () => void;
}) {
  const [copiedWalletId, setCopiedWalletId] = useState<string | null>(null);
  const walletListRef = useRef<HTMLDivElement>(null);
  const previousWalletCountRef = useRef(wallets.length);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  useEffect(() => {
    if (wallets.length > previousWalletCountRef.current) {
      window.requestAnimationFrame(() => {
        const walletList = walletListRef.current;
        if (walletList) walletList.scrollTo({ top: walletList.scrollHeight, behavior: "smooth" });
      });
    }
    previousWalletCountRef.current = wallets.length;
  }, [wallets.length]);

  const copyAccountNumber = async (walletId: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = accountNumber;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }
    setCopiedWalletId(walletId);
    onWalletUsed(walletId);
    window.setTimeout(() => setCopiedWalletId(current => current === walletId ? null : current), 1800);
  };

  const getWalletButton = (
    <button
      type="button"
      onClick={onGenerate}
      disabled={isGenerating}
      className="min-h-11 min-w-[160px] text-[12px] font-bold px-6 py-2.5 rounded-xl transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed flex items-center justify-center gap-2"
      style={{ background: C.purple, color: C.white, opacity: isGenerating ? 0.55 : 1, boxShadow: isGenerating ? "none" : "0 6px 16px rgba(68,15,124,0.18)" }}
    >
      {isGenerating && (
        <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white" style={{ animation: "spin 0.8s linear infinite" }} />
      )}
      {isGenerating ? "Generating…" : "Get Wallet"}
    </button>
  );

  const generationProgress = isGenerating ? (
    <div className="rounded-xl border border-border px-3.5 py-3 mb-3" style={{ background: C.purple100 }} role="status" aria-live="polite">
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.white }}>
          <Wallet size={13} style={{ color: C.purpleIcon }} />
        </div>
        <div>
          <div className="text-[11px] font-semibold" style={{ color: C.tertiary800 }}>Generating one new wallet…</div>
          <p className="text-[9px] mt-0.5" style={{ color: C.tertiary400 }}>This usually takes only a moment</p>
        </div>
      </div>
      <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: C.tertiary100 }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, ${C.purple}, ${C.magenta})`,
            transition: "width 1.4s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </div>
    </div>
  ) : null;

  return createPortal(
    <div className="fixed inset-0 z-[9000] flex items-center justify-center p-4 font-['Poppins']" role="presentation">
      <button
        type="button"
        className="absolute inset-0"
        style={{ background: "var(--c-overlay)" }}
        onClick={onClose}
        aria-label="Close wallet"
      />
      <div
        className="light-surface relative w-full max-w-[760px] max-h-[90vh] rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col"
        style={{ background: "var(--c-white)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
        aria-describedby="wallet-modal-description"
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4.5 border-b border-border flex-shrink-0" style={{ background: C.white }}>
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.tertiary100, border: "1px solid var(--c-border-solid)" }}>
              <Wallet size={18} style={{ color: C.tertiary700 }} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 mb-1">
                <div id="wallet-modal-title" className="text-[19px] font-bold tracking-tight" style={{ color: C.tertiary800 }}>My Wallets</div>
              </div>
              <p id="wallet-modal-description" className="text-[11px] font-medium leading-relaxed max-w-[520px]" style={{ color: C.tertiary }}>
                Create and manage multiple virtual accounts for your payroll operations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
            style={{ background: C.white, borderColor: C.purple200 }}
            aria-label="Close wallet"
          >
            <X size={14} style={{ color: C.tertiary400 }} />
          </button>
        </div>

        <div className="px-4 sm:px-6 py-3.5 border-b border-border flex-shrink-0" style={{ background: C.tertiary50 }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[12px] font-bold" style={{ color: C.tertiary800 }}>
                {wallets.length === 0 ? "Create your first virtual account" : "Create another virtual account"}
              </div>
              <p className="text-[10px] font-medium mt-0.5" style={{ color: C.tertiary }}>
                One secure virtual account is generated per request.
              </p>
            </div>
            <div className="w-full sm:w-auto [&>button]:w-full">
              {getWalletButton}
            </div>
          </div>
          {isGenerating && <div className="mt-3">{generationProgress}</div>}
        </div>

        <div ref={walletListRef} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5" style={{ background: C.tertiary50 }}>
          {wallets.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center min-h-[300px] py-8">
              <div className="relative w-20 h-16 mb-5">
                <div className="absolute left-0 top-2 w-14 h-11 rounded-xl border" style={{ background: C.purple100, borderColor: C.purple200, transform: "rotate(-7deg)" }} />
                <div className="absolute right-0 bottom-0 w-14 h-11 rounded-xl border flex items-center justify-center" style={{ background: C.white, borderColor: C.purple200, boxShadow: "0 8px 20px rgba(68,15,124,0.10)" }}>
                  <Wallet size={20} style={{ color: C.purpleIcon }} />
                </div>
              </div>
              <div className="text-[15px] font-bold mb-2" style={{ color: C.tertiary800 }}>No wallets created yet</div>
              <p className="text-[11px] leading-relaxed max-w-[370px]" style={{ color: C.tertiary400 }}>
                Create your first virtual account to get dedicated bank details for payroll operations.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" role="list" aria-label="Virtual wallet accounts">
                {wallets.map(account => {
                  const copied = copiedWalletId === account.id;
                  const isLastUsed = lastUsedWalletId === account.id;
                  const identity = WALLET_BANK_IDENTITIES[account.bankName] ?? {
                    mark: account.bankName.slice(0, 2).toUpperCase(),
                    background: C.purple100,
                    color: C.purple,
                  };
                  return (
                    <div
                      key={account.id}
                      className="rounded-xl border p-4 transition-all"
                      style={{ background: C.white, borderColor: "var(--c-border-solid)", boxShadow: "0 3px 12px rgba(45,38,64,0.06)" }}
                      role="listitem"
                    >
                      <div className="flex items-start gap-3 mb-3.5">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-[12px] font-bold border"
                          style={{ background: identity.background, color: identity.color, borderColor: C.purple200, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.55)" }}
                          aria-hidden="true"
                        >
                          {identity.mark}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="text-[13px] font-bold leading-snug truncate" style={{ color: C.tertiary800 }}>{account.bankName}</div>
                            {isLastUsed && (
                              <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: C.tertiary100, color: C.tertiary600 }}>
                                Last Used
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[10px] font-medium" style={{ color: C.tertiary }}>Channel</span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-md" style={{ background: C.tertiary100, color: C.tertiary700 }}>
                              {account.channel}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3" style={{ background: C.tertiary50, borderColor: "var(--c-border-solid)" }}>
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold mb-1" style={{ color: C.tertiary }}>Account number</div>
                          <div className="text-[18px] font-bold leading-none tracking-[0.055em] truncate tabular-nums" style={{ color: C.tertiary800 }}>{account.accountNumber}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyAccountNumber(account.id, account.accountNumber)}
                          className="min-h-10 flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-lg transition-all hover:opacity-90 active:scale-[0.98] flex-shrink-0"
                          style={{ background: copied ? S.success : C.purple, color: C.white, boxShadow: "0 3px 8px rgba(68,15,124,0.16)" }}
                          aria-label={`Copy ${account.bankName} account number`}
                          title={`Copy ${account.accountNumber}`}
                        >
                          {copied ? <Check size={12} /> : <Copy size={12} />}
                          <span aria-live="polite">{copied ? "Copied!" : "Copy"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-t border-border flex-shrink-0" style={{ background: C.white }}>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold" style={{ color: C.tertiary800 }}>
              {wallets.length}
            </span>
            <span className="text-[10px] font-semibold" style={{ color: C.tertiary }}>
              {wallets.length === 1 ? "wallet created" : "wallets created"}
            </span>
          </div>
          <p className="text-[9px] font-medium text-right" style={{ color: C.tertiary400 }}>
            Available for this session
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ── Masonry grid cell ──────────────────────────────────────────────────────────
// Measures its inner content height and sets grid-row span so each card occupies
// exactly its natural height + 16 px gap — no row waits for its tallest neighbour.

type DashboardTarget = "add-employee" | "bulk-upload" | "add-department" | "all-employees" | "transfers";

function Dashboard({ onOpen, scenario, plan, viewMode, tourEditMode = false, onScenarioChange, walletState, walletProgress, generatedWallets, walletGenerating, lastUsedWalletId, onGenerateWallet, onWalletUsed, attendanceState, setAttendanceState, isDark = false }: {
  onOpen: (target: DashboardTarget) => void;
  scenario: ScenarioId; plan: PlanId; viewMode: ViewMode; tourEditMode?: boolean; onScenarioChange?: (s: ScenarioId) => void;
  walletState: "pre-wallet" | "creating" | "wallet-created";
  walletProgress: number;
  generatedWallets: GeneratedWalletAccount[];
  walletGenerating: boolean;
  lastUsedWalletId: string | null;
  onGenerateWallet: () => void;
  onWalletUsed: (walletId: string) => void;
  attendanceState: "pre-config" | "configured";
  setAttendanceState: (s: "pre-config" | "configured") => void;
  isDark?: boolean;
}) {
  const [leaveFilter, setLeaveFilter] = useState<{ by: "dept" | "cadre" | "role"; value: string } | null>(null);
  // Employee records with this session's changes, so headcount figures follow status and structure edits.
  const employeeRecords = useAllEmployeeRecords();
  const [leaveDropdownOpen, setLeaveDropdownOpen] = useState(false);
  const [payPrivacy, setPayPrivacy] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [payrollView, setPayrollView] = useState<"monthly" | "yearly">("monthly");
  const [payrollMonth, setPayrollMonth] = useState(CURRENT_MONTH);
  const [payrollYear, setPayrollYear] = useState(CURRENT_YEAR);
  const [payrollFilterOpen, setPayrollFilterOpen] = useState(false);
  const payrollFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!payrollFilterOpen) return;
    const h = (e: MouseEvent) => { if (payrollFilterRef.current && !payrollFilterRef.current.contains(e.target as Node)) setPayrollFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [payrollFilterOpen]);
  const payrollPeriod = dashboardPeriod(payrollView, payrollMonth, payrollYear);
  const payrollPeriodLabel = payrollPeriod.label;
  const payroll = payrollData(payrollPeriod);
  const [payrollTab, setPayrollTab] = useState<"Payroll" | "Payroll History" | "Pension History" | "Tax History" | "Salary on Demand" | "Tax Relief">("Payroll");
  // Attendance Overview period filter
  const [attendView, setAttendView] = useState<"monthly" | "yearly">("monthly");
  const [attendMonth, setAttendMonth] = useState(CURRENT_MONTH);
  const [attendYear, setAttendYear] = useState(CURRENT_YEAR);
  const [attendFilterOpen, setAttendFilterOpen] = useState(false);
  const attendFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!attendFilterOpen) return;
    const h = (e: MouseEvent) => { if (attendFilterRef.current && !attendFilterRef.current.contains(e.target as Node)) setAttendFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [attendFilterOpen]);
  const attendPeriod = dashboardPeriod(attendView, attendMonth, attendYear);
  const attendPeriodLabel = attendPeriod.label;
  // Leave Summary period filter
  const [leaveView, setLeaveView] = useState<"monthly" | "yearly">("monthly");
  const [leaveMonth, setLeaveMonth] = useState(CURRENT_MONTH);
  const [leaveYear, setLeaveYear] = useState(CURRENT_YEAR);
  const [leaveFilterOpen, setLeaveFilterOpen] = useState(false);
  const leaveFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!leaveFilterOpen) return;
    const h = (e: MouseEvent) => { if (leaveFilterRef.current && !leaveFilterRef.current.contains(e.target as Node)) setLeaveFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [leaveFilterOpen]);
  const leavePeriod = dashboardPeriod(leaveView, leaveMonth, leaveYear);
  const leavePeriodLabel = leavePeriod.label;
  const [showAppLinks, setShowAppLinks] = useState(false);
  const [teamTab, setTeamTab] = useState<"Birthdays" | "Events" | "Anniversaries" | "Holidays">("Birthdays");
  const [demoFilter, setDemoFilter] = useState<"gender" | "age" | "location" | "employment">("gender");
  // Workforce Demographics period filter
  const [demoView, setDemoView] = useState<"monthly" | "yearly">("monthly");
  const [demoMonth, setDemoMonth] = useState(CURRENT_MONTH);
  const [demoYear, setDemoYear] = useState(CURRENT_YEAR);
  const [demoFilterOpen, setDemoFilterOpen] = useState(false);
  const demoFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!demoFilterOpen) return;
    const h = (e: MouseEvent) => { if (demoFilterRef.current && !demoFilterRef.current.contains(e.target as Node)) setDemoFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [demoFilterOpen]);
  const demoPeriod = dashboardPeriod(demoView, demoMonth, demoYear);
  const demoPeriodLabel = demoPeriod.label;
  // Workforce by Department period filter
  const [deptView, setDeptView] = useState<"monthly" | "yearly">("monthly");
  const [deptMonth, setDeptMonth] = useState(CURRENT_MONTH);
  const [deptYear, setDeptYear] = useState(CURRENT_YEAR);
  const [deptFilterOpen, setDeptFilterOpen] = useState(false);
  const deptFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!deptFilterOpen) return;
    const h = (e: MouseEvent) => { if (deptFilterRef.current && !deptFilterRef.current.contains(e.target as Node)) setDeptFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [deptFilterOpen]);
  const deptPeriod = dashboardPeriod(deptView, deptMonth, deptYear);
  const deptPeriodLabel = deptPeriod.label;
  // Workforce Growth period filter
  const [growthView, setGrowthView] = useState<"monthly" | "yearly">("monthly");
  const [growthMonth, setGrowthMonth] = useState(CURRENT_MONTH);
  const [growthYear, setGrowthYear] = useState(CURRENT_YEAR);
  const [growthFilterOpen, setGrowthFilterOpen] = useState(false);
  const growthFilterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!growthFilterOpen) return;
    const h = (e: MouseEvent) => { if (growthFilterRef.current && !growthFilterRef.current.contains(e.target as Node)) setGrowthFilterOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [growthFilterOpen]);
  const growthPeriod = dashboardPeriod(growthView, growthMonth, growthYear);
  const growthPeriodLabel = growthPeriod.label;
  const [pinnedAnnouncement, setPinnedAnnouncement] = useState<string | null>(null);
  const togglePin = (title: string) => setPinnedAnnouncement(prev => prev === title ? null : title);
  const [calOffset, setCalOffset] = useState(0); // months relative to current WAT month

  // ── Personalisation ─────────────────────────────────────────────────────────
  const [isEditing, setIsEditing] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [completeProfileOpen, setCompleteProfileOpen] = useState(false);
  const [twoFAOpen, setTwoFAOpen] = useState(false);
  const [twoFACode, setTwoFACode] = useState("");
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [profileStepsDone, setProfileStepsDone] = useState([true, false, false, false, false]);
  const profileCompletedCount = profileStepsDone.filter(Boolean).length;
  const profilePct = Math.round((profileCompletedCount / 5) * 100);
  const profileScoreColor = profilePct >= 80 ? S.success : profilePct >= 41 ? S.warning : S.error;
  const profileScoreBg    = profilePct >= 80 ? S.success50 : profilePct >= 41 ? S.warning50 : S.error50;
  const profileScoreBorder= profilePct >= 80 ? S.success100 : profilePct >= 41 ? S.warning100 : S.error100;
  const PROFILE_STEPS = [
    { title: "Set Up Organization",  body: "Set up your company profile, locations, department and roles." },
    { title: "Add Employees",         body: "Add your team members or import them in bulk." },
    { title: "Configure Attendance",  body: "Set up work schedules, shifts and attendance policies." },
    { title: "Set up Payroll",        body: "Configure payroll settings, pay schedules and components." },
    { title: "Add Additional Admin",  body: "Invite an additional admin to start automating your processes." },
  ];

  const [workspaces, setWorkspaces] = useState<WsRecord[]>(() => {
    try {
      const s = localStorage.getItem(WS_MULTI_KEY);
      if (s) { const p = JSON.parse(s) as WsRecord[]; if (p.length) return p; }
    } catch {}
    return [makeDefaultWs()];
  });
  const [activeWsId, setActiveWsId] = useState<string>(() => {
    try { return localStorage.getItem(WS_ACTIVE_KEY) || "default"; }
    catch { return "default"; }
  });
  const activeWs = workspaces.find(w => w.id === activeWsId) ?? workspaces[0];

  const [cardOrder, setCardOrder] = useState<string[]>(() => [...(activeWs?.order ?? WS_FLAT_DEFAULT)]);
  const [savedOrder, setSavedOrder] = useState<string[]>(() => [...(activeWs?.order ?? WS_FLAT_DEFAULT)]);

  // Per-plan extra card selections — stored separately from core card order
  // Default: all extra cards whose required module is included in the plan are shown.
  const defaultExtraForPlan = (p: PlanId): string[] =>
    Object.entries(CARD_MODULE)
      .filter(([, mod]) => mod && has(p, mod))
      .map(([id]) => id);
  const EXTRA_CARDS_DEFAULT: Record<PlanId, string[]> = {
    basic:    defaultExtraForPlan("basic"),
    standard: defaultExtraForPlan("standard"),
    premium:  defaultExtraForPlan("premium"),
  };
  const EXTRA_CARDS_KEY = "notchr-extra-cards-v2";
  const [extraEnabled, setExtraEnabled] = useState<Record<PlanId, string[]>>(() => {
    try {
      const s = localStorage.getItem(EXTRA_CARDS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return EXTRA_CARDS_DEFAULT;
  });
  const [extraPreview, setExtraPreview] = useState<string[]>(() => extraEnabled["premium"] ?? []);

  const isDirty = JSON.stringify(cardOrder) !== JSON.stringify(savedOrder) ||
    JSON.stringify(extraPreview) !== JSON.stringify(extraEnabled["premium"] ?? []);

  // Workspace cards are always visible — plan toggle only affects the app launcher
  const isPlanCard = (_id: string) => true;

  const isExtraCard = (id: string) => ALL_WS_MODULES.some(m => m.id === id && m.extra);
  const toggleExtra = (id: string) => {
    setExtraPreview(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const [resetConfirm, setResetConfirm] = useState(false);
  const [exitConfirm, setExitConfirm] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  // Live preview: compute the rearranged order while the user is hovering during drag
  const previewOrder = useMemo(() => {
    if (!dragging || !dragOver || dragOver === dragging) return cardOrder;
    const arr = [...cardOrder];
    const fi = arr.indexOf(dragging);
    if (fi === -1) return arr;
    arr.splice(fi, 1);
    const ti = arr.indexOf(dragOver);
    if (ti === -1) return arr;
    arr.splice(ti, 0, dragging);
    return arr;
  }, [dragging, dragOver, cardOrder]);

  // packedRows: kept for signature compat but not used in fluid layout
  const packedRows = useMemo(() => {
    return [previewOrder.filter(isPlanCard)];
  }, [previewOrder, plan]);

  // Dropdown interaction state
  const [wsEditId, setWsEditId] = useState<string | null>(null);
  const [wsRenameId, setWsRenameId] = useState<string | null>(null);
  const [wsRenameVal, setWsRenameVal] = useState("");
  const [wsDeleteId, setWsDeleteId] = useState<string | null>(null);
  const [wsLockTooltip, setWsLockTooltip] = useState(false);
  const [wsResetConfirm, setWsResetConfirm] = useState(false);
  const [identityLockTooltip, setIdentityLockTooltip] = useState(false);

  const toggleModule = (id: string) => {
    const mod = ALL_WS_MODULES.find(m => m.id === id);
    if (mod?.locked) return; // core cards are always on
    if (mod?.extra) { toggleExtra(id); return; }
    setCardOrder(prev =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  // Save panel state
  const [savePanelOpen, setSavePanelOpen] = useState(false);
  const [saveName, setSaveName] = useState("");

  const isMobile = viewMode === "mobile";
  const isTablet = viewMode === "tablet";

  const px = isMobile ? "px-3" : isTablet ? "px-4" : "px-6";

  const greeting = "Good morning, Amaka! 👋";
  const subGreeting = scenario === 3
    ? "Welcome! Complete your organisation setup and add your first employees to get started."
    : scenario === 2
    ? "Employees have been added. Continue setting up your HR modules to unlock the full workspace."
    : "Here's your organisation overview.";

  // ── Drag handlers ────────────────────────────────────────────────────────────
  const handleDragStart = (id: string, e: React.DragEvent) => {
    if (id === "kpi-overview") { e.preventDefault(); return; }
    setDragging(id);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (cardId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    // Never drag over the kpi-overview card (it must stay first)
    if (dragging && cardId !== dragging && cardId !== "kpi-overview") setDragOver(cardId);
  };
  const commitDrop = () => {
    if (!dragging) { setDragging(null); setDragOver(null); return; }
    if (dragOver && dragOver !== dragging) {
      setCardOrder(prev => {
        const arr = [...prev];
        const fi = arr.indexOf(dragging);
        if (fi === -1) return prev;
        arr.splice(fi, 1);
        const ti = arr.indexOf(dragOver);
        if (ti === -1) return prev;
        arr.splice(ti, 0, dragging);
        // Ensure kpi-overview always stays at index 0
        const ii = arr.indexOf("kpi-overview");
        if (ii > 0) { arr.splice(ii, 1); arr.unshift("kpi-overview"); }
        return arr;
      });
    }
    setDragging(null); setDragOver(null);
  };
  const handleDragEnd = () => { setDragging(null); setDragOver(null); };
  const moveCard = (flatIdx: number, dir: -1 | 1) => {
    setCardOrder(prev => {
      const arr = [...prev];
      const ni = flatIdx + dir;
      if (ni < 0 || ni >= arr.length) return prev;
      // Prevent swapping with or swapping kpi-overview
      if (arr[flatIdx] === "kpi-overview" || arr[ni] === "kpi-overview") return prev;
      [arr[flatIdx], arr[ni]] = [arr[ni], arr[flatIdx]];
      return arr;
    });
  };
  const persistWss = (wss: WsRecord[]) => {
    try { localStorage.setItem(WS_MULTI_KEY, JSON.stringify(wss)); } catch {}
  };
  const persistActiveWs = (id: string) => {
    try { localStorage.setItem(WS_ACTIVE_KEY, id); } catch {}
  };
  const saveWorkspace = () => {
    // Open the naming panel — pre-fill name unless it's an auto-generated untitled one
    const isUntitled = activeWs.name.startsWith("Untitled ");
    setSaveName(isUntitled ? "" : activeWs.name);
    setExitConfirm(false);
    setSavePanelOpen(true);
  };
  const commitSave = (name: string | null) => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm2 = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy2 = now.getFullYear();
    const finalName = name?.trim() ? name.trim() : `Untitled ${dd}/${mm2}/${yyyy2}`;
    const updated = workspaces.map(w => w.id === activeWs.id ? { ...w, name: finalName, order: [...cardOrder] } : w);
    setWorkspaces(updated); persistWss(updated);
    setSavedOrder([...cardOrder]);
    // Save per-plan extra card config
    const newExtra = { ...extraEnabled, [plan]: [...extraPreview] };
    setExtraEnabled(newExtra);
    try { localStorage.setItem(EXTRA_CARDS_KEY, JSON.stringify(newExtra)); } catch {}
    setSavePanelOpen(false); setSaveName("");
    setIsEditing(false); setResetConfirm(false); setExitConfirm(false);
    toast.success("Workspace saved", { duration: 2500 });
  };
  const discardAndExit = () => {
    setCardOrder([...savedOrder]);
    setExtraPreview(extraEnabled["premium"] ?? []);
    setIsEditing(false); setResetConfirm(false); setExitConfirm(false);
  };
  const handleCancelClick = () => {
    if (isDirty) { setExitConfirm(true); setResetConfirm(false); }
    else { setIsEditing(false); setResetConfirm(false); }
  };
  const switchWorkspace = (id: string) => {
    const ws = workspaces.find(w => w.id === id);
    if (!ws) return;
    setActiveWsId(id); persistActiveWs(id);
    setCardOrder([...ws.order]); setSavedOrder([...ws.order]);
    setIsManageOpen(false); setIsEditing(false);
    setResetConfirm(false); setExitConfirm(false);
    setWsEditId(null); setWsRenameId(null); setWsDeleteId(null);
  };
  const createWorkspace = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const newWs: WsRecord = { id: `ws-${Date.now()}`, name: `Untitled ${dd}/${mm}/${yyyy}`, order: [...WS_FLAT_DEFAULT] };
    const updated = [...workspaces, newWs];
    setWorkspaces(updated); persistWss(updated);
    setActiveWsId(newWs.id); persistActiveWs(newWs.id);
    setCardOrder([...WS_FLAT_DEFAULT]); setSavedOrder([...WS_FLAT_DEFAULT]);
    setIsManageOpen(false); setIsEditing(true);
    setResetConfirm(false); setExitConfirm(false);
  };
  const commitRename = () => {
    if (!wsRenameId) return;
    const name = wsRenameVal.trim();
    const updated = workspaces.map(w => w.id === wsRenameId ? { ...w, name: name || w.name } : w);
    setWorkspaces(updated); persistWss(updated);
    setWsRenameId(null); setWsEditId(null);
    toast.success("Workspace renamed", { duration: 2000 });
  };
  const deleteWorkspace = (id: string) => {
    let updated = workspaces.filter(w => w.id !== id);
    if (updated.length === 0) updated = [makeDefaultWs()];
    setWorkspaces(updated); persistWss(updated);
    if (id === activeWs.id) {
      const fallback = updated[0];
      setActiveWsId(fallback.id); persistActiveWs(fallback.id);
      setCardOrder([...fallback.order]); setSavedOrder([...fallback.order]);
      setIsEditing(false);
    }
    setWsDeleteId(null); setWsEditId(null);
  };
  const resetToDefault = () => {
    let wss = [...workspaces];
    const defIdx = wss.findIndex(w => w.id === "default");
    if (defIdx === -1) {
      wss = [makeDefaultWs(), ...wss];
    } else {
      wss = wss.map(w => w.id === "default" ? { ...w, order: [...WS_FLAT_DEFAULT] } : w);
    }
    setWorkspaces(wss); persistWss(wss);
    setActiveWsId("default"); persistActiveWs("default");
    setCardOrder([...WS_FLAT_DEFAULT]); setSavedOrder([...WS_FLAT_DEFAULT]);
    setIsManageOpen(false); setIsEditing(false);
    setResetConfirm(false); setExitConfirm(false);
    setWsEditId(null); setWsRenameId(null); setWsDeleteId(null); setWsResetConfirm(false);
    toast.success("Workspace reset to default", { duration: 2500 });
  };

  const handleStyle: React.CSSProperties = {
    width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: 6, background: "rgba(255,255,255,0.92)", border: "none", padding: 0,
    boxShadow: "0 1px 6px rgba(68,15,124,0.14)",
  };

  const isCompact = isMobile || isTablet;
  const donutGap = isCompact ? 12 : 32;
  const donutSize = isCompact ? 132 : 160;
  const QUICK_ACTION_TARGETS: Partial<Record<string, DashboardTarget>> = { "Add Employee": "add-employee", "Create Department": "add-department", "Bulk Import": "bulk-upload" };
  const runQuickAction = (action: { label: string; toast: string }) => {
    const target = QUICK_ACTION_TARGETS[action.label];
    if (target) onOpen(target);
    else toast(action.toast, { duration: 2000 });
  };
  // Shared legend row: name, count and share, with the full name on hover.
  const sliceRow = (item: Slice, title = item.name) => (
    <div key={item.name} className="flex items-center gap-2 py-2 border-b border-border last:border-0" title={title}>
      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
      <span className="text-[13px] flex-1 min-w-0 leading-tight" style={{ color: C.tertiary }}>{item.name}</span>
      <span className="text-[14px] font-semibold flex-shrink-0" style={{ color: C.tertiary }}>{item.value.toLocaleString()}</span>
      <span className="w-8 flex-shrink-0 text-right text-[12px] font-semibold" style={{ color: C.tertiary400 }}>{item.percent}%</span>
    </div>
  );

  // ── KPI sparkline ────────────────────────────────────────────────────────────
  function Sparkline({ data, color, uid, unit }: { data: number[]; color: string; uid: string; unit: string }) {
    const [hover, setHover] = useState<{ idx: number; cx: number; cy: number } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const W = 200, H = 48;
    const MONTHS = SPARK_LABELS;
    const min = Math.min(...data), max = Math.max(...data);
    const range = max - min || 1;
    const pad = range * 0.15;
    const lo = min - pad, hi = max + pad;
    const px = (idx: number) => (idx / (data.length - 1)) * W;
    const py = (v: number) => H - ((v - lo) / (hi - lo)) * H;
    const pts = data.map((v, idx) => [px(idx), py(v)] as [number, number]);
    const n = pts.length;
    // Catmull-Rom → cubic bezier: control points driven by neighbouring data
    const line = pts.reduce<string>((d, [x, y], i) => {
      if (i === 0) return `M ${x.toFixed(1)},${y.toFixed(1)}`;
      const [x0, y0] = pts[i - 1];
      const [xp, yp] = pts[Math.max(0, i - 2)];
      const [xn, yn] = pts[Math.min(n - 1, i + 1)];
      const cp1x = (x0 + (x  - xp) / 6).toFixed(1);
      const cp1y = (y0 + (y  - yp) / 6).toFixed(1);
      const cp2x = (x  - (xn - x0) / 6).toFixed(1);
      const cp2y = (y  - (yn - y0) / 6).toFixed(1);
      return `${d} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${x.toFixed(1)},${y.toFixed(1)}`;
    }, "");
    const area = `${line} L ${pts[n - 1][0].toFixed(1)},${H} L 0,${H} Z`;
    const gradId = `sp-${uid}`;

    const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const idx = Math.max(0, Math.min(n - 1, Math.round(relX * (n - 1))));
      setHover({ idx, cx: e.clientX, cy: rect.top });
    };

    return (
      <>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: "100%", height: H, display: "block", cursor: "crosshair" }}
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradId})`} />
          <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          {hover !== null && (
            <>
              <line x1={pts[hover.idx][0]} y1={0} x2={pts[hover.idx][0]} y2={H}
                stroke={color} strokeWidth={0.75} strokeDasharray="2,2" strokeOpacity={0.5} />
              <circle cx={pts[hover.idx][0]} cy={pts[hover.idx][1]} r={3} fill={color} stroke="var(--c-white)" strokeWidth={1.5} />
            </>
          )}
        </svg>
        {hover !== null && createPortal(
          <div style={{
            position: "fixed",
            top: hover.cy - 54,
            left: hover.cx,
            transform: "translateX(-50%)",
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            padding: "4px 9px",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            zIndex: 9999,
            boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
            fontFamily: "'Poppins', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
          }}>
            <div style={{ fontSize: 9, color: "var(--c-tertiary400)", lineHeight: 1.4 }}>{MONTHS[hover.idx]}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--c-tertiary)", lineHeight: 1.3 }}>
              {data[hover.idx]}{" "}
              <span style={{ fontSize: 9, fontWeight: 400, color: "var(--c-tertiary400)" }}>{unit}</span>
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  // ── Card renderer (Admin) ────────────────────────────────────────────────────
  const renderCardById = (id: string): React.ReactNode => {
    switch (id) {

      // ── KPI Overview (locked, full-width) ──────────────────────────────────────
      case "kpi-overview": {
        const KPI_ICONS: Record<string, { icon: React.ElementType; bg: string; fg: string }> = {
          "Total Employees":   { icon: Users,       bg: C.purple100,  fg: C.purple  },
          "Active Employees":  { icon: CheckCircle, bg: S.success50,  fg: S.success },
          "Total Departments": { icon: Building2,   bg: S.info50,     fg: S.info    },
          "New Hires":         { icon: UserPlus,    bg: C.magenta100, fg: C.magenta },
          "Exits":             { icon: LogOut,      bg: S.error50,    fg: S.error   },
        };
        return (
        <div style={{ display: "grid", gridTemplateColumns: isCompact ? "minmax(0, 1fr)" : "minmax(0, 7fr) minmax(0, 3fr)", gap: 12 }}>
          {(() => {
            const KPI_META = [
              { icon: Users,       bg: C.purple100,  fg: C.purpleIcon },
              { icon: CheckCircle, bg: S.success50,  fg: S.success },
              { icon: Building2,   bg: S.info50,     fg: S.info },
              { icon: UserPlus,    bg: C.magenta100, fg: C.magenta },
              { icon: LogOut,      bg: S.error50,    fg: S.error },
            ];
            const liveKpis = dashboardKpis(employeeRecords, statusWithChanges);
            const stats = scenario === 3
              ? liveKpis.map(kpi => ({ ...kpi, value: 0, trend: "—", compare: "no data yet", good: false, spark: kpi.spark.map(() => 0) }))
              : liveKpis;
            return (
              <>
                {/* 5 KPI stat cards — 70% */}
                <div id="tour-kpi-section" className="grid gap-3" style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 5}, minmax(0, 1fr))` }}>
                  {stats.map((kpi, i) => {
                    const meta = KPI_META[i];
                    return (
                      <div key={kpi.label} className={`rounded-2xl py-3.5 px-3 border border-border bg-white flex flex-col gap-2 min-w-0 ${isMobile && i === stats.length - 1 ? "col-span-2" : ""}`}>
                        {/* Row 1: icon + label */}
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: meta.bg }}>
                            <meta.icon size={13} style={{ color: meta.fg }} />
                          </div>
                          <span className="min-w-0 text-[11px] font-medium leading-tight" style={{ color: C.tertiary400 }}>{kpi.label}</span>
                        </div>
                        {/* Row 2: value */}
                        <div className="text-[24px] font-bold leading-none" style={{ color: C.tertiary }}>{kpi.value.toLocaleString()}</div>
                        {/* Sparkline */}
                        <div style={{ marginLeft: -12, marginRight: -12, width: "calc(100% + 24px)", overflow: "hidden" }}>
                          <Sparkline data={kpi.spark} color={meta.fg} uid={`kpi-${i}`} unit={kpi.unit} />
                        </div>
                        {/* Footer: trend report */}
                        <div className="pt-2 border-t border-border flex flex-wrap items-baseline gap-x-1">
                          <span className="text-[12px] font-semibold" style={{ color: kpi.good ? S.success : scenario === 3 ? C.tertiary400 : S.error }}>
                            {kpi.trend}
                          </span>
                          <span className="text-[11px]" style={{ color: C.tertiary400 }}>{kpi.compare}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Actions — 30% */}
                <div id="tour-kpi-quick-actions" className="rounded-2xl border border-border bg-white px-4 py-3.5 flex flex-col">
                  <div className="text-[12px] font-semibold mb-2.5" style={{ color: C.tertiary400 }}>Quick Actions</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 content-start">
                    {ADMIN_QUICK_ACTIONS.slice(0, 6).map(action => (
                      <button key={action.label} onClick={() => runQuickAction(action)}
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted text-left w-full">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                          <action.icon size={16} style={{ color: C.purpleIcon }} />
                        </div>
                        <span className="min-w-0 text-[12px] font-medium leading-tight" style={{ color: C.tertiary }}>{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
        );
      }

      // ── Workforce Growth ────────────────────────────────────────────────────────
      case "workforce-growth": return (
        <Card className="flex flex-col h-full">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Workforce Growth</span>
            <div className="relative" ref={growthFilterRef}>
              <button onClick={() => setGrowthFilterOpen(o => !o)}
                className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                style={{ color: C.tertiary, background: growthFilterOpen ? C.purple100 : C.tertiary50, borderColor: growthFilterOpen ? C.purple200 : undefined }}>
                {growthPeriodLabel}
                <ChevronDown size={10} style={{ color: C.tertiary400, transform: growthFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
              {growthFilterOpen && (
                <PeriodFilterMenu view={growthView} month={growthMonth} year={growthYear}
                  onView={v => setGrowthView(v)}
                  onMonth={m => { setGrowthMonth(m); setGrowthFilterOpen(false); }}
                  onYear={y => { setGrowthYear(y); if (growthView === "yearly") setGrowthFilterOpen(false); }}
                />
              )}
            </div>
          </div>
          <div className="text-[11px] mb-3" style={{ color: C.tertiary400 }}>Headcount trend over time</div>
          {scenario === 3 ? (
            <EmptyCard icon={TrendingUp} title="No headcount data" body="Workforce growth data will appear once employees are added." />
          ) : (
            <>
              <div style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
                <SimpleAreaChart
                  data={growthData(growthPeriod)} dataKey="employees" xKey="month"
                  height={isCompact ? 180 : 220} interactive valueLabel="employees"
                  stroke={isDark ? "#9b72d0" : C.purple}
                  fill={isDark ? "#9b72d0" : C.purple}
                  fillOpacity={isDark ? 0.22 : 0.12}
                  strokeWidth={2} showXAxis showYAxis showDots
                  tickColor="var(--c-tertiary400)"
                />
              </div>
            </>
          )}
        </Card>
      );

      // ── Payroll Overview ────────────────────────────────────────────────────────
      case "payroll-overview": return (
        <Card className="flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Payroll Overview</span>
            <div className="flex items-center gap-2">
              {/* Period filter trigger */}
              <div className="relative" ref={payrollFilterRef}>
                <button
                  onClick={() => setPayrollFilterOpen(o => !o)}
                  className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                  style={{ color: C.tertiary, background: payrollFilterOpen ? C.purple100 : C.tertiary50, borderColor: payrollFilterOpen ? C.purple200 : undefined }}>
                  {payrollPeriodLabel}
                  <ChevronDown size={10} style={{ color: C.tertiary400, transform: payrollFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                </button>
                {payrollFilterOpen && (
                  <PeriodFilterMenu
                    view={payrollView} month={payrollMonth} year={payrollYear}
                    onView={v => { setPayrollView(v); }}
                    onMonth={m => { setPayrollMonth(m); setPayrollFilterOpen(false); }}
                    onYear={y => { setPayrollYear(y); if (payrollView === "yearly") setPayrollFilterOpen(false); }}
                  />
                )}
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col justify-center">
          {scenario === 2 ? (
            /* ── Wallet state machine ── */
            walletState === "pre-wallet" ? (
              <div className="flex flex-col items-center text-center px-2">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                  <Wallet size={20} style={{ color: C.purpleIcon }} />
                </div>
                <div className="text-[14px] font-semibold mb-1" style={{ color: C.tertiary }}>Set up your payroll wallet</div>
                <div className="text-[12px] leading-relaxed mb-5 max-w-[200px]" style={{ color: C.tertiary300 }}>
                  Create a wallet to start running payroll for your employees.
                </div>
                <button
                  onClick={() => setWalletModalOpen(true)}
                  className="w-full text-[13px] font-semibold py-2.5 rounded-xl transition-opacity hover:opacity-90"
                  style={{ background: C.purple, color: "white" }}>
                  View Wallet
                </button>
              </div>
            ) : walletState === "creating" ? (
              <div className="flex flex-col items-center text-center px-2 gap-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-1" style={{ background: C.purple100 }}>
                  <Wallet size={20} style={{ color: C.purpleIcon, animation: "tour-ring-pulse 1s ease-in-out infinite" }} />
                </div>
                <div className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Creating your wallet…</div>
                <div className="text-[12px]" style={{ color: C.tertiary300 }}>This will only take a moment</div>
                <div className="w-full h-1.5 rounded-full overflow-hidden mt-1" style={{ background: C.tertiary100 }}>
                  <div style={{
                    height: "100%", borderRadius: 9999,
                    width: `${walletProgress}%`,
                    background: `linear-gradient(90deg, ${C.purple}, ${C.magenta})`,
                    transition: "width 2s cubic-bezier(0.4,0,0.2,1)",
                  }} />
                </div>
              </div>
            ) : (
              /* wallet-created: balance banner pinned top + centered Create Payroll CTA */
              <div className="flex flex-col h-full">
                {/* Wallet balance — stays at top */}
                <div className="rounded-lg px-4 py-3 mb-4 flex items-center justify-between gap-3 flex-shrink-0" style={{ background: `linear-gradient(135deg, ${C.purple}, ${C.magenta})` }}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] font-medium" style={{ color: "rgba(255,255,255,0.7)" }}>Wallet Balance</span>
                      <button onClick={() => setPayPrivacy(p => !p)} className="flex-shrink-0 p-0.5 rounded" style={{ background: "rgba(255,255,255,0.15)" }}>
                        {payPrivacy ? <EyeOff size={11} style={{ color: "rgba(255,255,255,0.8)" }} /> : <Eye size={11} style={{ color: "rgba(255,255,255,0.8)" }} />}
                      </button>
                    </div>
                    <div className="text-[20px] font-bold leading-tight" style={{ color: "white" }}>
                      {payPrivacy ? "₦ ••••••••••" : formatNaira(WALLET_BALANCE)}
                    </div>
                  </div>
                  <button className="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ background: "white", color: "#1a1818" }}
                    onClick={() => setWalletModalOpen(true)}>
                    View Wallet
                  </button>
                </div>
                {/* Create Payroll — centered in remaining space */}
                <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                    <DollarSign size={20} style={{ color: C.purpleIcon }} />
                  </div>
                  <div className="text-[14px] font-semibold mb-1" style={{ color: C.tertiary }}>Run your first payroll</div>
                  <div className="text-[12px] leading-relaxed mb-5 max-w-[200px]" style={{ color: C.tertiary300 }}>
                    Your wallet is funded and ready. Create a payroll run for your employees.
                  </div>
                  <button
                    onClick={() => toast("Opening Create Payroll…", { duration: 2000 })}
                    className="w-full text-[13px] font-semibold py-2.5 rounded-xl transition-opacity hover:opacity-90"
                    style={{ background: C.purple, color: "white" }}>
                    Create Payroll
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
              {/* Wallet Balance */}
              <div className="rounded-lg px-4 py-3 mb-4 flex items-center justify-between gap-3" style={{ background: `linear-gradient(135deg, ${C.purple}, ${C.magenta})` }}>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[11px] font-medium" style={{ color: "rgba(255,255,255,0.7)" }}>Wallet Balance</span>
                    <button onClick={() => setPayPrivacy(p => !p)} className="flex-shrink-0 p-0.5 rounded" style={{ background: "rgba(255,255,255,0.15)" }}>
                      {payPrivacy ? <EyeOff size={11} style={{ color: "rgba(255,255,255,0.8)" }} /> : <Eye size={11} style={{ color: "rgba(255,255,255,0.8)" }} />}
                    </button>
                  </div>
                  <div className="text-[20px] font-bold leading-tight" style={{ color: "white" }}>
                    {payPrivacy ? "₦ ••••••••••" : formatNaira(WALLET_BALANCE)}
                  </div>
                </div>
                <button className="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-lg" style={{ background: "white", color: "#1a1818" }}
                  onClick={() => setWalletModalOpen(true)}>
                  View Wallet
                </button>
              </div>
              {/* Payroll metrics — 2×3 grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: S.success50 }}>
                      <Banknote size={11} style={{ color: S.success }} />
                    </div>
                    <span className="text-[11px] font-medium leading-tight" style={{ color: C.tertiary400 }}>Total Payroll Value</span>
                  </div>
                  <div className="text-[14px] font-bold leading-tight" style={{ color: C.tertiary }}>{payPrivacy ? "•••••" : formatNaira(payroll.total)}</div>
                </div>
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: S.success50 }}>
                      <TrendingUp size={11} style={{ color: S.success }} />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: C.tertiary400 }}>Paid</span>
                  </div>
                  <div className="text-[14px] font-bold leading-none" style={{ color: payroll.trend !== null && payroll.trend < 0 ? S.error : S.success }}>{payroll.trend === null ? "—" : signed(payroll.trend, "%")}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: C.tertiary400 }}>{payroll.trend === null ? "No earlier data" : payroll.note}</div>
                </div>
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.purple200 }}>
                      <Users size={11} style={{ color: C.purpleIcon }} />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: C.tertiary400 }}>Employees Paid</span>
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{payroll.paid} of {payroll.payees}</div>
                </div>
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: S.error50 }}>
                      <AlertCircle size={11} style={{ color: S.error }} />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: C.tertiary400 }}>Failed Payments</span>
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: S.error }}>{payroll.failed}</div>
                </div>
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: S.info50 }}>
                      <Calendar size={11} style={{ color: S.info }} />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: C.tertiary400 }}>Upcoming Payroll</span>
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{payroll.upcoming}</div>
                </div>
                <div className="rounded-lg p-2 border border-border" style={{ background: C.purple100 }}>
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.tertiary100 }}>
                      <BarChart2 size={11} style={{ color: C.tertiary400 }} />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: C.tertiary400 }}>Payroll Runs</span>
                  </div>
                  <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{payroll.runs}</div>
                </div>
              </div>
            </>
          )}
          </div>
        </Card>
      );

      // ── Workforce by Department ─────────────────────────────────────────────────
      case "workforce-by-dept": return (
        <Card className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Workforce by Department</span>
            <div className="relative" ref={deptFilterRef}>
              <button onClick={() => setDeptFilterOpen(o => !o)}
                className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                style={{ color: C.tertiary, background: deptFilterOpen ? C.purple100 : C.tertiary50, borderColor: deptFilterOpen ? C.purple200 : undefined }}>
                {deptPeriodLabel}
                <ChevronDown size={10} style={{ color: C.tertiary400, transform: deptFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
              {deptFilterOpen && (
                <PeriodFilterMenu view={deptView} month={deptMonth} year={deptYear}
                  onView={v => setDeptView(v)}
                  onMonth={m => { setDeptMonth(m); setDeptFilterOpen(false); }}
                  onYear={y => { setDeptYear(y); if (deptView === "yearly") setDeptFilterOpen(false); }}
                />
              )}
            </div>
          </div>
          {scenario === 3 ? (
            <EmptyCard icon={Building2} title="No department data" body="Department distribution will appear once your org structure is configured." />
          ) : (
            <>
              {(() => {
                const dept = departmentData(deptPeriod, employeeRecords);
                return (
                  <>
                    {/* Body — centered vertically in available space */}
                    <div className="flex-1 flex items-center">
                      <div className="flex items-center w-full" style={{ gap: donutGap }}>
                        <div className="relative flex-shrink-0" style={{ width: donutSize, height: donutSize }}>
                          <DonutChart data={dept.slices} size={donutSize} innerRadius={donutSize * 0.3} outerRadius={donutSize * 0.45} valueLabel="employees" />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
                            <div className="text-[26px] font-bold leading-none" style={{ color: C.tertiary }}>{dept.total}</div>
                            <div className="text-[12px] leading-none text-center" style={{ color: C.tertiary400 }}>Total</div>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          {dept.slices.map((item, index) => sliceRow(item, index === 5 ? dept.others.map(([name, value]) => `${name}: ${value}`).join("\n") : item.name))}
                        </div>
                      </div>
                    </div>
                    {/* Footer — pinned to bottom */}
                    <div className="pt-3 border-t border-border flex items-center justify-between gap-3 flex-shrink-0">
                      <span className="text-[12px]" style={{ color: C.tertiary400 }}>Total Employees</span>
                      <span className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{dept.total} across {dept.departments} departments</span>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </Card>
      );

      // ── Attendance Overview ─────────────────────────────────────────────────────
      case "attendance-overview": return (
        <Card className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Attendance Overview</span>
            <div className="relative" ref={attendFilterRef}>
              <button
                onClick={() => setAttendFilterOpen(o => !o)}
                className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                style={{ color: C.tertiary, background: attendFilterOpen ? C.purple100 : C.tertiary50, borderColor: attendFilterOpen ? C.purple200 : undefined }}>
                {attendPeriodLabel}
                <ChevronDown size={10} style={{ color: C.tertiary400, transform: attendFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
              {attendFilterOpen && (
                <PeriodFilterMenu
                  view={attendView} month={attendMonth} year={attendYear}
                  onView={v => { setAttendView(v); }}
                  onMonth={m => { setAttendMonth(m); setAttendFilterOpen(false); }}
                  onYear={y => { setAttendYear(y); if (attendView === "yearly") setAttendFilterOpen(false); }}
                />
              )}
            </div>
          </div>
          {scenario === 2 && attendanceState === "pre-config" ? (
            <div className="flex flex-col items-center text-center py-8 px-2">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                <Clock size={20} style={{ color: C.purpleIcon }} />
              </div>
              <div className="text-[14px] font-semibold mb-1" style={{ color: C.tertiary }}>Configure attendance tracking</div>
              <div className="text-[12px] leading-relaxed mb-5 max-w-[200px]" style={{ color: C.tertiary300 }}>
                Set up attendance policies and tracking before employees can clock in.
              </div>
              <button
                onClick={() => setAttendanceState("configured")}
                className="w-full text-[13px] font-semibold py-2.5 rounded-xl transition-opacity hover:opacity-90"
                style={{ background: C.purple, color: "white" }}>
                Configure Attendance
              </button>
            </div>
          ) : (
            <>
              {(() => {
                const attendance = attendanceData(attendPeriod);
                return (
                  <>
                    {/* Section 1: donut + legend */}
                    <div className="flex items-center my-3" style={{ gap: donutGap }}>
                      <div className="relative flex-shrink-0" style={{ width: donutSize, height: donutSize }}>
                        <DonutChart data={attendance.slices} size={donutSize} innerRadius={donutSize * 0.3} outerRadius={donutSize * 0.45} startAngle={90} valueLabel="employee-days" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
                          <span className="text-[22px] font-bold leading-none" style={{ color: C.tertiary }}>{attendance.slices[0].percent}%</span>
                          <span className="text-[12px] leading-none" style={{ color: C.tertiary400 }}>Present</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        {attendance.slices.map(item => sliceRow(item))}
                        <div className="pt-2 text-[12px] leading-tight" style={{ color: C.tertiary400 }}>{attendance.expected.toLocaleString()} employee-days expected</div>
                      </div>
                    </div>
                    {/* Section 2: supporting metrics */}
                    <div className="mt-3 border-t border-border">
                      <div className="grid grid-cols-2 gap-0">
                        {attendance.metrics.map((stat, i) => (
                          <div key={stat.label} className="py-3 pr-4" style={{ borderBottom: i < 2 ? "1px solid var(--border)" : "none" }}>
                            <div className="text-[11px] mb-0.5" style={{ color: C.tertiary400 }}>{stat.label}</div>
                            <div className="text-[14px] font-semibold" style={{ color: C.tertiary }}>{stat.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </Card>
      );

      // ── Workforce Demographics ──────────────────────────────────────────────────
      case "workforce-demographics": return (
        <Card className="flex flex-col h-full">
          {/* Card header: title + period filter + tabs */}
          <div className="flex-shrink-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Workforce Demographics</span>
              <div className="relative" ref={demoFilterRef}>
                <button onClick={() => setDemoFilterOpen(o => !o)}
                  className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                  style={{ color: C.tertiary, background: demoFilterOpen ? C.purple100 : C.tertiary50, borderColor: demoFilterOpen ? C.purple200 : undefined }}>
                  {demoPeriodLabel}
                  <ChevronDown size={10} style={{ color: C.tertiary400, transform: demoFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                </button>
                {demoFilterOpen && (
                  <PeriodFilterMenu view={demoView} month={demoMonth} year={demoYear}
                    onView={v => setDemoView(v)}
                    onMonth={m => { setDemoMonth(m); setDemoFilterOpen(false); }}
                    onYear={y => { setDemoYear(y); if (demoView === "yearly") setDemoFilterOpen(false); }}
                  />
                )}
              </div>
            </div>
            <div className="flex border-b border-border -mx-4 px-4">
              {(["gender", "age", "location", "employment"] as const).map(k => (
                <button key={k} onClick={() => setDemoFilter(k)}
                  className="text-[12px] font-medium pb-2.5 pr-4 -mb-px border-b-2 transition-colors whitespace-nowrap"
                  style={{
                    borderBottomColor: demoFilter === k ? C.magenta : "transparent",
                    color: demoFilter === k ? C.magenta : C.tertiary400,
                  }}>
                  {DEMO_CATEGORY_LABELS[k]}
                </button>
              ))}
            </div>
          </div>
          {scenario === 3 ? (
            <EmptyCard icon={Users} title="No demographic data" body="Employee demographic breakdowns will appear once employees are added." />
          ) : (
            <>
              {(() => {
                const demo = demographicData(demoPeriod, demoFilter, employeeRecords);
                return (
                  <>
                    {/* Body — centered vertically in available space */}
                    <div className="flex-1 flex items-center py-2">
                      <div className="flex items-center w-full" style={{ gap: donutGap }}>
                        <div className="relative flex-shrink-0" style={{ width: donutSize, height: donutSize }}>
                          <DonutChart data={demo.slices} size={donutSize} innerRadius={donutSize * 0.3} outerRadius={donutSize * 0.45} valueLabel="employees" />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
                            <div className="text-[26px] font-bold leading-none" style={{ color: C.tertiary }}>{demo.total}</div>
                            <div className="text-[12px] leading-none text-center" style={{ color: C.tertiary400 }}>Total</div>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">{demo.slices.map(item => sliceRow(item))}</div>
                      </div>
                    </div>
                    {/* Footer — pinned to bottom, visually separated */}
                    <div className="pt-3 border-t border-border flex-shrink-0">
                      <span className="text-[12px]" style={{ color: C.tertiary400 }}>{demo.total} employees across {demo.departments} departments and {demo.locations} locations</span>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </Card>
      );

      // ── Pending Approvals ───────────────────────────────────────────────────────
      case "pending-approvals": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Pending Approvals" link="View all" />
          {scenario === 3 ? (
            <EmptyCard icon={CheckSquare} title="No pending approvals" body="Approval requests from your team will appear here." />
          ) : (
            <div className="flex gap-0 flex-1 items-center">
              {/* Left — summary panel */}
              <div className="flex flex-col items-center justify-center pr-4 flex-shrink-0" style={{ minWidth: 72 }}>
                <div className="text-[42px] font-bold leading-none" style={{ color: C.tertiary }}>{APPROVAL_TOTAL}</div>
                <div className="text-[11px] font-medium text-center mt-1.5 leading-tight" style={{ color: C.tertiary400 }}>Awaiting<br />Actions</div>
              </div>
              {/* Vertical divider */}
              <div className="w-px self-stretch flex-shrink-0" style={{ background: "var(--border)" }} />
              {/* Right — approval list */}
              <div className="flex-1 min-w-0 pl-4">
                {APPROVAL_GROUPS.map((item, idx) => {
                  const style = {
                    "Leave Requests":     { icon: Calendar,      bg: S.warning50,  fg: S.warning },
                    "Transfer Requests":  { icon: ArrowLeftRight, bg: S.info50,    fg: S.info },
                    "Promotion Requests": { icon: Award,         bg: C.purple100,  fg: C.purple },
                    "Payroll Changes":    { icon: Banknote,      bg: S.success50,  fg: S.success },
                    "Exit Requests":      { icon: LogOut,        bg: S.error50,    fg: S.error },
                    "Requisitions":       { icon: FileText,      bg: C.tertiary100, fg: C.tertiary400 },
                  }[item.type];
                  const row = (
                    <>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: style.bg }}>
                        <style.icon size={13} style={{ color: style.fg }} />
                      </div>
                      <span className="text-[12px] font-medium flex-1 min-w-0 text-left leading-tight" style={{ color: C.tertiary }}>{item.type}</span>
                      <span className="text-[15px] font-bold flex-shrink-0" style={{ color: C.tertiary }}>{item.count}</span>
                    </>
                  );
                  const rowClass = `flex w-full items-center gap-2 py-2 ${idx < APPROVAL_GROUPS.length - 1 ? "border-b border-border" : ""}`;
                  return item.type === "Transfer Requests"
                    ? <button key={item.type} type="button" className={rowClass} onClick={() => onOpen("transfers")} aria-label={`Open ${item.count} transfer requests`}>{row}</button>
                    : <div key={item.type} className={rowClass}>{row}</div>;
                })}
              </div>
            </div>
          )}
        </Card>
      );

      // ── Quick Actions ───────────────────────────────────────────────────────────
      case "quick-actions": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Quick Actions" />
          <div className="grid grid-cols-3 gap-2">
            {ADMIN_QUICK_ACTIONS.slice(0, 6).map(action => (
              <button key={action.label} onClick={() => runQuickAction(action)}
                className="flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl transition-colors hover:bg-muted text-center">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                  <action.icon size={16} style={{ color: C.purpleIcon }} />
                </div>
                <span className="text-[11px] font-medium leading-tight" style={{ color: C.tertiary }}>{action.label}</span>
              </button>
            ))}
          </div>
        </Card>
      );

      // ── Workforce Highlights ────────────────────────────────────────────────────
      case "workforce-highlights": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Workforce Highlights" link="View All" />
          {/* Underline tabs */}
          <div className="flex border-b border-border mb-3 -mx-4 px-4">
            {(["Birthdays", "Events", "Anniversaries", "Holidays"] as const).map(t => (
              <button key={t} onClick={() => setTeamTab(t)}
                className="text-[12px] font-medium pb-2.5 pr-4 -mb-px border-b-2 transition-colors whitespace-nowrap"
                style={{
                  borderBottomColor: teamTab === t ? C.magenta : "transparent",
                  color: teamTab === t ? C.magenta : C.tertiary400,
                }}>
                {t}
              </button>
            ))}
          </div>
          {scenario === 3 ? (
            <EmptyCard icon={Star} title="No highlights yet" body="Birthdays, events, and anniversaries will appear here." />
          ) : (
            <div className="space-y-0 flex-1">
              {teamTab === "Birthdays" && (
                <>
                  {upcomingBirthdays(5).map(({ employee, date }) => (
                    <div key={employee.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                      <EmployeeAvatar name={fullName(employee)} className="size-8" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold truncate" style={{ color: C.tertiary }}>{fullName(employee)}</div>
                        <div className="text-[11px] truncate" style={{ color: C.tertiary400 }}>{employee.jobRole} · {formatDate(date).split(",")[0]}</div>
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: C.magenta100, color: C.magenta }}>
                        {daysBetween(TODAY, date) === 0 ? "today" : `in ${daysBetween(TODAY, date)}d`}
                      </span>
                    </div>
                  ))}
                </>
              )}
              {teamTab === "Events" && (
                <>
                  {[
                    { title: "Q4 Town Hall",            date: "Nov 27", time: "10:00 AM", dept: "All Staff"  },
                    { title: "Design Workshop",         date: "Dec 1",  time: "2:00 PM",  dept: "Product & Technology" },
                    { title: "Quarterly Board Review",  date: "Dec 4",  time: "9:00 AM",  dept: "Leadership" },
                    { title: "Engineering Sync",        date: "Dec 8",  time: "11:00 AM", dept: "Engineering"},
                    { title: "HR Policy Briefing",      date: "Dec 11", time: "3:00 PM",  dept: "All Staff"  },
                  ].map(ev => (
                    <div key={ev.title} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                      <div className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                        <Calendar size={14} style={{ color: C.purpleIcon }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold truncate" style={{ color: C.tertiary }}>{ev.title}</div>
                        <div className="text-[11px]" style={{ color: C.tertiary400 }}>{ev.date} · {ev.time} · {ev.dept}</div>
                      </div>
                    </div>
                  ))}
                </>
              )}
              {teamTab === "Anniversaries" && (
                <>
                  {upcomingAnniversaries(5).map(({ employee, date, years }) => (
                    <div key={employee.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                      <EmployeeAvatar name={fullName(employee)} className="size-8" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold truncate" style={{ color: C.tertiary }}>{fullName(employee)}</div>
                        <div className="text-[11px] truncate" style={{ color: C.tertiary400 }}>{employee.jobRole} · {formatDate(date).split(",")[0]}</div>
                      </div>
                      <span className="text-[12px] font-bold flex-shrink-0" style={{ color: C.tertiary }}>{years} {years === 1 ? "yr" : "yrs"} 🎉</span>
                    </div>
                  ))}
                </>
              )}
              {teamTab === "Holidays" && (
                <>
                  {PUBLIC_HOLIDAYS.filter(holiday => holiday.date >= TODAY).slice(0, 5).map(holiday => (
                    <div key={holiday.date} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                      <div className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                        <Star size={14} style={{ color: C.purpleIcon }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold truncate" style={{ color: C.tertiary }}>{holiday.name}</div>
                        <div className="text-[11px]" style={{ color: C.tertiary400 }}>{formatDate(holiday.date)}</div>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0" style={{ background: C.purple100, color: C.purpleIcon }}>Public</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </Card>
      );

      // ── Leave Summary ───────────────────────────────────────────────────────────
      case "leave-summary": return (
        <Card className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Leave Summary</span>
            <div className="relative" ref={leaveFilterRef}>
              <button
                onClick={() => setLeaveFilterOpen(o => !o)}
                className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border border-border transition-colors"
                style={{ color: C.tertiary, background: leaveFilterOpen ? C.purple100 : C.tertiary50, borderColor: leaveFilterOpen ? C.purple200 : undefined }}>
                {leavePeriodLabel}
                <ChevronDown size={10} style={{ color: C.tertiary400, transform: leaveFilterOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
              {leaveFilterOpen && (
                <PeriodFilterMenu
                  view={leaveView} month={leaveMonth} year={leaveYear}
                  onView={v => { setLeaveView(v); }}
                  onMonth={m => { setLeaveMonth(m); setLeaveFilterOpen(false); }}
                  onYear={y => { setLeaveYear(y); if (leaveView === "yearly") setLeaveFilterOpen(false); }}
                />
              )}
            </div>
          </div>
          {scenario !== 1 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyCard icon={Calendar} title="No leave data" body="Leave requests and summaries will appear once employees start using the system." />
            </div>
          ) : (() => {
            const leaveDonut = leaveData(leavePeriod);
            const leaveTotal = leaveDonut.reduce((sum, item) => sum + item.value, 0);
            return (
              <div className="flex-1 flex items-center">
                <div className="flex items-center w-full" style={{ gap: donutGap }}>
                  {/* Donut */}
                  <div className="relative flex-shrink-0" style={{ width: donutSize, height: donutSize }}>
                    <DonutChart data={leaveDonut} size={donutSize} innerRadius={donutSize * 0.3} outerRadius={donutSize * 0.45} valueLabel="leave records" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
                      <div className="text-[26px] font-bold leading-none" style={{ color: C.tertiary }}>{leaveTotal}</div>
                      <div className="text-[12px] leading-none text-center" style={{ color: C.tertiary400 }}>Records</div>
                    </div>
                  </div>
                  {/* Legend */}
                  <div className="flex-1 min-w-0">{leaveDonut.map(item => sliceRow(item))}</div>
                </div>
              </div>
            );
          })()}
        </Card>
      );

      // ── Add Module ──────────────────────────────────────────────────────────────
      case "add-module": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Add Module" />
          <div className="flex flex-col items-center justify-center text-center flex-1">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-2.5 flex-shrink-0" style={{ background: C.purple100 }}>
              <Plus size={18} style={{ color: C.purpleIcon }} />
            </div>
            <div className="text-[13px] font-semibold mb-1" style={{ color: C.tertiary }}>Personalise your dashboard</div>
            <div className="text-[11px] leading-relaxed mb-4 max-w-[200px]" style={{ color: C.tertiary }}>Add modules to display the tools and insights most relevant to your team.</div>
            <button onClick={() => setIsManageOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12px] font-semibold text-white"
              style={{ background: C.purple }}>
              Browse Modules <ArrowRight size={11} />
            </button>
          </div>
        </Card>
      );

      // ── Employee Directory (additional — requires employee module) ──────────────
      case "employee-directory": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Employee Directory" link="View All" onLink={() => onOpen("all-employees")} />
          <div className="space-y-2 flex-1">
            {DIRECTORY_PREVIEW.map(emp => (
              <div key={emp.id} className="flex items-center gap-2.5 py-1 border-b border-border last:border-0">
                <EmployeeAvatar name={fullName(emp)} className="size-8" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold truncate" style={{ color: C.tertiary }} title={fullName(emp)}>{fullName(emp)}</div>
                  <div className="text-[11px] leading-tight" style={{ color: C.tertiary400 }}>{emp.jobRole}</div>
                </div>
                <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md flex-shrink-0 max-w-[45%] truncate" title={emp.department}
                  style={{ background: C.purple100, color: C.purple }}>{emp.department}</span>
              </div>
            ))}
          </div>
        </Card>
      );

      // ── Announcements Board (additional — requires announcements module) ─────────
      case "announcements-board": return (
        <Card className="flex flex-col h-full">
          <SecHead title="Announcements Board" link="View All" />
          <div className="space-y-2 flex-1 overflow-hidden">
            {ANNOUNCEMENTS[scenario === 1 ? 1 : 1].slice(0, 4).map(ann => {
              const IconComp = ANNOUNCEMENT_ICON_MAP[ann.icon];
              return (
                <div key={ann.title} className="flex items-start gap-2.5 py-1.5 border-b border-border last:border-0">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: ann.iconBg }}>
                    <IconComp size={13} style={{ color: ann.iconFg }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-semibold leading-snug" style={{ color: C.tertiary }}>{ann.title}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: C.tertiary300 }}>{ann.date}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      );

      // ── Employees on Leave (additional — requires leave module) ──────────────────
      case "employees-on-leave": return (
        <Card className="flex flex-col h-full">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-semibold" style={{ color: C.tertiary }}>Employees on Leave</span>
            <span className="text-[12px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: S.warning50, color: S.warning }}>{CURRENTLY_ON_LEAVE.length} on leave</span>
          </div>
          <div className="space-y-2 flex-1">
            {CURRENTLY_ON_LEAVE.slice(0, 5).map(({ employee, leave }) => (
              <div key={employee.id} className="flex items-center gap-2.5 py-1 border-b border-border last:border-0">
                <EmployeeAvatar name={fullName(employee)} className="size-8" />
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-semibold truncate" style={{ color: C.tertiary }} title={fullName(employee)}>{fullName(employee)}</div>
                  <div className="text-[11px] truncate" style={{ color: C.tertiary400 }} title={`${leave.type} · ${employee.department}`}>{leave.type} · {employee.department}</div>
                </div>
                <div className="text-[11px] font-medium flex-shrink-0" style={{ color: C.tertiary400 }}>until {formatDate(leave.end).split(",")[0]}</div>
              </div>
            ))}
            {CURRENTLY_ON_LEAVE.length > 5 && (
              <HoverTip content={CURRENTLY_ON_LEAVE.slice(5).map(({ employee, leave }) => <span key={employee.id} className="block">{fullName(employee)} · until {formatDate(leave.end).split(",")[0]}</span>)}>
                <button type="button" className="text-[12px] font-medium" style={{ color: C.magenta }}>{CURRENTLY_ON_LEAVE.length - 5} more on leave</button>
              </HoverTip>
            )}
          </div>
        </Card>
      );

      // ── Performance Summary (additional — requires performance module) ───────────
      case "performance-summary": {
        const perf = scenario === 1 ? PERFORMANCE : null;
        if (!perf) return (
          <Card className="flex flex-col h-full">
            <SecHead title="Performance Summary" />
            <EmptyCard icon={Award} title="No performance data" body="Performance review cycle data will appear here when available." />
          </Card>
        );
        return (
          <Card className="flex flex-col h-full">
            <SecHead title="Performance Summary" />
            <div className="space-y-3 flex-1">
              <div className="px-3 py-2 rounded-xl" style={{ background: C.purple100 }}>
                <div className="text-[11px] font-bold uppercase tracking-wider mb-0.5" style={{ color: C.purpleAccent }}>{perf.stage}</div>
                <div className="text-[11px]" style={{ color: C.tertiary300 }}>Due {perf.due} · {daysBetween(TODAY, "2026-12-15")} days left</div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Total", val: perf.total, color: C.tertiary },
                  { label: "On Track", val: perf.onTrack, color: S.success },
                  { label: "Behind", val: perf.behind, color: S.error },
                  { label: "Done", val: perf.done, color: C.purpleAccent },
                ].map(s => (
                  <div key={s.label} className="rounded-xl py-2 px-1 text-center border border-border">
                    <div className="text-[15px] font-bold" style={{ color: s.color }}>{s.val}</div>
                    <div className="text-[10px]" style={{ color: C.tertiary300 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {perf.departments.map(g => (
                  <div key={g.label}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[12px] font-medium" style={{ color: C.tertiary }}>{g.label}</span>
                      <span className="text-[11px] font-bold" style={{ color: C.tertiary }}>{g.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: C.tertiary100 }}>
                      <div className="h-1.5 rounded-full transition-all" style={{ width: `${g.pct}%`, background: g.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        );
      }

      // ── Learning Summary (additional — requires learning module) ─────────────────
      case "learning-summary": {
        const courses = scenario === 1 ? LEARNING : null;
        if (!courses) return (
          <Card className="flex flex-col h-full">
            <SecHead title="Learning Summary" />
            <EmptyCard icon={GraduationCap} title="No learning data" body="Learning & development activity will appear here when available." />
          </Card>
        );
        return (
          <Card className="flex flex-col h-full">
            <SecHead title="Learning Summary" />
            <div className="space-y-2.5 flex-1">
              {courses.map(c => (
                <div key={c.title} className="border border-border rounded-xl p-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[12px] font-semibold truncate flex-1 pr-2" style={{ color: C.tertiary }}>{c.title}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0"
                      style={{
                        background: c.status === "Completed" ? S.success50 : c.status === "In Progress" ? C.purple100 : C.tertiary100,
                        color: c.status === "Completed" ? S.success : c.status === "In Progress" ? C.purpleAccent : C.tertiary300,
                      }}>{c.status}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full" style={{ background: C.tertiary100 }}>
                      <div className="h-1.5 rounded-full" style={{ width: `${c.progress}%`, background: c.progress === 100 ? S.success : C.purple }} />
                    </div>
                    <span className="text-[11px] font-bold flex-shrink-0" style={{ color: C.tertiary300 }}>{c.progress}%</span>
                  </div>
                  <div className="mt-1 text-[11px]" style={{ color: C.tertiary400 }}>{c.completed} of {c.enrolled} completed</div>
                </div>
              ))}
            </div>
          </Card>
        );
      }

      // ── eNPS Overview (additional — requires enps module) ────────────────────────
      case "enps-card": {
        const enps = scenario === 1 ? ENPS : null;
        if (!enps) return (
          <Card className="flex flex-col h-full">
            <SecHead title="eNPS Overview" />
            <EmptyCard icon={Target} title="No eNPS data" body="Employee Net Promoter Score data will appear here when available." />
          </Card>
        );
        return (
          <Card className="flex flex-col h-full items-center justify-center text-center">
            <div className="text-[13px] font-semibold mb-3" style={{ color: C.tertiary }}>eNPS Overview</div>
            <div className="w-20 h-20 rounded-full flex flex-col items-center justify-center mb-3"
              style={{ background: `linear-gradient(135deg, ${C.purple}, ${C.magenta})` }}>
              <span className="text-[26px] font-black text-white leading-none">{enps.score}</span>
            </div>
            <div className="text-[13px] font-bold mb-1" style={{ color: C.purpleAccent }}>{enps.category}</div>
            <div className="text-[12px] px-2 py-0.5 rounded-full" style={{ background: enps.change < 0 ? S.warning50 : S.success50, color: enps.change < 0 ? S.warning : S.success }}>{enps.change === 0 ? "Unchanged" : signed(enps.change)} vs last quarter</div>
            <div className="mt-2 text-[11px] leading-relaxed" style={{ color: C.tertiary400 }}>{enps.promoters} promoters · {enps.passives} passives · {enps.detractors} detractors<br />{enps.responses} of {enps.invited} responded</div>
          </Card>
        );
      }

      default: return null;
    }
  };

  // ── Card cell renderer (shared by unified grid and row grid) ─────────────────
  const renderCardCell = (id: string, previewIdx: number, extraStyle?: React.CSSProperties): React.ReactNode => {
    const isDragging = dragging === id;
    const isInsertTarget = dragOver === id && dragging !== id;
    const origIdx = cardOrder.indexOf(id);
    const showHandles = (isEditing || tourEditMode) && id !== "kpi-overview";
    // First card gets the tour anchor ID for step 3 spotlight
    const isFirstCard = previewIdx === 0;
    return (
      <div key={id}
        id={
          id === "actions"              ? "tour-quick-actions"      :
          id === "workforce-growth"     ? "admin-tour-workforce"    :
          id === "attendance-overview"  ? "admin-tour-attendance"   :
          id === "payroll-overview"     ? "admin-tour-payroll"      :
          id === "pending-approvals"    ? "admin-tour-pending"      :
          isFirstCard                   ? "tour-first-card"         : undefined
        }
        onDragOver={isEditing ? e => handleDragOver(id, e) : undefined}
        onDrop={isEditing ? commitDrop : undefined}
        style={{
          position: "relative",
          opacity: isDragging ? 0.3 : 1,
          outline: isInsertTarget ? `2px dashed ${C.purple300}` : "2px solid transparent",
          outlineOffset: 3,
          borderRadius: 16,
          transition: "opacity 0.15s, outline 0.1s",
          ...extraStyle,
        }}>
        {showHandles && (
          <div style={{ position: "absolute", top: 10, right: 10, zIndex: 20, display: "flex", gap: 4, alignItems: "center" }}>
            {/* Mobile up/down arrows — only in real edit mode */}
            {isEditing && isMobile && (
              <>
                <button onClick={() => origIdx > 0 && moveCard(origIdx, -1)} aria-label="Move card up"
                  style={{ ...handleStyle, opacity: origIdx === 0 ? 0.3 : 1, cursor: origIdx === 0 ? "default" : "pointer" }}>
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M4.5 1.5L1 6.5h7L4.5 1.5z" fill={C.tertiary} /></svg>
                </button>
                <button onClick={() => origIdx < cardOrder.length - 1 && moveCard(origIdx, 1)} aria-label="Move card down"
                  style={{ ...handleStyle, opacity: origIdx === cardOrder.length - 1 ? 0.3 : 1, cursor: origIdx === cardOrder.length - 1 ? "default" : "pointer" }}>
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M4.5 7.5L1 2.5h7L4.5 7.5z" fill={C.tertiary} /></svg>
                </button>
              </>
            )}
            {/* Grip handle — interactive in real edit mode, demo-only in tour */}
            {tourEditMode && !isEditing ? (
              <div style={{
                ...handleStyle, cursor: "grab",
                background: "transparent",
                border: `2px solid ${C.purple}`,
                animation: "tour-ring-pulse 1.2s ease-in-out infinite",
              }}>
                <GripVertical size={13} style={{ color: C.purpleAccent }} />
              </div>
            ) : (
              <div
                draggable={!isMobile}
                onDragStart={!isMobile ? e => handleDragStart(id, e) : undefined}
                onDragEnd={!isMobile ? handleDragEnd : undefined}
                tabIndex={0}
                role="button"
                aria-label={`Drag to reorder ${id} card`}
                onKeyDown={e => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); if (origIdx > 0) moveCard(origIdx, -1); }
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); if (origIdx < cardOrder.length - 1) moveCard(origIdx, 1); }
                }}
                style={{ ...handleStyle, cursor: isMobile ? "default" : "grab" }}>
                <GripVertical size={13} style={{ color: C.tertiary }} />
              </div>
            )}
            {/* Remove button — only in real edit mode */}
            {isEditing && (ADDABLE_CARD_IDS.has(id) || isExtraCard(id)) && (
              <button
                onClick={() => {
                  if (isExtraCard(id)) setExtraPreview(prev => prev.filter(cid => cid !== id));
                  else setCardOrder(prev => prev.filter(cid => cid !== id));
                }}
                aria-label={`Remove ${id} card`}
                style={{ ...handleStyle, marginLeft: 2 }}
                title="Remove card">
                <X size={11} style={{ color: "#dc2626" }} />
              </button>
            )}
          </div>
        )}
        {renderCardById(id)}
      </div>
    );
  };

  // ── Row renderer (tablet + mobile) ───────────────────────────────────────────
  const renderRow = (rowCards: string[], gridClass: string, rowStartIdx: number) => (
    <div className={`grid ${gridClass} gap-4`}>
      {rowCards.map((id: string, localIdx: number) => renderCardCell(id, rowStartIdx + localIdx, id === "kpi-overview" ? { gridColumn: "1 / -1" } : undefined))}
    </div>
  );

  return (
    <div className={`${px} py-5 space-y-4`}>
      {/* Header row: greeting left, workspace controls right */}
      <div className={`flex gap-3 ${isMobile ? "flex-col items-start" : "items-center justify-between"}`}>
        {/* Left: greeting */}
        <div className="min-w-0">
          <h1 className="text-base font-bold" style={{ color: C.tertiary }}>{greeting}</h1>
          <p className="text-[12px] mt-0.5" style={{ color: C.tertiary }}>{subGreeting}</p>
        </div>

        {/* Right: workspace controls */}
        <div className={`flex items-center gap-2 flex-shrink-0 ${isMobile ? "flex-wrap w-full" : ""}`}>
          {isEditing && !savePanelOpen && !exitConfirm && (
            <>
              {/* Arrange label */}
              <div className="flex items-center gap-1.5">
                <div className="flex items-center justify-center w-5 h-5 rounded-md flex-shrink-0" style={{ background: C.purple200 }}>
                  <GripVertical size={11} style={{ color: C.purpleAccent }} />
                </div>
                <span className="text-[11px] font-semibold hidden sm:inline" style={{ color: C.tertiary }}>Arrange Workspace</span>
              </div>
              {isDirty && (
                <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: C.magenta100, color: C.magenta, border: `1px solid ${C.magenta200}` }}>
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: C.magenta }} />
                  Unsaved
                </span>
              )}
              {!resetConfirm && (
                <button onClick={() => setResetConfirm(true)}
                  className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg transition-colors"
                  style={{ color: C.tertiary300 }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = C.tertiary}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = C.tertiary300}>
                  Reset
                </button>
              )}
              {resetConfirm && (
                <>
                  <span className="text-[11px]" style={{ color: C.tertiary }}>Reset to default?</span>
                  <button onClick={() => { setCardOrder([...WS_FLAT_DEFAULT]); setResetConfirm(false); }}
                    className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg" style={{ background: S.error50, color: S.error }}>Confirm</button>
                  <button onClick={() => setResetConfirm(false)}
                    className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Cancel</button>
                </>
              )}
              <div className="w-px h-4 flex-shrink-0" style={{ background: C.purple200 }} />
              <button onClick={handleCancelClick}
                className="text-[11px] font-medium px-3 py-1.5 rounded-xl border border-border transition-colors"
                style={{ background: "var(--c-white)", color: C.tertiary }}>
                Cancel
              </button>
              <button
                onClick={saveWorkspace}
                disabled={!isDirty}
                className="text-[11px] font-semibold px-3 py-1.5 rounded-xl transition-opacity"
                style={{ background: C.purple, color: "white", opacity: isDirty ? 1 : 0.38, cursor: isDirty ? "pointer" : "default" }}>
                Save Workspace
              </button>
            </>
          )}

          {/* Exit-confirm strip (unsaved changes) */}
          {isEditing && !savePanelOpen && exitConfirm && (
            <div className={`flex items-center gap-2 flex-wrap px-3 py-2 rounded-xl ${isMobile ? "w-full" : ""}`} style={{ background: C.magenta100, border: `1px solid ${C.magenta200}` }}>
              <span className="text-[11px] font-medium flex-1 min-w-0" style={{ color: C.tertiary }}>Unsaved changes — what would you like to do?</span>
              <div className="flex items-center gap-1.5 flex-wrap flex-shrink-0">
                <button onClick={() => setExitConfirm(false)}
                  className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Continue Editing</button>
                <button onClick={discardAndExit}
                  className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg" style={{ color: C.tertiary300 }}>Discard</button>
                <button onClick={saveWorkspace}
                  className="text-[11px] font-semibold px-3 py-1.5 rounded-xl" style={{ background: C.purple, color: "white" }}>Save Workspace</button>
              </div>
            </div>
          )}

          {/* Unified Manage Workspace button (not editing) */}
          {!isEditing && (
          <>
            {/* Complete Profile button */}
            <button
              id="admin-tour-complete-profile"
              onClick={() => setCompleteProfileOpen(true)}
              className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-xl border transition-colors flex-shrink-0"
              style={isDark
                ? { color: C.tertiary400, background: "var(--muted)", borderColor: "var(--c-border-solid)" }
                : { color: profileScoreColor, background: profileScoreBg, borderColor: profileScoreBorder }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.filter = "brightness(0.96)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.filter = "none"; }}>
              <User size={12} />
              {!isMobile && <span>Complete Profile {profilePct}%</span>}
            </button>

            {/* Enable 2FA button */}
            <button
              id="admin-tour-2fa"
              onClick={() => setTwoFAOpen(true)}
              className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-xl border transition-colors flex-shrink-0"
              style={isDark
                ? { color: C.tertiary400, background: "var(--muted)", borderColor: "var(--c-border-solid)" }
                : twoFAEnabled
                  ? { color: S.success, background: S.success50, borderColor: S.success100 }
                  : { color: S.error,   background: S.error50,   borderColor: S.error100   }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.filter = "brightness(0.96)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.filter = "none"; }}>
              <Shield size={12} />
              {!isMobile && <span>{twoFAEnabled ? "2FA Enabled" : "Enable Two-Factor Authentication"}</span>}
            </button>

          <div className="relative flex-shrink-0">
            {(activeWs.id !== "default" || isDirty || isManageOpen) && (
            <button
              id="tour-workspace-btn"
              onClick={() => { setIsManageOpen(p => !p); setWsEditId(null); setWsRenameId(null); setWsDeleteId(null); setWsLockTooltip(false); setIdentityLockTooltip(false); setWsResetConfirm(false); }}
              className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-xl border border-border hover:bg-muted transition-colors"
              style={{ color: C.tertiary, background: isManageOpen ? C.purple100 : "var(--c-white)", borderColor: isManageOpen ? C.purple200 : undefined }}>
              <Sliders size={12} />
              {activeWs.id !== "default" && <span className="max-w-[140px] truncate">{activeWs.name}</span>}
              {isDirty && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: C.magenta }} />}
              <ChevronDown size={10} style={{ transform: isManageOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
            </button>
            )}

            {/* Backdrop — dims workspace so the panel is the clear focus */}
            {isManageOpen && <div className="fixed inset-0 z-40" style={{ background: "rgba(30,25,46,0.48)" }} onClick={() => { setIsManageOpen(false); setWsLockTooltip(false); setIdentityLockTooltip(false); }} />}

            {/* Unified panel — fixed centered on desktop/tablet, bottom-sheet on mobile */}
            {isManageOpen && (
              <div className="light-surface fixed z-50 flex flex-col overflow-hidden"
                style={{
                  ...(isMobile
                    ? { bottom: 0, left: 0, right: 0, borderRadius: "20px 20px 0 0", width: "100%", maxHeight: "88vh" }
                    : { top: "50%", left: "50%", transform: "translate(-50%, -50%)", borderRadius: 20,
                        width: isTablet ? "min(540px, calc(100vw - 48px))" : "min(700px, calc(100vw - 80px))",
                        maxHeight: "min(88vh, 780px)" }),
                  background: "var(--c-white)", border: `1px solid ${C.purple200}`, boxShadow: "0 20px 60px rgba(68,15,124,0.22)",
                }}>

                {/* ── Panel header ── */}
                <div className="flex items-center justify-between px-4 py-3 flex-shrink-0" style={{ background: C.white, borderBottom: `1px solid ${C.purple200}` }}>
                  <div>
                    <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>Manage Workspace</div>
                    <div className="text-[12px] mt-0.5" style={{ color: C.tertiary300 }}>Arrange modules and customise your view</div>
                  </div>
                  <button onClick={() => setIsManageOpen(false)} className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-white/60" style={{ color: C.tertiary }}>
                    <X size={13} />
                  </button>
                </div>

                {/* ── Scrollable body ── */}
                <div className="flex-1 overflow-y-auto">

                  {/* SECTION: Workspaces */}
                  <div className="px-4 pt-4 pb-3">
                    <div className="text-[11px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: C.tertiary300 }}>Workspaces</div>
                    <div className="space-y-0.5">
                      {workspaces.map(ws => {
                        const isActive = ws.id === activeWs.id;
                        const isDefault = ws.id === "default";
                        const isExpanded = wsEditId === ws.id && wsRenameId !== ws.id && wsDeleteId !== ws.id;
                        const isRenaming = wsRenameId === ws.id;
                        const isDeleting = wsDeleteId === ws.id;
                        return (
                          <div key={ws.id}>
                            {isRenaming ? (
                              <div className="rounded-xl px-2.5 py-2.5" style={{ background: C.purple100 }}>
                                <input autoFocus value={wsRenameVal} onChange={e => setWsRenameVal(e.target.value)}
                                  onKeyDown={e => { if (e.key === "Enter") commitRename(); if (e.key === "Escape") { setWsRenameId(null); setWsEditId(null); } }}
                                  className="w-full text-[13px] px-2.5 py-2 rounded-lg border outline-none block"
                                  style={{ color: C.tertiary, borderColor: C.purple200, background: "var(--c-white)" }} />
                                <div className="flex items-center gap-1.5 mt-2">
                                  <button onClick={commitRename} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg" style={{ background: C.purple, color: "white" }}>Save</button>
                                  <button onClick={() => { setWsRenameId(null); setWsEditId(null); }} className="text-[12px] font-medium px-3 py-1.5 rounded-lg border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Cancel</button>
                                </div>
                              </div>
                            ) : isDeleting ? (
                              <div className="rounded-xl px-2.5 py-2.5" style={{ background: S.error50, border: `1px solid ${S.error100}` }}>
                                <div className="text-[13px] font-semibold mb-0.5" style={{ color: C.tertiary }}>Delete workspace?</div>
                                <div className="text-[12px] mb-2 truncate" style={{ color: C.tertiary300 }}>&ldquo;{ws.name}&rdquo;</div>
                                <div className="flex items-center gap-1.5">
                                  <button onClick={() => deleteWorkspace(ws.id)} className="text-[12px] font-semibold px-3 py-1.5 rounded-lg" style={{ background: "#dc2626", color: "white" }}>Delete</button>
                                  <button onClick={() => { setWsDeleteId(null); setWsEditId(null); }} className="text-[12px] font-medium px-3 py-1.5 rounded-lg border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <div className="rounded-xl" style={{ background: isExpanded ? C.purple100 : "transparent" }}>
                                <div className="flex items-center gap-1">
                                  <button onClick={() => isActive ? undefined : switchWorkspace(ws.id)}
                                    className="flex-1 flex items-center gap-2 px-2.5 py-2 text-left rounded-xl transition-colors min-w-0"
                                    style={{ cursor: isActive ? "default" : "pointer", background: "transparent" }}
                                    onMouseEnter={e => { if (!isActive && !isExpanded) (e.currentTarget as HTMLElement).style.background = C.tertiary50; }}
                                    onMouseLeave={e => { if (!isActive && !isExpanded) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                                    <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                                      {isActive && <Check size={12} style={{ color: C.purpleAccent }} />}
                                    </div>
                                    <span className="text-[13px] flex-1 min-w-0 truncate" style={{ color: isActive ? C.purpleAccent : C.tertiary, fontWeight: isActive ? 600 : 400 }}>{ws.name}</span>
                                  </button>
                                  {isDefault ? (
                                    <div className="relative pr-2.5 pl-1 flex-shrink-0">
                                      <button onClick={() => setWsLockTooltip(p => !p)} aria-label="Protected workspace"
                                        className="p-1 rounded flex items-center justify-center" style={{ color: C.tertiary300 }}>
                                        <Lock size={11} />
                                      </button>
                                      {wsLockTooltip && (
                                        <div className="absolute right-0 top-full mt-1 z-10 px-2.5 py-1.5 rounded-lg text-[10px] font-medium" style={{ background: "var(--popover)", border: "1px solid var(--border)", color: "var(--popover-foreground)", whiteSpace: "nowrap", lineHeight: 1.4 }}>
                                          Default Workspace — cannot be renamed or deleted
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <button onClick={() => { setWsEditId(isExpanded ? null : ws.id); setWsRenameId(null); setWsDeleteId(null); setWsLockTooltip(false); }}
                                      className="pr-2.5 pl-1 py-2 flex-shrink-0" aria-label={`Edit ${ws.name}`}>
                                      <Pencil size={11} style={{ color: isExpanded ? C.purpleAccent : C.tertiary300 }} />
                                    </button>
                                  )}
                                </div>
                                {isExpanded && (
                                  <div className="px-2.5 pb-2.5 pt-1" style={{ borderTop: `1px solid ${C.purple200}`, marginTop: 2 }}>
                                    <div className="flex items-center gap-2">
                                      <button onClick={() => { setWsRenameId(ws.id); setWsRenameVal(ws.name); }}
                                        className="text-[12px] font-medium px-3 py-2 rounded-lg border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Rename</button>
                                      <button onClick={() => setWsDeleteId(ws.id)}
                                        className="text-[12px] font-medium px-3 py-2 rounded-lg" style={{ background: S.error50, color: S.error }}>Delete</button>
                                      <button onClick={() => setWsEditId(null)} className="ml-auto p-1.5 rounded-lg" style={{ color: C.tertiary300 }}><X size={11} /></button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <button onClick={createWorkspace}
                      className="mt-1.5 w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-colors"
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.purple100}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                      <Plus size={12} style={{ color: C.purpleAccent }} />
                      <span className="text-[13px] font-medium" style={{ color: C.purpleAccent }}>Create New Workspace</span>
                    </button>
                  </div>

                  <div className="mx-4 mt-1" style={{ height: 1, background: C.purple100 }} />

                  {/* SECTION: Subscribed Modules — plan-gated, opt-in, 2-column grid */}
                  <div className="px-4 pt-4 pb-2">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: C.tertiary300 }}>Subscribed Modules</div>
                      <div className="text-[11px]" style={{ color: C.tertiary300 }}>
                        {extraPreview.filter(isPlanCard).length} of {ALL_WS_MODULES.filter(m => m.extra && isPlanCard(m.id)).length} enabled
                      </div>
                    </div>
                    <div className="text-[10px] mb-3" style={{ color: C.tertiary300 }}>
                      {PLAN_META[plan].label} plan · Check to add cards to your workspace.
                    </div>
                    {(() => {
                      const extraMods = ALL_WS_MODULES.filter(m => m.extra && isPlanCard(m.id));
                      const numCols = isMobile ? 1 : 2;
                      const colSize = Math.ceil(extraMods.length / numCols);
                      return (
                        <div style={{ display: "grid", gridTemplateColumns: `repeat(${numCols}, 1fr)`, gap: "0 12px" }}>
                          {Array.from({ length: numCols }, (_, ci) => (
                            <div key={ci} className="space-y-0.5">
                              {extraMods.slice(ci * colSize, (ci + 1) * colSize).map(mod => {
                                const isChecked = extraPreview.includes(mod.id);
                                return (
                                  <label key={mod.id}
                                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors min-w-0"
                                    style={{ cursor: "pointer", background: "transparent" }}
                                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.tertiary50}
                                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                                    <div className="flex-shrink-0"
                                      onClick={e => { e.preventDefault(); toggleExtra(mod.id); }}>
                                      <div className="w-4 h-4 rounded flex items-center justify-center border transition-all"
                                        style={{
                                          background: isChecked ? C.purple : "var(--c-white)",
                                          borderColor: isChecked ? C.purple : C.tertiary200,
                                        }}>
                                        {isChecked && <Check size={10} color="white" />}
                                      </div>
                                    </div>
                                    <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
                                      style={{ background: C.purple100 }}>
                                      <mod.icon size={11} style={{ color: C.purpleAccent }} />
                                    </div>
                                    <span className="text-[11px] flex-1 min-w-0 truncate" style={{ color: C.tertiary }}>
                                      {mod.label}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="mx-4 my-2" style={{ height: 1, background: C.purple100 }} />

                  {/* SECTION: Core Dashboard — toggleable (kpi-overview identity-locked) */}
                  <div className="px-4 pt-2 pb-3">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: C.tertiary300 }}>Core Dashboard</div>
                      <div className="text-[11px]" style={{ color: C.tertiary300 }}>
                        {cardOrder.filter(id => ALL_WS_MODULES.some(m => !m.extra && m.id === id)).length} of {ALL_WS_MODULES.filter(m => !m.extra).length} shown
                      </div>
                    </div>
                    <div className="text-[10px] mb-3" style={{ color: C.tertiary300 }}>Base workspace cards. KPI Overview is always required.</div>
                    {(() => {
                      const coreMods = ALL_WS_MODULES.filter(m => !m.extra);
                      const numCols = isMobile ? 1 : 2;
                      const colSize = Math.ceil(coreMods.length / numCols);
                      return (
                        <div style={{ display: "grid", gridTemplateColumns: `repeat(${numCols}, 1fr)`, gap: "0 12px" }}>
                          {Array.from({ length: numCols }, (_, ci) => (
                            <div key={ci} className="space-y-0.5">
                              {coreMods.slice(ci * colSize, (ci + 1) * colSize).map(mod => {
                                const isChecked = cardOrder.includes(mod.id);
                                const isIdentityLocked = !!mod.locked;
                                return (
                                  <label key={mod.id}
                                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors min-w-0"
                                    style={{ cursor: isIdentityLocked ? "default" : "pointer", background: "transparent" }}
                                    onMouseEnter={e => { if (!isIdentityLocked) (e.currentTarget as HTMLElement).style.background = C.tertiary50; }}
                                    onMouseLeave={e => { if (!isIdentityLocked) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                                    <div className="flex-shrink-0"
                                      onClick={e => { e.preventDefault(); if (!isIdentityLocked) toggleModule(mod.id); }}>
                                      <div className="w-4 h-4 rounded flex items-center justify-center border transition-all"
                                        style={{
                                          background: isChecked ? C.purple : "var(--c-white)",
                                          borderColor: isChecked ? C.purple : C.tertiary200,
                                        }}>
                                        {isChecked && <Check size={10} color="white" />}
                                      </div>
                                    </div>
                                    <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
                                      style={{ background: isChecked ? C.purple100 : C.tertiary100 }}>
                                      <mod.icon size={11} style={{ color: isChecked ? C.purpleAccent : C.tertiary300 }} />
                                    </div>
                                    <span className="text-[11px] flex-1 min-w-0 truncate" style={{ color: isChecked ? C.tertiary : C.tertiary300 }}>
                                      {mod.label}
                                    </span>
                                    {isIdentityLocked && (
                                      <div className="relative flex-shrink-0">
                                        <button type="button"
                                          onClick={e => { e.preventDefault(); e.stopPropagation(); setIdentityLockTooltip(p => !p); }}
                                          className="p-0.5 rounded" style={{ color: C.tertiary300 }}>
                                          <Lock size={10} />
                                        </button>
                                        {identityLockTooltip && (
                                          <div className="absolute right-0 top-full mt-1 z-20 px-2.5 py-1.5 rounded-lg text-[10px] font-medium"
                                            style={{ background: "var(--popover)", border: "1px solid var(--border)", color: "var(--popover-foreground)", whiteSpace: "nowrap", lineHeight: 1.4, maxWidth: 220 }}>
                                            KPI Overview is required and cannot be hidden.
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </label>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* ── Panel footer ── */}
                <div className="flex-shrink-0" style={{ borderTop: `1px solid ${C.purple100}` }}>
                  {/* Customize Layout */}
                  <div className="px-4 pt-3 pb-2">
                    <button
                      onClick={() => { setIsManageOpen(false); setIsEditing(true); setWsEditId(null); setWsRenameId(null); setWsDeleteId(null); setWsResetConfirm(false); }}
                      className="flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors w-full"
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.tertiary50}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                      <GripVertical size={15} style={{ color: C.tertiary }} />
                      <span className="text-[13px] font-medium" style={{ color: C.tertiary }}>Customize Layout</span>
                      <ArrowRight size={13} style={{ color: C.tertiary300 }} />
                    </button>
                  </div>
                  {/* Reset Workspace — always visible */}
                  <div className="px-4 pb-3" style={{ borderTop: `1px solid ${C.purple100}` }}>
                    {!wsResetConfirm ? (
                      <button onClick={() => setWsResetConfirm(true)}
                        className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border w-full transition-colors"
                        style={{ background: "var(--c-white)", color: C.tertiary }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = S.error50}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "var(--c-white)"}>
                        <RotateCcw size={14} style={{ color: C.tertiary300 }} />
                        <span className="text-[13px] font-medium">Reset Workspace</span>
                      </button>
                    ) : (
                      <div className="mt-3 rounded-xl p-4" style={{ background: S.error50, border: `1px solid ${S.error100}` }}>
                        <div className="text-[13px] font-semibold mb-1" style={{ color: C.tertiary }}>Reset Workspace?</div>
                        <p className="text-[12px] leading-relaxed mb-4" style={{ color: C.tertiary }}>Resetting will restore the default workspace layout and module arrangement for this plan.</p>
                        <div className="flex items-center gap-2">
                          <button onClick={() => { resetToDefault(); setWsResetConfirm(false); }}
                            className="text-[13px] font-semibold px-4 py-2 rounded-xl" style={{ background: "#dc2626", color: "white" }}>Reset Workspace</button>
                          <button onClick={() => setWsResetConfirm(false)}
                            className="text-[13px] font-medium px-4 py-2 rounded-xl border border-border" style={{ background: "var(--c-white)", color: C.tertiary }}>Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Save / Discard — only when dirty */}
                  {isDirty && (
                    <div className="px-4 pb-4 pt-2" style={{ borderTop: `1px solid ${C.purple100}` }}>
                      <div className="flex items-center gap-1.5 mb-3">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: C.magenta }} />
                        <span className="text-[12px] font-medium" style={{ color: C.tertiary }}>Unsaved changes</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={discardAndExit}
                          className="text-[12px] font-medium px-3 py-2 rounded-lg flex-shrink-0"
                          style={{ color: C.tertiary300 }}>Discard</button>
                        <button onClick={() => { setIsManageOpen(false); saveWorkspace(); }}
                          className="text-[12px] font-semibold px-4 py-2 rounded-xl flex-shrink-0 ml-auto"
                          style={{ background: C.purple, color: "white" }}>Save Workspace</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ── Complete Profile modal ── */}
          {completeProfileOpen && (
            <>
              <div className="fixed inset-0 z-50" style={{ background: "rgba(30,25,46,0.52)" }} onClick={() => setCompleteProfileOpen(false)} />
              <div className="light-surface fixed z-50 flex flex-col overflow-hidden"
                style={{
                  top: "50%", left: "50%", transform: "translate(-50%,-50%)",
                  width: "min(480px, calc(100vw - 32px))", maxHeight: "min(88vh, 640px)",
                  background: "var(--c-white)", borderRadius: 20, border: `1px solid ${C.purple200}`,
                  boxShadow: "0 20px 60px rgba(68,15,124,0.22)",
                }}>
                {/* Header */}
                <div className="px-6 pt-5 pb-4 flex-shrink-0" style={{ borderBottom: `1px solid ${C.purple100}` }}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[17px] font-bold mb-1" style={{ color: C.tertiary }}>Complete profile</div>
                      <div className="flex items-center gap-3">
                        <span className="text-[12px] font-semibold" style={{ color: profileScoreColor }}>{profileCompletedCount}/5 Steps Completed</span>
                        <span className="text-[11px]" style={{ color: C.tertiary300 }}>·</span>
                        <span className="text-[12px] font-semibold" style={{ color: profileScoreColor }}>Profile: {profilePct}%</span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-2.5 h-1.5 rounded-full overflow-hidden" style={{ background: C.tertiary100, width: 200 }}>
                        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${profilePct}%`, background: profileScoreColor }} />
                      </div>
                    </div>
                    <button onClick={() => setCompleteProfileOpen(false)} className="p-1.5 rounded-lg flex-shrink-0 mt-0.5"
                      style={{ color: C.tertiary300 }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.tertiary100}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                      <X size={15} />
                    </button>
                  </div>
                </div>
                {/* Steps */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                  {PROFILE_STEPS.map((step, i) => {
                    const done = profileStepsDone[i];
                    return (
                    <div key={step.title} className="flex items-start gap-3 p-3.5 rounded-2xl border border-border"
                      style={{ background: done ? S.success50 : "var(--c-white)" }}>
                      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: done ? S.success : C.purple100 }}>
                        {done
                          ? <Check size={12} color="white" />
                          : <span className="text-[10px] font-bold" style={{ color: C.purpleAccent }}>{i + 1}</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold mb-0.5" style={{ color: C.tertiary }}>{step.title}</div>
                        <div className="text-[11px] leading-relaxed" style={{ color: C.tertiary300 }}>{step.body}</div>
                      </div>
                      {!done && (
                        <button className="flex-shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-xl mt-0.5"
                          style={{ background: C.purple, color: "white" }}
                          onClick={() => setProfileStepsDone(prev => { const n = [...prev]; n[i] = true; return n; })}>
                          Get Started
                        </button>
                      )}
                      {done && (
                        <span className="flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1"
                          style={{ background: S.success50, color: S.success, border: `1px solid ${S.success100}` }}>Done</span>
                      )}
                    </div>
                  ); })}
                </div>
                {/* Footer */}
                <div className="px-6 py-4 flex-shrink-0" style={{ borderTop: `1px solid ${C.purple100}` }}>
                  <button onClick={() => setCompleteProfileOpen(false)}
                    className="w-full text-[13px] font-semibold py-2.5 rounded-xl border border-border transition-colors"
                    style={{ background: "var(--c-white)", color: C.tertiary }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.tertiary50}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "var(--c-white)"}>
                    Close Window
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ── Two-Factor Authentication modal ── */}
          {twoFAOpen && (
            <>
              <div className="fixed inset-0 z-50" style={{ background: "rgba(30,25,46,0.52)" }} onClick={() => setTwoFAOpen(false)} />
              <div className="light-surface fixed z-50 flex flex-col overflow-hidden"
                style={{
                  top: "50%", left: "50%", transform: "translate(-50%,-50%)",
                  width: "min(420px, calc(100vw - 32px))",
                  background: "var(--c-white)", borderRadius: 20, border: `1px solid ${C.purple200}`,
                  boxShadow: "0 20px 60px rgba(68,15,124,0.22)",
                }}>
                {/* Header */}
                <div className="px-6 pt-5 pb-4 flex-shrink-0" style={{ borderBottom: `1px solid ${C.purple100}` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: C.purple100 }}>
                        <Shield size={15} style={{ color: C.purpleIcon }} />
                      </div>
                      <div className="text-[16px] font-bold" style={{ color: C.tertiary }}>
                        {twoFAEnabled ? "Two-Factor Authentication" : "Enable Two-Factor Authentication"}
                      </div>
                    </div>
                    <button onClick={() => { setTwoFAOpen(false); setTwoFACode(""); }} className="p-1.5 rounded-lg"
                      style={{ color: C.tertiary300 }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = C.tertiary100}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                      <X size={15} />
                    </button>
                  </div>
                </div>
                {/* Body */}
                <div className="px-6 py-5 space-y-5">
                  {twoFAEnabled ? (
                    <div className="flex flex-col items-center text-center py-4 gap-3">
                      <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: S.success50 }}>
                        <Check size={24} style={{ color: S.success }} />
                      </div>
                      <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>2FA is Active</div>
                      <div className="text-[12px] leading-relaxed" style={{ color: C.tertiary300 }}>
                        Your account is protected with two-factor authentication.
                      </div>
                      <button onClick={() => { setTwoFAEnabled(false); setTwoFACode(""); setTwoFAOpen(false); toast.success("2FA has been disabled", { duration: 2500 }); }}
                        className="text-[12px] font-medium px-4 py-2 rounded-xl border border-border mt-2"
                        style={{ color: S.error, borderColor: S.error100 }}>
                        Disable 2FA
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-[12px] leading-relaxed" style={{ color: C.tertiary300 }}>
                        Open your authenticator app (Google Authenticator, Authy, etc.), then enter the 6-digit code to confirm.
                      </div>
                      {/* Code input */}
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5" style={{ color: C.tertiary300 }}>
                          Verification Code
                        </label>
                        <input
                          value={twoFACode}
                          onChange={e => setTwoFACode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="000000"
                          maxLength={6}
                          className="w-full px-3 py-2.5 rounded-xl border border-border text-[18px] font-bold text-center tracking-[0.3em] outline-none transition-colors"
                          style={{ color: C.tertiary }}
                          onFocus={e => (e.target as HTMLInputElement).style.borderColor = C.purple}
                          onBlur={e => (e.target as HTMLInputElement).style.borderColor = ""}
                        />
                      </div>
                    </>
                  )}
                </div>
                {/* Footer */}
                {!twoFAEnabled && (
                  <div className="px-6 pb-5 flex gap-2 flex-shrink-0">
                    <button onClick={() => { setTwoFAOpen(false); setTwoFACode(""); }}
                      className="flex-1 text-[13px] font-medium py-2.5 rounded-xl border border-border"
                      style={{ background: "var(--c-white)", color: C.tertiary }}>Cancel</button>
                    <button
                      disabled={twoFACode.length !== 6}
                      onClick={() => { setTwoFAEnabled(true); setTwoFACode(""); setTwoFAOpen(false); toast.success("Two-factor authentication enabled", { duration: 2500 }); }}
                      className="flex-1 text-[13px] font-semibold py-2.5 rounded-xl transition-opacity"
                      style={{ background: C.purple, color: "white", opacity: twoFACode.length === 6 ? 1 : 0.38, cursor: twoFACode.length === 6 ? "pointer" : "default" }}>
                      Enable 2FA
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          </>
          )}
        </div>
      </div>

      {/* Save Workspace naming panel — compact inline panel below header */}
      {isEditing && savePanelOpen && (
        <div className="rounded-2xl p-4" style={{ background: "var(--c-white)", border: `1px solid ${C.purple200}`, boxShadow: "0 4px 20px rgba(68,15,124,0.10)" }}>
          <div className="text-[13px] font-bold mb-0.5" style={{ color: C.tertiary }}>Save Workspace</div>
          <div className="text-[11px] mb-4" style={{ color: C.tertiary300 }}>Give your workspace a name so you can easily find it later.</div>
          <label className="text-[10px] font-semibold uppercase tracking-wide block mb-1.5" style={{ color: C.tertiary300 }}>Workspace name</label>
          <input
            autoFocus
            value={saveName}
            onChange={e => setSaveName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && saveName.trim()) commitSave(saveName); if (e.key === "Escape") { setSavePanelOpen(false); setSaveName(""); } }}
            placeholder="e.g. My Daily Workspace"
            className="w-full text-[12px] px-3 py-2 rounded-xl border outline-none mb-4 block"
            style={{ color: C.tertiary, borderColor: C.purple200, background: "var(--c-white)" }}
          />
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => commitSave(saveName)}
              disabled={!saveName.trim()}
              className="text-[11px] font-semibold px-3 py-1.5 rounded-xl transition-opacity"
              style={{ background: C.purple, color: "white", opacity: saveName.trim() ? 1 : 0.38, cursor: saveName.trim() ? "pointer" : "default" }}>
              Save Workspace
            </button>
            <button
              onClick={() => commitSave(null)}
              className="text-[11px] font-medium px-3 py-1.5 rounded-xl border border-border"
              style={{ background: "var(--c-white)", color: C.tertiary }}>
              Save as Untitled
            </button>
            <button
              onClick={() => { setSavePanelOpen(false); setSaveName(""); }}
              className="text-[11px] font-medium px-2.5 py-1.5 rounded-xl ml-auto"
              style={{ color: C.tertiary300 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Workspace card grid ───────────────────────────────────────────── */}
      {scenario === 3 ? (

        /* ── Newly Onboarded / No-Data layout ─────────────────────────────── */
        <div className="space-y-4">

          {/* KPI bar */}
          <div className="-mb-1">
            <Card className="!px-0 !bg-transparent !shadow-none !border-0">
              {renderCardById("kpi-overview")}
            </Card>
          </div>

          {/* Central empty state — employee entry points */}
          <Card>
            <div className={`flex flex-col items-center text-center ${isMobile ? "py-5 px-4" : "py-6 px-8"}`}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                <Users size={20} style={{ color: C.purpleIcon }} />
              </div>
              <h2 className="text-[15px] font-bold mb-1.5" style={{ color: C.tertiary }}>
                Your workspace is ready
              </h2>
              <p className={`text-[12px] leading-relaxed mb-5 ${isMobile ? "max-w-full" : "max-w-[400px]"}`} style={{ color: C.tertiary300 }}>
                Start by adding employees so your organisation data, attendance, payroll and leave records can come to life.
              </p>
              <div className={`flex gap-3 ${isMobile ? "flex-col w-full" : "flex-wrap justify-center"}`}>
                <button
                  onClick={() => onScenarioChange?.(2)}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[13px] font-semibold transition-opacity hover:opacity-90"
                  style={{ background: C.purple, color: "white" }}>
                  <UserPlus size={15} />
                  Add your first employee
                </button>
                <button
                  onClick={() => onScenarioChange?.(2)}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-[13px] font-semibold border border-border transition-colors hover:bg-muted"
                  style={{ background: "var(--c-white)", color: C.tertiary }}>
                  <Upload size={15} />
                  Import employees in bulk
                </button>
              </div>
            </div>
          </Card>

          {/* Setup steps — title + five individual cards */}
          <div>
            <h2 className="text-[18px] font-bold mb-4" style={{ color: C.tertiary }}>Get started with NotchHR</h2>
          <div className={isMobile ? "space-y-3" : isTablet ? "grid grid-cols-2 gap-4" : "grid gap-4"} style={!isMobile && !isTablet ? { gridTemplateColumns: "repeat(5, 1fr)" } : undefined}>
            {PROFILE_STEPS.map((step, i) => {
              const done = profileStepsDone[i];
              return (
                <Card key={step.title} className="flex flex-col">
                  {/* Step number / done indicator */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: done ? S.success : C.purple100 }}>
                      {done
                        ? <Check size={14} color="white" />
                        : <span className="text-[11px] font-bold" style={{ color: C.purpleAccent }}>{i + 1}</span>}
                    </div>
                    {done && (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: S.success50, color: S.success, border: `1px solid ${S.success100}` }}>
                        Done
                      </span>
                    )}
                  </div>
                  {/* Title + body */}
                  <div className="flex-1 mb-4">
                    <div className="text-[12px] font-semibold mb-1" style={{ color: C.tertiary }}>{step.title}</div>
                    <div className="text-[11px] leading-snug" style={{ color: C.tertiary300 }}>{step.body}</div>
                  </div>
                  {/* CTA */}
                  {!done && (
                    <button
                      onClick={() => {
                        setProfileStepsDone(prev => { const n = [...prev]; n[i] = true; return n; });
                        if (i === 1) onScenarioChange?.(2);
                      }}
                      className="w-full text-[11px] font-semibold py-2 rounded-xl transition-colors hover:opacity-80"
                      style={{ background: C.purple100, color: C.purpleAccent, border: `1px solid ${C.purple200}` }}>
                      Get Started
                    </button>
                  )}
                </Card>
              );
            })}
          </div>
          </div>

        </div>

      ) : !isMobile && !isTablet ? (
        /* Desktop: fluid CSS Grid — rows share height, list cards expand to fill */
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(12, 1fr)",
          gap: "16px",
        }}>
          {(() => {
            const coreVisible = previewOrder.filter(id => id !== "add-module" && renderCardById(id) !== null);
            const extraVisible = extraPreview.filter(id => isPlanCard(id) && renderCardById(id) !== null);
            const visible = [...coreVisible, ...extraVisible, "add-module"];
            const layout = packLayout(visible, plan);
            return layout.map(({ id, span }, idx) => {
              const s: React.CSSProperties = { gridColumn: `span ${span}` };
              return renderCardCell(id, idx, s);
            });
          })()}
        </div>
      ) : (
        /* Tablet + Mobile: single dynamic grid over all active cards */
        <>{(() => {
            const coreVisible = previewOrder.filter(id => id !== "add-module" && renderCardById(id) !== null);
            const extraVisible = extraPreview.filter(id => isPlanCard(id) && renderCardById(id) !== null);
            const visible = [...coreVisible, ...extraVisible, "add-module"];
            return renderRow(visible, isMobile ? "grid-cols-1" : "grid-cols-2", 0);
          })()}</>
      )}

      {walletModalOpen && (
        <WalletModal
          wallets={generatedWallets}
          isGenerating={walletGenerating}
          progress={walletProgress}
          lastUsedWalletId={lastUsedWalletId}
          onGenerate={onGenerateWallet}
          onWalletUsed={onWalletUsed}
          onClose={() => setWalletModalOpen(false)}
        />
      )}

    </div>
  );
}


// ─── Header ───────────────────────────────────────────────────────────────────
function DashboardHeader({ scenario, plan, viewMode, activeModule, tourStep, onTourStep, onTourComplete, tourCompleted, activeOrgId, onLogout, onSwitchOrg, onStartTour, onPlanChange, walletState, attendanceState, isDark, onToggleDark, onManageSub, onNavigate, onOpenRewind, onOpenIA, onOpenIA1, onOpenIAActual, onOpenDocs, onOpenSitemap2 }: {
  scenario: ScenarioId; plan: PlanId; viewMode: ViewMode;
  activeModule: string;
  tourStep: number | null; onTourStep: (s: number | null) => void; onTourComplete: () => void; tourCompleted: boolean;
  activeOrgId: string;
  onLogout: () => void;
  onSwitchOrg: (org: OrgAccount) => void;
  onStartTour: () => void;
  onPlanChange?: (p: PlanId) => void;
  walletState: "pre-wallet" | "creating" | "wallet-created";
  attendanceState: "pre-config" | "configured";
  isDark: boolean;
  onToggleDark: () => void;
  onManageSub: () => void;
  onNavigate: (mod: string) => void;
  onOpenRewind: () => void;
  onOpenIA: () => void;
  onOpenIA1: () => void;
  onOpenIAActual: () => void;
  onOpenDocs: () => void;
  onOpenSitemap2: () => void;
}) {
  const [activePanel, setActivePanel] = useState<"search" | "launcher" | "lang" | "notif" | "help" | "profile" | null>(null);
  const [selectedLang, setSelectedLang] = useState("en");
  const [notifMarkedAll, setNotifMarkedAll] = useState(false);
  // The header follows the actual window width as well as the preview-size buttons, so a real phone gets the
  // compact header. isConstrained (rounded preview frame) still follows the preview buttons only.
  const isMobile = useScreenViewMode(viewMode) === "mobile";
  const isConstrained = viewMode !== "desktop";
  const panelsConstrained = isConstrained || isMobile;

  // ── Product walkthrough ──────────────────────────────────────────────────
  const [tourRect, setTourRect] = useState<DOMRect | null>(null);

  // Periodic launcher nudge — fires whenever tourStep is null (skip or complete)
  const [showLauncherNudge, setShowLauncherNudge] = useState(false);

  const toggle = (panel: typeof activePanel) => { setActivePanel(p => p === panel ? null : panel); if (panel === "launcher") setShowLauncherNudge(false); };
  const close = () => setActivePanel(null);
  const unreadCount = notifMarkedAll ? 0 : NOTIFS.filter(n => !n.read).length;
  useEffect(() => {
    if (tourStep !== null) return; // pause while tour is active
    const cycle = () => setTimeout(() => {
      setShowLauncherNudge(true);
      setTimeout(() => setShowLauncherNudge(false), 3000);
    }, 4000);
    let handle = cycle();
    const interval = setInterval(() => { clearTimeout(handle); handle = cycle(); }, 14000);
    return () => { clearTimeout(handle); clearInterval(interval); };
  }, [tourStep]);

  const TOUR_IDS = [
    "admin-tour-workspace",    // 1: Your Admin Workspace — header
    "tour-launcher",           // 2: App Launcher — grid icon
    "tour-kpi-section",        // 3: KPI Cards — metric row
    "tour-kpi-quick-actions",  // 4: Quick Actions — KPI row card
    "admin-tour-workforce",    // 5: Workforce Overview — workspace card
    "admin-tour-pending",      // 6: Pending Approvals — workspace card
    "admin-tour-payroll",      // 7: Payroll — payroll overview card
  ];

  // Re-measure target element whenever step changes; scroll into view first
  useEffect(() => {
    if (tourStep === null) { setTourRect(null); return; }
    setTourRect(null); // clear stale rect immediately so no ghost spotlight shows
    const el = document.getElementById(TOUR_IDS[tourStep]);
    if (el) el.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
    const measure = () => {
      const target = document.getElementById(TOUR_IDS[tourStep]);
      if (target) setTourRect(target.getBoundingClientRect());
    };
    const t1 = setTimeout(measure, 80);
    const t2 = setTimeout(measure, 220);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [tourStep]);

  const completeTour = () => { onTourComplete(); setTourRect(null); };
  const closeTour = () => { onTourStep(null); setTourRect(null); };
  const nextTour = () => onTourStep(tourStep !== null && tourStep < TOUR_STEPS.length - 1 ? tourStep + 1 : null);
  const prevTour = () => onTourStep(tourStep !== null && tourStep > 0 ? tourStep - 1 : tourStep);

  // Smart placement: prefer below, fallback above, then right, then left
  const getTooltipPlacement = (rect: DOMRect): React.CSSProperties => {
    const TW = 380, TH = 260, PAD = 12;
    const vw = window.innerWidth, vh = window.innerHeight;
    // Centre the tooltip horizontally on the target, clamping to viewport
    const centreLeft = rect.left + rect.width / 2 - TW / 2;
    const clampedLeft = Math.max(PAD, Math.min(centreLeft, vw - TW - PAD));
    if (rect.bottom + TH + PAD < vh) return { position: "fixed", top: rect.bottom + PAD, left: clampedLeft, width: TW };
    if (rect.top - TH - PAD > 0)    return { position: "fixed", top: rect.top - TH - PAD, left: clampedLeft, width: TW };
    if (rect.right + TW + PAD < vw) return { position: "fixed", top: Math.max(PAD, Math.min(rect.top, vh - TH - PAD)), left: rect.right + PAD, width: TW };
    return { position: "fixed", top: Math.max(PAD, Math.min(rect.top, vh - TH - PAD)), left: Math.max(PAD, rect.left - TW - PAD), width: TW };
  };

  const TOUR_STEPS: TourStepDef[] = ADMIN_TOUR_STEPS;

  const panelAt = (w: number): React.CSSProperties => ({
    position: "absolute",
    right: 8,
    top: "calc(100% + 8px)",
    zIndex: 50,
    width: w,
    maxWidth: "calc(100% - 16px)",
  });

  return (
    <>
    <style>{`
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes tour-ring-pulse {
        0%, 100% { opacity: 1; box-shadow: 0 0 0 0 transparent; }
        50% { opacity: 0.45; box-shadow: 0 0 0 5px transparent; }
      }
    `}</style>
    <header id="admin-tour-workspace" className="border-b relative"
      style={{ background: "var(--c-white)", borderColor: "var(--c-border-solid)", flexShrink: 0, zIndex: 30, boxShadow: "0px 1px 4px rgba(68,15,124,0.07)", borderRadius: isConstrained ? "16px 16px 0 0" : 0 }}>
      <div className={`h-[54px] flex items-center ${isMobile ? "gap-1 px-2" : "gap-2 px-4"}`}>

        {/* Product switcher — NotchHR / NotchBooks (products configured in src/config/products.ts) */}
        <ProductSwitcher compact={isMobile} />

        {/* Logo — active organisation */}
        {(() => {
          const activeOrg = ORG_ACCOUNTS.find(o => o.id === activeOrgId) ?? ORG_ACCOUNTS[0];
          const isNotchHR = activeOrgId === "notchhr-000";
          if (isNotchHR) {
            return (
              <div className="flex items-center flex-shrink-0 mr-1">
                <img src={imgLogo} alt="NotchHR" className={`${isMobile ? "h-[18px]" : "h-[28px]"} w-auto max-w-[140px] pointer-events-none`} style={{ objectFit: "contain", objectPosition: "left", display: "block", filter: isDark ? "brightness(0) invert(1)" : undefined }} />
              </div>
            );
          }
          return (
            <div className="flex items-center gap-2.5 flex-shrink-0 mr-1">
              <img src={activeOrg.logo} alt={activeOrg.name} className={`${isMobile ? "h-[18px] max-w-[64px]" : "h-[28px] max-w-[120px]"} w-auto pointer-events-none flex-shrink-0`} style={{ objectFit: "contain", display: "block" }} />
              {!isMobile && (
                <div className="flex flex-col">
                  <p className="text-[11px] font-bold leading-[13px]" style={{ color: C.purpleAccent }}>Admin Workspace</p>
                  <div className="flex items-center gap-1 mt-[3px]">
                    <span className="text-[8px] font-medium" style={{ color: C.tertiary400 }}>powered by</span>
                    <img src={imgLogo} alt="NotchHR" style={{ height: 10, objectFit: "contain", objectPosition: "left", display: "block", filter: isDark ? "brightness(0) invert(1)" : undefined }} />
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Search bar — click to open panel */}
        {!isMobile && (
          <div className="relative flex-1 flex justify-center px-3">
            {/* One even 1px border on all sides in every state, so nothing shifts. Light mode: open/focus adds a soft outer ring.
                Dark mode: the border alone changes colour (the ring read as a second, mismatched edge on the dark header). */}
            <button onClick={() => toggle("search")}
              aria-expanded={activePanel === "search"}
              aria-haspopup="dialog"
              className={`relative flex h-[38px] w-full max-w-[420px] items-center justify-between rounded-full border px-[14px] outline-none transition-[background-color,border-color,box-shadow] focus-visible:border-ring ${isDark ? "focus-visible:!border-ring focus-visible:!bg-[var(--selected-bg)]" : "focus-visible:ring-[3px] focus-visible:ring-ring/40"}`}
              style={{
                background: activePanel === "search" ? C.selectedBg : "var(--c-bg-soft)",
                borderColor: activePanel === "search" ? "var(--ring)" : "var(--c-tertiary200)",
                boxShadow: activePanel === "search" && !isDark ? `0 0 0 3px ${C.selectedBg}` : undefined,
              }}>
              <span className="text-[13px] font-normal" style={{ color: C.tertiary }}>Search workspace</span>
              <div className="flex items-center gap-1.5">
                <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24">
                  <path d={svgPaths.p32697080} stroke={C.tertiary400} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
                </svg>
              </div>
            </button>
          </div>
        )}

        {/* Right controls */}
        <div className={`flex items-center flex-shrink-0 ${isMobile ? "gap-1 ml-auto" : "gap-1.5"}`}>

          {/* Mobile search icon */}
          {isMobile && (
            <button onClick={() => toggle("search")}
              className="flex items-center justify-center w-[36px] h-[36px] rounded-full transition-colors"
              style={{ background: activePanel === "search" ? C.purple100 : "var(--c-bg-soft)" }}>
              <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24">
                <path d={svgPaths.p32697080} stroke={activePanel === "search" ? C.purple : C.tertiary} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
            </button>
          )}

          <AppLauncher plan={plan} isOpen={activePanel === "launcher"} onToggle={() => toggle("launcher")} nudge={showLauncherNudge} />

          {!isMobile && (
            <LanguageTrigger selectedCode={selectedLang} isOpen={activePanel === "lang"} onToggle={() => toggle("lang")} />
          )}

          <NotifTrigger unreadCount={unreadCount} isOpen={activePanel === "notif"} onToggle={() => toggle("notif")} />

          <button onClick={() => toggle("help")}
            className="flex items-center justify-center w-[36px] h-[36px] rounded-full transition-colors flex-shrink-0"
            style={{ background: activePanel === "help" ? C.purple100 : "var(--c-bg-soft)" }}
            title="Help & Support">
            <HelpCircle size={17} style={{ color: activePanel === "help" ? C.purpleAccent : C.tertiary }} />
          </button>

          <button onClick={onToggleDark}
            className="flex items-center justify-center w-[36px] h-[36px] rounded-full transition-colors flex-shrink-0 hover:bg-muted"
            style={{ background: "transparent" }}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
            {isDark ? <Sun size={16} style={{ color: C.tertiary400 }} /> : <Moon size={16} style={{ color: C.tertiary }} />}
          </button>

          <div className="w-px h-[20px] flex-shrink-0" style={{ background: "var(--c-border-solid)" }} />

          <ProfileTrigger scenario={scenario} isOpen={activePanel === "profile"} onToggle={() => toggle("profile")} />
        </div>
      </div>

      {/* Global Search — full-width, already self-positions */}
      <GlobalSearch isOpen={activePanel === "search"} onClose={close} scenario={scenario} walletState={walletState} attendanceState={attendanceState} />

      {/* Shared backdrop for all non-search panels */}
      {activePanel && activePanel !== "search" && (
        <div className="fixed inset-0 z-40" onClick={close} />
      )}

      {/* All panels rendered at header level so they constrain to header/frame width */}
      {activePanel === "launcher" && (
        <div style={{ position: "absolute", right: panelsConstrained ? 8 : 24, top: "calc(100% + 8px)", zIndex: 50, width: panelsConstrained ? "calc(100% - 16px)" : "fit-content" }}>
          <AppLauncherPanel plan={plan} activeModule={activeModule} viewMode={isMobile ? "mobile" : viewMode} onClose={close} onPlanChange={onPlanChange} onManageSub={() => { setActivePanel(null); onManageSub(); }} onNavigate={mod => { setActivePanel(null); onNavigate(mod); }} />
        </div>
      )}

      {/* ── Product walkthrough overlay ───────────────────────────────────── */}
      {tourStep !== null && (() => {
        const step = TOUR_STEPS[tourStep];
        if (!step) return null;
        const StepIcon = step.icon;
        const isLast = tourStep === TOUR_STEPS.length - 1;
        const tooltipStyle = tourRect ? getTooltipPlacement(tourRect) : { position: "fixed" as const, bottom: 32, left: "50%", transform: "translateX(-50%)", width: 380 };
        return (
          <>
            {/* SVG mask — cuts a hole in the backdrop exactly over the spotlight target */}
            <svg style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 189, pointerEvents: "none" }}>
              <defs>
                <mask id="tour-spotlight-mask">
                  <rect width="100%" height="100%" fill="white" />
                  {tourRect && (
                    <rect
                      x={tourRect.left - 8} y={tourRect.top - 8}
                      width={tourRect.width + 16} height={tourRect.height + 16}
                      rx="16" fill="black"
                    />
                  )}
                </mask>
              </defs>
            </svg>

            {/* Blurred backdrop with spotlight cutout */}
            <div
              onClick={closeTour}
              style={{
                position: "fixed", inset: 0, zIndex: 190,
                backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)",
                background: "rgba(30,25,46,0.35)",
                maskImage: "url(#tour-spotlight-mask)",
                WebkitMaskImage: "url(#tour-spotlight-mask)",
              }}
            />

            {/* Highlight ring — pulsing border, transparent fill */}
            {tourRect && (
              <div style={{
                position: "fixed",
                top: tourRect.top - 5,
                left: tourRect.left - 5,
                width: tourRect.width + 10,
                height: tourRect.height + 10,
                borderRadius: 14,
                zIndex: 195,
                pointerEvents: "none",
                background: "transparent",
                border: `2px solid ${step.color}`,
                animation: "tour-ring-pulse 1.2s ease-in-out infinite",
                transition: "top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease",
              }} />
            )}

            {/* Tooltip card — smart-placed adjacent to the target */}
            <div style={{ ...tooltipStyle, zIndex: 202, maxWidth: "calc(100vw - 24px)" }}>
              <div className="rounded-2xl border border-border overflow-hidden"
                style={{ background: "var(--c-white)", boxShadow: "0 16px 60px rgba(68,15,124,0.28), 0 4px 16px rgba(0,0,0,0.12)" }}>
                {/* Progress bar */}
                <div style={{ height: 3, background: C.purple100 }}>
                  <div style={{ height: "100%", width: `${((tourStep + 1) / TOUR_STEPS.length) * 100}%`, background: `linear-gradient(90deg, ${C.purple}, ${C.magenta})`, transition: "width 0.35s ease" }} />
                </div>
                <div className="px-5 py-4">
                  {/* Header row */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: step.bg }}>
                      <StepIcon size={16} style={{ color: step.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary300 }}>Step {tourStep + 1} of {TOUR_STEPS.length}</span>
                      <div className="text-[13px] font-bold mt-0.5" style={{ color: C.tertiary }}>{step.title}</div>
                    </div>
                    <button onClick={closeTour}
                      className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-xl hover:opacity-70 transition-opacity"
                      style={{ background: C.tertiary100 }} aria-label="Close tour">
                      <X size={13} style={{ color: C.tertiary }} />
                    </button>
                  </div>
                  {/* Body */}
                  <p className="text-[12px] leading-relaxed mb-3" style={{ color: C.tertiary }}>{step.body}</p>
                  {/* Location hint */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl mb-4" style={{ background: step.bg }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: step.color }} />
                    <span className="text-[11px] font-medium leading-tight" style={{ color: step.color }}>{step.label}</span>
                  </div>
                  {/* Navigation */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {TOUR_STEPS.map((_, i) => (
                        <button key={i} onClick={() => onTourStep(i)}
                          style={{ width: i === tourStep ? 20 : 6, height: 6, borderRadius: 3, background: i === tourStep ? step.color : C.purple200, transition: "all 0.25s ease" }} />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {tourStep > 0 && (
                        <button onClick={prevTour}
                          className="text-[11px] font-medium px-3 py-1.5 rounded-xl border border-border transition-opacity hover:opacity-70"
                          style={{ background: "var(--c-white)", color: C.tertiary }}>
                          Back
                        </button>
                      )}
                      {!isLast ? (
                        <button onClick={nextTour}
                          className="flex items-center gap-1.5 text-[11px] font-semibold px-4 py-1.5 rounded-xl transition-opacity hover:opacity-90"
                          style={{ background: step.color, color: "white" }}>
                          Next <ArrowRight size={12} />
                        </button>
                      ) : (
                        <button onClick={completeTour}
                          className="flex items-center gap-1.5 text-[11px] font-semibold px-4 py-1.5 rounded-xl transition-opacity hover:opacity-90"
                          style={{ background: `linear-gradient(135deg, ${C.purple}, ${C.magenta})`, color: "white" }}>
                          {"Done — Let's Go! 🎉"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}
      {activePanel === "lang" && (
        <div style={panelAt(252)}>
          <LanguageSelectorPanel selectedCode={selectedLang} onSelect={code => { setSelectedLang(code); close(); }} />
        </div>
      )}
      {activePanel === "notif" && (
        <div style={panelAt(384)}>
          <NotificationPanel markedAll={notifMarkedAll} onMarkAll={() => setNotifMarkedAll(true)} onClose={close} />
        </div>
      )}
      {activePanel === "help" && (
        <div style={panelAt(380)}>
          <HelpSupportPanel onClose={close} />
        </div>
      )}
      {activePanel === "profile" && (
        <div style={panelAt(320)}>
          <ProfileMenuPanel scenario={scenario} activeOrgId={activeOrgId} onClose={close} onLogout={onLogout} onSwitchOrg={onSwitchOrg} onStartTour={onStartTour} onOpenRewind={onOpenRewind} onOpenIA={onOpenIA} onOpenIA1={onOpenIA1} onOpenIAActual={onOpenIAActual} onOpenDocs={onOpenDocs} onOpenSitemap2={onOpenSitemap2} />
        </div>
      )}
    </header>
    </>
  );
}


// ─── App ──────────────────────────────────────────────────────────────────────

// ─── NotchHR Rewind ───────────────────────────────────────────────────────────

// Employee Count slide: worked out from the employee records for the Rewind year.
const REWIND_YEAR = 2025;
const REWIND_PEOPLE = (() => {
  const from = `${REWIND_YEAR}-01-01`, to = `${REWIND_YEAR}-12-31`;
  const joined = ALL_EMPLOYEES.filter(employee => joinedBetween(employee, from, to)).length;
  const left = ALL_EMPLOYEES.filter(employee => leftBetween(employee, from, to)).length;
  const atEnd = headcountOn(to).length;
  const atStart = headcountOn(`${REWIND_YEAR - 1}-12-31`).length;
  const change = atStart ? Math.round(((atEnd - atStart) / atStart) * 1000) / 10 : null;
  return { joined, left, atEnd, atStart, change };
})();
const rewindPeople = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;
const REWIND_SLIDES: Array<{ title: string; paragraphs: string[]; image: string | null }> = [
  {
    title: "Your 2025 Year in Review with NotchHR",
    paragraphs: [
      "Hello 👋 GANGSTARS,",
      "As the curtain falls on 2025, it's time to look back at the year your team thrived, excelled, and made every moment count.",
      "Here's your company's unique journey, as seen through the NotchHR lens. 🧐",
    ],
    image: "https://test.notchhr.io/assets/images/wrapped-cover-img.png",
  },
  {
    title: "Leave Management",
    paragraphs: [
      "Sorry there is no data for Leave Management Module , but not to worry utilize this module subsequently and we promise you data in the next NOTCHHR Rewind report.",
    ],
    image: "https://test.notchhr.io/assets/images/slide-2-wrap.png",
  },
  {
    title: "Payroll, Payments & Remittances",
    paragraphs: [
      "Efficiency was the name of the game in 2025:",
      "•You processed 80 Payroll Cycles 🕕 seamlessly with NotchHR.",
      "•With bonuses, incentives, tax, pension and salaries combined, you managed over ₦19,215,100.87 in payouts without a hitch. 😎",
    ],
    image: "https://test.notchhr.io/assets/images/slide-5-wrap.png",
  },
  {
    title: "Employee Count",
    paragraphs: [
      `Here’s how your team changed in ${REWIND_YEAR}:`,
      `• ${rewindPeople(REWIND_PEOPLE.joined)} joined the team ⚡.`,
      `• ${rewindPeople(REWIND_PEOPLE.left)} left for new opportunities 🚶‍♂️.`,
      `• By the end of the year, ${rewindPeople(REWIND_PEOPLE.atEnd)} worked here 💪${REWIND_PEOPLE.change === null ? "." : ` — ${REWIND_PEOPLE.change > 0 ? "up" : REWIND_PEOPLE.change < 0 ? "down" : "no change"}${REWIND_PEOPLE.change ? ` ${Math.abs(REWIND_PEOPLE.change)}%` : ""} from ${REWIND_PEOPLE.atStart} at the start of the year.`}`,
    ],
    image: "https://test.notchhr.io/assets/images/slide-6-wrap.png",
  },
  {
    title: "E-Learning",
    paragraphs: [
      "Upskilling took center stage in 2025:",
      "•Your team completed 0.07 hours of training, equivalent to 0 days of continuous learning!",
      "•The most popular course? \"TEsting HR FOrties\" completed by 1 member(s) of your workforce.",
      "•Congratulations! TEsting HR FOrties had 1 enrollments from your team this year.",
    ],
    image: "https://test.notchhr.io/assets/images/slide-7-wrap.png",
  },
  {
    title: "Performance",
    paragraphs: [
      "Your team's dedication to excellence shone through:",
      "•0.38% of company-wide goals were achieved 🏆 or exceeded this year.",
      "2 performance reviews were conducted, fostering transparency and growth 🚀.",
    ],
    image: "https://test.notchhr.io/assets/images/slide-5-wrap.png",
  },
  {
    title: "Attendance",
    paragraphs: [
      "Your team showed remarkable commitment this year:",
      "•The LIFE IPSALES claimed the title of \"Most Punctual,\" with an attendance score of 68% (take a bow 🤗, LIFE IPSALES!).",
      "•The busiest day? April 8, when most of employees showed up to tackle a major product launch.",
    ],
    image: "https://test.notchhr.io/assets/images/slide-3-wrap.png",
  },
  {
    title: "Looking Ahead to 2026",
    paragraphs: [
      "From onboarding new talent to fostering growth through learning and development, your 2025 was nothing short of inspiring. As we gear up for 2026, let's aim for even greater milestones together. 💪",
      "Here's to your continued success ✨, powered by NotchHR!",
      "Warm regards, 🙏 The NotchHR Team",
    ],
    image: null,
  },
];

function NotchHRRewind({ isDark, externalOpen, onExternalClose }: { isDark: boolean; externalOpen: boolean; onExternalClose: () => void }) {
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [dismissCount, setDismissCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const MAX_DISMISSALS = 3;

  useEffect(() => {
    if (externalOpen && !open) { setOpen(true); setSlide(0); setVisible(false); }
  }, [externalOpen]);

  const scheduleReappear = () => {
    if (dismissCount + 1 >= MAX_DISMISSALS) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(true), 240000);
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = dismissCount + 1;
    setDismissCount(next);
    setVisible(false);
    if (next < MAX_DISMISSALS) scheduleReappear();
  };

  const handleOpen = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
    setOpen(true);
    setSlide(0);
  };

  const handleClose = () => {
    setOpen(false);
    onExternalClose();
    scheduleReappear();
  };

  const cur = REWIND_SLIDES[slide];

  return (
    <>
      {/* ── Rewind Modal ── */}
      {open && (
        <div
          className={isDark ? "dark" : ""}
          onClick={handleClose}
          style={{
            position: "fixed", inset: 0, zIndex: 9100,
            background: "rgba(8,4,20,0.78)",
            backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 20, fontFamily: "'Poppins', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
          }}
        >
          <div onClick={e => e.stopPropagation()} style={{
            width: "100%", maxWidth: 900, maxHeight: "88vh",
            borderRadius: 24, overflow: "hidden",
            display: "flex",
            boxShadow: "0 48px 120px rgba(8,4,20,0.55), 0 8px 24px rgba(68,15,124,0.2)",
          }}>

            {/* ── Left dark panel ── */}
            <div style={{
              width: 280, flexShrink: 0,
              background: "#0D0420",
              display: "flex", flexDirection: "column",
              padding: "28px 28px 24px",
              position: "relative", overflow: "hidden",
            }}>
              {/* Decorative rings */}
              <div style={{
                position: "absolute", bottom: -80, right: -80,
                width: 260, height: 260, borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.04)",
              }} />
              <div style={{
                position: "absolute", bottom: -40, right: -40,
                width: 160, height: 160, borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.06)",
              }} />

              {/* Brand mark */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "auto" }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 9, background: C.purple,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
                }}>✨</div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "white", letterSpacing: "0.02em" }}>NotchHR</span>
              </div>

              {/* Year watermark + info */}
              <div style={{ marginTop: "auto" }}>
                <div style={{
                  fontSize: 80, fontWeight: 900, lineHeight: 0.85,
                  color: "rgba(255,255,255,0.05)", letterSpacing: "-2px",
                  marginBottom: 16, userSelect: "none",
                }}>2025</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: "white", lineHeight: 1.2, marginBottom: 4 }}>
                  Year in<br />Review
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 28 }}>
                  Your organization at a glance
                </div>

                {/* Slide counter */}
                <div style={{ marginBottom: 20 }}>
                  <span style={{ fontSize: 40, fontWeight: 900, color: "white", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                    {String(slide + 1).padStart(2, "0")}
                  </span>
                  <span style={{ fontSize: 18, color: "rgba(255,255,255,0.28)", marginLeft: 4 }}>
                    / {String(REWIND_SLIDES.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Segmented progress */}
                <div style={{ display: "flex", gap: 4 }}>
                  {REWIND_SLIDES.map((_, i) => (
                    <button key={i} onClick={() => setSlide(i)} style={{
                      height: 3, borderRadius: 2, border: "none", cursor: "pointer", padding: 0,
                      flex: 1,
                      background: i <= slide ? "white" : "rgba(255,255,255,0.18)",
                      transition: "background 0.3s ease",
                    }} />
                  ))}
                </div>
              </div>
            </div>

            {/* ── Right content panel ── */}
            <div style={{
              flex: 1, display: "flex", flexDirection: "column",
              background: "var(--c-white)", minWidth: 0,
            }}>
              {/* Top bar with close */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "flex-end",
                padding: "14px 18px", borderBottom: `1px solid ${C.purple100}`, flexShrink: 0,
              }}>
                <button onClick={handleClose} style={{
                  width: 30, height: 30, borderRadius: 9, background: C.purple100,
                  border: "none", cursor: "pointer", display: "flex",
                  alignItems: "center", justifyContent: "center", color: C.tertiary,
                }}>
                  <X size={14} />
                </button>
              </div>

              {/* Content — no scroll, fits in place */}
              <div style={{ flex: 1, padding: "28px 36px", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }}>
                {cur.image && (
                  <div style={{
                    borderRadius: 12, overflow: "hidden", marginBottom: 20,
                    background: C.purple100, flexShrink: 0,
                  }}>
                    <img src={cur.image} alt="" style={{ width: "100%", maxHeight: 180, objectFit: "contain", display: "block" }} />
                  </div>
                )}
                <h2 style={{
                  fontSize: "clamp(18px, 2vw, 24px)", fontWeight: 800,
                  color: C.tertiary800, lineHeight: 1.25, marginBottom: 14, flexShrink: 0,
                }}>
                  {cur.title}
                </h2>
                <div style={{ flexShrink: 0 }}>
                  {cur.paragraphs.map((p, i) => (
                    <p key={i} style={{ fontSize: 12.5, lineHeight: 1.75, color: C.tertiary, marginBottom: 10 }}>{p}</p>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div style={{
                padding: "14px 20px", borderTop: `1px solid ${C.purple100}`,
                display: "flex", alignItems: "center", justifyContent: "flex-end",
                gap: 8, flexShrink: 0,
              }}>
                {slide > 0 && (
                  <button onClick={() => setSlide(s => s - 1)} style={{
                    display: "flex", alignItems: "center", gap: 5,
                    fontSize: 11, fontWeight: 500, padding: "7px 16px",
                    borderRadius: 9, border: `1px solid ${C.purple200}`,
                    background: "var(--c-white)", cursor: "pointer", color: C.tertiary800,
                  }}>
                    <ChevronLeft size={12} /> Back
                  </button>
                )}
                {slide < REWIND_SLIDES.length - 1 ? (
                  <button onClick={() => setSlide(s => s + 1)} style={{
                    display: "flex", alignItems: "center", gap: 5,
                    fontSize: 11, fontWeight: 600, padding: "7px 18px",
                    borderRadius: 9, border: "none", cursor: "pointer",
                    color: "white", background: C.purple,
                  }}>
                    Next <ChevronRight size={12} />
                  </button>
                ) : (
                  <button onClick={handleClose} style={{
                    fontSize: 11, fontWeight: 600, padding: "7px 18px",
                    borderRadius: 9, border: "none", cursor: "pointer",
                    color: "white", background: C.purple,
                  }}>
                    Done
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}

type AppView = "dashboard" | "module" | "subscription" | "employee" | "all-employees" | "employee-profile" | "employee-manage" | "employee-salary" | "employee-subpage" | "add-employee" | "department" | "department-details" | "department-manage" | "all-departments" | "add-department" | "branch" | "branch-details" | "branch-manage" | "business-unit" | "business-unit-details" | "division" | "division-details" | "teams" | "team-details" | "bonuses" | "deductions" | "tax-reliefs" | "benefits" | "cadre" | "transfer" | "attendance" | "ia" | "ia1" | "ia-actual" | "docs" | "sitemap2" | "attendance-concept" | "events" | "events-concept" | "volunteering" | "volunteering-concept" | "confirmation" | "confirmation-concept" | "enps" | "enps-concept" | "learning-development" | "learning-development-concept" | "lms" | "lms-concept" | "payroll" | "payroll-concept" | "disciplinary" | "grievance-concept";

// Manage Employees pages sit under the record they manage.
const manageRecordId = (path: string, base: string) => {
  const match = path.match(new RegExp(`^/${base}/([^/]+)/manage(?:-employees)?/?$`));
  return match ? decodeURIComponent(match[1]) : "";
};

function viewFromPath(path: string): AppView {
  if (path === "/") return "employee";
  if (path.startsWith("/dashboard")) return "dashboard";
  if (manageRecordId(path, "all-employees")) return "employee-manage";
  if (/^\/all-employees\/\d+\/setup-salary\/?$/.test(path)) return "employee-salary";
  if (profileSubpageFromPath(path)) return "employee-subpage";
  if (manageRecordId(path, "departments")) return "department-manage";
  if (manageRecordId(path, "branches")) return "branch-manage";
  if (path.startsWith("/subscription")) return "subscription";
  if (path.startsWith("/all-employees/")) return "employee-profile";
  if (path.startsWith("/all-employees")) return "all-employees";
  if (path.startsWith("/employees/new")) return "add-employee";
  if (path.startsWith("/departments/new")) return "add-department";
  if (/^\/departments\/[^/]+\/?$/.test(path)) return "department-details";
  if (path.startsWith("/departments")) return "all-departments";
  if (path.startsWith("/department")) return "department";
  if (path.startsWith("/branches/")) return "branch-details";
  if (path.startsWith("/branches")) return "branch";
  if (path.startsWith("/business-units/")) return "business-unit-details";
  if (path.startsWith("/business-units")) return "business-unit";
  if (path.startsWith("/divisions/")) return "division-details";
  if (path.startsWith("/divisions")) return "division";
  if (path.startsWith("/teams/")) return "team-details";
  if (path.startsWith("/teams")) return "teams";
  if (path.startsWith("/bonuses")) return "bonuses";
  if (path.startsWith("/deductions")) return "deductions";
  if (path.startsWith("/tax-reliefs")) return "tax-reliefs";
  if (path.startsWith("/benefits")) return "benefits";
  if (path.startsWith("/cadres")) return "cadre";
  if (path.startsWith("/transfers")) return "transfer";
  if (path.startsWith("/employee")) return "employee";
  // /attendance/concept is an alias of the Attendance Concept (address /attendance-concept), matching /events/concept.
  if (path === "/attendance/concept" || path.startsWith("/attendance/concept/")) return "attendance-concept";
  if (path === "/attendance" || path.startsWith("/attendance/")) return "attendance";
  if (path.startsWith("/ia-actual")) return "ia-actual";
  if (path.startsWith("/ia1")) return "ia1";
  if (path.startsWith("/ia")) return "ia";
  if (path.startsWith("/docs")) return "docs";
  if (path.startsWith("/sitemap2")) return "sitemap2";
  if (path === "/attendance-concept" || path.startsWith("/attendance-concept/")) return "attendance-concept";
  if (path === "/events/concept" || path.startsWith("/events/concept/")) return "events-concept";
  if (path === "/volunteering/concept" || path.startsWith("/volunteering/concept/")) return "volunteering-concept";
  if (path === "/volunteering" || path.startsWith("/volunteering/")) return "volunteering";
  if (path === "/events" || path.startsWith("/events/")) return "events";
  if (path === "/learning-development/concept" || path.startsWith("/learning-development/concept/")) return "learning-development-concept";
  if (path === "/learning-development" || path.startsWith("/learning-development/")) return "learning-development";
  if (path === "/lms/concept" || path.startsWith("/lms/concept/")) return "lms-concept";
  if (path === "/lms" || path.startsWith("/lms/")) return "lms";
  if (path === "/enps/concept" || path.startsWith("/enps/concept/")) return "enps-concept";
  if (path === "/enps" || path.startsWith("/enps/")) return "enps";
  if (path === "/payroll/concept" || path.startsWith("/payroll/concept/")) return "payroll-concept";
  if (path === "/payroll" || path.startsWith("/payroll/")) return "payroll";
  // Grievance Concept at /grievance/concept (old /disciplinary/concept addresses open it too and are rewritten).
  if (/^\/(grievance|disciplinary)\/concept(\/|$)/.test(path)) return "grievance-concept";
  // Grievance (internal view id "disciplinary"); the old /disciplinary addresses open it too and are rewritten to /grievance.
  if (path === "/grievance" || path.startsWith("/grievance/") || path === "/disciplinary" || path.startsWith("/disciplinary/")) return "disciplinary";
  if (path === "/confirmation/concept" || path.startsWith("/confirmation/concept/")) return "confirmation-concept";
  if (path === "/confirmation" || path.startsWith("/confirmation/")) return "confirmation";
  const moduleId = path.split("/").filter(Boolean)[0];
  if (moduleId && MODULE_DISPLAY[moduleId] && moduleId !== "dashboard" && moduleId !== "employee") return "module";
  return "employee";
}

const VIEW_PATHS: Record<AppView, string> = {
  dashboard: "/dashboard",
  module: "/module",
  subscription: "/subscription",
  "all-employees": "/all-employees",
  "employee-profile": "/all-employees",
  "employee-manage": "/all-employees",
  "employee-salary": "/all-employees",
  "employee-subpage": "/all-employees",
  "add-employee": "/employees/new",
  department: "/department",
  "department-details": "/departments",
  "department-manage": "/departments",
  "all-departments": "/departments",
  "add-department": "/departments/new",
  branch: "/branches",
  "branch-details": "/branches",
  "branch-manage": "/branches",
  "business-unit": "/business-units",
  "business-unit-details": "/business-units",
  division: "/divisions",
  "division-details": "/divisions",
  teams: "/teams",
  "team-details": "/teams",
  bonuses: "/bonuses",
  deductions: "/deductions",
  "tax-reliefs": "/tax-reliefs",
  benefits: "/benefits",
  cadre: "/cadres",
  transfer: "/transfers",
  employee: "/employee",
  attendance: "/attendance",
  ia: "/ia",
  ia1: "/ia1",
  "ia-actual": "/ia-actual",
  docs: "/docs",
  sitemap2: "/sitemap2",
  "attendance-concept": "/attendance-concept",
  events: "/events",
  "events-concept": "/events/concept",
  volunteering: "/volunteering",
  "volunteering-concept": "/volunteering/concept",
  confirmation: "/confirmation",
  "confirmation-concept": "/confirmation/concept",
  enps: "/enps",
  "enps-concept": "/enps/concept",
  "learning-development": "/learning-development",
  payroll: "/payroll",
  "payroll-concept": "/payroll/concept",
  disciplinary: "/grievance",
  "grievance-concept": "/grievance/concept",
  "learning-development-concept": "/learning-development/concept",
  lms: "/lms",
  "lms-concept": "/lms/concept",
};

function AppInner() {
  const { session, isInitializing, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [startedAtRoot] = useState(() => location.pathname === "/");
  const isAuthRoute = location.pathname.startsWith("/auth/");
  const [activeOrgId, setActiveOrgId] = useState<string>("notchhr-000");
  const [authInitialStep, setAuthInitialStep] = useState<"login" | "org-select">("login");
  const [plan, setPlan] = useState<PlanId>("premium");
  const [scenario, setScenario] = useState<ScenarioId>(1);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");
  const [isDark, setIsDark] = useState(false);
  const [appView, setAppView] = useState<AppView>(() => viewFromPath(location.pathname));
  const [selectedModule, setSelectedModule] = useState(() => {
    const moduleId = location.pathname.split("/").filter(Boolean)[0];
    return moduleId && MODULE_DISPLAY[moduleId] ? moduleId : "dashboard";
  });
  const [attendancePage, setAttendancePage] = useState<AttendancePage>(() => attendancePageFromPath(location.pathname));
  const [profileEmployeeId, setProfileEmployeeId] = useState<number>(() => {
    const match = location.pathname.match(/^\/all-employees\/(\d+)(?:\/manage|\/setup-salary|\/goals|\/assessment(?:\/assess)?|\/documents(?:\/new)?)?\/?$/);
    return match ? Number(match[1]) : 1;
  });
  const [profileBackStack, setProfileBackStack] = useState<Array<{ view: AppView; employeeId?: number }>>([]);
  const [conceptPage, setConceptPage] = useState<ConceptPage>(() => conceptPageFromPath(location.pathname));
  const [eventsConceptPage, setEventsConceptPage] = useState<EventsConceptPage>(() => eventsConceptPageFromPath(location.pathname));
  const [volunteeringPage, setVolunteeringPage] = useState<VolunteeringPage>(() => volunteeringPageFromPath(location.pathname));
  const [volunteeringConceptPage, setVolunteeringConceptPage] = useState<VolunteeringConceptPage>(() => volunteeringConceptPageFromPath(location.pathname));
  const [confirmationPage, setConfirmationPage] = useState<ConfirmationPage>(() => confirmationPageFromPath(location.pathname));
  const [confirmationConceptPage, setConfirmationConceptPage] = useState<ConfirmationConceptPage>(() => confirmationConceptPageFromPath(location.pathname));
  const [enpsPage, setEnpsPage] = useState<EnpsPage>(() => enpsPageFromPath(location.pathname));
  const [enpsConceptPage, setEnpsConceptPage] = useState<EnpsConceptPage>(() => enpsConceptPageFromPath(location.pathname));
  const [ldPage, setLdPage] = useState<LdPage>(() => ldPageFromPath(location.pathname));
  const [ldConceptPage, setLdConceptPage] = useState<LdConceptPage>(() => ldConceptPageFromPath(location.pathname));
  const [lmsPage, setLmsPage] = useState<LmsPage>(() => lmsPageFromPath(location.pathname));
  const [lmsConceptPage, setLmsConceptPage] = useState<LmsConceptPage>(() => lmsConceptPageFromPath(location.pathname));
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(() => location.pathname.startsWith("/departments/") && !location.pathname.startsWith("/departments/new") ? decodeURIComponent(location.pathname.split("/")[2]) : "");
  const [selectedBranchId, setSelectedBranchId] = useState(() => location.pathname.startsWith("/branches/") ? decodeURIComponent(location.pathname.split("/")[2]) : "");
  const [selectedBusinessUnitId, setSelectedBusinessUnitId] = useState(() => location.pathname.startsWith("/business-units/") ? decodeURIComponent(location.pathname.slice("/business-units/".length)) : "");
  const [selectedDivisionId, setSelectedDivisionId] = useState(() => location.pathname.startsWith("/divisions/") ? decodeURIComponent(location.pathname.slice("/divisions/".length)) : "");
  const [selectedTeamId, setSelectedTeamId] = useState(() => location.pathname.startsWith("/teams/") ? decodeURIComponent(location.pathname.slice("/teams/".length)) : "");
  const [addDepartmentReturnView, setAddDepartmentReturnView] = useState<"department" | "all-departments">("department");
  const [departments, setDepartments] = useState<DepartmentRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-departments-prototype-v3");
      if (!stored) return DEFAULT_DEPARTMENTS;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_DEPARTMENTS;
    } catch {
      return DEFAULT_DEPARTMENTS;
    }
  });
  const [branches, setBranches] = useState<BranchRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-branches-prototype-v2");
      if (!stored) return DEFAULT_BRANCHES;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_BRANCHES;
    } catch {
      return DEFAULT_BRANCHES;
    }
  });
  const [businessUnits, setBusinessUnits] = useState<BusinessUnitRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-business-units-prototype-v2");
      if (!stored) return DEFAULT_BUSINESS_UNITS;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_BUSINESS_UNITS;
    } catch {
      return DEFAULT_BUSINESS_UNITS;
    }
  });
  const [divisions, setDivisions] = useState<DivisionRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-divisions-prototype-v2");
      if (!stored) return DEFAULT_DIVISIONS;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_DIVISIONS;
    } catch {
      return DEFAULT_DIVISIONS;
    }
  });
  const [teams, setTeams] = useState<TeamRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-teams-prototype-v2");
      if (!stored) return DEFAULT_TEAMS;
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : DEFAULT_TEAMS;
    } catch {
      return DEFAULT_TEAMS;
    }
  });
  const [cadres, setCadres] = useState<CadreRecord[]>(() => {
    try {
      const stored = sessionStorage.getItem("notchhr-cadres-prototype-v1");
      if (!stored) return DEFAULT_CADRES;
      return normaliseCadres(JSON.parse(stored)) ?? DEFAULT_CADRES;
    } catch {
      return DEFAULT_CADRES;
    }
  });
  // Department, team, branch, division and business unit moves are added to each employee's Employee History
  // when the records change (from any page), so each move is recorded once.
  useMembershipHistory("Department", departments, departmentEmployeeIds);
  useMembershipHistory("Team", teams, team => team.employeeIds);
  useMembershipHistory("Branch", branches, branch => branch.employeeIds);
  useMembershipHistory("Division", divisions, division => division.employeeIds);
  useMembershipHistory("Business Unit", businessUnits, unit => unit.employeeIds);
  const [rewindOpen, setRewindOpen] = useState(false);
  const [pendingOrg, setPendingOrg] = useState<OrgAccount | null>(null);
  const organisationSwitcher = useMemo(() => ({ organisations: ORG_ACCOUNTS, activeId: activeOrgId, onSelect: setPendingOrg }), [activeOrgId]);
  const [bulkEmployeeUploadMode, setBulkEmployeeUploadMode] = useState(false);
  const [pendingSpreadsheetUpload, setPendingSpreadsheetUpload] = useState<
    "bonuses" | "deductions" | "tax-relief" | "benefits" | null
  >(null);
  const [pendingEmployeeCreate, setPendingEmployeeCreate] = useState<
    "branch" | "business-unit" | null
  >(null);
  const [employeeNavigation, setEmployeeNavigation] = useState<EmployeeNavigationPreference>(() => {
    const stored = sessionStorage.getItem("notchhr-employee-navigation");
    return stored === "horizontal" ? "horizontal" : "sidebar";
  });

  const updateEmployeeNavigation = (preference: EmployeeNavigationPreference) => {
    setEmployeeNavigation(preference);
    sessionStorage.setItem("notchhr-employee-navigation", preference);
  };

  // Each person has one department: anyone in the new department leaves their old one.
  const addDepartment = (department: DepartmentRecord) => {
    setDepartments(current => assignDepartmentEmployees([department, ...current], department.id, department.employeeIds ?? []));
  };

  const openAddDepartment = (returnView: "department" | "all-departments") => {
    setAddDepartmentReturnView(returnView);
    setAppView("add-department");
  };

  useEffect(() => {
    sessionStorage.setItem("notchhr-departments-prototype-v3", JSON.stringify(departments));
  }, [departments]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-branches-prototype-v2", JSON.stringify(branches));
  }, [branches]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-business-units-prototype-v2", JSON.stringify(businessUnits));
  }, [businessUnits]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-divisions-prototype-v2", JSON.stringify(divisions));
  }, [divisions]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-teams-prototype-v2", JSON.stringify(teams));
  }, [teams]);
  useEffect(() => {
    sessionStorage.setItem("notchhr-cadres-prototype-v1", JSON.stringify(cadres));
  }, [cadres]);

  const navigateEmployeeItem = (itemId: string) => {
    if (itemId === "dashboard") setAppView("employee");
    else if (itemId === "all-employees") setAppView("all-employees");
    else if (itemId === "department") setAppView("department");
    else if (itemId === "branch") setAppView("branch");
    else if (itemId === "business-unit") setAppView("business-unit");
    else if (itemId === "division") setAppView("division");
    else if (itemId === "add-employee") {
      setBulkEmployeeUploadMode(false);
      setAppView("add-employee");
    }
    else if (itemId === "setup-teams") setAppView("teams");
    else if (itemId === "bonuses") setAppView("bonuses");
    else if (itemId === "deductions") setAppView("deductions");
    else if (itemId === "tax-reliefs") setAppView("tax-reliefs");
    else if (itemId === "benefits") setAppView("benefits");
    else if (itemId === "cadre") setAppView("cadre");
    else if (itemId === "transfer") setAppView("transfer");
    else {
      const item = EMPLOYEE_NAV_ITEMS.find(navItem => navItem.id === itemId);
      toast(`${item?.label ?? "This page"} is coming soon`, { duration: 1800 });
    }
  };

  const openEmployeeProfile = (reference: number | EmployeeProfileReference) => {
    let id: number;
    if (typeof reference === "number") {
      id = reference;
    } else {
      const normalizedName = reference.name.trim().replace(/\s+/g, " ").toLowerCase();
      const normalizedEmail = reference.email?.trim().toLowerCase();
      const directoryEmployee = ALL_EMPLOYEES.find(employee =>
        (normalizedEmail && employee.email.toLowerCase() === normalizedEmail)
        || `${employee.firstName} ${employee.lastName}`.toLowerCase() === normalizedName
      );
      id = directoryEmployee?.id ?? storeEmployeeProfileReference(reference);
    }
    setProfileBackStack(current => [...current, {
      view: appView,
      employeeId: appView === "employee-profile" ? profileEmployeeId : undefined,
    }]);
    setProfileEmployeeId(id);
    setAppView("employee-profile");
  };

  // Manage Employees pages are pushed onto browser history, so Back returns to the record.
  const openManagePage = (path: string, focus?: string) => navigate(path, { state: { openedInApp: true, ...(focus ? { focus } : {}) } });
  const closeManagePage = (recordPath: string) => {
    if (location.state?.openedInApp) navigate(-1);
    else navigate(recordPath, { replace: true });
  };

  const closeEmployeeProfile = () => {
    const target = profileBackStack[profileBackStack.length - 1] ?? { view: "all-employees" as AppView };
    setProfileBackStack(current => current.slice(0, -1));
    if (target.view === "employee-profile" && target.employeeId) {
      setProfileEmployeeId(target.employeeId);
      return;
    }
    setAppView(target.view);
  };

  useEffect(() => {
    const sessionOrgId = session?.user.orgId;
    if (sessionOrgId && ORG_ACCOUNTS.some(org => org.id === sessionOrgId)) {
      setActiveOrgId(sessionOrgId);
    }
  }, [session?.user.orgId]);

  // Lifted from Dashboard so GlobalSearch can read them
  const [walletState, setWalletState] = useState<"pre-wallet" | "creating" | "wallet-created">("pre-wallet");
  const [walletProgress, setWalletProgress] = useState(0);
  const [walletGenerating, setWalletGenerating] = useState(false);
  const [generatedWallets, setGeneratedWallets] = useState<GeneratedWalletAccount[]>([]);
  const [lastUsedWalletId, setLastUsedWalletId] = useState<string | null>(null);
  const [attendanceState, setAttendanceState] = useState<"pre-config" | "configured">("pre-config");

  const generateWallet = () => {
    if (walletGenerating) return;
    setWalletProgress(0);
    setWalletGenerating(true);
    if (generatedWallets.length === 0) setWalletState("creating");
  };

  useEffect(() => {
    if (!walletGenerating) return;
    const t1 = setTimeout(() => setWalletProgress(100), 60);
    const t2 = setTimeout(() => {
      setGeneratedWallets(current => {
        const sample = WALLET_ACCOUNTS[current.length % WALLET_ACCOUNTS.length];
        return [...current, { ...sample, id: `wallet-${current.length + 1}-${sample.accountNumber}` }];
      });
      setWalletState("wallet-created");
      setWalletGenerating(false);
    }, 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [walletGenerating]);
  useEffect(() => {
    setAttendanceState("pre-config");
  }, [scenario]);

  // Keep the temporary root preview focused on the Employee page.
  const [tourStep, setTourStep] = useState<number | null>(() => startedAtRoot ? null : 0);
  const [tourCompleted, setTourCompleted] = useState(false);
  const completeTour = () => { setTourStep(null); setTourCompleted(true); };

  useBackHistoryFloor(isAuthRoute);

  // ── URL ↔ appView sync ──────────────────────────────────────────────────
  useEffect(() => {
    const base = appView === "module" ? `/${selectedModule}` : VIEW_PATHS[appView] ?? "/dashboard";
    const fullPath = appView === "attendance"
      ? `${base}/${ATTENDANCE_SLUGS[attendancePage]}`
      : appView === "employee-profile"
      ? `${base}/${profileEmployeeId}`
      : appView === "employee-manage"
        ? `${base}/${profileEmployeeId}/manage`
      : appView === "employee-salary"
        ? `${base}/${profileEmployeeId}/setup-salary`
      : appView === "employee-subpage"
        ? `${base}/${profileEmployeeId}/${PROFILE_SUBPAGE_PATHS[profileSubpageFromPath(location.pathname) ?? "goals"]}`
      : appView === "department-manage"
        ? `${base}/${encodeURIComponent(selectedDepartmentId)}/manage-employees`
      : appView === "branch-manage"
        ? `${base}/${encodeURIComponent(selectedBranchId)}/manage-employees`
      : appView === "department-details"
        ? `${base}/${encodeURIComponent(selectedDepartmentId)}`
        : appView === "branch-details"
        ? `${base}/${encodeURIComponent(selectedBranchId)}`
        : appView === "business-unit-details"
          ? `${base}/${encodeURIComponent(selectedBusinessUnitId)}`
        : appView === "division-details"
          ? `${base}/${encodeURIComponent(selectedDivisionId)}`
        : appView === "team-details"
          ? `${base}/${encodeURIComponent(selectedTeamId)}`
        : appView === "attendance-concept"
          // An issue's review page keeps its own address (/attendance-concept/attendance-issues/review/<issue key>).
          ? (conceptPage === "issue-review" && location.pathname.startsWith(`${base}/attendance-issues/review/`) ? location.pathname : `${base}/${conceptPage}`)
        : appView === "events-concept"
          ? `${base}/${eventsConceptPage}`
        : appView === "volunteering-concept"
          ? `${base}/${volunteeringConceptPage}`
        : appView === "volunteering"
          ? (volunteeringPage === "dashboard" ? base : `${base}/${volunteeringPage}`)
        : appView === "confirmation-concept"
          ? `${base}/${confirmationConceptPage}`
        : appView === "confirmation"
          ? (confirmationPage === "dashboard" ? base : `${base}/${confirmationPage}`)
        : appView === "learning-development-concept"
          ? `${base}/${ldConceptPage}`
        : appView === "learning-development"
          ? (ldPage === "overview" ? base : `${base}/${ldPage}`)
        : appView === "lms-concept"
          ? `${base}/${lmsConceptPage}`
        : appView === "lms"
          ? (lmsPage === "dashboard" ? base : `${base}/${lmsPage}`)
        : appView === "enps-concept"
          ? `${base}/${enpsConceptPage}`
        : appView === "enps"
          ? (enpsPage === "dashboard" ? base : `${base}/${enpsPage}`)
        // Payroll keeps its own sub-pages (lists, wizards, view pages).
        : (appView === "payroll" || appView === "payroll-concept") && location.pathname.startsWith(`${base}/`)
          ? location.pathname
        // Grievance Concept keeps its own sub-pages; old /disciplinary/concept/... addresses map to /grievance/concept/...
        : appView === "grievance-concept"
          ? location.pathname.replace(/^\/disciplinary\/concept/, "/grievance/concept")
        // Grievance keeps its own sub-pages (old /disciplinary/... links map to the same page); unknown segments resolve to its dashboard.
        : appView === "disciplinary" && (location.pathname.startsWith(`${base}/`) || location.pathname.startsWith(`${DG_LEGACY_BASE}/`))
          ? dgPath(dgRouteFromPath(location.pathname))
        // Bonuses, Deductions, Tax Relief, Benefits and Cadre keep their own sub-pages (an employee's records, add, edit; a cadre's employees).
        : (appView === "bonuses" || appView === "deductions" || appView === "tax-reliefs" || appView === "benefits" || appView === "cadre") && location.pathname.startsWith(`${base}/`)
          ? location.pathname
        : base;
    const isRootPreviewLanding =
      startedAtRoot && location.pathname === "/" && appView === "employee";
    if (!isAuthRoute && !isRootPreviewLanding && location.pathname !== fullPath) {
      // Moving to another page adds a history entry so Back can return here.
      // Addresses that only redirect to their proper path are replaced instead.
      const currentBase = VIEW_PATHS[viewFromPath(location.pathname)];
      const isPage = (startedAtRoot && location.pathname === "/")
        || viewFromPath(location.pathname) === "module"
        || location.pathname === currentBase
        || location.pathname.startsWith(`${currentBase}/`);
      navigate(fullPath, { replace: !isPage });
    }
  }, [appView, selectedModule, attendancePage, profileEmployeeId, selectedDepartmentId, selectedBranchId, selectedBusinessUnitId, selectedDivisionId, selectedTeamId, isAuthRoute, startedAtRoot]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const derived = viewFromPath(location.pathname);
    if (derived === "module") {
      const moduleId = location.pathname.split("/").filter(Boolean)[0];
      if (moduleId && moduleId !== selectedModule) setSelectedModule(moduleId);
    }
    if (derived === "attendance") {
      const page = attendancePageFromPath(location.pathname);
      if (page !== attendancePage) setAttendancePage(page);
    }
    if (derived === "department-details") {
      const departmentId = decodeURIComponent(location.pathname.slice("/departments/".length));
      if (departmentId !== selectedDepartmentId) setSelectedDepartmentId(departmentId);
    }
    if (derived === "branch-details") {
      const branchId = decodeURIComponent(location.pathname.slice("/branches/".length));
      if (branchId !== selectedBranchId) setSelectedBranchId(branchId);
    }
    if (derived === "business-unit-details") {
      const businessUnitId = decodeURIComponent(location.pathname.slice("/business-units/".length));
      if (businessUnitId !== selectedBusinessUnitId) setSelectedBusinessUnitId(businessUnitId);
    }
    if (derived === "division-details") {
      const divisionId = decodeURIComponent(location.pathname.slice("/divisions/".length));
      if (divisionId !== selectedDivisionId) setSelectedDivisionId(divisionId);
    }
    if (derived === "team-details") {
      const teamId = decodeURIComponent(location.pathname.slice("/teams/".length));
      if (teamId !== selectedTeamId) setSelectedTeamId(teamId);
    }
    if (derived === "department-manage") setSelectedDepartmentId(manageRecordId(location.pathname, "departments"));
    if (derived === "branch-manage") setSelectedBranchId(manageRecordId(location.pathname, "branches"));
    if (derived === "volunteering-concept") {
      const page = volunteeringConceptPageFromPath(location.pathname);
      if (page !== volunteeringConceptPage) setVolunteeringConceptPage(page);
    }
    if (derived === "volunteering") {
      const page = volunteeringPageFromPath(location.pathname);
      if (page !== volunteeringPage) setVolunteeringPage(page);
    }
    if (derived === "learning-development-concept") {
      const page = ldConceptPageFromPath(location.pathname);
      if (page !== ldConceptPage) setLdConceptPage(page);
    }
    if (derived === "learning-development") {
      const page = ldPageFromPath(location.pathname);
      if (page !== ldPage) setLdPage(page);
    }
    if (derived === "lms-concept") {
      const page = lmsConceptPageFromPath(location.pathname);
      if (page !== lmsConceptPage) setLmsConceptPage(page);
    }
    if (derived === "lms") {
      const page = lmsPageFromPath(location.pathname);
      if (page !== lmsPage) setLmsPage(page);
    }
    if (derived === "enps-concept") {
      const page = enpsConceptPageFromPath(location.pathname);
      if (page !== enpsConceptPage) setEnpsConceptPage(page);
    }
    if (derived === "enps") {
      const page = enpsPageFromPath(location.pathname);
      if (page !== enpsPage) setEnpsPage(page);
    }
    if (derived === "confirmation-concept") {
      const page = confirmationConceptPageFromPath(location.pathname);
      if (page !== confirmationConceptPage) setConfirmationConceptPage(page);
    }
    if (derived === "confirmation") {
      const page = confirmationPageFromPath(location.pathname);
      if (page !== confirmationPage) setConfirmationPage(page);
    }
    if (derived === "events-concept") {
      const page = eventsConceptPageFromPath(location.pathname);
      if (page !== eventsConceptPage) setEventsConceptPage(page);
    }
    if (derived === "attendance-concept") {
      const page = conceptPageFromPath(location.pathname);
      if (page !== conceptPage) setConceptPage(page);
    }
    if (derived === "employee-profile" || derived === "employee-manage" || derived === "employee-salary" || derived === "employee-subpage") {
      const employeeId = Number(location.pathname.split("/")[2]);
      if (Number.isFinite(employeeId) && employeeId > 0 && employeeId !== profileEmployeeId) {
        setProfileEmployeeId(employeeId);
      }
    }
    if (derived !== appView) setAppView(derived);
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const isConstrained = viewMode !== "desktop";
  const frameWidth: Record<ViewMode, number | string> = { desktop: "100%", tablet: 768, mobile: 390 };
  const devBarOffset = env.isDev ? 48 : 0;

  const frameStyle: React.CSSProperties = {
    width: frameWidth[viewMode],
    // Never wider than 1440px; the parent centres it on larger screens.
    maxWidth: 1440,
    marginInline: "auto",
    boxSizing: "border-box",
    background: C.bg,
    borderRadius: isConstrained ? 16 : 0,
    boxShadow: isConstrained ? "0 12px 60px rgba(0,0,0,0.25)" : "none",
    height: isConstrained ? `calc(100vh - ${devBarOffset + 40}px)` : `calc(100vh - ${devBarOffset}px)`,
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
  };

  // OAuth callback — must be handled before auth gate so Supabase can exchange the code
  if (location.pathname === "/auth/callback") {
    return <AuthCallback />;
  }

  if (isInitializing && isAuthRoute) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'Poppins', sans-serif" }}>
        <div style={{ width: 36, height: 36, border: "4px solid #e0d9f5", borderTopColor: "#440F7C", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (isAuthRoute) {
    return (
      <>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
        <AuthFlow initialStep={authInitialStep} onComplete={(orgId, email) => { setActiveOrgId(orgId); setAuthInitialStep("login"); login(buildMockSession(orgId, email)); navigate("/dashboard"); }} />
        <Toaster position="bottom-right" richColors closeButton />
      </>
    );
  }

  return (
    <div className={`flex flex-col${isDark ? " dark" : ""}`} style={{ height: "100vh", background: "#ddd8e8", fontFamily: "'Poppins', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" }}>
      <style>{`
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${isDark ? "#4a3e6e" : "#c7c0e0"}; border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: ${isDark ? "#6b5a9e" : "#9d8fc4"}; }
        * { scrollbar-width: thin; scrollbar-color: ${isDark ? "#4a3e6e" : "#c7c0e0"} transparent; }
        .dark .bg-white { background: var(--c-white) !important; }
      `}</style>

      {/* ── Control Bar (dev-only) ──────────────────────────────────────────── */}
      {env.isDev && (
        <div className="flex items-center justify-between px-4 py-2 flex-shrink-0" style={{ background: C.tertiary900, borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.10)" : C.tertiary800}`, height: 48, gap: 12 }}>

          {/* Center label */}
          <div className="hidden md:block text-[10px] font-bold tracking-widest uppercase text-center flex-1" style={{ color: "rgba(255,255,255,0.18)" }}>
            NotchHR · Admin Workspace · {SCENARIO_META[scenario].label}
          </div>

          {/* Scenario switcher */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg flex-shrink-0" style={{ background: "rgba(255,255,255,0.06)" }}>
            {([1, 2, 3] as ScenarioId[]).map(s => {
              const m = SCENARIO_META[s];
              const active = scenario === s;
              return (
                <button key={s} onClick={() => setScenario(s)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all whitespace-nowrap"
                  style={{ background: active ? "rgba(255,255,255,0.12)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.4)" }}>
                  <span className="text-[9px] font-bold" style={{ color: active ? "#e040a0" : "rgba(255,255,255,0.3)" }}>S{s}</span>
                  <span className="hidden lg:inline">{m.label}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: m.tagBg, color: m.tagFg }}>{m.sub.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Viewport */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg flex-shrink-0" style={{ background: "rgba(255,255,255,0.06)" }}>
            {[{ id: "desktop" as ViewMode, icon: Monitor }, { id: "tablet" as ViewMode, icon: Tablet }, { id: "mobile" as ViewMode, icon: Smartphone }].map(v => (
              <button key={v.id} onClick={() => setViewMode(v.id)}
                className="flex items-center justify-center w-8 h-7 rounded-md transition-all"
                style={{ background: viewMode === v.id ? "rgba(255,255,255,0.14)" : "transparent", color: viewMode === v.id ? "#fff" : "rgba(255,255,255,0.4)" }}>
                <v.icon size={14} />
              </button>
            ))}
          </div>

        </div>
      )}

      {/* ── Preview Frame ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex justify-center items-start overflow-hidden" style={{ padding: isConstrained ? "20px 20px 0" : "0" }}>
        <div style={frameStyle} className={isDark ? "dark" : ""}>
          {/* Sidebar organisation switcher: the admin's organisations and the existing switch action (confirmation, then switch). */}
          <OrganisationSwitcherContext.Provider value={organisationSwitcher}>
          <DashboardHeader scenario={scenario} plan={plan} viewMode={viewMode} activeModule={appView === "employee" || appView === "all-employees" || appView === "employee-profile" || appView === "employee-manage" || appView === "employee-salary" || appView === "employee-subpage" || appView === "add-employee" || appView === "department" || appView === "department-details" || appView === "department-manage" || appView === "all-departments" || appView === "add-department" || appView === "branch" || appView === "branch-details" || appView === "branch-manage" || appView === "business-unit" || appView === "business-unit-details" || appView === "division" || appView === "division-details" || appView === "teams" || appView === "team-details" || appView === "bonuses" || appView === "deductions" || appView === "tax-reliefs" || appView === "benefits" || appView === "cadre" || appView === "transfer" ? "employee" : appView === "module" ? selectedModule : appView === "dashboard" ? "dashboard" : appView === "events" || appView === "events-concept" ? "events" : appView === "volunteering" || appView === "volunteering-concept" ? "volunteering" : appView === "confirmation-concept" ? "confirmation" : appView === "enps-concept" ? "enps" : appView === "learning-development" || appView === "learning-development-concept" ? "learning" : appView === "lms" || appView === "lms-concept" ? "elearning" : appView === "payroll-concept" ? "payroll" : appView === "disciplinary" || appView === "grievance-concept" ? "grievance" : appView} tourStep={tourStep} onTourStep={setTourStep} onTourComplete={completeTour} tourCompleted={tourCompleted} activeOrgId={activeOrgId} onLogout={() => { setAuthInitialStep("login"); logout(); setActiveOrgId("notchhr-000"); navigate("/auth/login"); }} onSwitchOrg={setPendingOrg} onStartTour={() => { setAppView("dashboard"); setTourStep(0); }} onPlanChange={setPlan} walletState={walletState} attendanceState={attendanceState} isDark={isDark} onToggleDark={() => setIsDark(d => !d)} onManageSub={() => setAppView("subscription")} onNavigate={mod => {
            if (mod === "employee") setAppView("employee");
            else if (mod === "dashboard") setAppView("dashboard");
            else if (mod === "events") setAppView("events");
            else if (mod === "volunteering") { setVolunteeringPage("dashboard"); setAppView("volunteering"); }
            else if (mod === "learning") { setLdPage("overview"); setAppView("learning-development"); }
            else if (mod === "payroll") setAppView("payroll");
            else if (mod === "grievance") setAppView("disciplinary");
            else if (mod === "elearning") { setLmsPage("dashboard"); setAppView("lms"); }
            else if (mod === "enps") { setEnpsPage("dashboard"); setAppView("enps"); }
            else if (mod === "confirmation") { setConfirmationPage("dashboard"); setAppView("confirmation"); }
            else if (mod === "attendance") {
              setAttendancePage("dashboard");
              setAppView("attendance");
            }
            else {
              setSelectedModule(mod);
              setAppView("module");
            }
          }} onOpenRewind={() => setRewindOpen(true)} onOpenIA={() => setAppView("ia")} onOpenIA1={() => setAppView("ia1")} onOpenIAActual={() => setAppView("ia-actual")} onOpenDocs={() => setAppView("docs")} onOpenSitemap2={() => setAppView("sitemap2")} />
          <main style={{ flex: 1, overflowY: "auto", overflowX: "hidden", background: C.bg }}>
            {appView === "grievance-concept" ? (
              <GrievanceConceptModule page={grievanceConceptPageFromPath(location.pathname)} onPageChange={sub => navigate(grievanceConceptPath(sub))} viewMode={viewMode} navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to="/grievance" moduleName="Grievance" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "disciplinary" ? (
              <DisciplinaryModule viewMode={viewMode} navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to="/grievance/concept" moduleName="Grievance" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "payroll-concept" ? (
              <PayrollConceptModule viewMode={viewMode} navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={payrollExistingPathFor(location.pathname)} moduleName="Payroll" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "payroll" ? (
              <PayrollModule viewMode={viewMode} navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={payrollConceptPathFor(location.pathname)} moduleName="Payroll" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "learning-development-concept" ? (
              <LdConceptModule page={ldConceptPage} onPageChange={page => navigate(`/learning-development/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={ldExistingPath(ldConceptPage)} moduleName="Learning & Development" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "learning-development" ? (
              <LdModule page={ldPage} onPageChange={page => navigate(page === "overview" ? "/learning-development" : `/learning-development/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={ldConceptPath(ldPage)} moduleName="Learning & Development" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "lms-concept" ? (
              <LmsConceptModule page={lmsConceptPage} onPageChange={page => navigate(`/lms/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={lmsExistingPath(lmsConceptPage)} moduleName="LMS" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "lms" ? (
              <LmsModule page={lmsPage} onPageChange={page => navigate(page === "dashboard" ? "/lms" : `/lms/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={lmsConceptPath(lmsPage)} moduleName="LMS" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "enps-concept" ? (
              <EnpsConceptModule page={enpsConceptPage} onPageChange={page => navigate(`/enps/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={enpsExistingPath(enpsConceptPage)} moduleName="ENPS" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "enps" ? (
              <EnpsModule page={enpsPage} onPageChange={page => navigate(page === "dashboard" ? "/enps" : `/enps/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={enpsConceptPath(enpsPage)} moduleName="ENPS" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "confirmation-concept" ? (
              <ConfirmationConceptModule page={confirmationConceptPage} onPageChange={page => navigate(`/confirmation/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={confirmationExistingPath(confirmationConceptPage)} moduleName="Confirmation" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "confirmation" ? (
              <ConfirmationModule page={confirmationPage} onPageChange={page => navigate(page === "dashboard" ? "/confirmation" : `/confirmation/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={confirmationConceptPath(confirmationPage)} moduleName="Confirmation" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "volunteering-concept" ? (
              <VolunteeringConceptModule page={volunteeringConceptPage} onPageChange={page => navigate(`/volunteering/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={volunteeringExistingPath(volunteeringConceptPage)} moduleName="Volunteering" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "volunteering" ? (
              <VolunteeringModule page={volunteeringPage} onPageChange={page => navigate(page === "dashboard" ? "/volunteering" : `/volunteering/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={volunteeringConceptPath(volunteeringPage)} moduleName="Volunteering" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "events-concept" ? (
              <EventsConceptModule page={eventsConceptPage} onPageChange={page => navigate(`/events/concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={eventsExistingPath(eventsConceptPage)} moduleName="Events" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "events" ? (
              <EventsModule viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={eventsConceptPath()} moduleName="Events" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "attendance-concept" ? (
              <ConceptModule page={conceptPage} onPageChange={page => navigate(`/attendance-concept/${page}`)} viewMode={viewMode}
                navigationPreference={employeeNavigation} organisationBranches={branches.map(branch => branch.name)}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="concept" to={attendanceExistingPath(conceptPage)} moduleName="Attendance" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>} />
            ) : appView === "sitemap2" ? (
              <Sitemap2Page onBack={() => setAppView("dashboard")} />
            ) : appView === "docs" ? (
              <DocsPage onBack={() => setAppView("dashboard")} />
            ) : appView === "ia-actual" ? (
              <IAActualPage onBack={() => setAppView("dashboard")} />
            ) : appView === "ia1" ? (
              <IA1Page onBack={() => setAppView("dashboard")} />
            ) : appView === "ia" ? (
              <IAPage onBack={() => setAppView("dashboard")} />
            ) : appView === "subscription" ? (
              <ManageSubscriptionPage currentPlan={plan} onPlanChange={setPlan} onBack={() => setAppView("dashboard")} />
            ) : appView === "attendance" ? (
              <AttendanceModule
                page={attendancePage}
                onPageChange={page => setAttendancePage(page)}
                viewMode={viewMode}
                navigationPreference={employeeNavigation}
                navigationControl={<ModuleHeaderControls experience={<ExperienceSwitchLink current="existing" to={attendanceConceptPath(attendancePage)} moduleName="Attendance" compact={viewMode === "mobile"} />}><EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} /></ModuleHeaderControls>}
                organisationBranches={branches.map(branch => branch.name)}
              />
            ) : appView === "module" ? (
              <div className="h-full overflow-y-auto p-5" style={{ background: C.bg }}>
                <div className="mx-auto max-w-[1440px] rounded-2xl border border-border p-6" style={{ background: C.white }}>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const ModuleIcon = MODULE_DISPLAY[selectedModule]?.icon ?? LayoutGrid;
                      return <div className="flex size-11 items-center justify-center rounded-xl" style={{ background: MODULE_DISPLAY[selectedModule]?.iconBg ?? C.tertiary100 }}><ModuleIcon size={20} style={{ color: MODULE_DISPLAY[selectedModule]?.iconFg ?? C.tertiary400 }} /></div>;
                    })()}
                    <div>
                      <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{MODULE_DISPLAY[selectedModule]?.label ?? "Module"}</div>
                      <div className="mt-1 text-[11px]" style={{ color: C.tertiary400 }}>Your subscribed {MODULE_DISPLAY[selectedModule]?.label ?? "module"} workspace.</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : appView === "all-employees" || appView === "employee-profile" || appView === "employee-manage" || appView === "employee-salary" || appView === "employee-subpage" || appView === "add-employee" || appView === "department" || appView === "department-details" || appView === "department-manage" || appView === "all-departments" || appView === "add-department" || appView === "branch" || appView === "branch-details" || appView === "branch-manage" || appView === "business-unit" || appView === "business-unit-details" || appView === "division" || appView === "division-details" || appView === "teams" || appView === "team-details" || appView === "bonuses" || appView === "deductions" || appView === "tax-reliefs" || appView === "benefits" || appView === "cadre" || appView === "transfer" || appView === "employee" ? (
              <EmployeeNavigationShell
                preference={employeeNavigation}
                activeItem={appView === "employee" ? "dashboard" : appView === "add-employee" ? "add-employee" : appView === "department" || appView === "department-details" || appView === "department-manage" || appView === "all-departments" || appView === "add-department" ? "department" : appView === "branch" || appView === "branch-details" || appView === "branch-manage" ? "branch" : appView === "business-unit" || appView === "business-unit-details" ? "business-unit" : appView === "division" || appView === "division-details" ? "division" : appView === "teams" || appView === "team-details" ? "setup-teams" : appView === "bonuses" ? "bonuses" : appView === "deductions" ? "deductions" : appView === "tax-reliefs" ? "tax-reliefs" : appView === "benefits" ? "benefits" : appView === "cadre" ? "cadre" : appView === "transfer" ? "transfer" : "all-employees"}
                viewMode={viewMode}
                onNavigate={navigateEmployeeItem}
              >
                {appView === "all-employees" ? (
                  <AllEmployeesPage
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="all-employees" onNavigate={navigateEmployeeItem} /> : null}
                    onBack={() => setAppView("employee")}
                    onViewProfile={openEmployeeProfile}
                    onAddEmployee={() => {
                      setBulkEmployeeUploadMode(false);
                      setAppView("add-employee");
                    }}
                    onManageEmployee={id => openManagePage(`/all-employees/${id}/manage`)}
                    departments={departments}
                    onAssignDepartment={(employeeIds, departmentId) => setDepartments(current => assignEmployeesToDepartment(current, employeeIds, departmentId))}
                  />
                ) : appView === "employee-profile" || appView === "employee-manage" || appView === "employee-salary" || appView === "employee-subpage" ? (
                  <EmployeeProfilePage
                    key={profileEmployeeId}
                    managing={appView === "employee-manage"}
                    settingUpSalary={appView === "employee-salary"}
                    subpage={appView === "employee-subpage" ? profileSubpageFromPath(location.pathname) ?? undefined : undefined}
                    onOpenSubpage={page => openManagePage(`/all-employees/${profileEmployeeId}/${PROFILE_SUBPAGE_PATHS[page]}`)}
                    onEmployeeHome={() => navigate("/employee")}
                    onProfilePage={() => navigate(`/all-employees/${profileEmployeeId}`)}
                    onSetupSalary={() => openManagePage(`/all-employees/${profileEmployeeId}/setup-salary`)}
                    onAllEmployees={() => navigate("/all-employees")}
                    manageFocus={appView === "employee-manage" && location.state?.focus === "license" ? "license" : undefined}
                    onManage={focus => openManagePage(`/all-employees/${profileEmployeeId}/manage`, focus)}
                    onCloseManage={() => closeManagePage(`/all-employees/${profileEmployeeId}`)}
                    viewMode={viewMode}
                    employeeId={profileEmployeeId}
                    onViewEmployee={openEmployeeProfile}
                    branches={branches}
                    divisions={divisions}
                    businessUnits={businessUnits}
                    departments={departments}
                    teams={teams}
                    cadres={cadres}
                    onAssignStructures={(employeeId, ids) => {
                      if (ids.department) setDepartments(current => assignEmployeesToDepartment(current, [employeeId], ids.department!));
                      // An employee can belong to several teams: only the edited team membership changes.
                      if (ids.team) setTeams(current => replaceTeamMembership(current, employeeId, ids.team!.from, ids.team!.to));
                      if (ids.branch) setBranches(current => moveEmployeeTo(current, employeeId, ids.branch!));
                      if (ids.division) setDivisions(current => moveEmployeeTo(current, employeeId, ids.division!));
                      if (ids.businessUnit) setBusinessUnits(current => moveEmployeeTo(current, employeeId, ids.businessUnit!));
                    }}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="all-employees" onNavigate={navigateEmployeeItem} /> : null}
                    onBack={closeEmployeeProfile}
                  />
                ) : appView === "add-employee" ? (
                  <AddEmployeePage
                    branches={branches}
                    divisions={divisions}
                    businessUnits={businessUnits}
                    departments={departments}
                    teams={teams}
                    cadres={cadres}
                    bulkUploadMode={bulkEmployeeUploadMode}
                    onCancel={() => setAppView(bulkEmployeeUploadMode ? "employee" : "all-employees")}
                    onComplete={() => setAppView("all-employees")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="add-employee" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "department" ? (
                  <DepartmentPage
                    departments={departments}
                    onChange={setDepartments}
                    onViewDepartment={departmentId => {
                      setSelectedDepartmentId(departmentId);
                      setAppView("department-details");
                    }}
                    onAddDepartment={() => openAddDepartment("department")}
                    onViewAll={() => setAppView("all-departments")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="department" onNavigate={navigateEmployeeItem} /> : null}
                    onBack={() => setAppView("employee")}
                  />
                ) : appView === "department-details" ? (
                  <DepartmentDetailsPage
                    departmentId={selectedDepartmentId}
                    departments={departments}
                    onChange={setDepartments}
                    onBack={() => setAppView("department")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="department" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                    onManageEmployees={() => openManagePage(`/departments/${encodeURIComponent(selectedDepartmentId)}/manage-employees`)}
                  />
                ) : appView === "department-manage" ? (
                  <DepartmentManageEmployeesPage
                    departmentId={selectedDepartmentId}
                    departments={departments}
                    onChange={setDepartments}
                    onBack={() => closeManagePage(`/departments/${encodeURIComponent(selectedDepartmentId)}`)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="department" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "all-departments" ? (
                  <AllDepartmentsPage
                    departments={departments}
                    onAddDepartment={() => openAddDepartment("all-departments")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="department" onNavigate={navigateEmployeeItem} /> : null}
                    onBack={() => setAppView("department")}
                  />
                ) : appView === "add-department" ? (
                  <AddDepartmentPage
                    departments={departments}
                    onCreate={department => {
                      addDepartment(department);
                      setAppView(addDepartmentReturnView);
                    }}
                    onCancel={() => setAppView(addDepartmentReturnView)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="department" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                  />
                ) : appView === "branch" ? (
                  <BranchPage
                    branches={branches}
                    onChange={setBranches}
                    openCreateOnMount={pendingEmployeeCreate === "branch"}
                    onInitialCreateHandled={() => setPendingEmployeeCreate(null)}
                    onViewBranch={branchId => {
                      setSelectedBranchId(branchId);
                      setAppView("branch-details");
                    }}
                    onBack={() => setAppView("employee")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="branch" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "branch-details" ? (
                  <BranchDetailsPage
                    branchId={selectedBranchId}
                    branches={branches}
                    onChange={setBranches}
                    onBack={() => setAppView("branch")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="branch" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                    onManageEmployees={() => openManagePage(`/branches/${encodeURIComponent(selectedBranchId)}/manage-employees`)}
                  />
                ) : appView === "branch-manage" ? (
                  <BranchManageEmployeesPage
                    branchId={selectedBranchId}
                    branches={branches}
                    onChange={setBranches}
                    onBack={() => closeManagePage(`/branches/${encodeURIComponent(selectedBranchId)}`)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="branch" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "business-unit" ? (
                  <BusinessUnitPage
                    businessUnits={businessUnits}
                    onChange={setBusinessUnits}
                    openCreateOnMount={pendingEmployeeCreate === "business-unit"}
                    onInitialCreateHandled={() => setPendingEmployeeCreate(null)}
                    onViewBusinessUnit={businessUnitId => {
                      setSelectedBusinessUnitId(businessUnitId);
                      setAppView("business-unit-details");
                    }}
                    onBack={() => setAppView("employee")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="business-unit" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "business-unit-details" ? (
                  <BusinessUnitDetailsPage
                    businessUnitId={selectedBusinessUnitId}
                    businessUnits={businessUnits}
                    onChange={setBusinessUnits}
                    onBack={() => setAppView("business-unit")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="business-unit" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                  />
                ) : appView === "division" ? (
                  <DivisionPage
                    divisions={divisions}
                    onChange={setDivisions}
                    onViewDivision={divisionId => {
                      setSelectedDivisionId(divisionId);
                      setAppView("division-details");
                    }}
                    onBack={() => setAppView("employee")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="division" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "division-details" ? (
                  <DivisionDetailsPage
                    divisionId={selectedDivisionId}
                    divisions={divisions}
                    onChange={setDivisions}
                    onBack={() => setAppView("division")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="division" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                  />
                ) : appView === "teams" ? (
                  <TeamPage
                    teams={teams}
                    onChange={setTeams}
                    onViewTeam={teamId => {
                      setSelectedTeamId(teamId);
                      setAppView("team-details");
                    }}
                    onBack={() => setAppView("employee")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="setup-teams" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "team-details" ? (
                  <TeamDetailsPage
                    teamId={selectedTeamId}
                    teams={teams}
                    onChange={setTeams}
                    onBack={() => setAppView("teams")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="setup-teams" onNavigate={navigateEmployeeItem} /> : null}
                    onViewEmployee={openEmployeeProfile}
                  />
                ) : appView === "bonuses" ? (
                  <BonusesPage
                    onViewEmployee={openEmployeeProfile}
                    onBack={() => setAppView("employee")}
                    openUploadOnMount={pendingSpreadsheetUpload === "bonuses"}
                    onInitialUploadHandled={() => setPendingSpreadsheetUpload(null)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="bonuses" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "deductions" ? (
                  <DeductionsPage
                    onViewEmployee={openEmployeeProfile}
                    onBack={() => setAppView("employee")}
                    openUploadOnMount={pendingSpreadsheetUpload === "deductions"}
                    onInitialUploadHandled={() => setPendingSpreadsheetUpload(null)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="deductions" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "tax-reliefs" ? (
                  <TaxReliefsPage
                    onViewEmployee={openEmployeeProfile}
                    onBack={() => setAppView("employee")}
                    openUploadOnMount={pendingSpreadsheetUpload === "tax-relief"}
                    onInitialUploadHandled={() => setPendingSpreadsheetUpload(null)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="tax-reliefs" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "benefits" ? (
                  <BenefitsPage
                    onViewEmployee={openEmployeeProfile}
                    onBack={() => setAppView("employee")}
                    openUploadOnMount={pendingSpreadsheetUpload === "benefits"}
                    onInitialUploadHandled={() => setPendingSpreadsheetUpload(null)}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="benefits" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "cadre" ? (
                  <CadrePage
                    cadres={cadres}
                    onChange={setCadres}
                    onBack={() => setAppView("employee")}
                    onViewEmployee={openEmployeeProfile}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="cadre" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : appView === "transfer" ? (
                  <EmployeeTransferPage
                    onViewEmployee={openEmployeeProfile}
                    branches={branches}
                    departments={departments}
                    onBack={() => setAppView("employee")}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="transfer" onNavigate={navigateEmployeeItem} /> : null}
                  />
                ) : (
                  <EmployeeModulePage
                    onViewEmployee={openEmployeeProfile}
                    onNavigate={navigateEmployeeItem}
                    viewMode={viewMode}
                    navigationControl={<EmployeeNavigationStyleControl value={employeeNavigation} onChange={updateEmployeeNavigation} compact={viewMode === "mobile"} />}
                    horizontalNavigation={employeeNavigation === "horizontal" ? <EmployeeHorizontalNavigation activeItem="dashboard" onNavigate={navigateEmployeeItem} /> : null}
                    onBack={() => setAppView("dashboard")}
                    onQuickAction={action => {
                      if (action === "add-employee") {
                        setBulkEmployeeUploadMode(false);
                        setAppView("add-employee");
                      } else if (action === "bulk-employees-upload") {
                        setBulkEmployeeUploadMode(true);
                        setAppView("add-employee");
                      } else if (action === "add-department") {
                        openAddDepartment("department");
                      } else if (action === "add-branch") {
                        setPendingEmployeeCreate("branch");
                        setAppView("branch");
                      } else if (action === "add-business-unit") {
                        setPendingEmployeeCreate("business-unit");
                        setAppView("business-unit");
                      } else if (action === "upload-bonuses") {
                        setPendingSpreadsheetUpload("bonuses");
                        setAppView("bonuses");
                      } else if (action === "upload-deductions") {
                        setPendingSpreadsheetUpload("deductions");
                        setAppView("deductions");
                      } else if (action === "upload-tax-relief") {
                        setPendingSpreadsheetUpload("tax-relief");
                        setAppView("tax-reliefs");
                      } else if (action === "upload-benefits") {
                        setPendingSpreadsheetUpload("benefits");
                        setAppView("benefits");
                      }
                    }}
                  />
                )}
              </EmployeeNavigationShell>
            ) : (
              <Dashboard onOpen={target => {
                if (target === "add-employee" || target === "bulk-upload") {
                  setBulkEmployeeUploadMode(target === "bulk-upload");
                  setAppView("add-employee");
                } else if (target === "add-department") openAddDepartment("department");
                else if (target === "transfers") setAppView("transfer");
                else setAppView("all-employees");
              }} scenario={scenario} plan={plan} viewMode={viewMode} tourEditMode={tourStep === 3} onScenarioChange={setScenario} walletState={walletState} walletProgress={walletProgress} generatedWallets={generatedWallets} walletGenerating={walletGenerating} lastUsedWalletId={lastUsedWalletId} onGenerateWallet={generateWallet} onWalletUsed={setLastUsedWalletId} attendanceState={attendanceState} setAttendanceState={setAttendanceState} isDark={isDark} />
            )}
          </main>
          </OrganisationSwitcherContext.Provider>
        </div>
      </div>
      {pendingOrg && (
        <OrganizationSwitchModal
          currentOrg={ORG_ACCOUNTS.find(org => org.id === activeOrgId) ?? ORG_ACCOUNTS[0]}
          nextOrg={pendingOrg}
          onCancel={() => setPendingOrg(null)}
          onConfirm={() => {
            setActiveOrgId(pendingOrg.id);
            const sessionEmail = session?.user.email ?? "admin@notchhr.io";
            saveLastUsedOrganisation(sessionEmail, pendingOrg.id);
            login(buildMockSession(pendingOrg.id, sessionEmail));
            toast(`Switched to ${pendingOrg.name}`, { duration: 1800 });
            setPendingOrg(null);
          }}
        />
      )}
      <NotchHRRewind isDark={isDark} externalOpen={rewindOpen} onExternalClose={() => setRewindOpen(false)} />
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </BrowserRouter>
  );
}
