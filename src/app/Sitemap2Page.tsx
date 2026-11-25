import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowLeft, Search, X } from "lucide-react";

// ══════════════════════════════════════════════════════════════════════════════
// DATA — notchhr-IA-2.txt  ·  exact names  ·  exact order  ·  exact hierarchy
// ══════════════════════════════════════════════════════════════════════════════

interface SubItem { label: string; children?: string[]; }
interface Module  { id: string; label: string; items: SubItem[]; }

const MODULES: Module[] = [
  // ── Row 0 ────────────────────────────────────────────────────────────────
  { id: "events",           label: "Events",                   items: [] },
  { id: "volunteer1",       label: "Volunteer",
    items: [
      { label: "Dashboard" }, { label: "Categories" },
      { label: "Volunteering Event" }, { label: "Event Requests" },
    ],
  },
  { id: "employee",         label: "Employee",
    items: [
      { label: "All Employees" }, { label: "Department" }, { label: "Branch" },
      { label: "Business Unit" }, { label: "Division" }, { label: "Add Employee" },
      { label: "Setup Teams" }, { label: "Bonuses" }, { label: "Deductions" },
      { label: "Tax Reliefs" }, { label: "Benefits" }, { label: "Cadre" },
      { label: "Employee Transfer" },
    ],
  },
  // ── Row 1 ────────────────────────────────────────────────────────────────
  { id: "confirmation",     label: "Confirmation",
    items: [{ label: "Policies" }, { label: "Evaluations" }],
  },
  { id: "enps",             label: "ENPS",
    items: [{ label: "Surveys" }],
  },
  { id: "safety",           label: "Safety Incident Reports",
    items: [{ label: "Reports" }],
  },
  { id: "payments",         label: "Payments",                 items: [] },
  // ── Row 2 ────────────────────────────────────────────────────────────────
  { id: "grievance",        label: "Grievance & Disciplinary",
    items: [
      { label: "Policy" }, { label: "Reports" },
      { label: "Query & Response" }, { label: "Case" },
    ],
  },
  { id: "attendance",       label: "Attendance",
    items: [
      { label: "Attendance List" }, { label: "Devices List" },
      { label: "Shift Management" }, { label: "Attendance Settings" },
    ],
  },
  { id: "exit",             label: "Exit Management",
    items: [
      { label: "Policies" }, { label: "Terminations" }, { label: "Requests" },
      { label: "Templates" }, { label: "Settings" },
    ],
  },
  { id: "leave",            label: "Leave",
    items: [{ label: "Leave Application" }, { label: "Setup" }],
  },
  // ── Row 3 ────────────────────────────────────────────────────────────────
  { id: "promotions",       label: "Promotions",
    items: [
      { label: "Policies" }, { label: "Requests" }, { label: "Report" },
      { label: "Committee" }, { label: "Settings" },
    ],
  },
  { id: "timetracker",      label: "Time Tracker",
    items: [
      { label: "Dashboard" }, { label: "Employee Dashboard" }, { label: "Real Time" },
      { label: "Reports" }, { label: "Timeline" }, { label: "Captures" },
      { label: "Edit Time" }, { label: "Payroll" }, { label: "Settings" },
    ],
  },
  { id: "projects",         label: "Projects",                 items: [] },
  { id: "pendingapprovals", label: "Pending Approvals",        items: [] },
  // ── Row 4 ────────────────────────────────────────────────────────────────
  { id: "recruitment",      label: "Recruitment",
    items: [
      { label: "Job Opportunities" }, { label: "Application Form" }, { label: "Job Requests" },
      { label: "Talent Pool" }, { label: "Interviews" }, { label: "Pre-Employment Test" },
      { label: "Onboarding" }, { label: "Settings" },
    ],
  },
  { id: "requisition",      label: "Requisition",
    items: [
      { label: "Work Tools" }, { label: "Consumables" },
      { label: "Cash Requisitions" }, { label: "Other Requisitions" },
    ],
  },
  { id: "meetings",         label: "Meetings",                 items: [] },
  { id: "health",           label: "Health",
    items: [
      { label: "Pay Via MyXalary" }, { label: "Buy a Health Plan" }, { label: "Purchase History" },
    ],
  },
  // ── Row 5 ────────────────────────────────────────────────────────────────
  { id: "performance",      label: "Performance",
    items: [
      { label: "Assessment Cycle" }, { label: "Goals" }, { label: "Recommendations" },
      { label: "Assessment Settings" }, { label: "Goal Settings" },
      { label: "KPI Library" }, { label: "Goal Reports" },
    ],
  },
  { id: "chats",            label: "Chats & Announcements",
    items: [{ label: "Settings" }],
  },
  { id: "jobroles",         label: "Job Roles & Competency",   items: [] },
  { id: "ld",               label: "Learning & Development",
    items: [
      { label: "Trainings" }, { label: "Requests" }, { label: "Feedback" },
      { label: "Courses" }, { label: "Budget & Expenditure" },
      { label: "ROI" }, { label: "Training Providers" },
    ],
  },
  // ── Row 6 ────────────────────────────────────────────────────────────────
  { id: "elearning",        label: "E-Learning",
    items: [
      { label: "Upload Course" }, { label: "Organization Courses" }, { label: "Courses from Notch" },
      { label: "Learning Paths" }, { label: "Study Reports" }, { label: "Recommendations" },
      { label: "Published Courses" }, { label: "Unpublished Courses" }, { label: "Attempts" },
    ],
  },
  { id: "talent",           label: "Talent Management",
    items: [
      { label: "Career Development" }, { label: "Succession Planning" },
      { label: "Talent Review" }, { label: "Settings" },
    ],
  },
  { id: "reports",          label: "Reports",
    items: [
      { label: "Performance Report" }, { label: "Recruitment Report" }, { label: "Payroll Report" },
      { label: "Employee Report" }, { label: "Compensation KPI" },
      { label: "Culture KPI" }, { label: "Employment KPI" },
    ],
  },
  { id: "dms",              label: "Document Management System",
    items: [{ label: "Documents" }, { label: "Document Settings" }],
  },
  // ── Row 7 (partial — 2 of 4 columns) ─────────────────────────────────────
  { id: "organogram",       label: "Organogram",
    items: [
      { label: "Reporting Line Organogram" }, { label: "Department Organogram" },
    ],
  },
  { id: "settings",         label: "Settings",
    items: [
      // Approval Workflow is a Settings sub-section; its children are preserved
      {
        label: "Approval Workflow",
        children: [
          "Employee Information Updates",
          "Leave Request",
          "Recall From Leave Request",
          "Employee Employment Status Updates",
          "Employee Compensation Updates",
          "Requisition - Cash Advance",
          "Requisition - Work Tools & Consumables",
          "Requisition - Cash Reimbursement",
          "Requisition - Other Requisitions",
          "Training Request",
          "Employee Bank Information Updates",
          "Performance Goals",
          "Job Request",
          "Employee Final Benefits",
          "Employee Termination/Resignation Request",
          "Shift Swap/Change Request",
          "Re-employment Request",
          "Attendance Escalation Request",
          "Employee Transfer Request",
          "Employee Identification Updates",
          "Volunteering Event Creation",
          "Volunteering Hours Submission",
          "Volunteering Event Application",
          "Document Upload Request",
          "Employee Tax Relief Application",
          "Employee Next of Kin and Beneficiary Information Updates",
          "KPI Library",
          "Time Tracker Manual Time Request",
          "Talent Nomination",
        ],
      },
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

// ══════════════════════════════════════════════════════════════════════════════
// CSS TREE CONNECTOR DESIGN TOKENS
//
// Each TreeItem renders its own spine segment + horizontal branch using
// position:absolute divs.  Stacked items produce a seamless ├── / └── tree.
//
// Alignment proof:
//   depth 0: spine at x=SX (8), branch 8→8+BL (8→26), text starts at PL (26) ✓
//   depth 1: inner offset = PL(26)+ML(16) = 42; spine at 42+SX(8)=50; branch 50→68;
//             text at 42+PL(26)=68 ✓
// ══════════════════════════════════════════════════════════════════════════════

const SPINE_CLR = "#C0AED6"; // connector line colour
const SW        = 1.5;       // stroke width (px)
const SX        = 8;         // spine X offset within paddingLeft area
const PL        = 26;        // item paddingLeft (must equal SX + BL)
const BL        = 18;        // branch length  (SX + BL = PL → branch ends at text)
const ML        = 16;        // marginLeft for nested children container

// ──────────────────────────────────────────────────────────────────────────────
// TREE ITEM
// ──────────────────────────────────────────────────────────────────────────────

function TreeItem({
  label, isLast, children, depth = 0,
}: {
  label: string;
  isLast: boolean;
  children?: string[];
  depth?: number;
}) {
  const hasChildren = !!children?.length;

  return (
    <div style={{ position: "relative", paddingLeft: PL }}>

      {/* ── Vertical spine ─────────────────────────────────────────────────
          Non-last items and group headers: bottom: 0 (full height — connects
          seamlessly to the next sibling's spine top).
          Last leaf:  bottom: 50% (spine stops at the branch midpoint).        */}
      <div style={{
        position: "absolute",
        left: SX, top: 0,
        bottom: isLast && !hasChildren ? "50%" : 0,
        width: SW,
        background: SPINE_CLR,
        pointerEvents: "none",
      }} />

      {/* ── Horizontal branch ──────────────────────────────────────────────
          Group header (hasChildren): branch at a fixed pixel offset from top,
          so it aligns with the first line of text regardless of item height.
          Leaf item: branch at 50% (vertical centre of the item row).           */}
      <div style={{
        position: "absolute",
        left: SX,
        top: hasChildren ? 15 : "50%",
        transform: hasChildren ? "none" : "translateY(-50%)",
        width: BL, height: SW,
        background: SPINE_CLR,
        pointerEvents: "none",
      }} />

      {/* ── Label ────────────────────────────────────────────────────────── */}
      <div style={{
        padding: hasChildren ? "4px 0 3px" : "5px 0",
        fontSize: depth > 0 ? 13 : 14,
        fontWeight: hasChildren ? 600 : 400,
        color: hasChildren ? "#5B2D8F" : "#44405E",
        lineHeight: 1.55,
        wordBreak: "break-word",
        fontFamily: "Poppins, sans-serif",
      }}>
        {label}
      </div>

      {/* ── Nested children (Approval Workflow → its items in Settings) ─── */}
      {hasChildren && (
        <div style={{ marginLeft: ML }}>
          {/* Small bridge from group label to first child's spine */}
          <div style={{ marginLeft: SX, width: SW, height: 8, background: SPINE_CLR }} />
          {children.map((child, j) => (
            <TreeItem
              key={j}
              label={child}
              isLast={j === children.length - 1}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// MODULE COLUMN  —  L2 header card  +  L3 tree below it
// ──────────────────────────────────────────────────────────────────────────────

function ModuleColumn({
  mod, modRef, highlight, dim,
}: {
  mod: Module;
  modRef: (el: HTMLDivElement | null) => void;
  highlight: boolean;
  dim: boolean;
}) {
  return (
    <div style={{ opacity: dim ? 0.14 : 1, transition: "opacity 0.2s" }}>

      {/* ── Level 2 card — purple accent top border, clean white body ──── */}
      <div
        ref={modRef}
        style={{
          background: "#FFFFFF",
          border: "1px solid #E2DAF0",
          borderTop: `3px solid ${highlight ? "#D62196" : "#440F7C"}`,
          borderRadius: "8px 8px 6px 6px",
          padding: "12px 16px 13px",
          boxShadow: "0 1px 8px rgba(68,15,124,0.07)",
        }}
      >
        <div style={{
          fontSize: 18,
          fontWeight: 700,
          color: highlight ? "#D62196" : "#440F7C",
          lineHeight: 1.3,
          wordBreak: "break-word",
          fontFamily: "Poppins, sans-serif",
        }}>
          {mod.label}
        </div>
      </div>

      {/* ── Level 3 tree ─────────────────────────────────────────────────── */}
      {mod.items.length > 0 && (
        <>
          {/* Short bridge: module card bottom → first tree-item spine top */}
          <div style={{ marginLeft: SX, width: SW, height: 14, background: SPINE_CLR }} />
          {mod.items.map((item, j) => (
            <TreeItem
              key={j}
              label={item.label}
              isLast={j === mod.items.length - 1}
              children={item.children}
            />
          ))}
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ══════════════════════════════════════════════════════════════════════════════

type L4 = [number, number, number, number];

export function Sitemap2Page({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState("");

  // ── Refs ─────────────────────────────────────────────────────────────────
  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef      = useRef<HTMLDivElement>(null);
  // modRefs[i] → module header card div (measured for SVG Dashboard→Module lines)
  const modRefs      = useRef<(HTMLDivElement | null)[]>(Array(29).fill(null));

  // ── SVG state: Dashboard → Module connectors ─────────────────────────────
  const [lines, setLines] = useState<L4[]>([]);
  const [dots,  setDots]  = useState<[number, number][]>([]);
  const [svgH,  setSvgH]  = useState(600);

  // ── Measure real DOM positions ────────────────────────────────────────────
  const measure = useCallback(() => {
    const container = containerRef.current;
    const rootEl    = rootRef.current;
    if (!container || !rootEl) return;

    const cR = container.getBoundingClientRect();
    const rR = rootEl.getBoundingClientRect();

    const rootCX = rR.left - cR.left + rR.width  / 2;
    const rootBY = rR.bottom - cR.top;

    const newLines: L4[] = [];
    const newDots:  [number, number][] = [];

    // Collect module card top-centers
    interface Pos { cx: number; top: number; }
    const posList: Pos[] = [];
    for (let i = 0; i < 29; i++) {
      const el = modRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      posList.push({ cx: r.left - cR.left + r.width / 2, top: r.top - cR.top });
    }

    // Group into grid rows (shared topY within 20 px)
    const sorted = [...posList].sort((a, b) =>
      Math.abs(a.top - b.top) < 20 ? a.cx - b.cx : a.top - b.top
    );
    const rows: Pos[][] = [];
    let rY = -99999, cur: Pos[] = [];
    for (const p of sorted) {
      if (p.top - rY > 20) { if (cur.length) rows.push(cur); cur = [p]; rY = p.top; }
      else cur.push(p);
    }
    if (cur.length) rows.push(cur);

    const BUS = 38; // px above each row of modules for the horizontal bus line

    if (rows.length) {
      // Single vertical trunk: root card bottom → lowest bus
      newLines.push([rootCX, rootBY, rootCX, rows[rows.length - 1][0].top - BUS]);

      for (const row of rows) {
        const busY = row[0].top - BUS;
        const lx   = Math.min(...row.map(p => p.cx));
        const rx   = Math.max(...row.map(p => p.cx));

        // Extend bus to include trunk junction (handles partial final row)
        newLines.push([Math.min(lx, rootCX), busY, Math.max(rx, rootCX), busY]);
        newDots.push([rootCX, busY]); // trunk–bus junction

        for (const p of row) {
          newLines.push([p.cx, busY, p.cx, p.top]); // vertical drop to module
          newDots.push([p.cx, busY]);                // bus–drop junction
          newDots.push([p.cx, p.top]);               // module entry dot
        }
      }
    }

    setLines(newLines);
    setDots(newDots);
    setSvgH(container.scrollHeight + 120);
  }, []);

  useEffect(() => {
    const t = setTimeout(measure, 100);
    const ro = new ResizeObserver(() => setTimeout(measure, 20));
    if (containerRef.current) ro.observe(containerRef.current);
    return () => { clearTimeout(t); ro.disconnect(); };
  }, [measure]);

  // ── Search ────────────────────────────────────────────────────────────────
  const q        = query.toLowerCase().trim();
  const matchIds = new Set<string>(
    q ? MODULES.filter(m =>
      m.label.toLowerCase().includes(q) ||
      m.items.some(it =>
        it.label.toLowerCase().includes(q) ||
        it.children?.some(c => c.toLowerCase().includes(q))
      )
    ).map(m => m.id) : []
  );
  const hasQ = q.length > 0;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{
      display: "flex", flexDirection: "column", height: "100%",
      fontFamily: "Poppins, ui-sans-serif, sans-serif",
    }}>

      {/* ── Navigation bar ─────────────────────────────────────────────── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "9px 20px", background: "#FFFFFF",
        borderBottom: "1px solid #EDE7F5", flexShrink: 0,
      }}>
        <button
          onClick={onBack}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            fontSize: 13, fontWeight: 600, color: "#440F7C",
            background: "none", border: "none", cursor: "pointer",
            padding: "5px 10px", borderRadius: 6,
          }}
        >
          <ArrowLeft size={14} /> Back
        </button>

        <div style={{ width: 1, height: 18, background: "#EDE7F5" }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: "#1A1A2E" }}>Sitemap 2</span>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Search
              size={13}
              style={{ position: "absolute", left: 10, color: "#B0A8C8", pointerEvents: "none" }}
            />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search modules or submodules…"
              style={{
                paddingLeft: 32, paddingRight: query ? 28 : 12,
                paddingTop: 7, paddingBottom: 7,
                fontSize: 13, border: "1px solid #EDE7F5", borderRadius: 8,
                outline: "none", width: 260, background: "#FAFAFA",
                color: "#1A1A2E", fontFamily: "Poppins, sans-serif",
              }}
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                style={{
                  position: "absolute", right: 9,
                  background: "none", border: "none", cursor: "pointer",
                  padding: 0, display: "flex",
                }}
              >
                <X size={12} style={{ color: "#B0A8C8" }} />
              </button>
            )}
          </div>
          {hasQ && (
            <span style={{ fontSize: 12, color: "#8070A8", whiteSpace: "nowrap" }}>
              {matchIds.size} {matchIds.size === 1 ? "match" : "matches"}
            </span>
          )}
        </div>
      </div>

      {/* ── Scrollable sitemap body ─────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", background: "#FFFFFF" }}>
        <div
          ref={containerRef}
          style={{
            position: "relative",
            maxWidth: 1480,
            margin: "0 auto",
            padding: "0 48px 140px",
          }}
        >

          {/* ── SVG overlay: Dashboard → Module connectors ─────────────── */}
          <svg
            aria-hidden="true"
            style={{
              position: "absolute", top: 0, left: 0,
              width: "100%", height: svgH,
              pointerEvents: "none", overflow: "visible",
            }}
          >
            {lines.map(([x1, y1, x2, y2], i) => (
              <line
                key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="#C0AED6" strokeWidth={2} strokeLinecap="round"
              />
            ))}
            {dots.map(([cx, cy], i) => (
              <circle key={`d${i}`} cx={cx} cy={cy} r={3.5} fill="#C0AED6" />
            ))}
          </svg>

          {/* ── Page heading ────────────────────────────────────────────── */}
          <div style={{ paddingTop: 56, marginBottom: 60 }}>
            <h1 style={{
              margin: 0,
              fontSize: 40,
              fontWeight: 800,
              color: "#1A1A2E",
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              fontFamily: "Poppins, sans-serif",
            }}>
              Sitemap 2
            </h1>
            <p style={{
              margin: "14px 0 0",
              fontSize: 17,
              color: "#5E5873",
              lineHeight: 1.55,
              fontFamily: "Poppins, sans-serif",
            }}>
              NotchHR Information Architecture
            </p>
          </div>

          {/* ── Level 1: Dashboard ─────────────────────────────────────── */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              ref={rootRef}
              style={{
                background: "#440F7C",
                borderRadius: 12,
                padding: "20px 64px",
                textAlign: "center",
                boxShadow: "0 4px 28px rgba(68,15,124,0.28)",
              }}
            >
              <div style={{
                fontSize: 26,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
                fontFamily: "Poppins, sans-serif",
              }}>
                Dashboard
              </div>
            </div>
          </div>

          {/* Space for the SVG trunk above the module grid */}
          <div style={{ height: 80 }} />

          {/* ── Level 2 + 3: 4-column F-reading grid ───────────────────── */}
          {/*                                                                */}
          {/* 30 modules  ÷  4 columns  =  7 full rows + 1 partial row (2) */}
          {/* Reading order: left → right, down, left → right, down …      */}
          {/* rowGap 84px: bus is drawn 38px above module tops → 46px       */}
          {/* of visible clearance above each module row.                   */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            columnGap: 28,
            rowGap: 84,
            alignItems: "start",
          }}>
            {MODULES.map((mod, i) => (
              <ModuleColumn
                key={mod.id}
                mod={mod}
                modRef={el => { modRefs.current[i] = el; }}
                highlight={hasQ && matchIds.has(mod.id)}
                dim={hasQ && !matchIds.has(mod.id)}
              />
            ))}
          </div>

          {/* ── Source & Methodology ─────────────────────────────────────── */}
          <div style={{
            marginTop: 88,
            paddingTop: 28,
            borderTop: "1px solid #EDE7F5",
          }}>
            <div style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#8070A8",
              marginBottom: 8,
              letterSpacing: "0.01em",
              fontFamily: "Poppins, sans-serif",
            }}>
              Source &amp; Methodology
            </div>
            <p style={{
              margin: 0,
              fontSize: 12.5,
              color: "#B8AECF",
              lineHeight: 1.75,
              maxWidth: 720,
              fontFamily: "Poppins, sans-serif",
            }}>
              Source: notchhr-IA-2.txt
              &nbsp;&middot;&nbsp;
              Architecture shown exactly as supplied — no grouping, categorisation, or reinterpretation applied.
              &nbsp;&middot;&nbsp;
              Settings &rsaquo; Approval Workflow items reflect the deeper indentation present in the source.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
