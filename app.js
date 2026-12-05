// Built by @frenkiofficial — https://github.com/frenkiofficial

// Payroll & overtime calculator — pure logic first, DOM wiring at the bottom.
// The pure functions (pr*) are tested by smoke-test.js in Node;
// the DOM part only runs in a browser.

function prRound2(n) {
  return Math.round(n * 100) / 100;
}

// Split weekly hours into regular / overtime (1.5x) / double time (2x).
function prSplitHours(hours, rules) {
  var regular = Math.min(hours, rules.regularLimit);
  var overtime = Math.min(Math.max(hours - rules.regularLimit, 0), rules.overtimeLimit - rules.regularLimit);
  var doubleTime = Math.max(hours - rules.overtimeLimit, 0);
  return { regular: regular, overtime: overtime, doubleTime: doubleTime };
}

// Progressive tax on gross pay: each bracket taxes only the slice inside it.
function prTax(gross, brackets) {
  var tax = 0;
  var lower = 0;
  for (var i = 0; i < brackets.length; i++) {
    var b = brackets[i];
    var slice = Math.max(Math.min(gross, b.upTo) - lower, 0);
    tax += slice * b.rate;
    lower = b.upTo;
    if (gross <= b.upTo) break;
  }
  return prRound2(tax);
}

// Full pay breakdown for one employee.
function prPayroll(emp, rules) {
  var split = prSplitHours(emp.hours, rules);
  var regularPay = prRound2(split.regular * emp.rate);
  var overtimePay = prRound2(split.overtime * emp.rate * rules.overtimeRate);
  var doublePay = prRound2(split.doubleTime * emp.rate * rules.doubleTimeRate);
  var gross = prRound2(regularPay + overtimePay + doublePay);
  var tax = prTax(gross, rules.taxBrackets);
  var retirement = prRound2(gross * rules.retirementPercent / 100);
  var health = rules.healthInsurance;
  var deductions = prRound2(tax + retirement + health);
  var net = prRound2(gross - deductions);
  return {
    id: emp.id, name: emp.name, role: emp.role, rate: emp.rate, hours: emp.hours,
    regularHours: split.regular, overtimeHours: split.overtime, doubleHours: split.doubleTime,
    regularPay: regularPay, overtimePay: overtimePay, doublePay: doublePay,
    gross: gross, tax: tax, retirement: retirement, health: health,
    deductions: deductions, net: net
  };
}

function prSummary(payrolls) {
  var t = { employees: payrolls.length, totalHours: 0, totalOvertimeHours: 0, totalDoubleHours: 0,
    totalGross: 0, totalTax: 0, totalDeductions: 0, totalNet: 0 };
  payrolls.forEach(function (p) {
    t.totalHours += p.hours;
    t.totalOvertimeHours += p.overtimeHours;
    t.totalDoubleHours += p.doubleHours;
    t.totalGross = prRound2(t.totalGross + p.gross);
    t.totalTax = prRound2(t.totalTax + p.tax);
    t.totalDeductions = prRound2(t.totalDeductions + p.deductions);
    t.totalNet = prRound2(t.totalNet + p.net);
  });
  return t;
}

function prValidateEmployee(name, rate, hours) {
  if (!name || !name.trim()) return "Name is required.";
  if (!(rate > 0)) return "Hourly rate must be more than $0.";
  if (!(hours >= 0 && hours <= 168)) return "Hours must be between 0 and 168.";
  return "";
}

function prMoney(n) {
  return "$" + n.toFixed(2);
}

