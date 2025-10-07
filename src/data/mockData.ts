import { Project, Contractor, Material, FinancialRecord, Client, Service, Employee, PayrollEntry, PurchaseInvoice, Asset, Contract, User } from '../types';

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Downtown Office Complex',
    description: 'Modern 15-story office building with retail space on ground floor',
    clientId: '1',
    clientName: 'Metro Development Corp',
    clientNumber: 'MDC-001',
    contractorId: '1',
    contractorName: 'Elite Construction Co',
    contractorNumber: 'ECC-001',
    status: 'active',
    startDate: '2024-01-15',
    endDate: '2024-12-31',
    estimatedBudget: 2500000,
    actualCost: 1800000,
    profitMargin: 15,
    totalPrice: 2875000,
    budgetItems: [
      {
        id: '1',
        type: 'service',
        itemId: '1',
        itemName: 'Foundation Work',
        estimatedQuantity: 1,
        estimatedCost: 300000,
        actualQuantity: 1,
        actualCost: 285000
      },
      {
        id: '2',
        type: 'material',
        itemId: '2',
        itemName: 'Steel Structure',
        estimatedQuantity: 100,
        estimatedCost: 800000,
        actualQuantity: 95,
        actualCost: 750000
      },
      {
        id: '3',
        type: 'service',
        itemId: '3',
        itemName: 'Electrical Systems',
        estimatedQuantity: 1,
        estimatedCost: 400000,
        actualQuantity: 1,
        actualCost: 420000
      }
    ],
    payments: [
      {
        id: '1',
        projectId: '1',
        amount: 575000,
        dueDate: '2024-04-15',
        paidDate: '2024-04-10',
        status: 'paid',
        description: 'Foundation completion milestone'
      },
      {
        id: '2',
        projectId: '1',
        amount: 1150000,
        dueDate: '2024-08-30',
        status: 'due',
        description: 'Structural framework milestone'
      },
      {
        id: '3',
        projectId: '1',
        amount: 1150000,
        dueDate: '2024-12-31',
        status: 'due',
        description: 'Final completion'
      }
    ],
    phases: [],
    overallProgress: 65
  },
  {
    id: '2',
    name: 'Residential Housing Development',
    description: '50-unit residential complex with amenities',
    clientId: '2',
    clientName: 'Green Valley Homes',
    clientNumber: 'GVH-002',
    status: 'planning',
    startDate: '2024-03-01',
    endDate: '2025-02-28',
    estimatedBudget: 4200000,
    actualCost: 0,
    profitMargin: 18,
    totalPrice: 4956000,
    budgetItems: [],
    payments: [],
    phases: [
      {
        id: 'phase-1',
        projectId: '2',
        name: 'Site Preparation',
        description: 'Land clearing and foundation preparation',
        order: 1,
        status: 'not-started',
        estimatedStartDate: '2024-03-01',
        estimatedEndDate: '2024-04-15',
        estimatedCost: 500000,
        actualCost: 0,
        estimatedDuration: 45,
        progress: 0,
        dependencies: [],
        tasks: [
          {
            id: 'task-1',
            phaseId: 'phase-1',
            name: 'Land Survey and Marking',
            description: 'Professional land surveying and boundary marking',
            status: 'not-started',
            priority: 'high',
            estimatedStartDate: '2024-03-01',
            estimatedEndDate: '2024-03-10',
            estimatedHours: 80,
            estimatedCost: 15000,
            actualCost: 0,
            progress: 0,
            category: 'labor',
            dependencies: [],
            materials: [
              {
                id: 'mat-1',
                taskId: 'task-1',
                materialId: '1',
                materialName: 'Survey Equipment',
                estimatedQuantity: 1,
                estimatedCost: 2000,
                deliveryDate: '2024-02-28',
                status: 'ordered'
              }
            ]
          },
          {
            id: 'task-2',
            phaseId: 'phase-1',
            name: 'Excavation Work',
            description: 'Site excavation and soil preparation',
            status: 'not-started',
            priority: 'high',
            estimatedStartDate: '2024-03-11',
            estimatedEndDate: '2024-03-25',
            estimatedHours: 120,
            estimatedCost: 45000,
            actualCost: 0,
            progress: 0,
            category: 'equipment',
            dependencies: ['task-1'],
            materials: [
              {
                id: 'mat-2',
                taskId: 'task-2',
                materialId: '2',
                materialName: 'Fuel for Equipment',
                estimatedQuantity: 500,
                estimatedCost: 3000,
                deliveryDate: '2024-03-10',
                status: 'ordered'
              }
            ]
          }
        ]
      },
      {
        id: 'phase-2',
        projectId: '2',
        name: 'Foundation Construction',
        description: 'Concrete foundation and structural work',
        order: 2,
        status: 'not-started',
        estimatedStartDate: '2024-04-16',
        estimatedEndDate: '2024-06-30',
        estimatedCost: 1200000,
        actualCost: 0,
        estimatedDuration: 75,
        progress: 0,
        dependencies: ['phase-1'],
        tasks: [
          {
            id: 'task-3',
            phaseId: 'phase-2',
            name: 'Foundation Pouring',
            description: 'Concrete foundation pouring and curing',
            status: 'not-started',
            priority: 'critical',
            estimatedStartDate: '2024-04-16',
            estimatedEndDate: '2024-05-15',
            estimatedHours: 200,
            estimatedCost: 85000,
            actualCost: 0,
            progress: 0,
            category: 'material',
            dependencies: [],
            materials: [
              {
                id: 'mat-3',
                taskId: 'task-3',
                materialId: '1',
                materialName: 'Concrete Mix',
                estimatedQuantity: 200,
                estimatedCost: 25000,
                deliveryDate: '2024-04-15',
                status: 'ordered'
              }
            ]
          }
        ]
      }
    ],
    overallProgress: 0
  },
  {
    id: '3',
    name: 'Highway Bridge Renovation',
    description: 'Complete renovation of 200m highway bridge',
    clientId: '3',
    clientName: 'State Transportation Dept',
    clientNumber: 'STD-003',
    contractorId: '2',
    contractorName: 'Infrastructure Specialists',
    contractorNumber: 'IS-002',
    status: 'completed',
    startDate: '2023-06-01',
    endDate: '2023-11-30',
    estimatedBudget: 1800000,
    actualCost: 1750000,
    profitMargin: 12,
    totalPrice: 2016000,
    budgetItems: [],
    payments: [
      {
        id: '4',
        projectId: '3',
        amount: 2016000,
        dueDate: '2023-11-30',
        paidDate: '2023-11-25',
        status: 'paid',
        description: 'Final payment upon completion'
      }
    ],
    phases: [],
    overallProgress: 100
  }
];

