import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

// 1. Specify protected and public routes
const auth_routes = ["/login", "/signup"];

export default async function middleware(req: NextRequest) {
  //2. Get the current path name
  const pathName = req.nextUrl.pathname;

  // 3. Get the auth token from the cookies
  const cookiesStore = await cookies();
  const at = cookiesStore.get("at");

  const is_auth_route = auth_routes.includes(pathName);

  // If is an auth and the user is authenticated, redirect to the home page
  if (is_auth_route && at) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  // Protect all routes that start with /dashboard
  if (pathName.startsWith("/dashboard") && !at) {
    return NextResponse.redirect(
      new URL(`/login?next=${pathName}`, req.nextUrl)
    );
  }
  return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
