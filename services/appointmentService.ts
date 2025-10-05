import { apiClient } from "@/lib/axios"
import type {
  AppointmentResponseDTO,
  AppointmentCreateDTO,
  AppointmentUpdateDTO,
  AppointmentFilters,
  TimeSlotConflict,
} from "@/types/appointment"

const BASE_URL = "/appointments"
const DEFAULT_PAGE_SIZE = Number(process.env.NEXT_PUBLIC_DEFAULT_PAGE_SIZE ?? 100)

type PageableOptions = {
  page?: number
  size?: number
  sort?: string
}

export const appointmentService = {
  /**
   * Get all appointments with optional pagination
   */
  getAll: async (options?: PageableOptions): Promise<AppointmentResponseDTO[]> => {
    const params = new URLSearchParams()
    params.set("size", String(options?.size ?? DEFAULT_PAGE_SIZE))
    if (options?.page !== undefined) params.set("page", String(options.page))
    if (options?.sort) params.set("sort", options.sort)
    
    const response = await apiClient.get(`${BASE_URL}?${params.toString()}`)
    return response.data.content
  },

  /**
   * Get appointments for a specific doctor using the dedicated endpoint
   */
  getByDoctor: async (doctorId: string, options?: PageableOptions): Promise<AppointmentResponseDTO[]> => {
    const params = new URLSearchParams()
    params.set("size", String(options?.size ?? DEFAULT_PAGE_SIZE))
    if (options?.page !== undefined) params.set("page", String(options.page))
    if (options?.sort) params.set("sort", options.sort)
    
    const response = await apiClient.get(`${BASE_URL}/doctor/${doctorId}?${params.toString()}`)
    return response.data.content
  },

  /**
   * Get filtered appointments with clean parameter handling
   */
  getFiltered: async (filters: AppointmentFilters, options?: PageableOptions): Promise<AppointmentResponseDTO[]> => {
    const params = new URLSearchParams()
    params.set("size", String(options?.size ?? DEFAULT_PAGE_SIZE))
    if (options?.page !== undefined) params.set("page", String(options.page))
    if (options?.sort) params.set("sort", options.sort)

    if (filters.doctorId) params.append("doctorId", filters.doctorId)
    if (filters.date) params.append("date", filters.date)
    if (filters.room) params.append("room", filters.room)
    if (filters.status) params.append("status", filters.status)

    const response = await apiClient.get(`${BASE_URL}?${params.toString()}`)
    return response.data.content
  },

  getById: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.get(`${BASE_URL}/${id}`)
    return response.data
  },

  create: async (data: AppointmentCreateDTO): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.post(`${BASE_URL}`, data)
    return response.data
  },

  update: async (id: number, data: AppointmentUpdateDTO): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`${BASE_URL}/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/${id}`)
  },

  cancel: async (id: number, initiatedBy: string, reason?: string): Promise<AppointmentResponseDTO> => {
    const params = new URLSearchParams({ initiatedBy })
    if (reason) params.append("reason", reason)
    const response = await apiClient.put(`${BASE_URL}/${id}/cancel?${params.toString()}`)
    return response.data
  },

  checkTimeSlotConflict: async (doctorId: string, dateTime: string, excludeId?: number): Promise<TimeSlotConflict> => {
    const params = new URLSearchParams({
      doctorId,
      dateTime,
    })

    if (excludeId) {
      params.append("excludeId", excludeId.toString())
    }

    const response = await apiClient.get(`${BASE_URL}/check-conflict?${params.toString()}`)
    return response.data
  },

  markAsCompleted: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`${BASE_URL}/${id}/complete`)
    return response.data
  },

  markAsNoShow: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`${BASE_URL}/${id}`, { status: "NO_SHOW" })
    return response.data
  },
  
  getCount: async (): Promise<number> => {
    const response = await apiClient.get(`${BASE_URL}?size=1`)
    return response.data?.totalElements ?? (Array.isArray(response.data?.content) ? response.data.content.length : 0)
  },
}