export const mockClients: Client[] = [
  {
    id: '1',
    name: 'Metro Development Corp',
    clientNumber: 'MDC-001',
    contactPerson: 'John Smith',
    email: 'john.smith@metrodev.com',
    phone: '+1-555-0123',
    address: '123 Business Ave, Downtown City',
    projects: ['1']
  },
  {
    id: '2',
    name: 'Green Valley Homes',
    clientNumber: 'GVH-002',
    contactPerson: 'Sarah Johnson',
    email: 'sarah@greenvalley.com',
    phone: '+1-555-0456',
    address: '456 Valley Road, Suburbia',
    projects: ['2']
  },
  {
    id: '3',
    name: 'State Transportation Dept',
    clientNumber: 'STD-003',
    contactPerson: 'Mike Wilson',
    email: 'mike.wilson@state.gov',
    phone: '+1-555-0789',
    address: '789 Government Plaza, Capital City',
    projects: ['3']
  }
];

export const mockContractors: Contractor[] = [
  {
    id: '1',
    name: 'Elite Electrical Services',
    contractorNumber: 'EES-001',
    trade: 'Electrical',
    email: 'david@eliteelectrical.com',
    phone: '+1-555-1001',
    rating: 4.8,
    projectsCompleted: 25,
    currentProjects: ['1'],
    hourlyRate: 85,
    accountId: 'acc-contractor-ees-001'
  },
  {
    id: '2',
    name: 'Premier Plumbing Co',
    contractorNumber: 'PPC-002',
    trade: 'Plumbing',
    email: 'lisa@premierplumbing.com',
    phone: '+1-555-1002',
    rating: 4.6,
    projectsCompleted: 18,
    currentProjects: ['1', '2'],
    hourlyRate: 75,
    accountId: 'acc-contractor-ppc-002'
  }
];

