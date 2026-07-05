import { sqlite } from "@/db";
import { hashPassword, type CurrentUser } from "@/lib/auth";

export const DEMO_ELDERLY_ID = "elderly-wang-guilan";
export const DEMO_FAMILY_ID = "family-li-ming";

export const serviceLabels = {
  emergency: "紧急救助",
  meal: "助餐",
  bath: "助浴",
  rehab: "康复理疗",
  nursing: "上门护理",
  daycare: "日间照料",
} as const;

export type ServiceType = keyof typeof serviceLabels;

export type ElderlyProfileView = {
  id: string;
  name: string;
  phone: string;
  selfCareLevel: string;
  monthlyIncome: number;
  address: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
};

export type DashboardView = {
  elderly: ElderlyProfileView;
  todayCheckedIn: boolean;
  todayCheckinTime: number | null;
  pendingAlertCount: number;
  monthlyDemandTotal: number;
  latestHealth: HealthRecordView | null;
  serviceDemands: ServiceDemandView[];
};

export type HealthRecordView = {
  id: string;
  bloodPressure: string | null;
  heartRate: number | null;
  bloodSugar: number | null;
  temperature: number | null;
  weight: number | null;
  notes: string | null;
  recordedAt: number | null;
};

export type ServiceDemandView = {
  id: string;
  serviceType: ServiceType;
  monthlyFrequency: number;
  month: string;
};

export type AlertView = {
  id: string;
  elderlyId: string;
  elderlyName: string;
  alertDate: string;
  status: "pending" | "confirmed" | "resolved";
  notes: string | null;
  createdAt: number | null;
};

type CountRow = { count: number };

const serviceTypes = Object.keys(serviceLabels) as ServiceType[];

export function todayKey(date = new Date()) {
  return formatDate(date);
}

export function currentMonthKey(date = new Date()) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

export function yesterdayKey(date = new Date()) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - 1);
  return formatDate(copy);
}

export function formatDisplayTime(timestamp: number | null | undefined) {
  if (!timestamp) return "暂无";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp * 1000));
}

export function formatSelfCareLevel(level: string) {
  if (level === "self_care") return "自理";
  if (level === "semi_dependent") return "半自理";
  if (level === "dependent") return "失能";
  return level;
}