// ---- DOM wiring (browser only) ----
if (typeof document !== "undefined") {
  var prData = PAYROLL_DATA;
  var prEmployees = prData.employees.map(function (e) {
    return { id: e.id, name: e.name, role: e.role, rate: e.rate, hours: e.hours };
  });
  var prSelectedId = "maya";
  var prNotice = "";

  function prRender() {
    var payrolls = prEmployees.map(function (e) { return prPayroll(e, prData.rules); });
    var summary = prSummary(payrolls);
    document.getElementById("statGross").textContent = prMoney(summary.totalGross);
    document.getElementById("statTax").textContent = prMoney(summary.totalTax);
    document.getElementById("statNet").textContent = prMoney(summary.totalNet);
    document.getElementById("statOt").textContent = summary.totalOvertimeHours + " h";
    document.getElementById("statOtNote").textContent =
      summary.totalDoubleHours + " h at double time · " + summary.totalHours + " h total";

    var rows = "";
    payrolls.forEach(function (p) {
      rows += "<tr class='" + (p.id === prSelectedId ? "selected" : "") + "' data-id='" + p.id + "'>" +
        "<td><strong>" + p.name + "</strong><span class='sub'>" + p.role + "</span></td>" +
        "<td>" + prMoney(p.rate) + "</td>" +
        "<td><input type='number' class='hours-input' min='0' max='168' step='1' value='" + p.hours +
        "' data-id='" + p.id + "' aria-label='Hours for " + p.name + "'></td>" +
        "<td>" + p.regularHours + "</td>" +
        "<td>" + p.overtimeHours + "</td>" +
        "<td>" + p.doubleHours + "</td>" +
        "<td><strong>" + prMoney(p.gross) + "</strong></td>" +
        "<td>" + prMoney(p.tax) + "</td>" +
        "<td>" + prMoney(p.net) + "</td></tr>";
    });
    document.getElementById("payRows").innerHTML = rows;

    // Payslip for the selected employee.
    var sel = payrolls.filter(function (p) { return p.id === prSelectedId; })[0];
    var slip = document.getElementById("payslip");
    if (sel) {
      slip.innerHTML =
        "<h3>" + sel.name + " — " + sel.role + "</h3>" +
        "<p class='slip-sub'>" + prData.payPeriod + "</p>" +
        "<table class='slip-table'>" +
        "<tr><td>Regular pay</td><td>" + sel.regularHours + " h × " + prMoney(sel.rate) + "</td><td>" + prMoney(sel.regularPay) + "</td></tr>" +
        "<tr><td>Overtime pay (1.5×)</td><td>" + sel.overtimeHours + " h × " + prMoney(prRound2(sel.rate * 1.5)) + "</td><td>" + prMoney(sel.overtimePay) + "</td></tr>" +
        "<tr><td>Double time (2×)</td><td>" + sel.doubleHours + " h × " + prMoney(prRound2(sel.rate * 2)) + "</td><td>" + prMoney(sel.doublePay) + "</td></tr>" +
        "<tr class='total-row'><td>Gross pay</td><td>" + sel.hours + " h total</td><td><strong>" + prMoney(sel.gross) + "</strong></td></tr>" +
        "<tr><td>Tax</td><td>progressive</td><td>−" + prMoney(sel.tax) + "</td></tr>" +
        "<tr><td>Retirement (5%)</td><td></td><td>−" + prMoney(sel.retirement) + "</td></tr>" +
        "<tr><td>Health insurance</td><td>flat / week</td><td>−" + prMoney(sel.health) + "</td></tr>" +
        "<tr class='total-row'><td>Net pay</td><td></td><td><strong>" + prMoney(sel.net) + "</strong></td></tr>" +
        "</table>";
    } else {
      slip.innerHTML = "<p class='empty'>Select an employee in the table to see their payslip.</p>";
    }

    var notice = document.getElementById("notice");
    notice.textContent = prNotice;
    notice.hidden = !prNotice;
  }

  document.addEventListener("change", function (e) {
    var input = e.target;
    if (!input.classList || !input.classList.contains("hours-input")) return;
    var emp = prEmployees.filter(function (x) { return x.id === input.dataset.id; })[0];
    var hours = Number(input.value);
    var err = prValidateEmployee(emp.name, emp.rate, hours);
    if (err) { prNotice = err; prRender(); return; }
    emp.hours = hours;
    prNotice = "";
    prRender();
  });

  document.addEventListener("click", function (e) {
    var row = e.target.closest ? e.target.closest("tr[data-id]") : null;
    if (row && !e.target.classList.contains("hours-input")) {
      prSelectedId = row.dataset.id;
      prRender();
    }
  });

  document.getElementById("addForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("newName").value;
    var role = document.getElementById("newRole").value || "Staff";
    var rate = Number(document.getElementById("newRate").value);
    var hours = Number(document.getElementById("newHours").value);
    var err = prValidateEmployee(name, rate, hours);
    if (err) { prNotice = err; prRender(); return; }
    var id = "emp" + Date.now();
    prEmployees.push({ id: id, name: name.trim(), role: role.trim(), rate: rate, hours: hours });
    prSelectedId = id;
    prNotice = "";
    document.getElementById("addForm").reset();
    prRender();
  });

  document.getElementById("loadSampleBtn").addEventListener("click", function () {
    prEmployees = prData.employees.map(function (e) {
      return { id: e.id, name: e.name, role: e.role, rate: e.rate, hours: e.hours };
    });
    prSelectedId = "maya";
    prNotice = "";
    prRender();
  });
  document.getElementById("clearBtn").addEventListener("click", function () {
    prEmployees = [];
    prSelectedId = null;
    prNotice = "";
    prRender();
  });
  document.getElementById("printBtn").addEventListener("click", function () {
    window.print();
  });

  document.getElementById("companySubtitle").textContent =
    prData.companyName + " · " + prData.companyType + " · " + prData.payPeriod;
  prRender();
}
