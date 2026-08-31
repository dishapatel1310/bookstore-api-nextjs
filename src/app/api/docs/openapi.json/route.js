import { openApiSpec } from "../../../../docs/openapi.js";
import { NextResponse } from "next/server.js";

export async function GET() {
  return NextResponse.json(openApiSpec);
}
