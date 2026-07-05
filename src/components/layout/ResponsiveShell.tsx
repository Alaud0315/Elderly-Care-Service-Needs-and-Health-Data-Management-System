"use client";

import { ElderlyLayout } from "./ElderlyLayout";
import { FamilyLayout } from "./FamilyLayout";

type UserRole = "elderly" | "family";

export function ResponsiveShell({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  if (role === "elderly") {
    return <ElderlyLayout>{children}</ElderlyLayout>;
  }
  return <FamilyLayout>{children}</FamilyLayout>;
}
