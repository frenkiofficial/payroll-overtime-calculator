// Built by @frenkiofficial — https://github.com/frenkiofficial

// Sample data for the Harbor & Bean payroll & overtime calculator.
// Weekly pay period. Overtime rules: first 40 hours at the normal rate,
// hours 41–50 at 1.5x, hours over 50 at 2x.
// Tax is progressive on gross pay; health insurance is a flat $30/week
// and retirement is 5% of gross.
var PAYROLL_DATA = {
  companyName: "Harbor & Bean",
  companyType: "Neighborhood coffee shop",
  payPeriod: "Weekly pay · Dec 1 – Dec 7, 2026",
  rules: {
    regularLimit: 40,
    overtimeLimit: 50,
    overtimeRate: 1.5,
    doubleTimeRate: 2,
    healthInsurance: 30,
    retirementPercent: 5,
    taxBrackets: [
      { upTo: 500, rate: 0.10 },
      { upTo: 1000, rate: 0.12 },
      { upTo: Infinity, rate: 0.22 }
    ]
  },
  employees: [
    { id: "maya", name: "Maya Chen", role: "Manager", rate: 22, hours: 44 },
    { id: "jordan", name: "Jordan Lee", role: "Barista", rate: 16, hours: 42 },
    { id: "sofia", name: "Sofia Ramirez", role: "Barista", rate: 16, hours: 38 },
    { id: "daniel", name: "Daniel Kim", role: "Barista", rate: 15, hours: 52 },
    { id: "amara", name: "Amara Okafor", role: "Cashier", rate: 14, hours: 26 },
    { id: "zoe", name: "Zoe Patel", role: "Baker", rate: 17, hours: 30 }
  ]
};
