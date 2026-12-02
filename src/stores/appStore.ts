import { defineStore } from 'pinia'
import { api } from '@/services/api'
import type {
  AdminUser,
  AdminUserUpdatePayload,
  AppRoute,
  AuthUser,
  BulkEditPayload,
  CriticalIssue,
  LoginResult,
  ManualAdjustPayload,
  NewAdminUserPayload,
  ProjectData,
  ProjectId,
  RecommendationStatus,
  SystemNode,
  ToastItem,
  ToastType
} from '@/types/models'

const createInitialProjects = (): Record<ProjectId, ProjectData> => ({
  okna_lipetsk: {
    id: 'okna_lipetsk',
    name: 'ООО «Окна Липецк» (okna-lipetsk.ru)',
    shortName: 'ООО «Окна Липецк»',
    domain: 'okna-lipetsk.ru',
    updatedAt: '25.10.2026 18:00',
    keywordsGroupLabel: 'Группа №10',
    analytics: {
      baseKpi: {
        spendFact: 44000,
        spendPlan: 50000,
        spendDelta: '▼ -8% к пр. нед.',
        leadsFact: 36,
        leadsPlan: 50,
        leadsDelta: '▼ -10% к пр. нед.',
        cpaFact: 1222,
        cpaPlan: 1000,
        cpaDelta: '▲ +22% к пр. нед.',
        ctr: 6.4,
        spp: 1.5,
        spk: 1.2,
        posDelta: 0.3
      },
      chartLabels: ['01.10', '05.10', '10.10', '15.10', '20.10', '25.10'],
      chartPlan: [8, 8, 9, 8, 9, 8],
      chartFact: [7, 6, 8, 5, 6, 4],
      criticalIssues: [
        {
          id: 'iss-1',
          type: 'Битая ссылка (код 404)',
          target: 'Кампания «Остекление балконов», объявл. №502',
          severity: 'critical',
          adId: 502,
          errorCategory: 'Битая ссылка',
          route: 'audit'
        },
        {
          id: 'iss-2',
          type: 'Просроченная акция (до 01.05.2026)',
          target: 'Кампания «Остекление балконов», объявл. №502',
          severity: 'critical',
          adId: 502,
          errorCategory: 'Просроченная акция',
          route: 'audit'
        },
        {
          id: 'iss-3',
          type: 'Резкий скачок CPA (+45%)',
          target: 'Группа «Остекление лоджий»',
          severity: 'warning',
          adId: null,
          errorCategory: null,
          route: 'advisor'
        }
      ]
    },
    ads: [
      {
        id: 501,
        group: 'Окна ПВХ с установкой',
        title: 'Окна ПВХ в Липецке',
        text: 'Установка за 1 день',
        url: 'okna-lipetsk.ru/catalog',
        region: 'Липецк',
        errors: []
      },
      {
        id: 502,
        group: 'Остекление лоджий',
        title: 'Остекление в Москве',
        text: 'Скидка 30% до 1 мая',
        url: 'okna-lipetsk.ru/old-promo',
        region: 'Воронеж',
        errors: [
          {
            category: 'Битая ссылка',
            message: 'страница возвращает HTTP 404 и отсутствует в sitemap.xml.'
          },
          {
            category: 'Просроченная акция',
            message: 'дата «01.05.2026» в тексте меньше текущей даты.'
          },
          {
            category: 'Несоответствие региона',
            message: 'в заголовке «Москва», в настройках группы «Воронеж».'
          }
        ]
      },
      {
        id: 503,
        group: 'Окна ПВХ с установкой',
        title: 'Пластикоые окна с гарантией',
        text: 'Заводская сборка и монтаж по ГОСТ',
        url: 'okna-lipetsk.ru/catalog',
        region: 'Липецк',
        errors: [
          {
            category: 'Орфография',
            message: 'обнаружена опечатка в слове «Пластикоые» (рекомендуется: «Пластиковые»).'
          }
        ]
      },
      {
        id: 504,
        group: 'Остекление балконов',
        title: 'Тёплое остекление балконов',
        text: 'Бесплатный замер в день обращения',
        url: 'okna-lipetsk.ru/balcony',
        region: 'Липецк',
        errors: []
      },
      {
        id: 505,
        group: 'Окна ПВХ с установкой',
        title: 'Окна Rehau от производителя',
        text: 'Рассрочка 0% на 12 месяцев в Липецке',
        url: 'okna-lipetsk.ru/rehau',
        region: 'Липецк',
        errors: []
      },
      {
        id: 506,
        group: 'Остекление лоджий',
        title: 'Панорамные окна под ключ',
        text: 'Утепление и отделка лоджий в Воронеже',
        url: 'okna-lipetsk.ru/loggia',
        region: 'Воронеж',
        errors: []
      }
    ],
    recommendations: [
      {
        id: 1,
        campaignGroup: 'Поиск — Пластиковые окна (Гр. №10)',
        campaignName: 'Поиск — Пластиковые окна',
        groupName: 'Пластиковые окна (Гр. №10)',
        problem:
          'Минус-слово «-бесплатно» блокирует показ ключевой фразы «купить окна с бесплатной доставкой»',
        action: 'Удалить минус-слово «-бесплатно» из списка группы',
        status: 'Ожидает',
        currentBid: 52.0,
        recommendedBid: 52.0,
        manualBid: 52.0,
        negativeKeywords: '-бесплатно, -бу, -своими руками, -ремонт',
        resolvesKeywordConflict: true
      },
      {
        id: 2,
        campaignGroup: 'Акция — Остекление (Гр. №20)',
        campaignName: 'Акция — Остекление балконов',
        groupName: 'Остекление лоджий',
        problem: 'Превышение планового CPA на 22% относительно медиаплана',
        action: 'Снизить ставку клика в группе с 60.00 до 45.00 руб.',
        status: 'Ожидает',
        currentBid: 60.0,
        recommendedBid: 45.0,
        manualBid: 48.0,
        negativeKeywords: '-бу, -своими руками, -ремонт'
      }
    ],
    keywords: [
      {
        id: 1,
        phrase: 'купить окна с бесплатной доставкой',
        lemma: 'купить окно бесплатный доставка',
        cluster: 'Кластер 1',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 2,
        phrase: 'бесплатно',
        lemma: 'бесплатный',
        cluster: '—',
        type: 'conflict',
        label: 'Минус-слово (Конфликт с Ид 1)'
      },
      {
        id: 3,
        phrase: 'пластиковые окна цена с установкой',
        lemma: 'пластиковый окно цена установка',
        cluster: 'Кластер 1',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 4,
        phrase: 'заказать окна пвх в липецке',
        lemma: 'заказать окно пвх липецк',
        cluster: 'Кластер 1',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 5,
        phrase: 'остекление балконов под ключ цена',
        lemma: 'остекление балкон ключ цена',
        cluster: 'Кластер 2',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 6,
        phrase: 'тёплое остекление лоджии профилем rehau',
        lemma: 'тёплый остекление лоджия профиль rehau',
        cluster: 'Кластер 2',
        type: 'keyword',
        label: 'Ключевая фраза'
      }
    ],
    settings: {
      directLogin: 'okna_lipetsk_direct',
      oauthToken: 'y0_AgAAAABkL8xQAADLWwAAAAEC9q2x',
      siteDomain: 'okna-lipetsk.ru',
      sitemapUrl: 'https://okna-lipetsk.ru/sitemap.xml',
      mediaplanFile: 'mediaplan_oct2026.xlsx',
      mediaplan: {
        period: '01.10.2026 – 31.10.2026',
        budget: '50 000.00 руб.',
        impressions: '15 000',
        clicks: '1 000',
        conversions: '50'
      }
    }
  },

  voronezh_balkon: {
    id: 'voronezh_balkon',
    name: 'Воронеж Балкон (voronezh-balkon.ru)',
    shortName: 'Воронеж Балкон',
    domain: 'voronezh-balkon.ru',
    updatedAt: '25.10.2026 18:00',
    keywordsGroupLabel: 'Группа №14',
    analytics: {
      baseKpi: {
        spendFact: 61500,
        spendPlan: 70000,
        spendDelta: '▼ -4% к пр. нед.',
        leadsFact: 64,
        leadsPlan: 65,
        leadsDelta: '▲ +9% к пр. нед.',
        cpaFact: 961,
        cpaPlan: 1080,
        cpaDelta: '▼ -11% к пр. нед.',
        ctr: 7.8,
        spp: 1.3,
        spk: 1.1,
        posDelta: 0.2
      },
      chartLabels: ['01.10', '05.10', '10.10', '15.10', '20.10', '25.10'],
      chartPlan: [10, 11, 11, 11, 11, 11],
      chartFact: [9, 11, 12, 10, 12, 10],
      criticalIssues: [
        {
          id: 'vb-1',
          type: 'Несоответствие региона',
          target: 'Кампания «Отделка балконов», объявл. №702',
          severity: 'warning',
          adId: 702,
          errorCategory: 'Несоответствие региона',
          route: 'audit'
        }
      ]
    },
    ads: [
      {
        id: 701,
        group: 'Остекление балконов Воронеж',
        title: 'Остекление балконов в Воронеже',
        text: 'Собственное производство. Скидка 15% до 30.11.2026',
        url: 'voronezh-balkon.ru/osteklenie',
        region: 'Воронеж',
        errors: []
      },
      {
        id: 702,
        group: 'Отделка балконов под ключ',
        title: 'Отделка балконов в Липецке',
        text: 'Утепление и обшивка за 2 дня с гарантией',
        url: 'voronezh-balkon.ru/otdelka',
        region: 'Воронеж',
        errors: [
          {
            category: 'Несоответствие региона',
            message: 'в заголовке «Липецк», в настройках группы «Воронеж».'
          }
        ]
      },
      {
        id: 703,
        group: 'Французские балконы',
        title: 'Панорамные балконы в Воронеже',
        text: 'Расчёт стоимости за 5 минут по телефону',
        url: 'voronezh-balkon.ru/panoram',
        region: 'Воронеж',
        errors: []
      }
    ],
    recommendations: [
      {
        id: 1,
        campaignGroup: 'Поиск — Отделка балконов (Гр. №14)',
        campaignName: 'Поиск — Отделка балконов',
        groupName: 'Отделка под ключ (Гр. №14)',
        problem: 'Высокая доля отказов (41%) по запросу «обшивка балкона своими руками»',
        action: 'Добавить минус-слово «-своими руками» на уровень группы',
        status: 'Ожидает',
        currentBid: 42.0,
        recommendedBid: 42.0,
        manualBid: 42.0,
        negativeKeywords: '-фото, -видео, -чертеж'
      }
    ],
    keywords: [
      {
        id: 1,
        phrase: 'остекление балкона в воронеже цена',
        lemma: 'остекление балкон воронеж цена',
        cluster: 'Кластер 1',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 2,
        phrase: 'утепление лоджии под ключ воронеж',
        lemma: 'утепление лоджия ключ воронеж',
        cluster: 'Кластер 2',
        type: 'keyword',
        label: 'Ключевая фраза'
      },
      {
        id: 3,
        phrase: 'французский балкон заказать воронеж',
        lemma: 'французский балкон заказать воронеж',
        cluster: 'Кластер 2',
        type: 'keyword',
        label: 'Ключевая фраза'
      }
    ],
    settings: {
      directLogin: 'voronezh_balkon',
      oauthToken: 'y0_AgAAAABmP3rTAADLWwAAAAED4w9s',
      siteDomain: 'voronezh-balkon.ru',
      sitemapUrl: 'https://voronezh-balkon.ru/sitemap.xml',
      mediaplanFile: 'mediaplan_vrn_oct2026.xlsx',
      mediaplan: {
        period: '01.10.2026 – 31.10.2026',
        budget: '70 000.00 руб.',
        impressions: '22 500',
        clicks: '1 450',
        conversions: '65'
      }
    }
  }
})

