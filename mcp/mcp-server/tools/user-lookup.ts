import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

export const userLookupTool = {
  name: "user_lookup",
  description: "Look up a user by ID or email. Returns role, department, and tenant.",
  schema: {
    user_id: z.string().optional(),
    email: z.string().optional(),
  },
  handler: async ({ user_id, email }: { user_id?: string; email?: string }) => {
    const query = supabase.from("users").select("*, tenants(state_name)");
    if (user_id) query.eq("id", user_id);
    else if (email) query.eq("email", email);
    else return { content: [{ type: "text", text: "Provide user_id or email." }] };

    const { data, error } = await query.single();
    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }] };
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
};
