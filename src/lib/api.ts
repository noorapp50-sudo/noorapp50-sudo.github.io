// Every read/write goes through Supabase RPC functions (api_*) with the session token.
// The publishable key is public by design; no table is touched directly.
const SUPABASE_URL = 'https://qmleiahzxkjedbnyaxmi.supabase.co'
const PUBLISHABLE_KEY = 'sb_publishable_fTLYtsPdHS5EO9QQHFHD3w_s312nnMZ'
const SESSION_KEY = 'attendance-session-v5'

export type Session = {
  token: string
  user_type: 'admin' | 'student'
  name: string
  code: string
  class_id?: string
  class_name?: string
  expires_at?: string
}

export type ClassRow = { id: string; name: string; grade: number; section: number; student_count: number }
export type HomeData = {
  total_students: number
  present: number
  absent: number
  excused: number
  skipping: number
  marked_today: number
  week: { day: string; present: number; marked: number }[]
}
export type ClassDayStudent = { id: string; name: string; marks: Record<string, Mark> }
export type ClassDay = { students: ClassDayStudent[] }
export type ReportStudent = {
  id: string
  name: string
  code?: string
  row_no?: number | null
  present: number
  present_days: number
  absent_days: number
  excused: number
  skipping: number
}
export type ReportRange = {
  from: string
  to: string
  class: { grade: number; section: number; name: string } | null
  students: (ReportStudent & { days?: Record<string, Record<number, Mark>> })[]
}
export type PortalInfo = {
  name: string
  code: string
  class_name: string
  language: string | null
  row_no: number | null
  summary: { present_days: number; absent_days: number; excused_days: number; skipping_marks: number }
  attendance: { day: string; period: number; status: Mark }[]
}
export type StudentRow = {
  id: string
  name: string
  code: string
  row_no?: number
  last_login_at?: string | null
  has_credentials?: boolean
}
export type AdminRow = { id: string; name: string; code: string }
export type DeviceRow = { token: string; user_agent: string; last_seen_at: string; current?: boolean }
import type { Mark } from './date'

/** Thrown when the token is no longer valid (expired, logged out elsewhere, revoked). */
export class ApiError extends Error {
  constructor() {
    super('invalid_session')
  }
}

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    if (!s || !s.token) return null
    if (s.expires_at && new Date(s.expires_at).getTime() < Date.now()) {
      saveSession(null)
      return null
    }
    return s
  } catch {
    return null
  }
}

export function saveSession(s: Session | null): void {
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s))
  else localStorage.removeItem(SESSION_KEY)
}

const cache = new Map<string, { t: number; v: unknown }>()

function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.t < ttl) return Promise.resolve(hit.v as T)
  return load().then((v) => {
    cache.set(key, { t: Date.now(), v })
    return v
  })
}

export function clearCache(prefix?: string): void {
  if (!prefix) {
    cache.clear()
    return
  }
  for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k)
}

