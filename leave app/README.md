# LeaveFlow — Employee Leave Management

A small SaaS-style leave management demo built for the Volopay Product & Tech assignment.

## What is included
- Responsive browser dashboard with sample employee records and leave balances.
- Create leave requests, filter requests, approve and reject pending requests.
- Persistent JSON storage in `data/leaveflow.json`.
- MCP Streamable HTTP endpoint at `/mcp` with five tools:
  - `list_employees`
  - `create_leave_request`
  - `list_leave_requests`
  - `update_leave_status`
  - `get_leave_summary`
- No OpenAI, Anthropic, Claude or other AI API key in the application.

## Run locally
Requirements: Node.js 20+.

```bash
npm install
npm start
```

Open `http://localhost:3000`. Health check: `http://localhost:3000/health`.

## Connect Claude to the MCP server
Deploy the app to a public HTTPS host first. Then add the remote MCP server URL ending in `/mcp` in Claude's connector settings. The URL will look like:

`https://YOUR-DEPLOYED-DOMAIN/mcp`

The app in this starter project does not include OAuth or tenant-level authentication. Use only synthetic demo data until authentication, authorization, audit logging, encryption, backups and a production database have been added. Do not upload real employee or medical information.

## Deploy
This is a standard Node/Express app and can be deployed to a Node hosting provider that supports persistent storage. Set the start command to `npm start` and expose the provider's assigned port. For production, replace the JSON file store with PostgreSQL or another managed database and use a persistent volume if retaining JSON storage.

A deployed public URL and a live Claude MCP connection cannot be generated from this source package alone; deployment requires a hosting account and configuration.

## Demo flow for the assignment
1. Start the server and open the dashboard.
2. In Claude, connect the deployed `/mcp` endpoint.
3. Ask Claude: "List the employees in LeaveFlow."
4. Ask: "Create an annual leave request for EMP-1001 from 2027-01-10 to 2027-01-12 for a family function."
5. Refresh the LeaveFlow dashboard; the new request appears as Pending.
6. Approve it in the dashboard or ask Claude to approve the request by ID.
7. Ask Claude: "Give me a summary of pending and approved leave requests."

## Demo data
All names and records are fictional. The seeded records are for demonstration only.