export function ensureDemoData() {
  const userCount = sqlite
    .prepare("select count(*) as count from users where id in (?, ?)")
    .get(DEMO_ELDERLY_ID, DEMO_FAMILY_ID) as CountRow;

  if (userCount.count === 0) {
    const now = unixNow();
    const insertUser = sqlite.prepare(
      "insert into users (id, name, phone, password_hash, role, created_at) values (?, ?, ?, ?, ?, ?)",
    );
    const demoPassword = hashPassword("demo123456");
    insertUser.run(DEMO_ELDERLY_ID, "王桂兰", "13800000001", demoPassword, "elderly", now);
    insertUser.run(DEMO_FAMILY_ID, "李明", "13800000002", demoPassword, "family", now);

    sqlite
      .prepare(
        "insert into elderly_profiles (id, user_id, self_care_level, monthly_income, address, emergency_contact, emergency_phone, created_at) values (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        DEMO_ELDERLY_ID,
        DEMO_ELDERLY_ID,
        "semi_dependent",
        3200,
        "朝阳区安和里 18 号",
        "李明",
        "13800000002",
        now,
      );

    sqlite
      .prepare("insert into family_bindings (id, family_user_id, elderly_id, created_at) values (?, ?, ?, ?)")
      .run("binding-demo-family", DEMO_FAMILY_ID, DEMO_ELDERLY_ID, now);

    sqlite
      .prepare(
        "insert into health_records (id, elderly_id, blood_pressure, heart_rate, blood_sugar, temperature, weight, notes, recorded_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run("health-demo-initial", DEMO_ELDERLY_ID, "126/82", 76, 6.1, 36.5, 61.5, "晨起状态平稳", now - 86400);
  }

  sqlite
    .prepare("update users set password_hash = ? where id in (?, ?) and password_hash = 'demo-only'")
    .run(hashPassword("demo123456"), DEMO_ELDERLY_ID, DEMO_FAMILY_ID);

  ensureCurrentMonthDemandRows(DEMO_ELDERLY_ID);
  ensureMissedCheckinAlerts();
  ensureAdminAccount();
}

function ensureAdminAccount() {
  const existing = sqlite
    .prepare("select count(*) as count from users where role = 'admin'")
    .get() as CountRow;

  if (existing.count === 0) {
    const now = unixNow();
    sqlite
      .prepare(
        "insert into users (id, name, phone, password_hash, role, created_at) values (?, ?, ?, ?, ?, ?)",
      )
      .run("admin-system", "系统管理员", "13900000000", hashPassword("admin123456"), "admin", now);
  }
}

export function ensureMissedCheckinAlerts() {
  const targetDate = yesterdayKey();
  const profiles = sqlite.prepare("select id from elderly_profiles").all() as { id: string }[];

  const checkCheckin = sqlite.prepare(
    "select count(*) as count from daily_checkins where elderly_id = ? and checkin_date = ?",
  );
  const checkAlert = sqlite.prepare(
    "select count(*) as count from alerts where elderly_id = ? and alert_type = 'missed_checkin' and alert_date = ?",
  );
  const insertAlert = sqlite.prepare(
    "insert into alerts (id, elderly_id, alert_type, alert_date, status, notes, created_at) values (?, ?, 'missed_checkin', ?, 'pending', ?, ?)",
  );

  for (const profile of profiles) {
    const checked = checkCheckin.get(profile.id, targetDate) as CountRow;
    const alerted = checkAlert.get(profile.id, targetDate) as CountRow;
    if (checked.count === 0 && alerted.count === 0) {
      insertAlert.run(`alert-${profile.id}-${targetDate}`, profile.id, targetDate, "昨日未完成安全打卡", unixNow());
    }
  }
}

export function getDashboardView(): DashboardView {
  ensureDemoData();
  return getDashboardViewForElderly(DEMO_ELDERLY_ID);
}

export function getDashboardViewForUser(user: CurrentUser) {
  ensureDemoData();
  const elderly = getPrimaryElderlyForUser(user);
  if (!elderly) return null;
  return getDashboardViewForElderly(elderly.id);
}

export function getDashboardViewForElderly(elderlyId: string): DashboardView {
  const elderly = getElderlyById(elderlyId);
  const today = todayKey();
  const month = currentMonthKey();

  const checkin = sqlite
    .prepare("select checkin_time as checkinTime from daily_checkins where elderly_id = ? and checkin_date = ?")
    .get(elderly.id, today) as { checkinTime: number | null } | undefined;

  const pendingAlerts = sqlite
    .prepare("select count(*) as count from alerts where elderly_id = ? and status in ('pending', 'confirmed')")
    .get(elderly.id) as CountRow;

  const demandTotal = sqlite
    .prepare("select coalesce(sum(monthly_frequency), 0) as count from service_demands where elderly_id = ? and month = ?")
    .get(elderly.id, month) as CountRow;

  return {
    elderly,
    todayCheckedIn: Boolean(checkin),
    todayCheckinTime: checkin?.checkinTime ?? null,
    pendingAlertCount: pendingAlerts.count,
    monthlyDemandTotal: demandTotal.count,
    latestHealth: getLatestHealthRecord(elderly.id),
    serviceDemands: getServiceDemands(elderly.id),
  };
}

export function getDemoElderly(): ElderlyProfileView {
  ensureDemoData();
  return getElderlyById(DEMO_ELDERLY_ID);
}

export function getElderlyById(elderlyId: string): ElderlyProfileView {
  return sqlite
    .prepare(
      `select elderly_profiles.id,
              users.name,
              users.phone,
              elderly_profiles.self_care_level as selfCareLevel,
              elderly_profiles.monthly_income as monthlyIncome,
              elderly_profiles.address,
              elderly_profiles.emergency_contact as emergencyContact,
              elderly_profiles.emergency_phone as emergencyPhone
       from elderly_profiles
       inner join users on users.id = elderly_profiles.user_id
       where elderly_profiles.id = ?`,
    )
    .get(elderlyId) as ElderlyProfileView;
}

export function getPrimaryElderlyForUser(user: CurrentUser) {
  if (user.role === "elderly") {
    return (
      (sqlite
        .prepare(
          `select elderly_profiles.id,
                  users.name,
                  users.phone,
                  elderly_profiles.self_care_level as selfCareLevel,
                  elderly_profiles.monthly_income as monthlyIncome,
                  elderly_profiles.address,
                  elderly_profiles.emergency_contact as emergencyContact,
                  elderly_profiles.emergency_phone as emergencyPhone
           from elderly_profiles
           inner join users on users.id = elderly_profiles.user_id
           where elderly_profiles.user_id = ?`,
        )
        .get(user.id) as ElderlyProfileView | undefined) ?? null
    );
  }

  return (
    (sqlite
      .prepare(
        `select elderly_profiles.id,
                users.name,
                users.phone,
                elderly_profiles.self_care_level as selfCareLevel,
                elderly_profiles.monthly_income as monthlyIncome,
                elderly_profiles.address,
                elderly_profiles.emergency_contact as emergencyContact,
                elderly_profiles.emergency_phone as emergencyPhone
         from family_bindings
         inner join elderly_profiles on elderly_profiles.id = family_bindings.elderly_id
         inner join users on users.id = elderly_profiles.user_id
         where family_bindings.family_user_id = ?
         order by family_bindings.created_at asc
         limit 1`,
      )
      .get(user.id) as ElderlyProfileView | undefined) ?? null
  );
}

export function getBoundElderlyForFamily(familyUserId: string) {
  ensureDemoData();
  return sqlite
    .prepare(
      `select elderly_profiles.id,
              users.name,
              users.phone,
              elderly_profiles.self_care_level as selfCareLevel,
              elderly_profiles.monthly_income as monthlyIncome,
              elderly_profiles.address,
              elderly_profiles.emergency_contact as emergencyContact,
              elderly_profiles.emergency_phone as emergencyPhone
       from family_bindings
       inner join elderly_profiles on elderly_profiles.id = family_bindings.elderly_id
       inner join users on users.id = elderly_profiles.user_id
       where family_bindings.family_user_id = ?
       order by family_bindings.created_at asc`,
    )
    .all(familyUserId) as ElderlyProfileView[];
}

export function getServiceDemands(elderlyId = DEMO_ELDERLY_ID) {
  ensureCurrentMonthDemandRows(elderlyId);
  return sqlite
    .prepare(
      "select id, service_type as serviceType, monthly_frequency as monthlyFrequency, month from service_demands where elderly_id = ? and month = ? order by service_type",
    )
    .all(elderlyId, currentMonthKey()) as ServiceDemandView[];
}

export function getLatestHealthRecord(elderlyId = DEMO_ELDERLY_ID) {
  return (
    (sqlite
      .prepare(
        "select id, blood_pressure as bloodPressure, heart_rate as heartRate, blood_sugar as bloodSugar, temperature, weight, notes, recorded_at as recordedAt from health_records where elderly_id = ? order by recorded_at desc limit 1",
      )
      .get(elderlyId) as HealthRecordView | undefined) ?? null
  );
}

export function getHealthRecords(elderlyId = DEMO_ELDERLY_ID) {
  ensureDemoData();
  return sqlite
    .prepare(
      "select id, blood_pressure as bloodPressure, heart_rate as heartRate, blood_sugar as bloodSugar, temperature, weight, notes, recorded_at as recordedAt from health_records where elderly_id = ? order by recorded_at desc limit 8",
    )
    .all(elderlyId) as HealthRecordView[];
}

export function getAlerts() {
  ensureDemoData();
  return sqlite
    .prepare(
      `select alerts.id,
              alerts.elderly_id as elderlyId,
              users.name as elderlyName,
              alerts.alert_date as alertDate,
              alerts.status,
              alerts.notes,
              alerts.created_at as createdAt
       from alerts
       inner join elderly_profiles on elderly_profiles.id = alerts.elderly_id
       inner join users on users.id = elderly_profiles.user_id
       order by case alerts.status when 'pending' then 0 when 'confirmed' then 1 else 2 end,
                alerts.alert_date desc`,
    )
    .all() as AlertView[];
}

export function getAlertsForUser(user: CurrentUser) {
  ensureDemoData();
  if (user.role === "elderly") {
    const elderly = getPrimaryElderlyForUser(user);
    if (!elderly) return [];
    return getAlertsForElderlyIds([elderly.id]);
  }

  const elderly = getBoundElderlyForFamily(user.id);
  return getAlertsForElderlyIds(elderly.map((item) => item.id));
}

export function getCheckinHistory(elderlyId = DEMO_ELDERLY_ID) {
  ensureDemoData();
  return sqlite
    .prepare(
      "select checkin_date as checkinDate, checkin_time as checkinTime, source from daily_checkins where elderly_id = ? order by checkin_date desc limit 7",
    )
    .all(elderlyId) as { checkinDate: string; checkinTime: number | null; source: string }[];
}

export function ensureCurrentMonthDemandRows(elderlyId: string) {
  const month = currentMonthKey();
  const countStmt = sqlite.prepare(
    "select count(*) as count from service_demands where elderly_id = ? and service_type = ? and month = ?",
  );
  const insertStmt = sqlite.prepare(
    "insert into service_demands (id, elderly_id, service_type, monthly_frequency, month, created_at) values (?, ?, ?, ?, ?, ?)",
  );

  for (const serviceType of serviceTypes) {
    const existing = countStmt.get(elderlyId, serviceType, month) as CountRow;
    if (existing.count === 0) {
      insertStmt.run(`demand-${elderlyId}-${serviceType}-${month}`, elderlyId, serviceType, 0, month, unixNow());
    }
  }
}

function getAlertsForElderlyIds(elderlyIds: string[]) {
  if (elderlyIds.length === 0) return [];
  const placeholders = elderlyIds.map(() => "?").join(", ");
  return sqlite
    .prepare(
      `select alerts.id,
              alerts.elderly_id as elderlyId,
              users.name as elderlyName,
              alerts.alert_date as alertDate,
              alerts.status,
              alerts.notes,
              alerts.created_at as createdAt
       from alerts
       inner join elderly_profiles on elderly_profiles.id = alerts.elderly_id
       inner join users on users.id = elderly_profiles.user_id
       where alerts.elderly_id in (${placeholders})
       order by case alerts.status when 'pending' then 0 when 'confirmed' then 1 else 2 end,
                alerts.alert_date desc`,
    )
    .all(...elderlyIds) as AlertView[];
}

function formatDate(date: Date) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function unixNow() {
  return Math.floor(Date.now() / 1000);
}
