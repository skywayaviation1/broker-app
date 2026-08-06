import { repositoryMode } from "@/lib/repository";

export function GET() {
  return Response.json({
    status: "ok",
    service: "brokersuite",
    repository: repositoryMode,
    timestamp: new Date().toISOString(),
  });
}
