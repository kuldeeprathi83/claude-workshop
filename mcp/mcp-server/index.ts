import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { permitLookupTool } from "./tools/permit-lookup.js";
import { userLookupTool } from "./tools/user-lookup.js";
import { documentFetchTool } from "./tools/document-fetch.js";
import { workflowTriggerTool } from "./tools/workflow-trigger.js";
import { auditTrailTool } from "./tools/audit-trail.js";

const server = new McpServer({
  name: "claude-workshop-mcp",
  version: "1.0.0",
});

server.tool(permitLookupTool.name, permitLookupTool.description, permitLookupTool.schema, permitLookupTool.handler);
server.tool(userLookupTool.name, userLookupTool.description, userLookupTool.schema, userLookupTool.handler);
server.tool(documentFetchTool.name, documentFetchTool.description, documentFetchTool.schema, documentFetchTool.handler);
server.tool(workflowTriggerTool.name, workflowTriggerTool.description, workflowTriggerTool.schema, workflowTriggerTool.handler);
server.tool(auditTrailTool.name, auditTrailTool.description, auditTrailTool.schema, auditTrailTool.handler);

const transport = new StdioServerTransport();
await server.connect(transport);
