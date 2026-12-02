export type UserRole = 'contextologist' | 'admin'
export type ContextologistRoute = 'analytics' | 'audit' | 'advisor' | 'settings'
export type AppRoute = ContextologistRoute | 'admin'
export type ProjectId = 'okna_lipetsk' | 'voronezh_balkon'
export type ToastType = 'success' | 'warning' | 'error' | 'info'
export type IssueSeverity = 'critical' | 'warning'
export type AdErrorCategory =
  | 'Битая ссылка'
  | 'Просроченная акция'
  | 'Несоответствие региона'
  | 'Орфография'
export type RecommendationStatus = 'Ожидает' | 'Одобрена' | 'Отклонена'
export type KeywordType = 'keyword' | 'conflict' | 'resolved'
export type AdminUserStatus = 'Активен' | 'Заблокирован'
export type BulkEditField =
  | 'Заголовок и текст объявления'
  | 'Заголовок'
  | 'Текст'
  | 'Целевой URL'
export type AnalyticsSlice = 'По кампаниям' | 'По группам' | 'По дням'
export type AnalyticsRegion = 'Все' | 'Липецк' | 'Воронеж'
export type AnalyticsDevice = 'Все' | 'ПК' | 'Мобильные'

export interface AuthUser {
  id: number
  login: string
  fullName: string
  role: UserRole
  roleLabel: string
}

export type LoginResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string }

export type VerifyDirectResult =
  | { ok: true }
  | { ok: false; message: string }

export interface KpiMetrics {
  spendFact: number
  spendPlan: number
  spendDelta: string
  leadsFact: number
  leadsPlan: number
  leadsDelta: string
  cpaFact: number
  cpaPlan: number
  cpaDelta: string
  ctr: number
  spp: number
  spk: number
  posDelta: number
}

export interface CriticalIssue {
  id: string
  type: string
  target: string
  severity: IssueSeverity
  adId: number | null
  errorCategory: AdErrorCategory | null
  route: ContextologistRoute
}

export interface ProjectAnalytics {
  baseKpi: KpiMetrics
  chartLabels: string[]
  chartPlan: number[]
  chartFact: number[]
  criticalIssues: CriticalIssue[]
}

export interface AdError {
  category: AdErrorCategory
  message: string
}

export interface AdItem {
  id: number
  group: string
  title: string
  text: string
  url: string
  region: string
  errors: AdError[]
}

export interface RecommendationItem {
  id: number
  campaignGroup: string
  campaignName: string
  groupName: string
  problem: string
  action: string
  status: RecommendationStatus
  currentBid: number
  recommendedBid: number
  manualBid: number
  negativeKeywords: string
  resolvesKeywordConflict?: boolean
}

export interface KeywordItem {
  id: number
  phrase: string
  lemma: string
  cluster: string
  type: KeywordType
  label: string
}

export interface MediaplanMetrics {
  period: string
  budget: string
  impressions: string
  clicks: string
  conversions: string
}

export interface DirectAccountPayload {
  directLogin: string
  oauthToken: string
  siteDomain: string
  sitemapUrl: string
}

export interface ProjectSettings extends DirectAccountPayload {
  mediaplanFile: string
  mediaplan: MediaplanMetrics
}

export interface ProjectData {
  id: ProjectId
  name: string
  shortName: string
  domain: string
  updatedAt: string
  keywordsGroupLabel: string
  analytics: ProjectAnalytics
  ads: AdItem[]
  recommendations: RecommendationItem[]
  keywords: KeywordItem[]
  settings: ProjectSettings
}

export interface BulkEditPayload {
  adIds: number[]
  field: BulkEditField
  findText: string
  replaceText: string
  extendDate: string
}

export interface ManualAdjustPayload {
  manualBid: number | string
  negativeKeywords: string
}

export interface ToastItem {
  id: number
  message: string
  type: ToastType
}

export interface AdminUser {
  id: number
  login: string
  fullName: string
  role: string
  assignedProjects: string
  status: AdminUserStatus
}

export type NewAdminUserPayload = Omit<AdminUser, 'id' | 'status'>
export type AdminUserUpdatePayload = Pick<AdminUser, 'fullName' | 'assignedProjects'>

export interface SystemNode {
  id: string
  name: string
  status: string
  latencyMs: number
  baseLatency: number
  lastChecked: string
}