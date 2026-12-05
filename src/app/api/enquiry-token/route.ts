import { handle } from "@/lib/submit";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return handle(request, true);
}
