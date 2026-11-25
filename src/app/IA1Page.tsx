import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, ChevronRight, ChevronDown, Search, Command,
  Users, FileText, UserCheck, Briefcase, Clock, Calendar,
  TrendingUp, Star, Heart, AlertCircle, LogOut as ExitIcon,
  LayoutGrid, X, Hash, Sparkles, MoreHorizontal, Zap,
} from "lucide-react";
import { C, S } from "./tokens";

// ─── Employee module data ──────────────────────────────────────────────────────

interface SubItem { id: string; label: string; icon: React.ElementType; desc: string; group: string }
interface Group   { id: string; label: string; color: string; items: SubItem[] }

const GROUPS: Group[] = [
  {
    id: "people", label: "People", color: C.purple,
    items: [
      { id: "directory",  label: "Employee Directory",  icon: Users,       desc: "Browse and search your workforce", group: "People" },
      { id: "profiles",   label: "Employee Profiles",   icon: UserCheck,   desc: "Individual employee records",     group: "People" },
      { id: "onboarding", label: "Onboarding",          icon: Sparkles,    desc: "Welcome and induct new hires",    group: "People" },
      { id: "documents",  label: "Employee Documents",  icon: FileText,    desc: "Contracts, forms, and files",     group: "People" },
    ],
  },
  {
    id: "ops", label: "Operations", color: S.info,
    items: [
      { id: "attendance", label: "Attendance",          icon: Clock,       desc: "Track daily presence and hours",  group: "Operations" },
      { id: "leave",      label: "Leave",               icon: Calendar,    desc: "Leave requests and balances",     group: "Operations" },
    ],
  },
  {
    id: "dev", label: "Development", color: S.success,
    items: [
      { id: "performance",label: "Performance",         icon: TrendingUp,  desc: "Reviews and goal tracking",       group: "Development" },
      { id: "talent",     label: "Talent",              icon: Star,        desc: "Skills and succession planning",  group: "Development" },
    ],
  },
  {
    id: "exp", label: "Employee Experience", color: C.magenta,
    items: [
      { id: "health",     label: "Employee Health",     icon: Heart,       desc: "Wellness and health records",     group: "Employee Experience" },
      { id: "grievances", label: "Grievances",          icon: AlertCircle, desc: "Complaints and resolution",       group: "Employee Experience" },
      { id: "exit",       label: "Exit",                icon: ExitIcon,    desc: "Offboarding and separation",      group: "Employee Experience" },
    ],
  },
];

const ALL_ITEMS: SubItem[] = GROUPS.flatMap(g => g.items);
const FREQUENT = ["directory", "leave", "attendance", "performance"];

// ─── Shared primitives ─────────────────────────────────────────────────────────

const card = { background: "var(--c-white)", border: "1px solid var(--border)", borderRadius: 16 } as React.CSSProperties;
const subcard = { background: "var(--c-white)", border: "1px solid var(--border)", borderRadius: 12 } as React.CSSProperties;

function BackBar({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-medium mb-5 hover:underline" style={{ color: C.purpleAccent }}>
      <ArrowLeft size={13} /> {label}
    </button>
  );
}

function ConceptHeader({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="mb-6 pb-4 border-b border-border">
      <div className="flex items-center gap-2.5 mb-1.5">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: C.purple100, color: C.purpleAccent }}>{n}</span>
        <h2 className="text-[16px] font-bold" style={{ color: C.tertiary }}>{title}</h2>
      </div>
      <p className="text-[12px] leading-relaxed" style={{ color: C.tertiary400 }}>{desc}</p>
    </div>
  );
}

