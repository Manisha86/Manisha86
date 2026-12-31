import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "leaveflow.json");
fs.mkdirSync(DATA_DIR, { recursive: true });

const seed = {
  employees: [
    { id: "EMP-1001", name: "Aarav Sharma", email: "aarav@demo.com", department: "Operations", manager: "Priya Nair", annualLeave: 20, usedLeave: 5 },
    { id: "EMP-1002", name: "Priya Nair", email: "priya@demo.com", department: "People & Culture", manager: "Rohan Mehta", annualLeave: 20, usedLeave: 8 },
    { id: "EMP-1003", name: "Rohan Mehta", email: "rohan@demo.com", department: "Finance", manager: "Priya Nair", annualLeave: 22, usedLeave: 4 },
    { id: "EMP-1004", name: "Neha Iyer", email: "neha@demo.com", department: "Engineering", manager: "Aarav Sharma", annualLeave: 18, usedLeave: 7 }
  ],
  requests: [
    { id: "LV-2401", employeeId: "EMP-1001", employeeName: "Aarav Sharma", department: "Operations", type: "Annual leave", startDate: "2026-12-31", endDate: "2027-01-02", days: 2, reason: "Family commitment", status: "Pending", createdAt: "2026-12-29T09:30:00.000Z" },
    { id: "LV-2402", employeeId: "EMP-1003", employeeName: "Rohan Mehta", department: "Finance", type: "Sick leave", startDate: "2026-12-28", endDate: "2026-12-28", days: 1, reason: "Not feeling well", status: "Approved", createdAt: "2026-12-27T11:00:00.000Z" },
    { id: "LV-2403", employeeId: "EMP-1004", employeeName: "Neha Iyer", department: "Engineering", type: "Annual leave", startDate: "2027-01-05", endDate: "2027-01-07", days: 3, reason: "Personal travel", status: "Pending", createdAt: "2026-12-30T08:15:00.000Z" },
    { id: "LV-2404", employeeId: "EMP-1002", employeeName: "Priya Nair", department: "People & Culture", type: "Casual leave", startDate: "2026-12-22", endDate: "2026-12-22", days: 1, reason: "Personal work", status: "Rejected", createdAt: "2026-12-20T07:00:00.000Z" }
  ]
};

function loadDB() {
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function result(data) { return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data }; }
function daysBetween(start, end) {
  const a = new Date(`${start}T00:00:00Z`), b = new Date(`${end}T00:00:00Z`);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b < a) throw new Error("Please provide valid dates; end date must be on or after start date.");
  return Math.floor((b - a) / 86400000) + 1;
}
function createMcp() {
  const mcp = new McpServer({ name: "leaveflow", version: "1.0.0" });

  mcp.registerTool("list_employees", {
    title: "List employees",
    description: "Return employee directory and leave balances from LeaveFlow.",
    inputSchema: { department: z.string().optional().describe("Optional department filter") }
  }, async ({ department }) => {
    const db = loadDB();
    const employees = department ? db.employees.filter(e => e.department.toLowerCase() === department.toLowerCase()) : db.employees;
    return result(employees);
  });

  mcp.registerTool("create_leave_request", {
    title: "Create leave request",
    description: "Create and save an employee leave request in LeaveFlow. The request starts as Pending.",
    inputSchema: {
      employeeId: z.string().describe("Employee ID such as EMP-1001"),
      type: z.enum(["Annual leave", "Sick leave", "Casual leave", "Unpaid leave"]),
      startDate: z.string().describe("Start date in YYYY-MM-DD format"),
      endDate: z.string().describe("End date in YYYY-MM-DD format"),
      reason: z.string().min(3).describe("Short reason for leave")
    }
  }, async ({ employeeId, type, startDate, endDate, reason }) => {
    const db = loadDB();
    const employee = db.employees.find(e => e.id === employeeId);
    if (!employee) throw new Error(`Employee ${employeeId} was not found.`);
    const days = daysBetween(startDate, endDate);
    const request = {
      id: `LV-${Date.now().toString().slice(-6)}`, employeeId, employeeName: employee.name,
      department: employee.department, type, startDate, endDate, days, reason,
      status: "Pending", createdAt: new Date().toISOString()
    };
    db.requests.unshift(request); saveDB(db);
    return result({ message: "Leave request created successfully.", request });
  });

  mcp.registerTool("list_leave_requests", {
    title: "List leave requests",
    description: "List leave requests. Optionally filter by status or employee ID.",
    inputSchema: {
      status: z.enum(["Pending", "Approved", "Rejected"]).optional(),
      employeeId: z.string().optional()
    }
  }, async ({ status, employeeId }) => {
    const db = loadDB();
    let rows = db.requests;
    if (status) rows = rows.filter(r => r.status === status);
    if (employeeId) rows = rows.filter(r => r.employeeId === employeeId);
    return result(rows);
  });

  mcp.registerTool("update_leave_status", {
    title: "Approve or reject leave",
    description: "Update a pending leave request to Approved or Rejected.",
    inputSchema: {
      requestId: z.string(),
      status: z.enum(["Approved", "Rejected"])
    }
  }, async ({ requestId, status }) => {
    const db = loadDB();
    const request = db.requests.find(r => r.id === requestId);
    if (!request) throw new Error(`Request ${requestId} was not found.`);
    if (request.status !== "Pending") throw new Error("Only Pending requests can be updated.");
    request.status = status; request.updatedAt = new Date().toISOString();
    if (status === "Approved") {
      const employee = db.employees.find(e => e.id === request.employeeId);
      if (employee && request.type === "Annual leave") employee.usedLeave += request.days;
    }
    saveDB(db);
    return result({ message: `Request ${requestId} ${status.toLowerCase()}.`, request });
  });

  mcp.registerTool("get_leave_summary", {
    title: "Get leave summary",
    description: "Return a summary of employee count, pending requests, approved requests and leave days by status.",
    inputSchema: {}
  }, async () => {
    const db = loadDB();
    return result({
      employeeCount: db.employees.length,
      totalRequests: db.requests.length,
      pending: db.requests.filter(r => r.status === "Pending").length,
      approved: db.requests.filter(r => r.status === "Approved").length,
      rejected: db.requests.filter(r => r.status === "Rejected").length,
      approvedDays: db.requests.filter(r => r.status === "Approved").reduce((n, r) => n + r.days, 0)
    });
  });

  return mcp;
}

