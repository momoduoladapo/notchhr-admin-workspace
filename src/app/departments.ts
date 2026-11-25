export type DepartmentRecord = {
  id: string;
  name: string;
  initials: string;
  employeeCount: number | null;
  manager: string | null;
  createdAt: string | null;
  description?: string;
  jobRoles?: string[];
  employeeIds?: number[];
  employeeAssignments?: Record<string, string>;
};

export function getDepartmentInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

export const DEFAULT_DEPARTMENTS: DepartmentRecord[] = [
  { id: "intellectual-property", name: "Intellectual Property", initials: "IP", employeeCount: 2, manager: "Nneka Okafor", createdAt: "2026-06-18T09:00:00.000Z" },
  { id: "customer-support", name: "Customer Support", initials: "CS", employeeCount: 9, manager: "Tunde Balogun", createdAt: "2026-06-12T09:00:00.000Z" },
  { id: "marketing", name: "Marketing", initials: "M", employeeCount: 7, manager: "Sarah Mensah", createdAt: "2026-05-29T09:00:00.000Z" },
  { id: "administration", name: "Administration", initials: "AD", employeeCount: 5, manager: "Bisi Adeyemi", createdAt: "2026-05-20T09:00:00.000Z" },
  { id: "finance-accounting", name: "Finance & Accounting", initials: "FA", employeeCount: 6, manager: "Kemi Adeyemi", createdAt: "2026-05-08T09:00:00.000Z" },
  { id: "creative-media", name: "Creative & Media", initials: "CM", employeeCount: 4, manager: "Natalie Cooper", createdAt: "2026-04-24T09:00:00.000Z" },
  { id: "engineering", name: "Engineering", initials: "E", employeeCount: 12, manager: "Amaka Eze", createdAt: "2026-04-10T09:00:00.000Z" },
  { id: "product-technology", name: "Product & Technology", initials: "PT", employeeCount: 8, manager: "John Adewale", createdAt: "2026-03-28T09:00:00.000Z" },
  { id: "people-culture", name: "People & Culture", initials: "PC", employeeCount: 5, manager: "Grace Okafor", createdAt: "2026-03-14T09:00:00.000Z" },
  { id: "business-development", name: "Business Development", initials: "BD", employeeCount: 6, manager: "Tolu Fashola", createdAt: "2026-02-27T09:00:00.000Z" },
  { id: "legal-compliance", name: "Legal & Compliance", initials: "LC", employeeCount: 3, manager: "Ngozi Eze", createdAt: "2026-02-12T09:00:00.000Z" },
  { id: "sales", name: "Sales", initials: "S", employeeCount: 6, manager: "Chidi Nwosu", createdAt: "2026-01-30T09:00:00.000Z" },
  { id: "operations", name: "Operations", initials: "O", employeeCount: 3, manager: "Emeka Peters", createdAt: "2026-01-16T09:00:00.000Z" },
  { id: "quality-assurance", name: "Quality Assurance", initials: "QA", employeeCount: 1, manager: "Tolu Kalu", createdAt: "2025-12-19T09:00:00.000Z" },
  { id: "internal-audit", name: "Internal Audit", initials: "IA", employeeCount: 1, manager: "Dayo Adekunle", createdAt: "2025-12-05T09:00:00.000Z" },
  { id: "procurement", name: "Procurement", initials: "P", employeeCount: 0, manager: null, createdAt: "2025-11-21T09:00:00.000Z" },
  { id: "corporate-communications", name: "Corporate Communications", initials: "CC", employeeCount: 0, manager: null, createdAt: "2025-11-07T09:00:00.000Z" },
  { id: "research-insights", name: "Research & Insights", initials: "RI", employeeCount: 0, manager: null, createdAt: "2025-10-24T09:00:00.000Z" },
  { id: "learning-development", name: "Learning & Development", initials: "LD", employeeCount: 0, manager: null, createdAt: "2025-10-10T09:00:00.000Z" },
  { id: "workplace-experience", name: "Workplace Experience", initials: "WE", employeeCount: 0, manager: null, createdAt: "2025-09-26T09:00:00.000Z" },
  { id: "strategy-planning", name: "Strategy & Planning", initials: "SP", employeeCount: 0, manager: null, createdAt: "2025-09-12T09:00:00.000Z" },
  { id: "data-analytics", name: "Data & Analytics", initials: "DA", employeeCount: 0, manager: null, createdAt: "2025-08-29T09:00:00.000Z" },
  { id: "risk-management", name: "Risk Management", initials: "RM", employeeCount: 0, manager: null, createdAt: "2025-08-15T09:00:00.000Z" },
];
