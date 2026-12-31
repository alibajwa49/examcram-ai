import { NextResponse } from "next/server";

/** An error whose message is written for the person using the app. */
export class UserFacingError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "UserFacingError";
  }
}

/** The API response for a UserFacingError, or null for any other error. */
export function userFacingResponse(error: unknown): NextResponse | null {
  if (!(error instanceof UserFacingError)) return null;
  return NextResponse.json(
    { success: false, error: { code: error.code, message: error.message } },
    { status: error.status }
  );
}