const app = createMcpExpressApp({ host: "0.0.0.0" });
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/data", (_req, res) => res.json(loadDB()));
app.post("/api/requests", (req, res) => {
  try {
    const { employeeId, type, startDate, endDate, reason } = req.body;
    const db = loadDB(), employee = db.employees.find(e => e.id === employeeId);
    if (!employee) return res.status(404).json({ error: "Employee not found." });
    if (!["Annual leave", "Sick leave", "Casual leave", "Unpaid leave"].includes(type)) return res.status(400).json({ error: "Invalid leave type." });
    const days = daysBetween(startDate, endDate);
    if (!reason || reason.trim().length < 3) return res.status(400).json({ error: "Please enter a reason." });
    const request = { id: `LV-${Date.now().toString().slice(-6)}`, employeeId, employeeName: employee.name, department: employee.department, type, startDate, endDate, days, reason: reason.trim(), status: "Pending", createdAt: new Date().toISOString() };
    db.requests.unshift(request); saveDB(db); res.status(201).json(request);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.patch("/api/requests/:id", (req, res) => {
  const db = loadDB(), request = db.requests.find(r => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: "Request not found." });
  if (request.status !== "Pending") return res.status(409).json({ error: "Only pending requests can be updated." });
  if (!["Approved", "Rejected"].includes(req.body.status)) return res.status(400).json({ error: "Status must be Approved or Rejected." });
  request.status = req.body.status; request.updatedAt = new Date().toISOString();
  if (request.status === "Approved" && request.type === "Annual leave") {
    const employee = db.employees.find(e => e.id === request.employeeId);
    if (employee) employee.usedLeave += request.days;
  }
  saveDB(db); res.json(request);
});
app.post("/mcp", async (req, res) => {
  const mcp = createMcp();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  try {
    await mcp.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on("close", () => { transport.close(); mcp.close(); });
  } catch (error) {
    console.error("MCP request error:", error);
    if (!res.headersSent) res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
  }
});
app.get("/mcp", (_req, res) => res.status(405).json({ error: "Use POST for MCP Streamable HTTP." }));
app.delete("/mcp", (_req, res) => res.status(405).json({ error: "Stateless MCP endpoint does not support DELETE." }));
app.get("/health", (_req, res) => res.json({ ok: true, service: "LeaveFlow", mcp: "/mcp" }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`LeaveFlow running on port ${port}`));
