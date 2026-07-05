"use server";

import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import { z } from "zod";
import { sqlite } from "@/db";
import { createSession, clearSession, hashPassword, verifyPassword, type CurrentUser, type Role } from "@/lib/auth";
import { ensureCurrentMonthDemandRows, ensureDemoData } from "@/lib/care-data";

const loginSchema = z.object({
  phone: z.string().trim().min(6),
  password: z.string().min(6),
});

const registerSchema = z.object({
  role: z.enum(["elderly", "family"]),
  name: z.string().trim().min(2).max(20),
  phone: z.string().trim().min(6).max(20),
  password: z.string().min(8).max(72),
  selfCareLevel: z.enum(["self_care", "semi_dependent", "dependent"]).optional(),
  monthlyIncome: z.coerce.number().min(0).max(100000).optional(),
  address: z.string().trim().max(120).optional(),
  emergencyContact: z.string().trim().max(20).optional(),
  emergencyPhone: z.string().trim().max(20).optional(),
  elderlyPhone: z.string().trim().max(20).optional(),
});

export async function login(formData: FormData) {
  ensureDemoData();
  const parsed = loginSchema.safeParse({
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) fail("/login", "请输入手机号和至少 6 位密码");

  const userWithPassword = sqlite
    .prepare("select id, name, phone, role, password_hash as passwordHash from users where phone = ?")
    .get(parsed.data.phone) as (CurrentUser & { passwordHash: string }) | undefined;

  if (!userWithPassword || !verifyPassword(parsed.data.password, userWithPassword.passwordHash)) {
    fail("/login", "手机号或密码不正确");
  }

  await createSession(userWithPassword);
  redirectByRole(userWithPassword.role);
}

export async function loginDemoFamily() {
  ensureDemoData();
  await loginDemo("13800000002");
}

export async function loginDemoElderly() {
  ensureDemoData();
  await loginDemo("13800000001");
}

export async function register(formData: FormData) {
  ensureDemoData();
  const parsed = registerSchema.safeParse({
    role: formData.get("role"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    selfCareLevel: formData.get("selfCareLevel") || undefined,
    monthlyIncome: formData.get("monthlyIncome") || undefined,
    address: formData.get("address") || undefined,
    emergencyContact: formData.get("emergencyContact") || undefined,
    emergencyPhone: formData.get("emergencyPhone") || undefined,
    elderlyPhone: formData.get("elderlyPhone") || undefined,
  });
  if (!parsed.success) fail("/register", "请检查注册信息，密码至少 8 位");

  const existing = sqlite.prepare("select id from users where phone = ?").get(parsed.data.phone);
  if (existing) fail("/register", "该手机号已注册");

  const userId = `user-${randomUUID()}`;
  const now = Math.floor(Date.now() / 1000);
  sqlite
    .prepare("insert into users (id, name, phone, password_hash, role, created_at) values (?, ?, ?, ?, ?, ?)")
    .run(userId, parsed.data.name, parsed.data.phone, hashPassword(parsed.data.password), parsed.data.role, now);

  if (parsed.data.role === "elderly") {
    const profileId = `elderly-${randomUUID()}`;
    sqlite
      .prepare(
        "insert into elderly_profiles (id, user_id, self_care_level, monthly_income, address, emergency_contact, emergency_phone, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        profileId,
        userId,
        parsed.data.selfCareLevel ?? "self_care",
        parsed.data.monthlyIncome ?? 0,
        parsed.data.address || null,
        parsed.data.emergencyContact || null,
        parsed.data.emergencyPhone || null,
        now,
      );
    ensureCurrentMonthDemandRows(profileId);
  } else if (parsed.data.elderlyPhone) {
    const elderly = sqlite
      .prepare(
        `select elderly_profiles.id
         from elderly_profiles
         inner join users on users.id = elderly_profiles.user_id
         where users.phone = ?`,
      )
      .get(parsed.data.elderlyPhone) as { id: string } | undefined;
    if (elderly) {
      sqlite
        .prepare("insert into family_bindings (id, family_user_id, elderly_id, created_at) values (?, ?, ?, ?)")
        .run(`binding-${randomUUID()}`, userId, elderly.id, now);
    }
  }

  await createSession({
    id: userId,
    name: parsed.data.name,
    phone: parsed.data.phone,
    role: parsed.data.role,
  });
  redirectByRole(parsed.data.role);
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

async function loginDemo(phone: string) {
  const user = sqlite
    .prepare("select id, name, phone, role from users where phone = ?")
    .get(phone) as CurrentUser | undefined;
  if (!user) fail("/login", "演示账号不存在");
  await createSession(user);
  redirectByRole(user.role);
}

function fail(path: "/login" | "/register", error: string): never {
  redirect(`${path}?${new URLSearchParams({ error }).toString()}`);
}

function redirectByRole(role: Role): never {
  if (role === "elderly") redirect("/elderly/checkin");
  if (role === "family") redirect("/family/dashboard");
  redirect("/admin");
}
