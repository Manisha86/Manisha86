# LeaveFlow — Business plan

## Product
LeaveFlow is a lightweight leave operations platform for startups and SMEs. It provides a central employee directory, leave request register, approval workflow, leave balances and summary reporting.

## Target customer
Initial ideal customer: an India-based company with 10–150 employees, a small HR/operations team and a leave process currently managed through spreadsheets, email or chat.

## Differentiation
Claude can understand requests and produce structured content. LeaveFlow contributes persistent storage, shared operational state, an editable interface, approvals and a record that remains available after the conversation ends.

## MVP scope
1. Employee directory and annual leave balance.
2. Create leave request.
3. Pending/approved/rejected states.
4. Manager approval from dashboard.
5. MCP tools to list employees, create/list requests, update status and summarize.
6. Basic dashboard metrics.

## Pricing hypothesis
- Starter: ₹999/month for up to 25 employees.
- Growth: ₹2,499/month for up to 75 employees.
- Business: custom pricing for 76+ employees and advanced controls.

These are proposed test prices, not validated market prices.

## Cost assumptions
- Early hosting and database: target ₹100–₹250 per customer/month at small scale, subject to actual infrastructure and usage.
- No per-request AI API charge from LeaveFlow because the customer uses their own Claude plan.
- Other costs: payment processing, monitoring, backups, customer support, sales and compliance.

## First 100 customers
1. Build a list of 300 small businesses and startups in Bengaluru and other Indian startup hubs.
2. Conduct 20 discovery calls with founders, HR leads and operations managers.
3. Offer a guided setup and 30-day pilot to the first 10 suitable businesses.
4. Convert pilot users using feedback on approval time, admin effort and employee adoption.
5. Partner with HR consultants, payroll/accounting firms and startup communities.
6. Publish short demos showing a Claude request becoming an editable leave record.
7. Ask satisfied pilot customers for referrals and short testimonials.

## 1-year direction
- Validate the core workflow with 100 paying businesses.
- Add role-based access, email notifications, holiday calendars, policy configuration and exportable reports.
- Measure activation, weekly active admins, approval turnaround, retention and support volume.

## 3-year direction
- Support multi-entity and multi-location businesses.
- Add payroll/HRIS integrations, audit logs, advanced reporting and configurable approval chains.
- Expand to selected markets after validating compliance and customer demand.

## Risks and controls
- Employee data is sensitive: implement authentication, role-based access, encryption, retention controls and audit logs before production use.
- Incorrect leave balance calculations: define accrual rules, holidays, half-days and leave-year policy before expanding.
- MCP access: secure remote access with appropriate authentication and authorization; never expose real employee data through an unauthenticated endpoint.
- Market fit: validate willingness to pay with interviews and pilots before scaling.