async function rpc<T = any>(name: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: PUBLISHABLE_KEY,
      Authorization: `Bearer ${PUBLISHABLE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    if (text.includes('invalid_session') || text.includes('not_admin') || text.includes('not_student')) throw new ApiError()
    throw new Error(text.slice(0, 160) || `HTTP ${res.status}`)
  }
  const text = await res.text()
  return text ? (JSON.parse(text) as T) : (null as T)
}

export async function login(code: string, password: string): Promise<Session> {
  const r = await rpc('api_login', {
    p_code: code.trim(),
    p_password: password,
    p_ua: navigator.userAgent.slice(0, 200)
  })
  if (!r?.ok) throw new Error(r?.error === 'locked' ? 'محاولات كتير غلط. استنى ١٠ دقايق وجرب تاني.' : 'الكود أو كلمة السر غلط.')
  clearCache()
  const session: Session = {
    token: r.token,
    user_type: r.user_type,
    name: r.name,
    code: r.code,
    class_id: r.class_id,
    class_name: r.class_name,
    expires_at: r.expires_at
  }
  saveSession(session)
  return session
}

export async function restoreSession(): Promise<Session | null> {
  const stored = getSession()
  if (!stored) return null
  try {
    const r = await rpc('api_validate', { p_token: stored.token })
    if (!r?.ok) {
      saveSession(null)
      return null
    }
    const next: Session = {
      ...stored,
      name: r.name,
      code: r.code,
      class_id: r.class_id,
      class_name: r.class_name,
      expires_at: r.expires_at
    }
    saveSession(next)
    return next
  } catch (e) {
    if (e instanceof ApiError) {
      saveSession(null)
      return null
    }
    return stored
  }
}

export async function logout(): Promise<void> {
  const s = getSession()
  if (s) await rpc('api_logout', { p_token: s.token }).catch(() => {})
  clearCache()
  saveSession(null)
}

const token = () => (getSession() as Session).token

export async function listDevices(): Promise<DeviceRow[]> {
  const r = await rpc('api_sessions', { p_token: token() })
  return r?.sessions || []
}

export async function logoutOtherDevices(): Promise<void> {
  await rpc('api_logout_others', { p_token: token() })
}

// ---- student / parent ----
export function studentPortal(): Promise<PortalInfo> {
  const s = getSession() as Session
  return cached('portal:' + s.token, 30000, () => rpc<PortalInfo>('api_student_portal', { p_token: s.token }))
}

// ---- admin ----
export function adminHome(date: string): Promise<HomeData> {
  return cached('home:' + date, 15000, () => rpc<HomeData>('api_admin_home', { p_token: token(), p_date: date }))
}

export function adminClasses(fresh = false): Promise<ClassRow[]> {
  const load = () => rpc<{ classes: ClassRow[] }>('api_admin_classes', { p_token: token() }).then((r) => r?.classes || [])
  return fresh ? load() : cached('classes', 30000, load)
}

export function adminClassDay(classId: string, date: string): Promise<ClassDay> {
  return cached(`day:${classId}:${date}`, 20000, () =>
    rpc<ClassDay>('api_admin_class_day', { p_token: token(), p_class_id: classId, p_date: date })
  )
}

export async function adminSaveMarks(marks: { student_id: string; day: string; period: number; status: Mark }[]): Promise<number> {
  const r = await rpc('api_admin_save_marks', { p_token: token(), p_marks: marks })
  clearCache()
  return r?.saved ?? 0
}

export async function adminReports(classId: string): Promise<ReportStudent[]> {
  const r = await cached(`rep:${classId}`, 20000, () =>
    rpc<{ students: ReportStudent[] }>('api_admin_reports', { p_token: token(), p_class_id: classId })
  )
  return r?.students || []
}

export function adminReportRange(classId: string, from: string, to: string): Promise<ReportRange[]> {
  return rpc<ReportRange[]>('api_admin_report_range', { p_token: token(), p_class_id: classId, p_from: from, p_to: to })
}

export async function adminListStudents(classId: string): Promise<StudentRow[]> {
  const r = await rpc<{ students: StudentRow[] }>('api_admin_list_students', { p_token: token(), p_class_id: classId })
  return r?.students || []
}

export async function adminDeleteStudent(id: string): Promise<void> {
  await rpc('api_admin_delete_student', { p_token: token(), p_student_id: id })
  clearCache()
}

export function adminCreateAdmin(name: string): Promise<{ code: string; password: string }> {
  return rpc('api_admin_create_admin', { p_token: token(), p_name: name })
}

export function adminListAdmins(): Promise<{ me: string; admins: AdminRow[] }> {
  return rpc('api_admin_list_admins', { p_token: token() })
}

export async function adminDeleteAdmin(id: string): Promise<void> {
  await rpc('api_admin_delete_admin', { p_token: token(), p_admin_id: id })
}

export async function adminExport(): Promise<string> {
  const data = await rpc('api_admin_export', { p_token: token() })
  return JSON.stringify(data, null, 2)
}
