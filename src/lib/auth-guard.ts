import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, type UserRole } from "@/lib/auth";

export interface AuthenticatedSession {
  id: string;
  role: UserRole;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

/**
 * Verifies the server-side JWT session for API routes.
 * Returns the authenticated user/guest or a 401 JSON Response.
 */
export async function requireSession(): Promise<
  | { session: AuthenticatedSession; response: null }
  | { session: null; response: NextResponse }
> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return {
      session: null,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  return {
    session: {
      id: session.user.id,
      role: session.user.role ?? "guest",
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
    },
    response: null,
  };
}
