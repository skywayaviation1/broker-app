import { getWorkspace } from "@/lib/workspace";

export async function GET() {
  const workspace = await getWorkspace();
  return Response.json(workspace);
}
