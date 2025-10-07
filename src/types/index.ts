export interface Project {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  clientNumber: string;
  contractorId?: string;
  contractorName?: string;
  contractorNumber?: string;
  status: 'planning' | 'active' | 'completed' | 'on-hold';
  startDate: string;
  endDate?: string;
  estimatedBudget: number;
  actualCost: number;
  profitMargin: number;
  totalPrice: number;
  description: string;
  budgetItems: BudgetItem[];
  payments: ProjectPayment[];
  phases: ProjectPhase[];
  overallProgress: number;
}

export interface ProjectPhase {
  id: string;
  projectId: string;
  name: string;
  description: string;
  order: number;
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  estimatedStartDate: string;
  estimatedEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  estimatedCost: number;
  actualCost: number;
  estimatedDuration: number; // in days
  actualDuration?: number; // in days
  progress: number; // percentage 0-100
  tasks: ProjectTask[];
  dependencies: string[]; // phase IDs that must complete before this phase
  notes?: string;
}

export interface ProjectTask {
  id: string;
  phaseId: string;
  name: string;
  description: string;
  assignedTo?: string; // employee ID
  assignedToName?: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'delayed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedStartDate: string;
  estimatedEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  estimatedHours: number;
  actualHours?: number;
  estimatedCost: number;
  actualCost: number;
  progress: number; // percentage 0-100
  category: 'labor' | 'material' | 'equipment' | 'overhead';
  dependencies: string[]; // task IDs that must complete before this task
  materials: TaskMaterial[];
  notes?: string;
}

export interface TaskMaterial {
  id: string;
  taskId: string;
  materialId: string;
  materialName: string;
  estimatedQuantity: number;
  actualQuantity?: number;
  estimatedCost: number;
  actualCost?: number;
  deliveryDate?: string;
  status: 'ordered' | 'delivered' | 'used';
}

export interface ProjectPayment {
  id: string;
  projectId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'due' | 'paid';
  description: string;
  paymentMethod?: 'bank' | 'cash' | 'check';
}

export interface BudgetItem {
  id: string;
  type: 'material' | 'service';
  itemId: string;
  itemName: string;
  estimatedQuantity: number;
  estimatedCost: number;
  actualQuantity: number;
  actualCost: number;
}

export interface Client {
  id: string;
  name: string;
  clientNumber: string;
  email?: string;
  phone?: string;
  address?: string;
  accountId: string;
  projects: string[];
}

export interface Supplier {
  id: string;
  name: string;
  supplierNumber: string;
  email?: string;
  phone?: string;
  address?: string;
  accountId: string;
  materials: string[];
}

export interface Material {
  id: string;
  name: string;
  category: string;
  supplierId?: string;
  supplierName?: string;
  unitCost: number;
  quantity: number;
  unit: string;
  projectId?: string;
  quality: string;
  image?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  unitCost: number;
  unit: string;
  category: string;
}

export interface Contractor {
  id: string;
  name: string;
  contractorNumber: string;
  trade: string;
  email?: string;
  phone?: string;
  rating?: number;
  projectsCompleted?: number;
  currentProjects: string[];
  hourlyRate?: number;
  accountId: string;
}

export interface Employee {
  id: string;
  name: string;
  employeeNumber: string;
  position: string;
  email?: string;
  phone?: string;
  joinDate: string;
  departureDate?: string;
  monthlySalary: number;
  currentProject?: string;
  accountId: string;
  leaveBalance: number;
  leaveRecords: LeaveRecord[];
  movementLog?: EmployeeMovement[];
}

export interface EmployeeMovement {
  id: string;
  employeeId: string;
  movementType: 'commencement' | 'leave';
  startDate: string;
  endDate?: string;
  projectId?: string;
  projectName?: string;
  leaveDays: number;
  leaveType?: string;
  leaveValue?: number;
  notes?: string;
  salaryAtTime: number;
}

export interface LeaveRecord {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  approved: boolean;
}

export interface PayrollEntry {
  id: string;
  payrollNumber: string;
  month: string;
  year: number;
  employees: PayrollEmployee[];
  totalAmount: number;
  status: 'draft' | 'approved' | 'paid';
  createdDate: string;
}

export interface PayrollEmployee {
  employeeId: string;
  employeeName: string;
  position: string;
  baseSalary: number;
  bonuses: number;
  deductions: number;
  advances: number;
  totalDue: number;
  paymentMethod: 'bank' | 'cash' | 'check';
  paid: boolean;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNumber: string;
  supplier: string;
  supplierId: string;
  date: string;
  totalAmount: number;
  status: 'draft' | 'approved' | 'paid';
  items: PurchaseInvoiceItem[];
  projectId?: string;
  notes?: string;
}

export interface PurchaseInvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  category: string;
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  purchaseDate: string;
  purchaseCost: number;
  currentValue: number;
  depreciationYears: number;
  monthlyDepreciation: number;
  purchaseInvoiceId?: string;
  purchaseInvoiceNumber?: string;
  depreciationExpenseAccount: string;
  accumulatedDepreciationAccount: string;
  currentProject?: string;
  status: 'available' | 'operating' | 'maintenance';
  movementLog: AssetMovement[];
  maintenanceLog: AssetMaintenance[];
}

