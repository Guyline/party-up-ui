import { NextRequest, NextResponse } from 'next/server';
import { get as getSession } from './app/lib/session';
import { cookies } from 'next/headers';

const publicRoutes: string[] = [
  '',
  '/',
  '/login',
  '/oauth/google/callback'
];
const protectedRoutes: string[] = [
  '/collection',
];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isPublicRoute = publicRoutes.includes(path);
  const isProtectedRoute = protectedRoutes.includes(path);

  const session = await getSession();

  if (isProtectedRoute && !session?.token) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  const collectionRoute = '/collection';
  const isCollectionRequest = path.startsWith(collectionRoute);
  if (isPublicRoute && session?.token && !isCollectionRequest) {
    return NextResponse.redirect(new URL(collectionRoute, req.nextUrl));
  }

  return NextResponse.next();
}