interface AppState {
  currentUser: AuthUser | null
  activeRoute: AppRoute
  activeProjectId: ProjectId
  projects: Record<ProjectId, ProjectData>
  selectedAdIdForDetails: number | null
  toasts: ToastItem[]
  adminUsers: AdminUser[]
  systemNodes: SystemNode[]
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    currentUser: null,
    activeRoute: 'analytics',
    activeProjectId: 'okna_lipetsk',
    projects: createInitialProjects(),
    selectedAdIdForDetails: 502,
    toasts: [],
    adminUsers: [
      {
        id: 1,
        login: 'testov_iv',
        fullName: 'Тестов И.В.',
        role: 'Контекстолог',
        assignedProjects: 'okna_lipetsk_direct, voronezh_balkon',
        status: 'Активен'
      },
      {
        id: 2,
        login: 'petrov_av',
        fullName: 'Петров А.В.',
        role: 'Контекстолог',
        assignedProjects: 'mebel_tambov_direct',
        status: 'Активен'
      }
    ],
    systemNodes: [
      {
        id: 'node-direct',
        name: 'Модуль интеграции с API Яндекс.Директ',
        status: 'Работает штатно',
        latencyMs: 45,
        baseLatency: 45,
        lastChecked: '26.10.2026 14:00'
      },
      {
        id: 'node-http',
        name: 'Модуль HTTP-проверки целевых страниц и Sitemap',
        status: 'Работает штатно',
        latencyMs: 110,
        baseLatency: 110,
        lastChecked: '26.10.2026 14:00'
      },
      {
        id: 'node-nlp',
        name: 'Модуль анализа семантики и орфографии',
        status: 'Работает штатно',
        latencyMs: 18,
        baseLatency: 18,
        lastChecked: '26.10.2026 14:00'
      },
      {
        id: 'node-db',
        name: 'Сервер реляционной базы данных',
        status: 'Работает штатно',
        latencyMs: 5,
        baseLatency: 5,
        lastChecked: '26.10.2026 14:00'
      }
    ]
  }),

  getters: {
    currentProject(state): ProjectData {
      return state.projects[state.activeProjectId]
    },
    projectList(state): ProjectData[] {
      return Object.values(state.projects)
    },
    criticalIssuesCount(state): number {
      return state.projects[state.activeProjectId].analytics.criticalIssues.length
    },
    errorAdsCount(state): number {
      return state.projects[state.activeProjectId].ads.filter((ad) => ad.errors.length > 0).length
    },
    pendingRecsCount(state): number {
      return state.projects[state.activeProjectId].recommendations.filter(
        (rec) => rec.status === 'Ожидает'
      ).length
    },
    userInitials(state): string {
      const fullName = state.currentUser?.fullName?.trim()
      if (!fullName) return ''
      return fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? '')
        .join('')
        .toUpperCase()
    }
  },

  actions: {
    addToast(message: string, type: ToastType = 'success'): void {
      const id = Date.now() + Math.random()
      this.toasts.push({ id, message, type })
      setTimeout(() => {
        this.toasts = this.toasts.filter((t) => t.id !== id)
      }, 3600)
    },

    removeToast(id: number): void {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },

    async login(login: string, password: string): Promise<LoginResult> {
      const res = await api.login(login, password)
      if (res.ok) {
        const account = this.adminUsers.find(
          (u) => u.login.toLowerCase() === res.user.login.toLowerCase()
        )
        if (account?.status === 'Заблокирован') {
          return {
            ok: false,
            error: 'Ошибка авторизации: учётная запись заблокирована администратором'
          }
        }
        this.currentUser = res.user
        this.activeRoute = res.user.role === 'admin' ? 'admin' : 'analytics'
      }
      return res
    },

    logout(): void {
      this.currentUser = null
      this.activeRoute = 'analytics'
    },

    setRoute(route: AppRoute): void {
      this.activeRoute = route
    },

    setProject(projectId: string): void {
      if (projectId in this.projects) {
        const id = projectId as ProjectId
        this.activeProjectId = id
        const firstErrAd = this.projects[id].ads.find((a) => a.errors.length > 0)
        this.selectedAdIdForDetails = firstErrAd
          ? firstErrAd.id
          : this.projects[id].ads[0]?.id ?? null
        this.addToast(`Выбран проект: ${this.projects[id].shortName}`, 'info')
      }
    },

    selectAdForDetails(adId: number | null): void {
      this.selectedAdIdForDetails = adId
    },

    openIssue(issue: CriticalIssue): void {
      if (issue.adId !== null) {
        this.selectAdForDetails(issue.adId)
      }
      this.setRoute(issue.route)
    },

    async applyBulkEdit(payload: BulkEditPayload): Promise<void> {
      const { adIds, field, findText, replaceText, extendDate } = payload
      const project = this.currentProject
      await api.bulkUpdateAds(project.id, payload)

      project.ads.forEach((ad) => {
        if (!adIds.includes(ad.id)) return

        const prevTitle = ad.title
        const prevText = ad.text

        const replaceAll = (source: string): string => {
          if (!findText) return source
          const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          return source.replace(new RegExp(escaped, 'gi'), replaceText)
        }

        if (field === 'Заголовок и текст объявления') {
          ad.title = replaceAll(ad.title)
          ad.text = replaceAll(ad.text)
        } else if (field === 'Заголовок') {
          ad.title = replaceAll(ad.title)
        } else if (field === 'Текст') {
          ad.text = replaceAll(ad.text)
        } else if (field === 'Целевой URL') {
          ad.url = replaceAll(ad.url)
        }

        if (
          field !== 'Целевой URL' &&
          (ad.title !== prevTitle || ad.text !== prevText) &&
          !/пластикоые/i.test(`${ad.title} ${ad.text}`)
        ) {
          ad.errors = ad.errors.filter((e) => e.category !== 'Орфография')
        }

        if (extendDate.trim()) {
          if (/до\s+\d{1,2}\s+[а-яё]+|до\s+\d{2}\.\d{2}\.\d{4}/i.test(ad.text)) {
            ad.text = ad.text.replace(
              /до\s+(\d{1,2}\s+[а-яё]+|\d{2}\.\d{2}\.\d{4})/i,
              `до ${extendDate.trim()}`
            )
          } else {
            ad.text = `${ad.text}. Акция до ${extendDate.trim()}`
          }
          ad.errors = ad.errors.filter((e) => e.category !== 'Просроченная акция')
        }

        if (
          findText &&
          replaceText &&
          ad.region &&
          replaceText.toLowerCase().includes(ad.region.toLowerCase())
        ) {
          ad.errors = ad.errors.filter((e) => e.category !== 'Несоответствие региона')
        }

        if (field === 'Целевой URL' && !ad.url.includes('old-promo')) {
          ad.errors = ad.errors.filter((e) => e.category !== 'Битая ссылка')
        }
      })

      project.analytics.criticalIssues = project.analytics.criticalIssues.filter((issue) => {
        if (issue.adId === null || issue.errorCategory === null) return true
        const ad = project.ads.find((a) => a.id === issue.adId)
        if (!ad) return false
        return ad.errors.some((e) => e.category === issue.errorCategory)
      })

      this.addToast(
        `Изменения успешно отправлены в Яндекс.Директ (обновлено объявлений: ${adIds.length})`,
        'success'
      )
    },

    updateRecommendationStatus(recId: number, status: RecommendationStatus): void {
      const rec = this.currentProject.recommendations.find((r) => r.id === recId)
      if (!rec || rec.status === status) return
      rec.status = status

      if (rec.resolvesKeywordConflict && status === 'Одобрена') {
        const conflictKw = this.currentProject.keywords.find((k) => k.type === 'conflict')
        if (conflictKw) {
          conflictKw.type = 'resolved'
          conflictKw.label = 'Минус-слово удалено (Конфликт решён)'
        }
      }

      this.addToast(
        `Рекомендация №${recId}: статус изменён на «${status}»`,
        status === 'Отклонена' ? 'info' : 'success'
      )
    },

    applyManualAdjustment(recId: number, { manualBid, negativeKeywords }: ManualAdjustPayload): void {
      const rec = this.currentProject.recommendations.find((r) => r.id === recId)
      if (!rec) return
      const parsedBid = Number(manualBid)
      if (!Number.isNaN(parsedBid) && parsedBid > 0) {
        rec.manualBid = parsedBid
        rec.action = `Установлена ставка вручную: ${parsedBid.toFixed(2)} руб.`
      }
      rec.negativeKeywords = negativeKeywords
      rec.status = 'Одобрена'
      this.addToast(
        `Параметры группы обновлены (ставка: ${rec.manualBid.toFixed(2)} руб.)`,
        'success'
      )
    },

    addAdminUser({ login, fullName, role, assignedProjects }: NewAdminUserPayload): void {
      const nextId =
        this.adminUsers.length > 0 ? Math.max(...this.adminUsers.map((u) => u.id)) + 1 : 1
      this.adminUsers.push({
        id: nextId,
        login,
        fullName,
        role,
        assignedProjects,
        status: 'Активен'
      })
      this.addToast(`Учётная запись «${login}» добавлена`, 'success')
    },

    updateAdminUser(userId: number, updated: AdminUserUpdatePayload): void {
      const idx = this.adminUsers.findIndex((u) => u.id === userId)
      if (idx !== -1) {
        this.adminUsers[idx] = { ...this.adminUsers[idx], ...updated }
        this.addToast(`Учётная запись «${this.adminUsers[idx].login}» обновлена`, 'success')
      }
    },

    toggleAdminUserStatus(userId: number): void {
      const user = this.adminUsers.find((u) => u.id === userId)
      if (!user) return
      user.status = user.status === 'Активен' ? 'Заблокирован' : 'Активен'
      this.addToast(
        `Пользователь ${user.login}: статус «${user.status}»`,
        user.status === 'Активен' ? 'success' : 'warning'
      )
    },

    async refreshSystemNodes(): Promise<void> {
      this.systemNodes = await api.pingNodes(this.systemNodes)
      this.addToast('Статус узлов системы успешно обновлён', 'success')
    }
  }
})