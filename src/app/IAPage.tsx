import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, ChevronRight, ChevronDown, Search, Command,
  LayoutDashboard, FileText, Settings, History, Minus,
  CreditCard, Receipt, BadgeDollarSign, FileBarChart2,
  Sliders, Lock, Users, Wallet, PieChart, Pin, X,
  MoreHorizontal, Check,
} from "lucide-react";
import { C, S } from "./tokens";

// ─── Data ─────────────────────────────────────────────────────────────────────

const MODULE_NAME = "Payroll";

interface SubItem { id: string; label: string; icon: React.ElementType; desc: string }
interface Category { id: string; label: string; items: SubItem[] }

const CATEGORIES: Category[] = [
  {
    id: "run", label: "Run Payroll", items: [
      { id: "payroll-run",   label: "New Payroll Run",   icon: Wallet,           desc: "Initiate and process a new payroll cycle" },
      { id: "payslips",      label: "Payslips",          icon: Receipt,          desc: "Generate and distribute employee payslips" },
      { id: "bulk-pay",      label: "Bulk Payments",     icon: BadgeDollarSign,  desc: "Process multiple payments in a single batch" },
    ],
  },
  {
    id: "history", label: "History & Reports", items: [
      { id: "payroll-hist",  label: "Payroll History",   icon: History,          desc: "View past payroll runs and audit trails" },
      { id: "reports",       label: "Reports",           icon: FileBarChart2,    desc: "Analytics, summaries, and exportable reports" },
      { id: "audit",         label: "Audit Log",         icon: FileText,         desc: "Detailed log of all payroll changes" },
    ],
  },
  {
    id: "deductions", label: "Deductions", items: [
      { id: "pensions",      label: "Pension",           icon: PieChart,         desc: "Manage employee pension contributions" },
      { id: "taxes",         label: "Tax Deductions",    icon: CreditCard,       desc: "PAYE, NHF, and statutory tax settings" },
      { id: "benefits",      label: "Benefits",          icon: BadgeDollarSign,  desc: "Configure allowances and fringe benefits" },
    ],
  },
  {
    id: "settings", label: "Settings", items: [
      { id: "pay-grades",    label: "Pay Grades",        icon: Sliders,          desc: "Define salary bands and grade structures" },
      { id: "pay-groups",    label: "Pay Groups",        icon: Users,            desc: "Organise employees by pay schedule" },
      { id: "compliance",    label: "Compliance",        icon: Lock,             desc: "Regulatory settings and filing deadlines" },
    ],
  },
];

const ALL_ITEMS: (SubItem & { category: string })[] = CATEGORIES.flatMap(c =>
  c.items.map(item => ({ ...item, category: c.label }))
);

const PINNED_IDS = ["payroll-run", "payslips", "payroll-hist", "reports"];

// ─── Shared styles ─────────────────────────────────────────────────────────────

const card = {
  background: "var(--c-white)",
  border: "1px solid var(--border)",
  borderRadius: 16,
};

const subCard = {
  background: "var(--c-white)",
  border: "1px solid var(--border)",
  borderRadius: 12,
};

function PatternBadge({ name, when }: { name: string; when: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3 mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full"
          style={{ background: C.purple100, color: C.purpleAccent }}>Pattern</span>
        <h2 className="text-[17px] font-bold" style={{ color: C.tertiary }}>{name}</h2>
      </div>
      <p className="text-[12px] leading-relaxed" style={{ color: C.tertiary400 }}>
        <span className="font-semibold" style={{ color: C.tertiary300 }}>Best when: </span>{when}
      </p>
    </div>
  );
}

function ModuleBreadcrumb({ sub }: { sub?: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] mb-4" style={{ color: C.tertiary300 }}>
      <LayoutDashboard size={11} />
      <span>Dashboard</span>
      <ChevronRight size={10} />
      <span style={{ color: C.purpleAccent, fontWeight: 600 }}>{MODULE_NAME}</span>
      {sub && <><ChevronRight size={10} /><span style={{ color: C.tertiary }}>{sub}</span></>}
    </div>
  );
}

function ItemIcon({ icon: Icon, small }: { icon: React.ElementType; small?: boolean }) {
  const sz = small ? 28 : 34;
  const ico = small ? 13 : 16;
  return (
    <div className="flex-shrink-0 flex items-center justify-center rounded-xl"
      style={{ width: sz, height: sz, background: C.purple100 }}>
      <Icon size={ico} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
    </div>
  );
}