function SubIcon({ icon: Icon, color, size = "md" }: { icon: React.ElementType; color?: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "w-7 h-7" : "w-9 h-9";
  const ico = size === "sm" ? 13 : 17;
  return (
    <div className={`${box} rounded-xl flex items-center justify-center flex-shrink-0`}
      style={{ background: (color ?? C.purple) + "18" }}>
      <Icon size={ico} style={{ color: color ?? C.purpleIcon }} strokeWidth={1.75} />
    </div>
  );
}

function DestinationPage({ item, onBack }: { item: SubItem; onBack: () => void }) {
  const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
  return (
    <div className="p-5">
      <BackBar label="Employee" onBack={onBack} />
      <div className="flex items-center gap-3 mb-5">
        <SubIcon icon={item.icon} color={grp.color} />
        <div>
          <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{item.label}</div>
          <div className="text-[11px]" style={{ color: C.tertiary300 }}>{item.desc}</div>
        </div>
      </div>
      <div className="rounded-xl p-5" style={{ background: C.bg, border: "1px solid var(--border)" }}>
        <div className="space-y-2.5">
          {[72, 48, 88, 55].map((w, i) => (
            <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />
          ))}
        </div>
        <div className="mt-4 text-[10px]" style={{ color: C.tertiary300 }}>Content for {item.label}</div>
      </div>
    </div>
  );
}

// ─── 01 Module Hub ────────────────────────────────────────────────────────────

function C01ModuleHub({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState<SubItem | null>(null);

  if (active) return (
    <div>
      <ConceptHeader n="01" title="Module Hub" desc="A dedicated landing page for each module, submodules grouped by category." />
      <DestinationPage item={active} onBack={() => setActive(null)} />
    </div>
  );

  return (
    <div>
      <ConceptHeader n="01" title="Module Hub" desc="A dedicated landing page for each module, submodules grouped by category." />
      <div className="rounded-2xl p-5" style={card}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: C.purple100 }}>
            <Users size={18} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-[16px] font-bold" style={{ color: C.tertiary }}>Employee</div>
            <div className="text-[11px]" style={{ color: C.tertiary300 }}>Manage your workforce, from hire to exit.</div>
          </div>
        </div>
        <hr className="my-4" style={{ borderColor: "var(--border)" }} />
        {GROUPS.map(grp => (
          <div key={grp.id} className="mb-5">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-2 h-2 rounded-full" style={{ background: grp.color }} />
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>{grp.label}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {grp.items.map(item => (
                <button key={item.id} onClick={() => setActive(item)}
                  className="flex items-center gap-3 p-3 rounded-xl text-left hover:shadow-sm transition-all hover:-translate-y-0.5"
                  style={subcard}>
                  <SubIcon icon={item.icon} color={grp.color} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium truncate" style={{ color: C.tertiary }}>{item.label}</div>
                    <div className="text-[9px] truncate" style={{ color: C.tertiary300 }}>{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 02 Local Navigation ──────────────────────────────────────────────────────

function C02LocalNav({ onBack: _onBack }: { onBack: () => void }) {
  const [activeGroup, setActiveGroup] = useState<Group>(GROUPS[0]);
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);

  if (activeItem) return (
    <div>
      <ConceptHeader n="02" title="Local Navigation" desc="Module-specific contextual navigation that stays scoped to the current module." />
      <div className="flex rounded-2xl overflow-hidden" style={{ ...card, height: 420 }}>
        {/* Local nav */}
        <div className="flex-shrink-0 border-r border-border" style={{ width: 180, background: "var(--c-white)" }}>
          <div className="px-4 py-3 border-b border-border">
            <div className="text-[11px] font-bold" style={{ color: C.tertiary }}>Employee</div>
          </div>
          {GROUPS.map(grp => (
            <div key={grp.id}>
              <button onClick={() => { setActiveGroup(grp); setActiveItem(null); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-muted transition-colors"
                style={{ background: activeGroup.id === grp.id ? C.purple100 : undefined }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: grp.color }} />
                <span className="text-[12px] font-medium" style={{ color: activeGroup.id === grp.id ? C.purpleAccent : C.tertiary }}>{grp.label}</span>
              </button>
              {activeGroup.id === grp.id && grp.items.map(it => (
                <button key={it.id} onClick={() => setActiveItem(it)}
                  className="w-full flex items-center gap-2 pl-8 pr-4 py-2 text-left hover:bg-muted transition-colors"
                  style={{ background: activeItem?.id === it.id ? C.purple100 : undefined }}>
                  <it.icon size={11} style={{ color: activeItem?.id === it.id ? C.purpleIcon : C.tertiary300 }} strokeWidth={1.75} />
                  <span className="text-[11px]" style={{ color: activeItem?.id === it.id ? C.purpleAccent : C.tertiary }}>{it.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="flex-1 p-5 overflow-y-auto" style={{ background: C.bg }}>
          <BackBar label="Employee" onBack={() => setActiveItem(null)} />
          <div className="flex items-center gap-3 mb-4">
            <SubIcon icon={activeItem.icon} color={GROUPS.find(g => g.items.some(i => i.id === activeItem.id))?.color} size="sm" />
            <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{activeItem.label}</div>
          </div>
          <div className="rounded-xl p-4" style={{ background: "var(--c-white)", border: "1px solid var(--border)" }}>
            <div className="space-y-2.5">{[65, 45, 80].map((w, i) => <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />)}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="02" title="Local Navigation" desc="Module-specific contextual navigation that stays scoped to the current module." />
      <div className="flex rounded-2xl overflow-hidden" style={{ ...card, height: 420 }}>
        <div className="flex-shrink-0 border-r border-border" style={{ width: 180, background: "var(--c-white)" }}>
          <div className="px-4 py-3 border-b border-border">
            <div className="text-[11px] font-bold" style={{ color: C.tertiary }}>Employee</div>
          </div>
          {GROUPS.map(grp => (
            <div key={grp.id}>
              <button onClick={() => setActiveGroup(grp)}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-muted transition-colors"
                style={{ background: activeGroup.id === grp.id ? C.purple100 : undefined }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: grp.color }} />
                <span className="text-[12px] font-medium" style={{ color: activeGroup.id === grp.id ? C.purpleAccent : C.tertiary }}>{grp.label}</span>
                <ChevronRight size={11} style={{ marginLeft: "auto", color: C.tertiary300 }} />
              </button>
              {activeGroup.id === grp.id && grp.items.map(it => (
                <button key={it.id} onClick={() => setActiveItem(it)}
                  className="w-full flex items-center gap-2 pl-8 pr-4 py-2 text-left hover:bg-muted transition-colors">
                  <it.icon size={11} style={{ color: C.tertiary300 }} strokeWidth={1.75} />
                  <span className="text-[11px]" style={{ color: C.tertiary }}>{it.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="flex-1 p-5" style={{ background: C.bg }}>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ background: activeGroup.color }} />
            <span className="text-[13px] font-semibold" style={{ color: C.tertiary }}>{activeGroup.label}</span>
          </div>
          <div className="text-[11px] mb-4" style={{ color: C.tertiary300 }}>{activeGroup.items.length} tools available</div>
          <div className="grid gap-2.5">
            {activeGroup.items.map(item => (
              <button key={item.id} onClick={() => setActiveItem(item)}
                className="flex items-center gap-3 p-3.5 rounded-xl text-left hover:shadow-sm transition-all hover:-translate-y-0.5"
                style={subcard}>
                <SubIcon icon={item.icon} color={activeGroup.color} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold" style={{ color: C.tertiary }}>{item.label}</div>
                  <div className="text-[10px]" style={{ color: C.tertiary300 }}>{item.desc}</div>
                </div>
                <ChevronRight size={13} style={{ color: C.tertiary300, flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 03 Contextual Mega Navigation ────────────────────────────────────────────

function C03MegaNav({ onBack: _onBack }: { onBack: () => void }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);

  if (activeItem) return (
    <div>
      <ConceptHeader n="03" title="Contextual Mega Navigation" desc="A contextual panel exposing all submodules without permanently occupying interface space." />
      <div className="rounded-2xl p-5" style={card}>
        {/* Fake header with active employee link */}
        <div className="flex items-center gap-2 mb-4 p-3 rounded-xl" style={{ background: C.purple100 }}>
          <LayoutGrid size={14} style={{ color: C.purpleIcon }} />
          <span className="text-[12px] font-semibold" style={{ color: C.purpleAccent }}>Employee</span>
          <ChevronRight size={12} style={{ color: C.tertiary300 }} />
          <span className="text-[12px]" style={{ color: C.tertiary }}>{activeItem.label}</span>
        </div>
        <BackBar label="Back to Employee" onBack={() => setActiveItem(null)} />
        <div className="flex items-center gap-3 mb-4">
          <SubIcon icon={activeItem.icon} color={GROUPS.find(g => g.items.some(i => i.id === activeItem.id))?.color} size="sm" />
          <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{activeItem.label}</div>
        </div>
        <div className="rounded-xl p-4" style={{ background: C.bg, border: "1px solid var(--border)" }}>
          <div className="space-y-2.5">{[68, 44, 82].map((w, i) => <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />)}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="03" title="Contextual Mega Navigation" desc="A contextual panel exposing all submodules without permanently occupying interface space." />
      <div className="rounded-2xl overflow-hidden relative" style={card}>
        {/* Simulated top bar */}
        <div className="flex items-center gap-3 px-5 py-3 border-b border-border" style={{ background: "var(--c-white)" }}>
          <span className="text-[12px] font-bold" style={{ color: C.tertiary }}>NotchHR</span>
          <div className="flex-1" />
          <button onClick={() => setPanelOpen(o => !o)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-medium border border-border hover:bg-muted transition-colors"
            style={{ color: panelOpen ? C.purpleAccent : C.tertiary, borderColor: panelOpen ? C.purple200 : undefined, background: panelOpen ? C.purple100 : undefined }}>
            <Users size={13} strokeWidth={1.75} />
            Employee
            <ChevronDown size={11} style={{ transform: panelOpen ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
          </button>
        </div>

        {/* Mega panel */}
        {panelOpen && (
          <div className="border-b border-border" style={{ background: "var(--c-white)" }}>
            <div className="px-5 py-4 grid gap-6" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
              {GROUPS.map(grp => (
                <div key={grp.id}>
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: grp.color }} />
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>{grp.label}</span>
                  </div>
                  {grp.items.map(item => (
                    <button key={item.id} onClick={() => { setActiveItem(item); setPanelOpen(false); }}
                      className="w-full flex items-center gap-2.5 py-2 px-2 rounded-lg text-left hover:bg-muted transition-colors">
                      <item.icon size={12} style={{ color: grp.color }} strokeWidth={1.75} />
                      <span className="text-[11px]" style={{ color: C.tertiary }}>{item.label}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content area */}
        <div className="p-5" style={{ background: C.bg, minHeight: 260 }}>
          {!panelOpen && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3" style={{ background: C.purple100 }}>
                <Users size={20} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
              </div>
              <div className="text-[13px] font-semibold mb-1" style={{ color: C.tertiary }}>Employee Module</div>
              <div className="text-[11px] mb-4" style={{ color: C.tertiary300 }}>Click "Employee" above to open the navigation panel</div>
              <button onClick={() => setPanelOpen(true)}
                className="text-[11px] font-semibold px-4 py-2 rounded-lg" style={{ background: C.purple, color: "white" }}>
                Open Employee Nav
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 04 Search-First Navigation ───────────────────────────────────────────────

function C04SearchFirst({ onBack: _onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query.trim()
    ? ALL_ITEMS.filter(i => i.label.toLowerCase().includes(query.toLowerCase()) || i.group.toLowerCase().includes(query.toLowerCase()))
    : [];

  const frequentItems = ALL_ITEMS.filter(i => FREQUENT.includes(i.id));

  if (activeItem) return (
    <div>
      <ConceptHeader n="04" title="Search-First Navigation" desc="Search-centered access with frequently used items and a browsable full directory." />
      <div className="rounded-2xl p-5" style={card}>
        <BackBar label="Employee" onBack={() => setActiveItem(null)} />
        <DestinationPage item={activeItem} onBack={() => setActiveItem(null)} />
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="04" title="Search-First Navigation" desc="Search-centered access with frequently used items and a browsable full directory." />
      <div className="rounded-2xl p-5" style={card}>
        <div className="text-center mb-5">
          <div className="text-[15px] font-bold mb-0.5" style={{ color: C.tertiary }}>Employee</div>
          <div className="text-[12px]" style={{ color: C.tertiary300 }}>What would you like to manage?</div>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.tertiary300 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setShowAll(false); }}
            placeholder="Search Employee…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border text-[12px] outline-none transition-all"
            style={{ background: "var(--c-white)", color: C.tertiary }}
            onFocus={e => (e.target.style.borderColor = C.purple200)}
            onBlur={e => (e.target.style.borderColor = "")}
          />
          {query && (
            <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X size={12} style={{ color: C.tertiary300 }} />
            </button>
          )}
        </div>

        {/* Results */}
        {query ? (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>Results</div>
            {results.length === 0 ? (
              <div className="py-4 text-center text-[12px]" style={{ color: C.tertiary300 }}>No results for "{query}"</div>
            ) : (
              <div className="space-y-1">
                {results.map(item => {
                  const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
                  return (
                    <button key={item.id} onClick={() => setActiveItem(item)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-muted transition-colors">
                      <SubIcon icon={item.icon} color={grp.color} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</div>
                        <div className="text-[10px]" style={{ color: C.tertiary300 }}>{item.group}</div>
                      </div>
                      <ChevronRight size={12} style={{ color: C.tertiary300 }} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : !showAll ? (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-2.5" style={{ color: C.tertiary300 }}>Frequently used</div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {frequentItems.map(item => {
                const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
                return (
                  <button key={item.id} onClick={() => setActiveItem(item)}
                    className="flex items-center gap-2.5 p-3 rounded-xl text-left hover:shadow-sm transition-all hover:-translate-y-0.5"
                    style={subcard}>
                    <SubIcon icon={item.icon} color={grp.color} size="sm" />
                    <span className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => setShowAll(true)}
              className="w-full py-2 rounded-xl text-[12px] font-medium border border-border hover:bg-muted transition-colors"
              style={{ color: C.tertiary }}>
              All Employee Tools →
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>All Employee Tools</div>
              <button onClick={() => setShowAll(false)} className="text-[11px]" style={{ color: C.purpleAccent }}>Show less</button>
            </div>
            {GROUPS.map(grp => (
              <div key={grp.id} className="mb-3">
                <div className="text-[10px] font-semibold mb-1.5 flex items-center gap-1.5" style={{ color: C.tertiary300 }}>
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: grp.color }} /> {grp.label}
                </div>
                <div className="space-y-0.5">
                  {grp.items.map(item => (
                    <button key={item.id} onClick={() => setActiveItem(item)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left hover:bg-muted transition-colors">
                      <item.icon size={12} style={{ color: grp.color }} strokeWidth={1.75} />
                      <span className="text-[12px]" style={{ color: C.tertiary }}>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

// ─── 05 Module Dashboard + All Tools ─────────────────────────────────────────

function C05ModuleDashboard({ onBack: _onBack }: { onBack: () => void }) {
  const [showAllTools, setShowAllTools] = useState(false);
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);

  const quickItems = ALL_ITEMS.filter(i => ["directory", "onboarding", "attendance", "leave"].includes(i.id));

  if (activeItem) return (
    <div>
      <ConceptHeader n="05" title="Module Dashboard + All Tools" desc="Simplified homepage with key tools prominently shown, full directory one step away." />
      <div className="rounded-2xl p-5" style={card}>
        <BackBar label="Employee Management" onBack={() => setActiveItem(null)} />
        <DestinationPage item={activeItem} onBack={() => setActiveItem(null)} />
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="05" title="Module Dashboard + All Tools" desc="Simplified homepage with key tools prominently shown, full directory one step away." />
      <div className="rounded-2xl p-5" style={card}>
        <div className="mb-5">
          <div className="text-[16px] font-bold mb-1" style={{ color: C.tertiary }}>Employee Management</div>
          <div className="text-[12px]" style={{ color: C.tertiary300 }}>Manage your organisation's people and employee lifecycle.</div>
        </div>

        {/* Quick access row */}
        <div className="grid grid-cols-4 gap-2.5 mb-5">
          {quickItems.map(item => {
            const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
            return (
              <button key={item.id} onClick={() => setActiveItem(item)}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl hover:shadow-sm transition-all hover:-translate-y-0.5 text-center"
                style={subcard}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: grp.color + "18" }}>
                  <item.icon size={16} style={{ color: grp.color }} strokeWidth={1.75} />
                </div>
                <span className="text-[10px] font-medium leading-snug" style={{ color: C.tertiary }}>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Frequently used */}
        <div className="mb-4">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: C.tertiary300 }}>Frequently used</div>
          <div className="space-y-1">
            {ALL_ITEMS.filter(i => ["profiles", "performance"].includes(i.id)).map(item => {
              const grp = GROUPS.find(g => g.items.some(i2 => i2.id === item.id))!;
              return (
                <button key={item.id} onClick={() => setActiveItem(item)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-muted transition-colors"
                  style={{ border: "1px solid var(--border)" }}>
                  <SubIcon icon={item.icon} color={grp.color} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</div>
                    <div className="text-[10px]" style={{ color: C.tertiary300 }}>{item.desc}</div>
                  </div>
                  <ChevronRight size={12} style={{ color: C.tertiary300 }} />
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={() => setShowAllTools(true)}
          className="w-full py-2.5 rounded-xl text-[12px] font-semibold border border-border hover:bg-muted transition-colors flex items-center justify-center gap-1.5"
          style={{ color: C.purpleAccent }}>
          All Employee Tools <ChevronRight size={13} />
        </button>

        {/* All Tools overlay */}
        {showAllTools && (
          <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.3)" }}
            onClick={e => { if (e.target === e.currentTarget) setShowAllTools(false); }}>
            <div className="w-full max-w-lg rounded-t-3xl overflow-hidden shadow-2xl" style={{ background: "var(--c-white)", maxHeight: "70vh" }}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="text-[13px] font-bold" style={{ color: C.tertiary }}>All Employee Tools</div>
                <button onClick={() => setShowAllTools(false)}><X size={16} style={{ color: C.tertiary300 }} /></button>
              </div>
              <div className="overflow-y-auto p-5">
                {GROUPS.map(grp => (
                  <div key={grp.id} className="mb-4">
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: grp.color }} />
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>{grp.label}</span>
                    </div>
                    <div className="space-y-1">
                      {grp.items.map(item => (
                        <button key={item.id} onClick={() => { setActiveItem(item); setShowAllTools(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left hover:bg-muted transition-colors">
                          <item.icon size={13} style={{ color: grp.color }} strokeWidth={1.75} />
                          <span className="text-[12px]" style={{ color: C.tertiary }}>{item.label}</span>
                          <ChevronRight size={11} style={{ color: C.tertiary300, marginLeft: "auto" }} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 06 Progressive Navigation ────────────────────────────────────────────────

type ProgLevel = "module" | "category" | "item"

function C06Progressive({ onBack: _onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<ProgLevel>("module");
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [selectedItem, setSelectedItem] = useState<SubItem | null>(null);

  const enter = (grp: Group) => { setSelectedGroup(grp); setLevel("category"); };
  const select = (item: SubItem) => { setSelectedItem(item); setLevel("item"); };

  return (
    <div>
      <ConceptHeader n="06" title="Progressive Navigation" desc="Three-level reveal: Module → Category → Submodules. Complexity appears only when needed." />
      <div className="rounded-2xl overflow-hidden" style={{ ...card, minHeight: 420 }}>
        {/* Breadcrumb trail */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-border text-[11px]" style={{ background: "var(--c-white)" }}>
          <button onClick={() => { setLevel("module"); setSelectedGroup(null); setSelectedItem(null); }}
            className="font-medium hover:underline" style={{ color: level === "module" ? C.purpleAccent : C.tertiary300 }}>
            Employee
          </button>
          {selectedGroup && (
            <>
              <ChevronRight size={10} style={{ color: C.tertiary300 }} />
              <button onClick={() => { setLevel("category"); setSelectedItem(null); }}
                className="font-medium hover:underline" style={{ color: level === "category" ? C.purpleAccent : C.tertiary300 }}>
                {selectedGroup.label}
              </button>
            </>
          )}
          {selectedItem && (
            <>
              <ChevronRight size={10} style={{ color: C.tertiary300 }} />
              <span className="font-medium" style={{ color: C.tertiary }}>{selectedItem.label}</span>
            </>
          )}
        </div>

        <div className="p-5" style={{ background: C.bg }}>
          {level === "module" && (
            <div>
              <div className="mb-4">
                <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>Employee</div>
                <div className="text-[11px] mt-0.5" style={{ color: C.tertiary300 }}>Choose a category to explore</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {GROUPS.map(grp => (
                  <button key={grp.id} onClick={() => enter(grp)}
                    className="flex items-center gap-3 p-4 rounded-2xl text-left hover:shadow-md transition-all hover:-translate-y-1"
                    style={{ background: "var(--c-white)", border: `2px solid ${grp.color}22` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: grp.color + "18" }}>
                      <Hash size={16} style={{ color: grp.color }} strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-[13px] font-bold" style={{ color: C.tertiary }}>{grp.label}</div>
                      <div className="text-[10px]" style={{ color: C.tertiary300 }}>{grp.items.length} tools</div>
                    </div>
                    <ChevronRight size={14} style={{ color: C.tertiary300, marginLeft: "auto" }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {level === "category" && selectedGroup && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: selectedGroup.color + "18" }}>
                  <Hash size={14} style={{ color: selectedGroup.color }} strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{selectedGroup.label}</div>
                  <div className="text-[10px]" style={{ color: C.tertiary300 }}>{selectedGroup.items.length} submodules</div>
                </div>
              </div>
              <div className="space-y-2">
                {selectedGroup.items.map(item => (
                  <button key={item.id} onClick={() => select(item)}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl text-left hover:shadow-sm transition-all hover:-translate-y-0.5"
                    style={subcard}>
                    <SubIcon icon={item.icon} color={selectedGroup.color} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold" style={{ color: C.tertiary }}>{item.label}</div>
                      <div className="text-[11px]" style={{ color: C.tertiary300 }}>{item.desc}</div>
                    </div>
                    <ChevronRight size={14} style={{ color: C.tertiary300 }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {level === "item" && selectedItem && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <SubIcon icon={selectedItem.icon} color={selectedGroup?.color} />
                <div>
                  <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>{selectedItem.label}</div>
                  <div className="text-[11px]" style={{ color: C.tertiary300 }}>{selectedItem.desc}</div>
                </div>
              </div>
              <div className="rounded-xl p-4" style={{ background: "var(--c-white)", border: "1px solid var(--border)" }}>
                <div className="space-y-2.5">{[70, 48, 82].map((w, i) => <div key={i} className="h-2 rounded-full" style={{ width: `${w}%`, background: C.purple100 }} />)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 07 Command Center ────────────────────────────────────────────────────────

function C07CommandCenter({ onBack: _onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query.trim()
    ? ALL_ITEMS.filter(i =>
        i.label.toLowerCase().includes(query.toLowerCase()) ||
        i.desc.toLowerCase().includes(query.toLowerCase()) ||
        i.group.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  if (activeItem) return (
    <div>
      <ConceptHeader n="07" title="Command Center" desc="Fast contextual search with instant results. Discover by name, don't browse to find." />
      <div className="rounded-2xl p-5" style={card}>
        <BackBar label="Employee Command Center" onBack={() => setActiveItem(null)} />
        <DestinationPage item={activeItem} onBack={() => setActiveItem(null)} />
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="07" title="Command Center" desc="Fast contextual search with instant results. Discover by name, don't browse to find." />
      <div className="rounded-2xl p-5" style={card}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: C.purple100 }}>
            <Zap size={18} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-[15px] font-bold" style={{ color: C.tertiary }}>Employee Command Center</div>
            <div className="text-[11px]" style={{ color: C.tertiary300 }}>Search or browse your tools</div>
          </div>
        </div>

        {/* Search with inline results */}
        <div className="relative mb-4">
          <div className="flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 transition-all"
            style={{ background: "var(--c-white)", borderColor: focused ? C.purple : "var(--border)" }}>
            <Search size={15} style={{ color: focused ? C.purpleIcon : C.tertiary300, flexShrink: 0 }} />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Quick Navigation — search Employee tools…"
              className="flex-1 text-[12px] outline-none bg-transparent"
              style={{ color: C.tertiary }}
            />
            {query ? (
              <button onClick={() => setQuery("")}><X size={12} style={{ color: C.tertiary300 }} /></button>
            ) : (
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded" style={{ background: C.tertiary100, color: C.tertiary300 }}>⌘K</span>
            )}
          </div>

          {/* Inline dropdown */}
          {query && (
            <div className="absolute top-full left-0 right-0 mt-1 z-20 rounded-xl border border-border shadow-lg overflow-hidden" style={{ background: "var(--c-white)" }}>
              {results.length === 0 ? (
                <div className="py-4 text-center text-[11px]" style={{ color: C.tertiary300 }}>No results for "{query}"</div>
              ) : results.map(item => {
                const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
                return (
                  <button key={item.id} onMouseDown={() => { setActiveItem(item); setQuery(""); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors text-left">
                    <item.icon size={13} style={{ color: grp.color }} strokeWidth={1.75} />
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</span>
                      <span className="text-[10px] ml-2" style={{ color: C.tertiary300 }}>{item.group}</span>
                    </div>
                    <ChevronRight size={11} style={{ color: C.tertiary300 }} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Browse sections */}
        {!query && (
          <div className="grid grid-cols-2 gap-3">
            {GROUPS.map(grp => (
              <div key={grp.id} className="rounded-xl p-3.5" style={{ background: C.bg, border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: grp.color }} />
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>{grp.label}</span>
                </div>
                {grp.items.map(item => (
                  <button key={item.id} onClick={() => setActiveItem(item)}
                    className="w-full flex items-center gap-2 py-1.5 px-1.5 rounded-lg hover:bg-muted transition-colors text-left">
                    <item.icon size={11} style={{ color: grp.color }} strokeWidth={1.75} />
                    <span className="text-[11px]" style={{ color: C.tertiary }}>{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 08 Hybrid Navigation ─────────────────────────────────────────────────────

function C08Hybrid({ onBack: _onBack }: { onBack: () => void }) {
  const [localGroup, setLocalGroup] = useState<Group | null>(null);
  const [activeItem, setActiveItem] = useState<SubItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = searchQuery.trim()
    ? ALL_ITEMS.filter(i => i.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const quickItems = ALL_ITEMS.filter(i => FREQUENT.includes(i.id));

  if (activeItem) return (
    <div>
      <ConceptHeader n="08" title="Hybrid Navigation" desc="Three layers: Global app launcher → Local module nav → Quick access search." />
      <div className="rounded-2xl overflow-hidden" style={card}>
        {/* Simulated global bar */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border" style={{ background: C.purple }}>
          <LayoutGrid size={14} style={{ color: "rgba(255,255,255,.7)" }} />
          <span className="text-[11px] font-semibold text-white">App Launcher</span>
          <ChevronRight size={10} style={{ color: "rgba(255,255,255,.4)" }} />
          <span className="text-[11px] text-white opacity-80">Employee</span>
        </div>
        <div className="p-5" style={{ background: C.bg }}>
          <BackBar label="Employee" onBack={() => setActiveItem(null)} />
          <DestinationPage item={activeItem} onBack={() => setActiveItem(null)} />
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <ConceptHeader n="08" title="Hybrid Navigation" desc="Three layers: Global app launcher → Local module nav → Quick access search." />
      <div className="rounded-2xl overflow-hidden" style={card}>
        {/* Layer 1: Global app bar */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-border" style={{ background: C.purple }}>
          <LayoutGrid size={14} style={{ color: "rgba(255,255,255,.7)" }} />
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "rgba(255,255,255,.5)" }}>Global</span>
          <span className="mx-1 text-white opacity-30">·</span>
          {["Dashboard", "Employee", "Payroll", "Leave", "Performance"].map((m, i) => (
            <span key={m} className="text-[11px] px-2 py-0.5 rounded-md"
              style={{ color: i === 1 ? C.purple : "rgba(255,255,255,.65)", background: i === 1 ? "white" : undefined, fontWeight: i === 1 ? 700 : 400 }}>
              {m}
            </span>
          ))}
          <MoreHorizontal size={14} style={{ color: "rgba(255,255,255,.4)", marginLeft: "auto" }} />
        </div>

        <div className="flex" style={{ minHeight: 380 }}>
          {/* Layer 2: Local nav */}
          <div className="flex-shrink-0 border-r border-border py-3" style={{ width: 165, background: "var(--c-white)" }}>
            <div className="px-3 pb-2 mb-1 border-b border-border">
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.tertiary300 }}>Local · Employee</div>
            </div>
            {GROUPS.map(grp => (
              <button key={grp.id} onClick={() => setLocalGroup(localGroup?.id === grp.id ? null : grp)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-muted transition-colors"
                style={{ background: localGroup?.id === grp.id ? C.purple100 : undefined }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: grp.color }} />
                <span className="text-[11px] font-medium flex-1" style={{ color: localGroup?.id === grp.id ? C.purpleAccent : C.tertiary }}>{grp.label}</span>
                <ChevronDown size={10} style={{ color: C.tertiary300, transform: localGroup?.id === grp.id ? "none" : "rotate(-90deg)", transition: "transform .15s" }} />
              </button>
            ))}
          </div>

          {/* Layer 3 / Content */}
          <div className="flex-1 p-4" style={{ background: C.bg }}>
            {/* Quick access search */}
            <div className="relative mb-4">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border transition-all"
                style={{ background: "var(--c-white)", borderColor: searchFocused ? C.purple : "var(--border)" }}>
                <Command size={12} style={{ color: C.tertiary300, flexShrink: 0 }} />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  placeholder="Quick access…"
                  className="flex-1 text-[11px] outline-none bg-transparent"
                  style={{ color: C.tertiary }}
                />
                {!searchQuery && <span className="text-[9px] font-mono" style={{ color: C.tertiary300 }}>⌘K</span>}
              </div>
              {searchQuery && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 z-20 rounded-xl border border-border shadow-lg overflow-hidden"
                  style={{ background: "var(--c-white)" }}>
                  {searchResults.map(item => {
                    const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
                    return (
                      <button key={item.id} onMouseDown={() => { setActiveItem(item); setSearchQuery(""); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-muted transition-colors text-left">
                        <item.icon size={12} style={{ color: grp.color }} strokeWidth={1.75} />
                        <span className="text-[11px]" style={{ color: C.tertiary }}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Content based on local nav selection */}
            {localGroup ? (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider mb-2.5" style={{ color: C.tertiary300 }}>{localGroup.label}</div>
                <div className="space-y-1.5">
                  {localGroup.items.map(item => (
                    <button key={item.id} onClick={() => setActiveItem(item)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:shadow-sm transition-all hover:-translate-y-0.5"
                      style={subcard}>
                      <SubIcon icon={item.icon} color={localGroup.color} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-medium" style={{ color: C.tertiary }}>{item.label}</div>
                        <div className="text-[10px]" style={{ color: C.tertiary300 }}>{item.desc}</div>
                      </div>
                      <ChevronRight size={12} style={{ color: C.tertiary300 }} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider mb-2.5" style={{ color: C.tertiary300 }}>Frequently used</div>
                <div className="grid grid-cols-2 gap-2">
                  {quickItems.map(item => {
                    const grp = GROUPS.find(g => g.items.some(i => i.id === item.id))!;
                    return (
                      <button key={item.id} onClick={() => setActiveItem(item)}
                        className="flex items-center gap-2 p-2.5 rounded-xl text-left hover:shadow-sm transition-all"
                        style={subcard}>
                        <SubIcon icon={item.icon} color={grp.color} size="sm" />
                        <span className="text-[11px] font-medium" style={{ color: C.tertiary }}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 p-3 rounded-xl text-[10px]" style={{ background: C.purple100 }}>
                  <div className="font-semibold mb-0.5" style={{ color: C.purpleAccent }}>How this works</div>
                  <div style={{ color: C.tertiary300 }}>
                    <strong>App Launcher</strong> → Where am I going?<br />
                    <strong>Local Nav</strong> → What can I do here?<br />
                    <strong>Quick Access</strong> → Take me there.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Concept cards data ────────────────────────────────────────────────────────

const CONCEPTS = [
  {
    id: "c01", n: "01", label: "Module Hub",
    desc: "A dedicated landing page per module with grouped submodule cards. Users choose their destination from a clear, organized overview.",
    icon: LayoutGrid, component: C01ModuleHub,
  },
  {
    id: "c02", n: "02", label: "Local Navigation",
    desc: "A persistent module-specific sidebar showing major categories. Selecting a category reveals its submodules in the main pane.",
    icon: Hash, component: C02LocalNav,
  },
  {
    id: "c03", n: "03", label: "Contextual Mega Navigation",
    desc: "A triggered panel exposing all submodules organized by group. Full access without permanently occupying screen space.",
    icon: MoreHorizontal, component: C03MegaNav,
  },
  {
    id: "c04", n: "04", label: "Search-First Navigation",
    desc: "Search takes the lead. Frequently used items surface immediately; a full directory expands on demand.",
    icon: Search, component: C04SearchFirst,
  },
  {
    id: "c05", n: "05", label: "Module Dashboard + All Tools",
    desc: "A simplified homepage with 4–6 key tools prominently featured. Everything else is one tap away.",
    icon: Sparkles, component: C05ModuleDashboard,
  },
  {
    id: "c06", n: "06", label: "Progressive Navigation",
    desc: "Three-level reveal: Module → Category → Submodule. Complexity unfolds only when the user drills in.",
    icon: ChevronRight, component: C06Progressive,
  },
  {
    id: "c07", n: "07", label: "Command Center",
    desc: "A fast, search-powered control surface. Browse or search — either path lands you exactly where you need to be.",
    icon: Command, component: C07CommandCenter,
  },
  {
    id: "c08", n: "08", label: "Hybrid Navigation",
    desc: "Three cooperative layers: global launcher, local module nav, and quick-access search — each answering a different user question.",
    icon: Zap, component: C08Hybrid,
  },
];

// ─── Landing page ─────────────────────────────────────────────────────────────

function Landing({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Hero */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-3"
          style={{ background: C.purple100, color: C.purpleAccent }}>
          Exploration Lab · Employee Module
        </div>
        <h1 className="text-[24px] font-bold mb-2" style={{ color: C.tertiary }}>Information Architecture 1</h1>
        <p className="text-[13px] leading-relaxed max-w-xl" style={{ color: C.tertiary400 }}>
          Explore navigation concepts for complex NotchHR modules.
        </p>
        <div className="mt-3 p-3 rounded-xl max-w-xl text-[11px] leading-relaxed" style={{ background: C.purple100, color: C.tertiary300 }}>
          This is an isolated exploration space. These prototypes do not affect the existing NotchHR product.
          Each concept uses the <strong>Employee module</strong> as the test case — 11 submodules across 4 groups.
        </div>
      </div>

      {/* Concept grid */}
      <div className="grid grid-cols-2 gap-4">
        {CONCEPTS.map(concept => (
          <button key={concept.id} onClick={() => onSelect(concept.id)}
            className="text-left p-5 rounded-2xl border border-border hover:shadow-md transition-all hover:-translate-y-1 group"
            style={{ background: "var(--c-white)" }}>
            <div className="flex items-start gap-3 mb-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: C.purple100 }}>
                <concept.icon size={16} style={{ color: C.purpleIcon }} strokeWidth={1.75} />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: C.tertiary300 }}>{concept.n}</div>
                <div className="text-[14px] font-bold leading-snug" style={{ color: C.tertiary }}>{concept.label}</div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed mb-3" style={{ color: C.tertiary400 }}>{concept.desc}</p>
            <div className="flex items-center gap-1 text-[11px] font-semibold transition-all group-hover:gap-2" style={{ color: C.purpleAccent }}>
              Explore prototype <ChevronRight size={12} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Root page ─────────────────────────────────────────────────────────────────

export function IA1Page({ onBack }: { onBack: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = CONCEPTS.find(c => c.id === activeId);

  return (
    <div className="min-h-full" style={{ background: C.bg, fontFamily: "Poppins, sans-serif" }}>
      {/* Page header */}
      <div className="sticky top-0 z-30 border-b border-border" style={{ background: "var(--c-white)" }}>
        <div className="max-w-4xl mx-auto px-6 py-3 flex items-center gap-4">
          <button
            onClick={activeId ? () => setActiveId(null) : onBack}
            className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-muted transition-colors flex-shrink-0"
            style={{ border: "1px solid var(--border)" }}>
            <ArrowLeft size={15} style={{ color: C.tertiary }} />
          </button>
          <div className="flex-1 min-w-0">
            {activeId && active ? (
              <>
                <div className="text-[11px]" style={{ color: C.tertiary300 }}>Information Architecture 1 → {active.n}</div>
                <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>{active.label}</div>
              </>
            ) : (
              <>
                <div className="text-[14px] font-bold" style={{ color: C.tertiary }}>Information Architecture 1</div>
                <div className="text-[11px]" style={{ color: C.tertiary300 }}>8 navigation concepts · Employee module · Exploration lab</div>
              </>
            )}
          </div>
          {activeId && (
            <button onClick={() => setActiveId(null)}
              className="text-[11px] font-medium px-3 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
              style={{ color: C.tertiary }}>
              All concepts
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {active ? (
        <div className="max-w-4xl mx-auto px-6 py-7">
          <active.component onBack={() => setActiveId(null)} />
        </div>
      ) : (
        <Landing onSelect={setActiveId} />
      )}
    </div>
  );
}
