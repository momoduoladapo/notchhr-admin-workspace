import { useState } from "react";
import { BackButton } from "./components/BackButton";
import {
  Award, Check, ChevronLeft, ChevronRight, CreditCard, DollarSign,
  Download, Home, Plus, Receipt, Sparkles, Users,
} from "lucide-react";
import { toast } from "./lib/toast";
import { C, S, type PlanId } from "./tokens";
import { SUBSCRIPTION_PLANS, MODULE_DISPLAY } from "./data";

// ─── Data ─────────────────────────────────────────────────────────────────────
export const SUB_PRICING: Record<PlanId, number> = { basic: 2500, standard: 4500, premium: 7500 };
export const SUB_TIER: Record<PlanId, { primary: string; soft: string; medium: string; label: string }> = {
  basic:    { primary: S.success, soft: S.success50, medium: S.success100, label: "Basic"    },
  standard: { primary: S.info,    soft: S.info50,    medium: S.info100,    label: "Standard" },
  premium:  { primary: C.purple,  soft: C.purple100, medium: C.purple200,  label: "Premium"  },
};

const FEATURE_MATRIX = [
  { category: "Core HR", items: [
    { name: "Employee Management", basic: true,  standard: true,  premium: true  },
    { name: "Announcements",       basic: true,  standard: true,  premium: true  },
    { name: "Approvals",           basic: true,  standard: true,  premium: true  },
    { name: "Requisitions",        basic: true,  standard: true,  premium: true  },
    { name: "Meetings",            basic: true,  standard: true,  premium: true  },
  ]},
  { category: "Workforce Management", items: [
    { name: "Attendance Tracking", basic: true,  standard: true,  premium: true  },
    { name: "Payroll",             basic: true,  standard: true,  premium: true  },
    { name: "Leave Management",    basic: false, standard: true,  premium: true  },
    { name: "Events",              basic: false, standard: true,  premium: true  },
  ]},
  { category: "People Operations", items: [
    { name: "Grievance Handling",  basic: false, standard: true,  premium: true  },
    { name: "Confirmation",        basic: false, standard: true,  premium: true  },
    { name: "Exit Management",     basic: false, standard: true,  premium: true  },
    { name: "Promotions",          basic: false, standard: true,  premium: true  },
    { name: "Documents",           basic: false, standard: true,  premium: true  },
  ]},
  { category: "Growth & Talent", items: [
    { name: "Performance Reviews", basic: false, standard: false, premium: true  },
    { name: "Learning & Dev",      basic: false, standard: false, premium: true  },
    { name: "e-Learning",          basic: false, standard: false, premium: true  },
    { name: "Talent Management",   basic: false, standard: false, premium: true  },
    { name: "Safety & Risk",       basic: false, standard: false, premium: true  },
    { name: "e-NPS Surveys",       basic: false, standard: false, premium: true  },
    { name: "Volunteering",        basic: false, standard: false, premium: true  },
  ]},
];

const MOCK_INVOICES = [
  { id: "INV-2025-089", date: "Sep 1, 2025", amount: 2224000 },
  { id: "INV-2025-060", date: "Aug 1, 2025", amount: 2180500 },
  { id: "INV-2025-031", date: "Jul 1, 2025", amount: 2095000 },
  { id: "INV-2025-002", date: "Jun 1, 2025", amount: 1980000 },
  { id: "INV-2024-360", date: "May 1, 2025", amount: 1920000 },
];

