import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

export const documentFetchTool = {
  name: "document_fetch",
  description: "Fetch documents attached to a permit. Returns file names, types, and signed download URLs.",
  schema: {
    permit_id: z.string().describe("UUID of the permit"),
  },
  handler: async ({ permit_id }: { permit_id: string }) => {
    const { data: docs, error } = await supabase
      .from("documents")
      .select("*")
      .eq("permit_id", permit_id);

    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }] };

    const withUrls = await Promise.all(
      (docs ?? []).map(async (doc) => {
        const { data: signed } = await supabase.storage
          .from("permit-docs")
          .createSignedUrl(doc.storage_path, 3600);
        return { ...doc, signed_url: signed?.signedUrl };
      })
    );

    return { content: [{ type: "text", text: JSON.stringify(withUrls, null, 2) }] };
  },
};
