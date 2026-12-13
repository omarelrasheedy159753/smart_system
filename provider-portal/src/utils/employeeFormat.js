export const DUTY_STATUSES = { on_duty: 'On duty', off_duty: 'Off duty', on_leave: 'On leave' }
export const ACCOUNT_STATUSES = { active: 'Active', inactive: 'Inactive' }

export function employeeInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
}

export function formatEmployeeDate(value) {
  if (!value) return 'Not recorded'
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium' })
    .format(new Date(value.length === 10 ? `${value}T12:00:00Z` : value))
}

function csvCell(value) {
  let cell = String(value ?? '')
  // Spreadsheet apps can execute formulas in imported cells.
  if (/^[\s]*[=+@-]|^[\t\r\n]/.test(cell)) cell = `'${cell}`
  return `"${cell.replaceAll('"', '""')}"`
}

export function employeesCsv(employees) {
  const rows = [['Employee ID', 'Name', 'Email', 'Role', 'Team', 'Assignment', 'Phone', 'Account status', 'Duty status', 'Joined']]
  for (const employee of employees) rows.push([
    `EMP-${employee.employee_id}`, employee.full_name, employee.email, employee.job_title,
    employee.team, employee.assignment, employee.phone, ACCOUNT_STATUSES[employee.account_status] || employee.account_status,
    DUTY_STATUSES[employee.duty_status] || employee.duty_status, employee.joined_at,
  ])
  return '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}