// ─── Page Component ───────────────────────────────────────────────────────────
export function ManageSubscriptionPage({ onBack, currentPlan, onPlanChange }: {
  onBack: () => void;
  currentPlan: PlanId;
  onPlanChange?: (p: PlanId) => void;
}) {
  const [tab, setTab] = useState<"overview" | "compare" | "billing">("overview");
  const totalMonthly = SUBSCRIPTION_PLANS.reduce((s, p) => s + p.employeeUsed * SUB_PRICING[p.planId], 0);
  // Seats come from the sample plan data: licences aren't linked to employee records yet, so this is not a headcount.
  const totalSeats = SUBSCRIPTION_PLANS.reduce((s, p) => s + p.employeeUsed, 0);
  const fmt = (n: number) => `₦${n.toLocaleString()}`;

  return (
    <div className="flex flex-col min-h-full" style={{ background: "var(--c-bg)" }}>

      {/* ── Page Header ── */}
      <div className="flex-shrink-0 px-8 pt-6 pb-0" style={{ background: "var(--c-white)", borderBottom: "1px solid var(--c-border-solid)" }}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 mb-3">
          <BackButton showLabel className="mr-1" />
          <button onClick={onBack} className="flex items-center gap-1 text-[11px] font-medium transition-colors hover:opacity-70" style={{ color: C.tertiary400 }}>
            <Home size={12} />
            Dashboard
          </button>
          <ChevronRight size={10} style={{ color: C.tertiary300 }} />
          <span className="text-[11px] font-semibold" style={{ color: C.tertiary }}>Manage Subscription</span>
        </div>

        {/* Title row */}
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <button onClick={onBack}
              className="w-8 h-8 rounded-xl flex items-center justify-center border border-border transition-colors hover:bg-muted flex-shrink-0"
              style={{ color: C.tertiary }}>
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple }}>
                <Receipt size={16} style={{ color: "white" }} />
              </div>
              <div>
                <div className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>Manage Subscription</div>
                <div className="text-[11px]" style={{ color: C.tertiary400 }}>
                  {SUBSCRIPTION_PLANS.length} active plans · {totalSeats.toLocaleString()} seats · {fmt(totalMonthly)}/mo
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center p-0.5 rounded-xl border border-border gap-0.5" style={{ background: "var(--c-bg)" }}>
            {([
              ["overview", "Overview"],
              ["compare",  "Compare Plans"],
              ["billing",  "Billing"],
            ] as [typeof tab, string][]).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)}
                className="px-4 py-2 rounded-[10px] text-[12px] font-semibold transition-all"
                style={{
                  background: tab === id ? "var(--c-white)" : "transparent",
                  color: tab === id ? C.purple : C.tertiary400,
                  boxShadow: tab === id ? "0 1px 4px rgba(68,15,124,0.12)" : "none",
                }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Page Body ── */}
      <div className="flex-1 p-8">

        {/* ═══ OVERVIEW TAB ═══ */}
        {tab === "overview" && (
          <div className="flex flex-col gap-6">
            {/* Summary stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Monthly Spend", value: fmt(totalMonthly), sub: "across all active plans",    icon: DollarSign, color: C.purple,  bg: C.purple100 },
                { label: "Seats Used",          value: totalSeats.toLocaleString(), sub: "across all plans", icon: Users,  color: S.info,   bg: S.info50    },
                { label: "Active Plans",         value: String(SUBSCRIPTION_PLANS.length), sub: "running simultaneously", icon: Sparkles, color: S.success, bg: S.success50 },
              ].map(s => (
                <div key={s.label} className="rounded-2xl border border-border p-5 flex items-center gap-4" style={{ background: "var(--c-white)" }}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                    <s.icon size={20} style={{ color: s.color }} />
                  </div>
                  <div>
                    <div className="text-[11px] mb-0.5" style={{ color: C.tertiary400 }}>{s.label}</div>
                    <div className="text-[22px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{s.value}</div>
                    <div className="text-[10px]" style={{ color: C.tertiary400 }}>{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Plan cards */}
            <div className="grid grid-cols-3 gap-5">
              {SUBSCRIPTION_PLANS.map(sub => {
                const tier = SUB_TIER[sub.planId];
                const pct = Math.round((sub.employeeUsed / sub.employeeLimit) * 100);
                const monthly = sub.employeeUsed * SUB_PRICING[sub.planId];
                const isPremium = sub.planId === "premium";
                const isCurrent = sub.planId === currentPlan;

                return (
                  <div key={sub.planId} className="rounded-2xl border overflow-hidden flex flex-col"
                    style={{ borderColor: tier.medium, background: "var(--c-white)" }}>

                    {/* Top accent */}
                    <div className="p-5" style={{ background: tier.soft, borderBottom: `1px solid ${tier.medium}` }}>
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: tier.primary }}>
                            <Award size={19} style={{ color: "white" }} />
                          </div>
                          <div>
                            <div className="text-[9px] font-bold uppercase tracking-wider mb-0.5" style={{ color: tier.primary }}>{tier.label} Plan</div>
                            <div className="text-[14px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{sub.label}</div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <span className="text-[9px] font-bold px-2.5 py-1 rounded-full" style={{ background: tier.primary, color: "white" }}>ACTIVE</span>
                          {isCurrent && (
                            <span className="text-[9px] font-semibold px-2.5 py-1 rounded-full" style={{ background: "var(--c-white)", color: C.tertiary400, border: `1px solid ${tier.medium}` }}>
                              Dashboard
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[26px] font-bold" style={{ color: C.tertiary800 }}>{fmt(monthly)}</span>
                        <span className="text-[11px]" style={{ color: C.tertiary400 }}>/month</span>
                      </div>
                      <div className="text-[10px] mt-0.5" style={{ color: C.tertiary400 }}>
                        {fmt(SUB_PRICING[sub.planId])} per seat × {sub.employeeUsed} seats
                      </div>
                    </div>

                    {/* Body */}
                    <div className="p-5 flex flex-col gap-4 flex-1">
                      {/* Employee usage */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-semibold" style={{ color: C.tertiary }}>Seats Used</span>
                          <span className="text-[11px] font-bold" style={{ color: pct > 85 ? S.warning : C.tertiary800 }}>
                            {sub.employeeUsed} / {sub.employeeLimit}
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: tier.soft }}>
                          <div className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, background: pct > 85 ? S.warning : tier.primary }} />
                        </div>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[10px]" style={{ color: C.tertiary400 }}>{pct}% used</span>
                          <span className="text-[10px]" style={{ color: pct > 85 ? S.warning : C.tertiary400 }}>
                            {sub.employeeLimit - sub.employeeUsed} seats remaining
                          </span>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl p-3 border border-border" style={{ background: "var(--c-bg)" }}>
                          <div className="text-[10px] mb-0.5" style={{ color: C.tertiary400 }}>Modules</div>
                          <div className="text-[18px] font-bold" style={{ color: C.tertiary800 }}>{sub.subscribedModuleIds.length}</div>
                        </div>
                        <div className="rounded-xl p-3 border border-border" style={{ background: "var(--c-bg)" }}>
                          <div className="text-[10px] mb-0.5" style={{ color: C.tertiary400 }}>Renews</div>
                          <div className="text-[11px] font-bold leading-snug" style={{ color: C.tertiary800 }}>{sub.renewalDate}</div>
                        </div>
                      </div>

                      {/* Module icons */}
                      <div>
                        <div className="text-[10px] font-semibold mb-2 uppercase tracking-wide" style={{ color: C.tertiary400 }}>Included Modules</div>
                        <div className="flex flex-wrap gap-2">
                          {sub.subscribedModuleIds.slice(0, 10).map(id => {
                            const mod = MODULE_DISPLAY[id];
                            if (!mod) return null;
                            return (
                              <div key={id} className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                style={{ background: mod.iconBg }} title={mod.label}>
                                <mod.icon size={14} style={{ color: mod.iconFg }} />
                              </div>
                            );
                          })}
                          {sub.subscribedModuleIds.length > 10 && (
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border border-border" style={{ background: "var(--c-bg)" }}>
                              <span className="text-[9px] font-bold" style={{ color: C.tertiary400 }}>+{sub.subscribedModuleIds.length - 10}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 mt-auto pt-2">
                        <div className="grid grid-cols-2 gap-2">
                          <button className="py-2.5 rounded-xl text-[11px] font-semibold border border-border transition-colors hover:bg-muted"
                            style={{ color: C.tertiary }}
                            onClick={() => toast(`Managing employees for ${sub.label}`, { duration: 1500 })}>
                            Employees
                          </button>
                          <button className="py-2.5 rounded-xl text-[11px] font-semibold border border-border transition-colors hover:bg-muted"
                            style={{ color: C.tertiary }}
                            onClick={() => toast(`Managing modules for ${sub.label}`, { duration: 1500 })}>
                            Modules
                          </button>
                        </div>
                        {isPremium ? (
                          <button className="w-full py-2.5 rounded-xl text-[11px] font-semibold border border-border transition-colors hover:bg-muted"
                            style={{ color: C.tertiary400 }}
                            onClick={() => toast("Contact sales to customise this plan", { duration: 1500 })}>
                            Contact Sales
                          </button>
                        ) : (
                          <button className="w-full py-2.5 rounded-xl text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                            style={{ background: tier.primary }}
                            onClick={() => {
                              const next: PlanId = sub.planId === "basic" ? "standard" : "premium";
                              onPlanChange?.(next);
                              toast(`Buying ${SUB_TIER[next].label} plan…`, { duration: 1800 });
                            }}>
                            Buy {sub.planId === "basic" ? "Standard" : "Premium"} Plan
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add plan */}
            <button className="w-full py-4 rounded-2xl border-2 border-dashed border-border flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors hover:bg-muted"
              style={{ color: C.tertiary400, background: "var(--c-white)" }}
              onClick={() => toast("Starting new plan subscription…", { duration: 1500 })}>
              <Plus size={18} />
              Buy Another Plan
            </button>
          </div>
        )}

        {/* ═══ COMPARE PLANS TAB ═══ */}
        {tab === "compare" && (
          <div className="rounded-2xl border border-border overflow-hidden" style={{ background: "var(--c-white)" }}>
            <div className="grid" style={{ gridTemplateColumns: "240px 1fr 1fr 1fr" }}>
              {/* Header: feature label column */}
              <div className="p-6 border-b border-r border-border flex items-end" style={{ borderColor: "var(--c-border-solid)" }}>
                <div>
                  <div className="text-[13px] font-bold mb-1" style={{ color: C.tertiary800 }}>Features</div>
                  <div className="text-[10px]" style={{ color: C.tertiary400 }}>Compare across all tiers</div>
                </div>
              </div>

              {/* Header: plan columns */}
              {(["basic", "standard", "premium"] as PlanId[]).map((planId, ci) => {
                const tier = SUB_TIER[planId];
                const sub = SUBSCRIPTION_PLANS.find(s => s.planId === planId);
                const isCurrent = planId === currentPlan;
                return (
                  <div key={planId} className="p-6 border-b border-border text-center flex flex-col items-center gap-3"
                    style={{
                      background: isCurrent ? tier.soft : "var(--c-white)",
                      borderRight: ci < 2 ? "1px solid var(--c-border-solid)" : "none",
                    }}>
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: tier.primary }}>
                      <Award size={20} style={{ color: "white" }} />
                    </div>
                    <div>
                      <div className="text-[15px] font-bold" style={{ color: C.tertiary800 }}>{tier.label}</div>
                      <div className="text-[14px] font-bold mt-0.5" style={{ color: tier.primary }}>{fmt(SUB_PRICING[planId])}</div>
                      <div className="text-[10px]" style={{ color: C.tertiary400 }}>per seat / month</div>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 w-full">
                      {sub && (
                        <span className="text-[10px] font-bold px-3 py-1.5 rounded-full w-full text-center" style={{ background: tier.primary, color: "white" }}>
                          ACTIVE — {sub.employeeUsed} seats
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-[10px] font-semibold px-3 py-1.5 rounded-full w-full text-center" style={{ background: tier.medium, color: tier.primary }}>
                          Current Dashboard View
                        </span>
                      )}
                      {!sub && (
                        <button className="w-full py-2 rounded-xl text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                          style={{ background: tier.primary }}
                          onClick={() => { onPlanChange?.(planId); toast(`Buying ${tier.label} plan…`, { duration: 1500 }); }}>
                          Buy Plan
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Feature rows */}
              {FEATURE_MATRIX.map((group, gi) => (
                <CompareGroup key={gi} group={group} gi={gi} currentPlan={currentPlan} />
              ))}
            </div>
          </div>
        )}

        {/* ═══ BILLING TAB ═══ */}
        {tab === "billing" && (
          <div className="flex flex-col gap-5">
            {/* Hero */}
            <div className="rounded-2xl p-6 flex items-center gap-6 border border-border" style={{ background: "var(--c-white)" }}>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: C.purple }}>
                <DollarSign size={28} style={{ color: "white" }} />
              </div>
              <div className="flex-1">
                <div className="text-[12px] font-semibold mb-1" style={{ color: C.tertiary400 }}>Total Monthly Spend</div>
                <div className="text-[36px] font-bold leading-none mb-1.5" style={{ color: C.tertiary800 }}>{fmt(totalMonthly)}</div>
                <div className="text-[11px]" style={{ color: C.tertiary400 }}>
                  Across {SUBSCRIPTION_PLANS.length} plans · {totalSeats.toLocaleString()} seats · Next billing Sep 30, 2025
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <span className="text-[10px] font-bold px-3 py-1.5 rounded-full" style={{ background: S.success50, color: S.success }}>All Paid</span>
                <div className="text-[11px] font-semibold" style={{ color: C.tertiary400 }}>Annual saving</div>
                <div className="text-[16px] font-bold" style={{ color: S.success }}>₦2,668,800</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              {/* Plan breakdown */}
              <div className="rounded-2xl border border-border overflow-hidden" style={{ background: "var(--c-white)" }}>
                <div className="px-5 py-4 border-b border-border" style={{ background: "var(--c-bg)" }}>
                  <span className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Plan Breakdown</span>
                </div>
                <div className="flex flex-col divide-y divide-border">
                  {SUBSCRIPTION_PLANS.map(sub => {
                    const tier = SUB_TIER[sub.planId];
                    const monthly = sub.employeeUsed * SUB_PRICING[sub.planId];
                    const sharePct = Math.round((monthly / totalMonthly) * 100);
                    return (
                      <div key={sub.planId} className="flex items-center gap-4 px-5 py-4">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: tier.primary }}>
                          <Award size={16} style={{ color: "white" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <span className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{sub.label}</span>
                              <span className="text-[10px] ml-2" style={{ color: C.tertiary400 }}>
                                {fmt(SUB_PRICING[sub.planId])} × {sub.employeeUsed}
                              </span>
                            </div>
                            <span className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>{fmt(monthly)}/mo</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: tier.soft }}>
                              <div className="h-full rounded-full" style={{ width: `${sharePct}%`, background: tier.primary }} />
                            </div>
                            <span className="text-[9px] flex-shrink-0 font-semibold" style={{ color: C.tertiary400 }}>{sharePct}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right column: payment + invoices */}
              <div className="flex flex-col gap-4">
                {/* Payment method */}
                <div className="rounded-2xl border border-border p-4 flex items-center gap-4" style={{ background: "var(--c-white)" }}>
                  <div className="w-12 h-9 rounded-lg flex items-center justify-center flex-shrink-0 border border-border" style={{ background: "var(--c-bg)" }}>
                    <CreditCard size={17} style={{ color: C.tertiary }} />
                  </div>
                  <div className="flex-1">
                    <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>Visa ending 4891</div>
                    <div className="text-[10px] mt-0.5" style={{ color: C.tertiary400 }}>Expires 08/2028 · Auto-renewal on</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold px-2 py-1 rounded-full" style={{ background: S.success50, color: S.success }}>Active</span>
                    <button className="text-[10px] font-semibold px-3 py-1.5 rounded-lg border border-border transition-colors hover:bg-muted"
                      style={{ color: C.tertiary }}
                      onClick={() => toast("Payment settings coming soon", { duration: 1500 })}>
                      Update
                    </button>
                  </div>
                </div>

                {/* Invoices */}
                <div className="rounded-2xl border border-border overflow-hidden flex-1" style={{ background: "var(--c-white)" }}>
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border" style={{ background: "var(--c-bg)" }}>
                    <span className="text-[13px] font-bold" style={{ color: C.tertiary800 }}>Recent Invoices</span>
                    <button className="text-[11px] font-semibold flex items-center gap-1" style={{ color: C.magenta }}
                      onClick={() => toast("Viewing all invoices…", { duration: 1500 })}>
                      View All <ChevronRight size={12} />
                    </button>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--c-border-solid)" }}>
                        {["Invoice", "Date", "Amount", "Status", ""].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {MOCK_INVOICES.map((inv, i) => (
                        <tr key={inv.id} style={{ borderBottom: i < MOCK_INVOICES.length - 1 ? "1px solid var(--c-border-solid)" : "none" }}>
                          <td className="px-4 py-3 text-[11px] font-semibold" style={{ color: C.tertiary }}>{inv.id}</td>
                          <td className="px-4 py-3 text-[10px]" style={{ color: C.tertiary400 }}>{inv.date}</td>
                          <td className="px-4 py-3 text-[11px] font-bold" style={{ color: C.tertiary800 }}>{fmt(inv.amount)}</td>
                          <td className="px-4 py-3">
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: S.success50, color: S.success }}>PAID</span>
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-[10px] font-semibold flex items-center gap-1 px-2 py-1 rounded-lg border border-border transition-colors hover:bg-muted"
                              style={{ color: C.purple }}
                              onClick={() => toast(`Downloading ${inv.id}…`, { duration: 1200 })}>
                              <Download size={11} />
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Compare sub-components (avoid deep fragment nesting) ─────────────────────
function CompareGroup({ group, gi, currentPlan }: {
  group: typeof FEATURE_MATRIX[0];
  gi: number;
  currentPlan: PlanId;
}) {
  return (
    <>
      <div className="col-span-4 px-6 py-3 border-t border-border" style={{ background: "var(--c-bg)" }}>
        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: C.tertiary400 }}>{group.category}</span>
      </div>
      {group.items.map((feat, fi) => (
        <CompareRow key={fi} feat={feat} gi={gi} fi={fi} currentPlan={currentPlan} />
      ))}
    </>
  );
}

function CompareRow({ feat, gi, fi, currentPlan }: {
  feat: { name: string; basic: boolean; standard: boolean; premium: boolean };
  gi: number; fi: number;
  currentPlan: PlanId;
}) {
  return (
    <>
      <div className="flex items-center px-6 py-3.5 border-t border-r border-border" style={{ borderColor: "var(--c-border-solid)" }}>
        <span className="text-[12px]" style={{ color: C.tertiary }}>{feat.name}</span>
      </div>
      {(["basic", "standard", "premium"] as PlanId[]).map((planId, ci) => (
        <div key={`${gi}-${fi}-${planId}`}
          className="flex items-center justify-center py-3.5 border-t border-border"
          style={{
            borderRight: ci < 2 ? "1px solid var(--c-border-solid)" : "none",
            background: feat[planId] && planId === currentPlan ? SUB_TIER[planId].soft : "transparent",
          }}>
          {feat[planId] ? (
            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: SUB_TIER[planId].soft }}>
              <Check size={12} style={{ color: SUB_TIER[planId].primary }} />
            </div>
          ) : (
            <span className="text-[15px]" style={{ color: C.tertiary200 }}>—</span>
          )}
        </div>
      ))}
    </>
  );
}
