export type BranchEmployee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobRole: string;
};

export type BranchRecord = {
  id: string;
  name: string;
  dateAdded: string;
  employeeIds: string[];
};

export const BRANCH_EMPLOYEES: BranchEmployee[] = [
  { id: "stanley-nduaguibe", firstName: "StanleySecond", lastName: "Nduaguibe", email: "simeon.oyekunleoye+22@gmail.com", jobRole: "Software Engineer" },
  { id: "amaka-eze", firstName: "Amaka", lastName: "Eze", email: "amaka.eze@company.ng", jobRole: "Engineering Manager" },
  { id: "john-adewale", firstName: "John", lastName: "Adewale", email: "john.adewale@notchhr.test", jobRole: "Product Designer" },
  { id: "grace-okafor", firstName: "Grace", lastName: "Okafor", email: "grace.okafor@notchhr.test", jobRole: "HR Analyst" },
  { id: "sarah-mensah", firstName: "Sarah", lastName: "Mensah", email: "sarah.mensah@notchhr.test", jobRole: "Product Manager" },
  { id: "daniel-eze", firstName: "Daniel", lastName: "Eze", email: "daniel.eze@notchhr.test", jobRole: "Data Analyst" },
  { id: "tunde-balogun", firstName: "Tunde", lastName: "Balogun", email: "tunde.balogun@notchhr.test", jobRole: "DevOps Engineer" },
  { id: "fatima-bello", firstName: "Fatima", lastName: "Bello", email: "fatima.bello@notchhr.test", jobRole: "UX Researcher" },
  { id: "kemi-adeyemi", firstName: "Kemi", lastName: "Adeyemi", email: "kemi.adeyemi@notchhr.test", jobRole: "Payroll Specialist" },
  { id: "ngozi-eze", firstName: "Ngozi", lastName: "Eze", email: "ngozi.eze@notchhr.test", jobRole: "Legal Counsel" },
];

export const DEFAULT_BRANCHES: BranchRecord[] = [
  { id: "xinako-estate-management", name: "XInaKo Estate Management", employeeIds: ["stanley-nduaguibe"], dateAdded: "Aug 5, 2026" },
  { id: "my-agentcy-store", name: "MY AGENTCY STORE", employeeIds: ["amaka-eze"], dateAdded: "Aug 5, 2026" },
  { id: "adam-store", name: "Adam Store", employeeIds: [], dateAdded: "Aug 5, 2026" },
  { id: "pito-branch", name: "Pito Branch", employeeIds: [], dateAdded: "Aug 5, 2026" },
  { id: "zina-pharm", name: "Zina Pharm", employeeIds: [], dateAdded: "Aug 4, 2026" },
  { id: "stanley-mech-store", name: "Stanley Mech Store", employeeIds: [], dateAdded: "Aug 4, 2026" },
  { id: "gift-stores-branch", name: "Gift STores Branch", employeeIds: [], dateAdded: "Aug 4, 2026" },
  { id: "abuja-xp", name: "Abuja XP", employeeIds: [], dateAdded: "Aug 4, 2026" },
  { id: "branch-91", name: "branch 91", employeeIds: [], dateAdded: "Dec 2, 2025" },
  { id: "branch-90", name: "branch 90", employeeIds: [], dateAdded: "Dec 2, 2025" },
];
