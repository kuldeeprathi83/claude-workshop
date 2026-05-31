import { z } from "zod";

export const workflowTriggerTool = {
  name: "workflow_trigger",
  description: "Trigger a permit workflow action: submit, approve, reject, or escalate. Records audit log.",
  schema: {
    permit_id: z.string().describe("UUID of the permit"),
    action: z.enum(["SUBMIT", "APPROVE", "REJECT", "ESCALATE"]),
    remarks: z.string().optional(),
    actor_id: z.string().describe("UUID of the user performing the action"),
  },
  handler: async ({ permit_id, action, remarks, actor_id }: {
    permit_id: string; action: string; remarks?: string; actor_id: string;
  }) => {
    const res = await fetch(`${process.env.API_GATEWAY_URL}/api/permits/${permit_id}/${action.toLowerCase()}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Actor-Id": actor_id,
      },
      body: JSON.stringify({ remarks }),
    });
    const body = await res.json();
    return { content: [{ type: "text", text: JSON.stringify(body, null, 2) }] };
  },
};