export interface AssetMovement {
  id: string;
  assetId: string;
  fromLocation?: string;
  toLocation: string;
  projectId?: string;
  projectName?: string;
  arrivalDate: string;
  departureDate?: string;
  depreciationCharged: number;
  notes?: string;
  movementType: 'deployment' | 'transfer' | 'maintenance' | 'return';
}

export interface AssetMaintenance {
  id: string;
  assetId: string;
  startDate: string;
  endDate?: string;
  description: string;
  cost: number;
  maintenanceType: 'preventive' | 'corrective' | 'emergency';
  performedBy: string;
  notes?: string;
}

export interface AssetRegisterReport {
  assetId: string;
  assetName: string;
  category: string;
  purchaseDate: string;
  purchaseCost: number;
  currentValue: number;
  totalDepreciation: number;
  currentLocation: string;
  status: string;
  utilizationDays: number;
  maintenanceDays: number;
  totalMovements: number;
}

export interface Contract {
  id: string;
  projectId: string;
  clientName: string;
  contractType: 'project' | 'subcontractor';
  scope: string;
  value: number;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  status: 'draft' | 'active' | 'completed';
}

export interface FinancialRecord {
  id: string;
  projectId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  recipientPayee: string;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  classification: 'assets' | 'liabilities' | 'equity' | 'expenses' | 'revenues';
  normalBalance: 'debit' | 'credit';
  parentId?: string;
  isActive: boolean;
  balance: number;
  description?: string;
  subAccounts?: Account[];
  level: number;
}

export interface AccountTransaction {
  id: string;
  accountId: string;
  date: string;
  description: string;
  reference: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  projectId?: string;
  projectName?: string;
  clientId?: string;
  clientName?: string;
  contractorId?: string;
  contractorName?: string;
}

export interface AccountStatement {
  accountId: string;
  accountName: string;
  accountCode: string;
  transactions: AccountTransaction[];
  openingBalance: number;
  closingBalance: number;
  totalDebits: number;
  totalCredits: number;
  dateFrom: string;
  dateTo: string;
}

export interface TrialBalance {
  accounts: TrialBalanceAccount[];
  totalDebits: number;
  totalCredits: number;
  isBalanced: boolean;
  asOfDate: string;
}

export interface TrialBalanceAccount {
  accountId: string;
  accountCode: string;
  accountName: string;
  debitBalance: number;
  creditBalance: number;
  level: number;
  parentId?: string;
}

export interface IncomeStatement {
  revenues: IncomeStatementItem[];
  expenses: IncomeStatementItem[];
  totalRevenues: number;
  totalExpenses: number;
  netIncome: number;
  period: string;
  dateFrom: string;
  dateTo: string;
}

export interface IncomeStatementItem {
  accountId: string;
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  parentId?: string;
}

export interface BalanceSheet {
  assets: BalanceSheetSection;
  liabilities: BalanceSheetSection;
  equity: BalanceSheetSection;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  isBalanced: boolean;
  asOfDate: string;
}

export interface BalanceSheetSection {
  items: BalanceSheetItem[];
  total: number;
}

export interface BalanceSheetItem {
  accountId: string;
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  parentId?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'manager' | 'user';
  isActive: boolean;
  createdDate: string;
  lastLogin?: string;
  permissions: UserPermissions;
}

export interface UserPermissions {
  dashboard: boolean;
  projects: boolean;
  materials: boolean;
  contractors: boolean;
  employees: boolean;
  assets: boolean;
  contracts: boolean;
  financials: boolean;
  reports: boolean;
  users: boolean;
}

export interface CashFlowItem {
  id: string;
  projectId: string;
  taskId?: string;
  phaseId?: string;
  type: 'inflow' | 'outflow';
  category: 'payment' | 'material' | 'labor' | 'equipment' | 'overhead';
  amount: number;
  scheduledDate: string;
  actualDate?: string;
  description: string;
  status: 'scheduled' | 'completed' | 'overdue';
  paymentMethod?: 'bank' | 'cash' | 'check';
  reference?: string;
}

export interface ProjectCashFlow {
  projectId: string;
  projectName: string;
  totalInflows: number;
  totalOutflows: number;
  netCashFlow: number;
  cashFlowItems: CashFlowItem[];
  monthlyProjections: MonthlyCashFlow[];
}

export interface MonthlyCashFlow {
  month: string;
  year: number;
  scheduledInflows: number;
  scheduledOutflows: number;
  actualInflows: number;
  actualOutflows: number;
  netFlow: number;
  cumulativeFlow: number;
}

export interface CostCenter {
  id: string;
  code: string;
  name: string;
  description?: string;
  clientId?: string;
  clientName?: string;
  projectId?: string;
  projectName?: string;
  isActive: boolean;
  createdDate: string;
  totalCosts: number;
  totalRevenues: number;
  netResult: number;
  transactions: CostCenterTransaction[];
}

export interface CostCenterTransaction {
  id: string;
  costCenterId: string;
  date: string;
  description: string;
  reference: string;
  accountId: string;
  accountName: string;
  accountCode: string;
  debitAmount: number;
  creditAmount: number;
  projectId?: string;
  projectName?: string;
  clientId?: string;
  clientName?: string;
  contractorId?: string;
  contractorName?: string;
  journalEntryId?: string;
  journalEntryNumber?: string;
}