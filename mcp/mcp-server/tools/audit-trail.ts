import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

export const auditTrailTool = {
  name: "audit_trail",
  description: "Retrieve the full audit trail for a permit — all state changes and actor actions.",
  schema: {
    permit_id: z.string().describe("UUID of the permit"),
  },
  handler: async ({ permit_id }: { permit_id: string }) => {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*, users!actor_id(full_name, role)")
      .eq("permit_id", permit_id)
      .order("created_at", { ascending: true });

    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }] };
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
};
