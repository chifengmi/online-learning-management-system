import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    if (status === 401) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  },
)

export type ApiResponse<T> = {
  code: number
  msg: string
  data: T
}

export function apiLogin(params: { username: string; password: string }) {
  return api.post('/auth/login', params).then((r) => r.data as ApiResponse<{ token: string; user: unknown }>)
}

export function apiGetMe() {
  return api.get('/auth/me').then((r) => r.data as ApiResponse<unknown>)
}

export function apiGetDashboard() {
  return api.get('/dashboard').then((r) => r.data as ApiResponse<unknown>)
}

export function apiGetCourses(params: Record<string, unknown>) {
  return api.get('/courses', { params }).then((r) => r.data as ApiResponse<unknown>)
}

export function apiGetStudents(params: Record<string, unknown>) {
  return api.get('/students', { params }).then((r) => r.data as ApiResponse<unknown>)
}

export function apiGetStudentClasses() {
  return api.get('/students/classes').then((r) => r.data as ApiResponse<string[]>)
}

export function apiCreateStudent(payload: Record<string, unknown>) {
  return api.post('/students', payload).then((r) => r.data as ApiResponse<unknown>)
}

export function apiUpdateStudent(id: number, payload: Record<string, unknown>) {
  return api.put(`/students/${id}`, payload).then((r) => r.data as ApiResponse<unknown>)
}

export function apiDeleteStudent(id: number) {
  return api.delete(`/students/${id}`).then((r) => r.data as ApiResponse<unknown>)
}

export function apiGetSummary() {
  return api.get('/summary').then((r) => r.data as ApiResponse<{ content: string }>)
}