export const mockMaterials: Material[] = [
  {
    id: '1',
    name: 'Portland Cement',
    category: 'Concrete',
    supplierId: '1',
    supplierName: 'BuildMart Supply',
    unitCost: 12.50,
    quantity: 500,
    unit: 'bag',
    projectId: '1',
    quality: 'Standard'
  },
  {
    id: '2',
    name: 'Steel Rebar #4',
    category: 'Steel',
    supplierId: '2',
    supplierName: 'Metro Steel Works',
    unitCost: 850.00,
    quantity: 25,
    unit: 'ton',
    projectId: '1',
    quality: 'Grade A'
  },
  {
    id: '3',
    name: 'Lumber 2x4x8',
    category: 'Wood',
    supplierId: '3',
    supplierName: 'Forest Products Inc',
    unitCost: 8.75,
    quantity: 1200,
    unit: 'pieces',
    quality: 'Premium'
  }
];

export const mockServices: Service[] = [
  {
    id: '1',
    name: 'Excavation Services',
    category: 'Site Preparation',
    unitCost: 125.00,
    unit: 'cubic yard',
    description: 'Professional excavation and site preparation services'
  },
  {
    id: '2',
    name: 'Concrete Pouring',
    category: 'Concrete Work',
    unitCost: 95.00,
    unit: 'cubic yard',
    description: 'High-quality concrete pouring and finishing'
  },
  {
    id: '3',
    name: 'Electrical Installation',
    category: 'Electrical',
    unitCost: 85.00,
    unit: 'hour',
    description: 'Licensed electrical installation and wiring services'
  }
];

export const mockEmployees: Employee[] = [
  {
    id: '1',
    employeeNumber: 'EMP-001',
    name: 'Robert Johnson',
    position: 'Project Manager',
    email: 'robert.johnson@company.com',
    phone: '+1-555-2001',
    joinDate: '2020-03-15',
    monthlySalary: 75000,
    currentProject: '1',
    accountId: 'acc-employee-emp-001',
    leaveBalance: 25,
    leaveRecords: [],
    movementLog: []
  },
  {
    id: '2',
    employeeNumber: 'EMP-002',
    name: 'Maria Rodriguez',
    position: 'Site Supervisor',
    email: 'maria.rodriguez@company.com',
    phone: '+1-555-2002',
    joinDate: '2019-07-22',
    monthlySalary: 62000,
    currentProject: '1',
    accountId: 'acc-employee-emp-002',
    leaveBalance: 20,
    leaveRecords: [],
    movementLog: []
  },
  {
    id: '3',
    employeeNumber: 'EMP-003',
    name: 'James Wilson',
    position: 'Equipment Operator',
    email: 'james.wilson@company.com',
    phone: '+1-555-2003',
    joinDate: '2021-01-10',
    monthlySalary: 48000,
    accountId: 'acc-employee-emp-003',
    leaveBalance: 30,
    leaveRecords: [],
    movementLog: []
  }
];

export const mockPayrollEntries: PayrollEntry[] = [
  {
    id: '1',
    payrollNumber: 'PAY-2024-001',
    month: 'January',
    year: 2024,
    totalAmount: 4718.25,
    status: 'paid',
    createdDate: '2024-01-16',
    employees: [
      {
        employeeId: '1',
        employeeName: 'Robert Johnson',
        payPeriodStart: '2024-01-01',
        payPeriodEnd: '2024-01-15',
        regularHours: 80,
        overtimeHours: 5,
        regularRate: 36.06,
        overtimeRate: 54.09,
        grossPay: 3155.25,
        deductions: 631.05,
        netPay: 2524.20
      },
      {
        employeeId: '2',
        employeeName: 'Maria Rodriguez',
        payPeriodStart: '2024-01-01',
        payPeriodEnd: '2024-01-15',
        regularHours: 80,
        overtimeHours: 8,
        regularRate: 29.81,
        overtimeRate: 44.72,
        grossPay: 2742.56,
        deductions: 548.51,
        netPay: 2194.05
      }
    ]
  },
  {
    id: '2',
    payrollNumber: 'PAY-2023-012',
    month: 'December',
    year: 2023,
    totalAmount: 5890.30,
    status: 'paid',
    createdDate: '2023-12-16',
    employees: [
      {
        employeeId: '1',
        employeeName: 'Robert Johnson',
        payPeriodStart: '2023-12-01',
        payPeriodEnd: '2023-12-15',
        regularHours: 80,
        overtimeHours: 10,
        regularRate: 36.06,
        overtimeRate: 54.09,
        grossPay: 3425.70,
        deductions: 685.14,
        netPay: 2740.56
      },
      {
        employeeId: '2',
        employeeName: 'Maria Rodriguez',
        payPeriodStart: '2023-12-01',
        payPeriodEnd: '2023-12-15',
        regularHours: 80,
        overtimeHours: 12,
        regularRate: 29.81,
        overtimeRate: 44.72,
        grossPay: 2920.32,
        deductions: 584.06,
        netPay: 2336.26
      },
      {
        employeeId: '3',
        employeeName: 'James Wilson',
        payPeriodStart: '2023-12-01',
        payPeriodEnd: '2023-12-15',
        regularHours: 80,
        overtimeHours: 6,
        regularRate: 23.08,
        overtimeRate: 34.62,
        grossPay: 2054.12,
        deductions: 410.82,
        netPay: 1643.30
      }
    ]
  }
];

