import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export const permitLookupTool = {
  name: "permit_lookup",
  description: "Look up a building permit by ID or permit number. Returns current status, applicant details, and timeline.",
  schema: {
    permit_id: z.string().optional().describe("UUID of the permit"),
    permit_number: z.string().optional().describe("Human-readable permit number e.g. MH-BP-20240101-00001"),
  },
  handler: async ({ permit_id, permit_number }: { permit_id?: string; permit_number?: string }) => {
    const query = supabase.from("permits").select("*, users!applicant_id(full_name, phone)");

    if (permit_id) query.eq("id", permit_id);
    else if (permit_number) query.eq("permit_number", permit_number);
    else return { content: [{ type: "text", text: "Provide permit_id or permit_number." }] };

    const { data, error } = await query.single();
    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }] };

    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
};
