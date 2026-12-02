import type {
  BulkEditPayload,
  DirectAccountPayload,
  LoginResult,
  ProjectId,
  SystemNode,
  VerifyDirectResult
} from '@/types/models'

const USE_MOCKS = true
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const delay = (ms = 350): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  })
  if (!response.ok) {
    const err = (await response.json().catch(() => ({ detail: 'Ошибка сервера' }))) as {
      detail?: string
    }
    throw new Error(err.detail || `HTTP ${response.status}`)
  }
  return response.json() as Promise<T>
}

async function postEndpoint<T>(
  endpoint: string,
  body: unknown,
  mockHandler: () => Promise<T>
): Promise<T> {
  if (!USE_MOCKS) {
    return request<T>(endpoint, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined
    })
  }
  return mockHandler()
}

export const api = {
  login(login: string, password: string): Promise<LoginResult> {
    return postEndpoint('/auth/login', { login, password }, async () => {
      await delay(250)
      const normalized = login.trim().toLowerCase()
      if (normalized === 'testov_iv' && password === '1234') {
        return {
          ok: true,
          user: {
            id: 1,
            login: 'testov_iv',
            fullName: 'Тестов И.В.',
            role: 'contextologist',
            roleLabel: 'Контекстолог'
          }
        }
      }
      if (normalized === 'sokolov_an' && password === 'admin') {
        return {
          ok: true,
          user: {
            id: 100,
            login: 'sokolov_an',
            fullName: 'Соколов А.Н.',
            role: 'admin',
            roleLabel: 'Администратор'
          }
        }
      }
      return {
        ok: false,
        error: 'Ошибка авторизации: неверный логин или пароль'
      }
    })
  },

  runAutoAudit(projectId: ProjectId): Promise<{ ok: true; checkedAt: string }> {
    return postEndpoint(`/projects/${projectId}/audit/run`, undefined, async () => {
      await delay(650)
      return { ok: true, checkedAt: '25.10.2026 18:05' }
    })
  },

  bulkUpdateAds(
    projectId: ProjectId,
    payload: BulkEditPayload
  ): Promise<{ ok: true; updatedCount: number }> {
    return postEndpoint(`/projects/${projectId}/ads/bulk-edit`, payload, async () => {
      await delay(450)
      return { ok: true, updatedCount: payload.adIds.length }
    })
  },

  runSemanticAnalysis(projectId: ProjectId): Promise<{ ok: true }> {
    return postEndpoint(`/projects/${projectId}/advisor/analyze`, undefined, async () => {
      await delay(700)
      return { ok: true }
    })
  },

  verifyDirectAccount(payload: DirectAccountPayload): Promise<VerifyDirectResult> {
    return postEndpoint('/settings/verify-direct', payload, async () => {
      await delay(400)
      const token = payload.oauthToken.trim()
      const sitemap = payload.sitemapUrl.trim().toLowerCase()
      const isInvalidToken = !token || token.length < 8 || token.toLowerCase().includes('error')
      const isInvalidSitemap = !sitemap.endsWith('.xml')

      if (isInvalidToken || isInvalidSitemap) {
        return {
          ok: false,
          message:
            'Ошибка привязки рекламного аккаунта. Переданный OAuth-токен недействителен или файл карты сайта (sitemap.xml) недоступен по указанному адресу. Проверьте введённые данные и повторите попытку.'
        }
      }
      return { ok: true }
    })
  },

  uploadMediaplan(
    projectId: ProjectId,
    fileName: string
  ): Promise<{ ok: true; fileName: string }> {
    return postEndpoint(`/projects/${projectId}/mediaplan`, { fileName }, async () => {
      await delay(450)
      return { ok: true, fileName }
    })
  },

  pingNodes(nodes: SystemNode[]): Promise<SystemNode[]> {
    return postEndpoint('/admin/nodes/ping', undefined, async () => {
      await delay(500)
      const now = new Date()
      const pad = (n: number): string => String(n).padStart(2, '0')
      const formattedTime = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`
      return nodes.map((node) => {
        const jitter = Math.floor(Math.random() * 11) - 5
        const nextLatency = Math.max(3, node.baseLatency + jitter)
        return {
          ...node,
          latencyMs: nextLatency,
          lastChecked: formattedTime
        }
      })
    })
  }
}