// ─── Pattern 1: Grouped Sidebar ───────────────────────────────────────────────

function P1GroupedSidebar() {
  const [active, setActive] = useState("payroll-run");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const activeItem = ALL_ITEMS.find(i => i.id === active)!;

  return (
    <div>
      <PatternBadge name="1 — Grouped Sidebar"
        when="module has many submodules that users switch between frequently; content needs persistent context of their location." />
      <div className="flex rounded-2xl overflow-hidden" style={{ ...card, height: 420 }}>
        {/* Sidebar */}
        <div className="flex-shrink-0 flex flex-col border-r border-border overflow-y-auto" style={{ width: 210, background: "var(--c-white)" }}>
          <div className="px-4 py-3 border-b border-border">
            <div className="text-[12px] font-bold" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
            <div className="text-[10px]" style={{ color: C.tertiary300 }}>HR · Compensation</div>
          </div>
          {CATEGORIES.map(cat => {
            const isColl = collapsed[cat.id];
            return (
              <div key={cat.id}>
                <button
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-muted transition-colors"
                  onClick={() => setCollapsed(p => ({ ...p, [cat.id]: !p[cat.id] }))}>
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>{cat.label}</span>
                  <ChevronDown size={11} style={{ color: C.tertiary300, transform: isColl ? "rotate(-90deg)" : "none", transition: "transform .15s" }} />
                </button>
                {!isColl && cat.items.map(item => (
                  <button key={item.id}
                    onClick={() => setActive(item.id)}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-left transition-colors hover:bg-muted"
                    style={{ background: active === item.id ? C.purple100 : undefined }}>
                    <item.icon size={13} style={{ color: active === item.id ? C.purpleIcon : C.tertiary300 }} strokeWidth={1.75} />
                    <span className="text-[12px] font-medium truncate"
                      style={{ color: active === item.id ? C.purpleAccent : C.tertiary }}>{item.label}</span>
                    {active === item.id && <div className="ml-auto w-1 h-4 rounded-full flex-shrink-0" style={{ background: C.purpleAccent }} />}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto" style={{ background: C.bg }}>
          <ModuleBreadcrumb sub={activeItem.label} />
          <div className="flex items-center gap-3 mb-4">
            <ItemIcon icon={activeItem.icon} />
            <div>
              <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{activeItem.label}</div>
              <div className="text-[11px]" style={{ color: C.tertiary300 }}>{activeItem.desc}</div>
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ background: "var(--c-white)", border: "1px solid var(--border)" }}>
            <div className="text-[11px] font-medium mb-3" style={{ color: C.tertiary300 }}>Content area for {activeItem.label}</div>
            {[60, 40, 70].map((w, i) => (
              <div key={i} className="h-2 rounded-full mb-2" style={{ width: `${w}%`, background: C.purple100 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pattern 2: Module Landing Page ──────────────────────────────────────────

function P2ModuleLanding() {
  const [active, setActive] = useState<string | null>(null);
  if (active) {
    const item = ALL_ITEMS.find(i => i.id === active)!;
    return (
      <div>
        <PatternBadge name="2 — Module Landing Page"
          when="module is top-level entry from the launcher; users need an overview/hub before drilling into a task." />
        <div className="rounded-2xl p-6" style={{ ...card, minHeight: 420 }}>
          <ModuleBreadcrumb sub={item.label} />
          <button onClick={() => setActive(null)} className="flex items-center gap-1.5 text-[11px] mb-4 hover:underline" style={{ color: C.purpleAccent }}>
            <ArrowLeft size={12} /> Back to {MODULE_NAME}
          </button>
          <div className="flex items-center gap-3 mb-4">
            <ItemIcon icon={item.icon} />
            <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{item.label}</div>
          </div>
          <div className="rounded-xl p-4" style={{ background: C.bg, border: "1px solid var(--border)" }}>
            <div className="text-[11px]" style={{ color: C.tertiary300 }}>Content area</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PatternBadge name="2 — Module Landing Page"
        when="module is top-level entry from the launcher; users need an overview/hub before drilling into a task." />
      <div className="rounded-2xl p-6" style={{ ...card, minHeight: 420 }}>
        <ModuleBreadcrumb />
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: C.purple100 }}>
            <Wallet size={18} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-[16px] font-bold" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
            <div className="text-[11px]" style={{ color: C.tertiary300 }}>Manage compensation, payslips, and deductions</div>
          </div>
        </div>
        {CATEGORIES.map(cat => (
          <div key={cat.id} className="mb-5">
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>{cat.label}</div>
            <div className="grid grid-cols-3 gap-2.5">
              {cat.items.map(item => (
                <button key={item.id} onClick={() => setActive(item.id)}
                  className="text-left p-3.5 rounded-xl hover:shadow-sm transition-all hover:-translate-y-0.5"
                  style={{ ...subCard }}>
                  <ItemIcon icon={item.icon} small />
                  <div className="text-[12px] font-semibold mt-2 mb-0.5" style={{ color: C.tertiary }}>{item.label}</div>
                  <div className="text-[10px] leading-snug" style={{ color: C.tertiary300 }}>{item.desc}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Pattern 3: Tabbed Categories ────────────────────────────────────────────

function P3TabbedCategories() {
  const [activeTab, setActiveTab] = useState(CATEGORIES[0].id);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const cat = CATEGORIES.find(c => c.id === activeTab)!;

  return (
    <div>
      <PatternBadge name="3 — Tabbed Categories"
        when="categories are mutually exclusive workflows; users primarily work within one category at a time." />
      <div className="rounded-2xl overflow-hidden" style={{ ...card, minHeight: 400 }}>
        <div className="px-5 pt-4 pb-0 border-b border-border" style={{ background: "var(--c-white)" }}>
          <ModuleBreadcrumb />
          <div className="flex gap-0">
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => { setActiveTab(c.id); setActiveItem(null); }}
                className="px-4 py-2.5 text-[12px] font-medium border-b-2 transition-colors -mb-px"
                style={{
                  color: activeTab === c.id ? C.purpleAccent : C.tertiary300,
                  borderBottomColor: activeTab === c.id ? C.purpleAccent : "transparent",
                }}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-5" style={{ background: C.bg }}>
          {activeItem ? (
            <div className="rounded-xl p-5" style={{ background: "var(--c-white)", border: "1px solid var(--border)" }}>
              <button onClick={() => setActiveItem(null)} className="flex items-center gap-1.5 text-[11px] mb-3 hover:underline" style={{ color: C.purpleAccent }}>
                <ArrowLeft size={12} /> Back to {cat.label}
              </button>
              <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>
                {cat.items.find(i => i.id === activeItem)?.label}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {cat.items.map(item => (
                <button key={item.id} onClick={() => setActiveItem(item.id)}
                  className="text-left p-4 rounded-xl hover:shadow-sm transition-all hover:-translate-y-0.5"
                  style={{ ...subCard }}>
                  <ItemIcon icon={item.icon} small />
                  <div className="text-[12px] font-semibold mt-2.5 mb-1" style={{ color: C.tertiary }}>{item.label}</div>
                  <div className="text-[10px] leading-snug" style={{ color: C.tertiary300 }}>{item.desc}</div>
                  <div className="flex items-center gap-1 mt-2.5 text-[10px] font-medium" style={{ color: C.purpleAccent }}>
                    Open <ChevronRight size={10} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Pattern 4: Two-Pane Docs Style ──────────────────────────────────────────

function P4TwoPaneDocs() {
  const [active, setActive] = useState("payroll-run");
  const [expandedCat, setExpandedCat] = useState<Record<string, boolean>>(
    Object.fromEntries(CATEGORIES.map(c => [c.id, true]))
  );
  const item = ALL_ITEMS.find(i => i.id === active)!;

  return (
    <div>
      <PatternBadge name="4 — Two-Pane Docs Style"
        when="submodules contain rich content, reference material, or step-by-step workflows — docs-site feel." />
      <div className="flex rounded-2xl overflow-hidden" style={{ ...card, height: 420 }}>
        {/* TOC */}
        <div className="flex-shrink-0 border-r border-border overflow-y-auto py-4" style={{ width: 220, background: "var(--c-white)" }}>
          <div className="px-4 pb-3 mb-1 border-b border-border">
            <div className="text-[11px] font-bold" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
          </div>
          {CATEGORIES.map(cat => (
            <div key={cat.id} className="mt-1">
              <button className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-muted"
                onClick={() => setExpandedCat(p => ({ ...p, [cat.id]: !p[cat.id] }))}>
                <span className="text-[11px] font-semibold" style={{ color: C.tertiary400 }}>{cat.label}</span>
                <ChevronDown size={10} style={{ color: C.tertiary300, transform: expandedCat[cat.id] ? "none" : "rotate(-90deg)", transition: "transform .15s" }} />
              </button>
              {expandedCat[cat.id] && cat.items.map(it => (
                <button key={it.id} onClick={() => setActive(it.id)}
                  className="w-full text-left px-6 py-1.5 hover:bg-muted transition-colors"
                  style={{ background: active === it.id ? C.purple100 : undefined }}>
                  <span className="text-[11px]" style={{ color: active === it.id ? C.purpleAccent : C.tertiary, fontWeight: active === it.id ? 600 : 400 }}>
                    {it.label}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-7" style={{ background: "var(--c-white)" }}>
          <div className="text-[10px] font-medium uppercase tracking-wider mb-1" style={{ color: C.tertiary300 }}>
            {CATEGORIES.find(c => c.items.some(i => i.id === active))?.label}
          </div>
          <h1 className="text-[20px] font-bold mb-1.5" style={{ color: C.tertiary }}>{item.label}</h1>
          <p className="text-[12px] mb-5" style={{ color: C.tertiary400 }}>{item.desc}</p>
          <hr style={{ borderColor: "var(--border)" }} className="mb-5" />
          <div className="space-y-3">
            {[75, 55, 90, 45].map((w, i) => (
              <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <button className="text-[11px] font-semibold px-4 py-2 rounded-lg" style={{ background: C.purple, color: "white" }}>
              Get Started
            </button>
            <button className="text-[11px] font-semibold px-4 py-2 rounded-lg border border-border" style={{ color: C.tertiary }}>
              View Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pattern 5: Command Palette ───────────────────────────────────────────────

function P5CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const filtered = query.trim()
    ? ALL_ITEMS.filter(i =>
        i.label.toLowerCase().includes(query.toLowerCase()) ||
        i.category.toLowerCase().includes(query.toLowerCase())
      )
    : ALL_ITEMS;

  return (
    <div>
      <PatternBadge name="5 — Command Palette"
        when="power users need instant access to any submodule without browsing; module has 10+ submodules across many categories." />
      <div className="rounded-2xl p-5" style={{ ...card, minHeight: 400 }}>
        <ModuleBreadcrumb />
        <div className="flex items-center justify-between mb-5">
          <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
          <button onClick={() => setOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border text-[12px] hover:bg-muted transition-colors"
            style={{ color: C.tertiary400 }}>
            <Command size={13} />
            <span>Quick Open</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono ml-1" style={{ background: C.tertiary100, color: C.tertiary300 }}>⌘K</span>
          </button>
        </div>

        {/* Fallback grid when palette is closed */}
        <div className="grid grid-cols-2 gap-2.5">
          {CATEGORIES.slice(0, 2).map(cat => (
            <div key={cat.id} className="rounded-xl p-3.5 border border-border" style={{ background: C.bg }}>
              <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>{cat.label}</div>
              {cat.items.slice(0, 2).map(item => (
                <button key={item.id} onClick={() => setSelected(item.id)}
                  className="w-full flex items-center gap-2 py-1.5 hover:bg-muted rounded-lg px-1 transition-colors">
                  <item.icon size={12} style={{ color: C.tertiary300 }} strokeWidth={1.75} />
                  <span className="text-[11px]" style={{ color: C.tertiary }}>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Palette overlay */}
        {open && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-28"
            style={{ background: "rgba(0,0,0,0.35)" }}
            onClick={e => { if (e.target === e.currentTarget) { setOpen(false); setQuery(""); } }}>
            <div className="w-[480px] rounded-2xl overflow-hidden shadow-2xl" style={{ background: "var(--c-white)" }}>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <Search size={14} style={{ color: C.tertiary300 }} />
                <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
                  placeholder={`Search ${MODULE_NAME} submodules…`}
                  className="flex-1 text-[13px] outline-none bg-transparent"
                  style={{ color: C.tertiary }} />
                <button onClick={() => { setOpen(false); setQuery(""); }}>
                  <X size={14} style={{ color: C.tertiary300 }} />
                </button>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-[12px]" style={{ color: C.tertiary300 }}>No results for "{query}"</div>
                ) : (
                  <div className="py-1.5">
                    {filtered.map(item => (
                      <button key={item.id}
                        onClick={() => { setSelected(item.id); setOpen(false); setQuery(""); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors text-left">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.purple100 }}>
                          <item.icon size={13} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</div>
                          <div className="text-[10px]" style={{ color: C.tertiary300 }}>{item.category}</div>
                        </div>
                        <ChevronRight size={12} style={{ color: C.tertiary300, marginLeft: "auto" }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {selected && (
          <div className="mt-4 p-3 rounded-xl flex items-center gap-2.5" style={{ background: C.purple100 }}>
            <Check size={13} style={{ color: C.purpleAccent }} />
            <span className="text-[11px] font-medium" style={{ color: C.purpleAccent }}>
              Selected: {ALL_ITEMS.find(i => i.id === selected)?.label}
            </span>
            <button onClick={() => setSelected(null)} className="ml-auto"><X size={11} style={{ color: C.tertiary300 }} /></button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Pattern 6: Accordion Groups ─────────────────────────────────────────────

function P6Accordion() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ run: true });
  const [active, setActive] = useState<string | null>(null);

  return (
    <div>
      <PatternBadge name="6 — Accordion Groups"
        when="users need a scannable overview of all submodules at once, with categories collapsed by default to reduce noise." />
      <div className="rounded-2xl p-5" style={{ ...card, minHeight: 400 }}>
        <ModuleBreadcrumb />
        <div className="text-[15px] font-bold mb-4" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
        <div className="space-y-2">
          {CATEGORIES.map(cat => {
            const isOpen = !!expanded[cat.id];
            return (
              <div key={cat.id} className="rounded-xl overflow-hidden border border-border">
                <button
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted transition-colors"
                  style={{ background: isOpen ? C.purple100 : "var(--c-white)" }}
                  onClick={() => setExpanded(p => ({ ...p, [cat.id]: !p[cat.id] }))}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: isOpen ? C.purple : C.tertiary100 }}>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: isOpen ? "white" : C.tertiary300 }} />
                    </div>
                    <span className="text-[13px] font-semibold" style={{ color: isOpen ? C.purpleAccent : C.tertiary }}>{cat.label}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: C.tertiary100, color: C.tertiary300 }}>{cat.items.length}</span>
                  </div>
                  <ChevronDown size={14} style={{ color: C.tertiary300, transform: isOpen ? "none" : "rotate(-90deg)", transition: "transform .15s" }} />
                </button>
                {isOpen && (
                  <div className="border-t border-border" style={{ background: C.bg }}>
                    {cat.items.map(item => (
                      <button key={item.id} onClick={() => setActive(active === item.id ? null : item.id)}
                        className="w-full flex items-center gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-muted transition-colors text-left">
                        <item.icon size={14} style={{ color: C.tertiary300 }} strokeWidth={1.75} />
                        <div className="flex-1 min-w-0">
                          <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</div>
                          {active === item.id && <div className="text-[10px] mt-0.5" style={{ color: C.tertiary300 }}>{item.desc}</div>}
                        </div>
                        <ChevronRight size={12} style={{ color: C.tertiary300 }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Pattern 7: Pinned / Recents + View All ───────────────────────────────────

function P7PinnedRecents() {
  const [showAll, setShowAll] = useState(false);
  const [pinned, setPinned] = useState(new Set(PINNED_IDS));

  const pinnedItems = ALL_ITEMS.filter(i => pinned.has(i.id));
  const rest = ALL_ITEMS.filter(i => !pinned.has(i.id));

  return (
    <div>
      <PatternBadge name="7 — Pinned / Recents + View All"
        when="users repeatedly access the same 3–5 submodules; reducing friction to common tasks matters more than showing everything." />
      <div className="rounded-2xl p-5" style={{ ...card, minHeight: 400 }}>
        <ModuleBreadcrumb />
        <div className="flex items-center justify-between mb-4">
          <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{MODULE_NAME}</div>
          <button onClick={() => setShowAll(s => !s)} className="text-[11px] font-medium hover:underline" style={{ color: C.purpleAccent }}>
            {showAll ? "Show pinned" : `View all ${ALL_ITEMS.length}`}
          </button>
        </div>

        {!showAll ? (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>Pinned</div>
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {pinnedItems.map(item => (
                <div key={item.id} className="relative flex items-center gap-3 p-3 rounded-xl border border-border hover:shadow-sm transition-all"
                  style={{ background: "var(--c-white)" }}>
                  <ItemIcon icon={item.icon} small />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-semibold truncate" style={{ color: C.tertiary }}>{item.label}</div>
                    <div className="text-[9px] truncate" style={{ color: C.tertiary300 }}>{item.category}</div>
                  </div>
                  <button className="absolute top-2 right-2 opacity-40 hover:opacity-100 transition-opacity"
                    onClick={() => setPinned(p => { const n = new Set(p); n.delete(item.id); return n; })}>
                    <Pin size={10} style={{ color: C.purpleAccent }} />
                  </button>
                </div>
              ))}
            </div>
            {rest.length > 0 && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>More</div>
                <div className="space-y-1">
                  {rest.slice(0, 3).map(item => (
                    <button key={item.id} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left">
                      <item.icon size={13} style={{ color: C.tertiary300 }} strokeWidth={1.75} />
                      <span className="text-[12px]" style={{ color: C.tertiary }}>{item.label}</span>
                      <button className="ml-auto opacity-40 hover:opacity-100"
                        onClick={e => { e.stopPropagation(); setPinned(p => new Set([...p, item.id])); }}>
                        <Pin size={10} style={{ color: C.purpleAccent }} />
                      </button>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          CATEGORIES.map(cat => (
            <div key={cat.id} className="mb-4">
              <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>{cat.label}</div>
              <div className="space-y-1">
                {cat.items.map(item => (
                  <button key={item.id} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted transition-colors text-left">
                    <item.icon size={13} style={{ color: pinned.has(item.id) ? C.purpleIcon : C.tertiary300 }} strokeWidth={1.75} />
                    <span className="text-[12px]" style={{ color: C.tertiary }}>{item.label}</span>
                    <button className="ml-auto" style={{ opacity: pinned.has(item.id) ? 1 : 0.35 }}
                      onClick={e => { e.stopPropagation(); setPinned(p => { const n = new Set(p); n.has(item.id) ? n.delete(item.id) : n.add(item.id); return n; }); }}>
                      <Pin size={10} style={{ color: C.purpleAccent }} />
                    </button>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Pattern 8: Persistent Secondary Nav Bar ──────────────────────────────────

function P8SecondaryNavBar() {
  const [active, setActive] = useState("payroll-run");
  const [overflowOpen, setOverflowOpen] = useState(false);
  const overflowRef = useRef<HTMLDivElement>(null);

  const VISIBLE = ALL_ITEMS.slice(0, 7);
  const OVERFLOW = ALL_ITEMS.slice(7);
  const activeItem = ALL_ITEMS.find(i => i.id === active)!;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) setOverflowOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div>
      <PatternBadge name="8 — Persistent Secondary Nav Bar"
        when="module has a small-to-medium number of peer submodules; users switch frequently and need them always visible." />
      <div className="rounded-2xl overflow-hidden" style={{ ...card, minHeight: 400 }}>
        {/* Fake header */}
        <div className="h-11 px-5 flex items-center border-b border-border" style={{ background: C.purple }}>
          <span className="text-[12px] font-bold text-white">NotchHR</span>
          <span className="mx-3 text-white opacity-30">·</span>
          <span className="text-[12px] font-medium text-white opacity-80">{MODULE_NAME}</span>
        </div>
        {/* Sub-nav bar */}
        <div className="flex items-center border-b border-border px-3 relative" style={{ background: "var(--c-white)" }}>
          {VISIBLE.map(item => (
            <button key={item.id} onClick={() => setActive(item.id)}
              className="flex items-center gap-1.5 px-3 py-2.5 text-[11px] font-medium border-b-2 whitespace-nowrap transition-colors -mb-px"
              style={{
                color: active === item.id ? C.purpleAccent : C.tertiary300,
                borderBottomColor: active === item.id ? C.purpleAccent : "transparent",
              }}>
              <item.icon size={11} strokeWidth={1.75} />
              {item.label}
            </button>
          ))}
          {OVERFLOW.length > 0 && (
            <div ref={overflowRef} className="relative ml-auto flex-shrink-0">
              <button onClick={() => setOverflowOpen(o => !o)}
                className="flex items-center gap-1 px-3 py-2.5 text-[11px] font-medium transition-colors"
                style={{ color: OVERFLOW.some(i => i.id === active) ? C.purpleAccent : C.tertiary300 }}>
                More <MoreHorizontal size={13} />
              </button>
              {overflowOpen && (
                <div className="absolute right-0 top-full mt-1 z-20 rounded-xl border border-border shadow-lg overflow-hidden"
                  style={{ background: "var(--c-white)", minWidth: 180 }}>
                  {OVERFLOW.map(item => (
                    <button key={item.id} onClick={() => { setActive(item.id); setOverflowOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 hover:bg-muted transition-colors text-left"
                      style={{ background: active === item.id ? C.purple100 : undefined }}>
                      <item.icon size={13} style={{ color: active === item.id ? C.purpleIcon : C.tertiary300 }} strokeWidth={1.75} />
                      <span className="text-[12px]" style={{ color: active === item.id ? C.purpleAccent : C.tertiary }}>{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {/* Content */}
        <div className="p-5" style={{ background: C.bg }}>
          <div className="flex items-center gap-3 mb-4">
            <ItemIcon icon={activeItem.icon} small />
            <div>
              <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{activeItem.label}</div>
              <div className="text-[11px]" style={{ color: C.tertiary300 }}>{activeItem.desc}</div>
            </div>
          </div>
          <div className="rounded-xl p-4" style={{ background: "var(--c-white)", border: "1px solid var(--border)" }}>
            <div className="space-y-2.5">
              {[70, 45, 80].map((w, i) => (
                <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page shell ───────────────────────────────────────────────────────────────

const PATTERNS = [
  { id: "p1", label: "Grouped Sidebar",          component: P1GroupedSidebar },
  { id: "p2", label: "Module Landing Page",       component: P2ModuleLanding },
  { id: "p3", label: "Tabbed Categories",         component: P3TabbedCategories },
  { id: "p4", label: "Two-Pane Docs",             component: P4TwoPaneDocs },
  { id: "p5", label: "Command Palette",           component: P5CommandPalette },
  { id: "p6", label: "Accordion Groups",          component: P6Accordion },
  { id: "p7", label: "Pinned / Recents",          component: P7PinnedRecents },
  { id: "p8", label: "Secondary Nav Bar",         component: P8SecondaryNavBar },
];

export function IAPage({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<"scroll" | "tab">("tab");
  const [activeTab, setActiveTab] = useState("p1");

  return (
    <div className="min-h-full" style={{ background: C.bg, fontFamily: "Poppins, sans-serif" }}>
      {/* Page header */}
      <div className="sticky top-0 z-30 border-b border-border" style={{ background: "var(--c-white)" }}>
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center gap-4">
          <button onClick={onBack}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
            style={{ border: "1px solid var(--border)" }}>
            <ArrowLeft size={15} style={{ color: C.tertiary }} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>Information Architecture</div>
            <div className="text-[11px]" style={{ color: C.tertiary300 }}>
              8 navigation patterns · Payroll module sample · NotchHR design system
            </div>
          </div>
          {/* View toggle */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg" style={{ background: C.tertiary100 }}>
            {(["tab", "scroll"] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className="px-3 py-1 rounded-md text-[11px] font-medium transition-colors capitalize"
                style={{
                  background: view === v ? "var(--c-white)" : "transparent",
                  color: view === v ? C.tertiary : C.tertiary300,
                  boxShadow: view === v ? "0 1px 3px rgba(0,0,0,.08)" : undefined,
                }}>
                {v === "tab" ? "Tabbed" : "Scroll all"}
              </button>
            ))}
          </div>
        </div>

        {/* Tab rail — only in tab mode */}
        {view === "tab" && (
          <div className="max-w-5xl mx-auto px-6 flex gap-0 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
            {PATTERNS.map((p, i) => (
              <button key={p.id} onClick={() => setActiveTab(p.id)}
                className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium border-b-2 transition-colors -mb-px"
                style={{
                  color: activeTab === p.id ? C.purpleAccent : C.tertiary300,
                  borderBottomColor: activeTab === p.id ? C.purpleAccent : "transparent",
                }}>
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0"
                  style={{ background: activeTab === p.id ? C.purple : C.tertiary100, color: activeTab === p.id ? "white" : C.tertiary300 }}>
                  {i + 1}
                </span>
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-7">
        {view === "tab" ? (
          <>
            {PATTERNS.map(p => activeTab === p.id && <p.component key={p.id} />)}
          </>
        ) : (
          <div className="space-y-14">
            <div className="text-center pb-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-medium"
                style={{ background: C.purple100, color: C.purpleAccent }}>
                Sample module: <strong>Payroll</strong> · 12 submodules · 4 categories
              </div>
            </div>
            {PATTERNS.map(p => <p.component key={p.id} />)}
          </div>
        )}
      </div>
    </div>
  );
}