export const mockFinancialRecords: FinancialRecord[] = [
  {
    id: '1',
    date: '2024-01-15',
    type: 'expense',
    category: 'Materials',
    description: 'Material Purchase - Portland Cement',
    amount: 6250.00,
    recipientPayee: 'BuildMart Supply',
    projectId: '1',
    accountName: 'Materials Expense',
    accountNumber: '5100',
    debit: 6250.00,
    credit: 0,
    reference: 'INV-2024-001'
  },
  {
    id: '2',
    date: '2024-01-15',
    type: 'expense',
    category: 'Cash Payment',
    description: 'Cash Payment for Materials',
    amount: 6250.00,
    recipientPayee: 'BuildMart Supply',
    projectId: '1',
    accountName: 'Cash',
    accountNumber: '1000',
    debit: 0,
    credit: 6250.00,
    reference: 'INV-2024-001'
  },
  {
    id: '3',
    date: '2024-01-16',
    type: 'income',
    category: 'Project Payment',
    description: 'Project Payment Received',
    amount: 500000.00,
    recipientPayee: 'Metro Development Corp',
    projectId: '1',
    accountName: 'Accounts Receivable',
    accountNumber: '1200',
    debit: 0,
    credit: 500000.00,
    reference: 'PAY-2024-001'
  }
];

export const mockPurchaseInvoices: PurchaseInvoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    supplier: 'BuildMart Supply',
    date: '2024-01-15',
    dueDate: '2024-02-14',
    items: [
      {
        id: '1',
        materialId: '1',
        materialName: 'Portland Cement',
        quantity: 500,
        unitCost: 12.50,
        totalCost: 6250.00
      }
    ],
    subtotal: 6250.00,
    tax: 500.00,
    total: 6750.00,
    status: 'paid',
    projectId: '1'
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    supplier: 'Metro Steel Works',
    date: '2024-01-16',
    dueDate: '2024-02-15',
    items: [
      {
        id: '2',
        materialId: '2',
        materialName: 'Steel Rebar #4',
        quantity: 10,
        unitCost: 850.00,
        totalCost: 8500.00
      }
    ],
    subtotal: 8500.00,
    tax: 680.00,
    total: 9180.00,
    status: 'pending',
    projectId: '1'
  }
];

