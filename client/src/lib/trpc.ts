import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "../../../server/routers";

export const trpc = createTRPCReact<AppRouter>();

// Get admin token from localStorage
export function getAdminToken(): string | null {
  return localStorage.getItem('adminToken');
}

// Set admin token in localStorage
export function setAdminToken(token: string): void {
  localStorage.setItem('adminToken', token);
}

// Remove admin token from localStorage
export function removeAdminToken(): void {
  localStorage.removeItem('adminToken');
}
