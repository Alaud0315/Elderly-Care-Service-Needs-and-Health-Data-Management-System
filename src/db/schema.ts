import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// 用户表：老人/子女共用，role 区分
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["elderly", "family", "admin"] }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

// 老人档案
export const elderlyProfiles = sqliteTable("elderly_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  selfCareLevel: text("self_care_level", { enum: ["self_care", "semi_dependent", "dependent"] }).notNull(),
  monthlyIncome: real("monthly_income").notNull(),
  address: text("address"),
  emergencyContact: text("emergency_contact"),
  emergencyPhone: text("emergency_phone"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

// 服务需求统计
export const serviceDemands = sqliteTable("service_demands", {
  id: text("id").primaryKey(),
  elderlyId: text("elderly_id").references(() => elderlyProfiles.id).notNull(),
  serviceType: text("service_type", {
    enum: ["emergency", "meal", "bath", "rehab", "nursing", "daycare"],
  }).notNull(),
  monthlyFrequency: integer("monthly_frequency").notNull(),
  month: text("month").notNull(), // YYYY-MM
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

// 健康数据记录
export const healthRecords = sqliteTable("health_records", {
  id: text("id").primaryKey(),
  elderlyId: text("elderly_id").references(() => elderlyProfiles.id).notNull(),
  bloodPressure: text("blood_pressure"), // e.g. "120/80"
  heartRate: integer("heart_rate"),
  bloodSugar: real("blood_sugar"),
  temperature: real("temperature"),
  weight: real("weight"),
  notes: text("notes"),
  recordedAt: integer("recorded_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

// 每日打卡记录
export const dailyCheckins = sqliteTable("daily_checkins", {
  id: text("id").primaryKey(),
  elderlyId: text("elderly_id").references(() => elderlyProfiles.id).notNull(),
  checkinDate: text("checkin_date").notNull(), // YYYY-MM-DD
  checkinTime: integer("checkin_time", { mode: "timestamp" }).default(sql`(unixepoch())`),
  source: text("source", { enum: ["manual", "auto"] }).notNull(),
});

// 子女-老人绑定关系
export const familyBindings = sqliteTable("family_bindings", {
  id: text("id").primaryKey(),
  familyUserId: text("family_user_id").references(() => users.id).notNull(),
  elderlyId: text("elderly_id").references(() => elderlyProfiles.id).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});

// 告警记录
export const alerts = sqliteTable("alerts", {
  id: text("id").primaryKey(),
  elderlyId: text("elderly_id").references(() => elderlyProfiles.id).notNull(),
  alertType: text("alert_type", { enum: ["missed_checkin"] }).notNull(),
  alertDate: text("alert_date").notNull(), // YYYY-MM-DD
  status: text("status", { enum: ["pending", "confirmed", "resolved"] }).notNull().default("pending"),
  resolvedBy: text("resolved_by").references(() => users.id),
  resolvedAt: integer("resolved_at", { mode: "timestamp" }),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(unixepoch())`),
});