export const mockAssets: Asset[] = [
  {
    id: '1',
    name: 'Caterpillar 320 Excavator',
    category: 'Heavy Equipment',
    purchaseDate: '2022-03-15',
    purchaseCost: 285000,
    currentValue: 245000,
    depreciationYears: 10,
    monthlyDepreciation: 2375,
    depreciationExpenseAccount: '6200',
    accumulatedDepreciationAccount: '1500',
    status: 'operating',
    currentProject: '1',
    movementLog: [],
    maintenanceLog: []
  },
  {
    id: '2',
    name: 'Concrete Mixer Truck',
    category: 'Vehicles',
    purchaseDate: '2021-08-20',
    purchaseCost: 165000,
    currentValue: 125000,
    depreciationYears: 8,
    monthlyDepreciation: 1718.75,
    depreciationExpenseAccount: '6200',
    accumulatedDepreciationAccount: '1500',
    status: 'operating',
    currentProject: '1',
    movementLog: [],
    maintenanceLog: []
  },
  {
    id: '3',
    name: 'Pneumatic Drill Set',
    category: 'Tools',
    purchaseDate: '2023-05-10',
    purchaseCost: 3500,
    currentValue: 2800,
    depreciationYears: 5,
    monthlyDepreciation: 58.33,
    depreciationExpenseAccount: '6200',
    accumulatedDepreciationAccount: '1500',
    status: 'available',
    currentProject: undefined,
    movementLog: [],
    maintenanceLog: []
  },
  {
    id: '4',
    name: 'Tower Crane',
    category: 'Heavy Equipment',
    purchaseDate: '2020-11-30',
    purchaseCost: 750000,
    currentValue: 525000,
    depreciationYears: 15,
    monthlyDepreciation: 4166.67,
    depreciationExpenseAccount: '6200',
    accumulatedDepreciationAccount: '1500',
    status: 'operating',
    currentProject: '1',
    movementLog: [],
    maintenanceLog: []
  }
];

export const mockContracts: Contract[] = [
  {
    id: '1',
    projectId: '1',
    clientName: 'Metro Development Corp',
    contractType: 'project',
    scope: 'Complete construction of 15-story office building with retail space on ground floor',
    value: 2875000,
    startDate: '2024-01-15',
    endDate: '2024-12-31',
    paymentTerms: 'Net 30 days from invoice date',
    status: 'active',
  },
  {
    id: '2',
    projectId: '2',
    clientName: 'Green Valley Homes',
    contractType: 'project',
    scope: '50-unit residential complex with community amenities including pool, gym, and common areas',
    value: 4956000,
    startDate: '2024-03-01',
    endDate: '2025-02-28',
    paymentTerms: 'Net 15 days from milestone completion',
    status: 'draft'
  },
  {
    id: '3',
    projectId: '3',
    clientName: 'State Transportation Dept',
    contractType: 'project',
    scope: 'Complete structural renovation of 200-meter highway bridge including deck replacement and structural reinforcement',
    value: 2016000,
    startDate: '2023-06-01',
    endDate: '2023-11-30',
    paymentTerms: 'Net 45 days as per government contract terms',
    status: 'completed',
  }
];

export const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@constructionco.com',
    fullName: 'System Administrator',
    role: 'admin',
    isActive: true,
    lastLogin: '2024-01-16T09:30:00Z',
    createdDate: '2023-01-01',
    permissions: {
      dashboard: true,
      projects: true,
      materials: true,
      contractors: true,
      employees: true,
      assets: true,
      contracts: true,
      financials: true,
      reports: true,
      users: true
    }
  },
  {
    id: '2',
    username: 'rjohnson',
    email: 'robert.johnson@constructionco.com',
    fullName: 'Robert Johnson',
    role: 'manager',
    isActive: true,
    lastLogin: '2024-01-16T08:15:00Z',
    createdDate: '2023-03-15',
    permissions: {
      dashboard: true,
      projects: true,
      materials: true,
      contractors: true,
      employees: true,
      assets: true,
      contracts: true,
      financials: false,
      reports: true,
      users: false
    }
  },
  {
    id: '3',
    username: 'mrodriguez',
    email: 'maria.rodriguez@constructionco.com',
    fullName: 'Maria Rodriguez',
    role: 'user',
    isActive: true,
    lastLogin: '2024-01-15T16:45:00Z',
    createdDate: '2023-07-22',
    permissions: {
      dashboard: true,
      projects: true,
      materials: true,
      contractors: false,
      employees: false,
      assets: true,
      contracts: false,
      financials: false,
      reports: false,
      users: false
    }
  },
  {
    id: '4',
    username: 'jwilson',
    email: 'james.wilson@constructionco.com',
    fullName: 'James Wilson',
    role: 'user',
    isActive: true,
    lastLogin: '2024-01-15T14:20:00Z',
    createdDate: '2024-01-10',
    permissions: {
      dashboard: true,
      projects: true,
      materials: true,
      contractors: false,
      employees: false,
      assets: true,
      contracts: false,
      financials: false,
      reports: false,
      users: false
    }
  },
  {
    id: '5',
    username: 'schen',
    email: 'susan.chen@constructionco.com',
    fullName: 'Susan Chen',
    role: 'manager',
    isActive: true,
    lastLogin: '2024-01-16T10:00:00Z',
    createdDate: '2023-09-01',
    permissions: {
      dashboard: true,
      projects: false,
      materials: false,
      contractors: false,
      employees: true,
      assets: false,
      contracts: false,
      financials: true,
      reports: true,
      users: false
    }
  },
  {
    id: '6',
    username: 'dthompson',
    email: 'david.thompson@constructionco.com',
    fullName: 'David Thompson',
    role: 'user',
    isActive: false,
    lastLogin: '2023-12-20T11:30:00Z',
    createdDate: '2023-05-15',
    permissions: {
      dashboard: true,
      projects: true,
      materials: false,
      contractors: false,
      employees: false,
      assets: false,
      contracts: false,
      financials: false,
      reports: true,
      users: false
    }
  }
];

export const mockCostCenters = [
  {
    id: '1',
    code: 'CC001',
    name: 'مشاريع سكنية',
    description: 'مركز تكلفة للمشاريع السكنية والمجمعات',
    clientId: '1',
    clientName: 'Metro Development Corp',
    projectId: '1',
    projectName: 'Downtown Office Complex',
    isActive: true,
    createdDate: '2024-01-01',
    totalCosts: 285000,
    totalRevenues: 575000,
    netResult: 290000,
    transactions: [
      {
        id: '1',
        costCenterId: '1',
        date: '2024-02-15',
        description: 'تكلفة مواد البناء',
        reference: 'JE-2024-001',
        accountId: '5001',
        accountName: 'تكلفة المواد',
        accountCode: '5001',
        debitAmount: 125000,
        creditAmount: 0,
        projectId: '1',
        projectName: 'Downtown Office Complex',
        clientId: '1',
        clientName: 'Metro Development Corp',
        journalEntryId: '1',
        journalEntryNumber: 'JE-2024-001'
      },
      {
        id: '2',
        costCenterId: '1',
        date: '2024-02-20',
        description: 'تكلفة العمالة',
        reference: 'JE-2024-002',
        accountId: '5002',
        accountName: 'تكلفة العمالة',
        accountCode: '5002',
        debitAmount: 85000,
        creditAmount: 0,
        projectId: '1',
        projectName: 'Downtown Office Complex',
        contractorId: '1',
        contractorName: 'Elite Construction Co',
        journalEntryId: '2',
        journalEntryNumber: 'JE-2024-002'
      },
      {
        id: '3',
        costCenterId: '1',
        date: '2024-02-25',
        description: 'إيراد من العميل',
        reference: 'JE-2024-003',
        accountId: '4001',
        accountName: 'إيرادات المقاولات',
        accountCode: '4001',
        debitAmount: 0,
        creditAmount: 575000,
        projectId: '1',
        projectName: 'Downtown Office Complex',
        clientId: '1',
        clientName: 'Metro Development Corp',
        journalEntryId: '3',
        journalEntryNumber: 'JE-2024-003'
      }
    ]
  },
  {
    id: '2',
    code: 'CC002',
    name: 'مشاريع تجارية',
    description: 'مركز تكلفة للمشاريع التجارية والمكاتب',
    clientId: '2',
    clientName: 'Green Valley Homes',
    projectId: '2',
    projectName: 'Residential Housing Development',
    isActive: true,
    createdDate: '2024-01-15',
    totalCosts: 0,
    totalRevenues: 0,
    netResult: 0,
    transactions: []
  },
  {
    id: '3',
    code: 'CC003',
    name: 'مشاريع حكومية',
    description: 'مركز تكلفة للمشاريع الحكومية والبنية التحتية',
    clientId: '3',
    clientName: 'State Transportation Dept',
    projectId: '3',
    projectName: 'Highway Bridge Renovation',
    isActive: true,
    createdDate: '2024-01-01',
    totalCosts: 1750000,
    totalRevenues: 2016000,
    netResult: 266000,
    transactions: []
  },
  {
    id: '4',
    code: 'CC004',
    name: 'الإدارة العامة',
    description: 'مركز تكلفة للمصاريف الإدارية العامة',
    isActive: true,
    createdDate: '2024-01-01',
    totalCosts: 45000,
    totalRevenues: 0,
    netResult: -45000,
    transactions: []
  }
];