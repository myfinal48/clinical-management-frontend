import { apiClient } from "@/lib/axios"
import type {
  AppointmentResponseDTO,
  AppointmentCreateDTO,
  AppointmentUpdateDTO,
  AppointmentFilters,
  TimeSlotConflict,
} from "@/types/appointment"

const BASE_URL = "/appointments"

export const appointmentService = {
  getAll: async (): Promise<AppointmentResponseDTO[]> => {
    const response = await apiClient.get(`${BASE_URL}?size=100`)
    return response.data.content
  },

  getByDoctor: async (doctorId: string): Promise<AppointmentResponseDTO[]> => {
    const response = await apiClient.get(`${BASE_URL}?doctor=${doctorId}&size=100`)
    return response.data.content
  },

  getFiltered: async (filters: AppointmentFilters): Promise<AppointmentResponseDTO[]> => {
    const params = new URLSearchParams()

    if (filters.doctor) params.append("doctor", filters.doctor)
    if (filters.date) params.append("date", filters.date)
    if (filters.room) params.append("room", filters.room)
    if (filters.status) params.append("status", filters.status)
    
    params.append("size", "100")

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

  checkTimeSlotConflict: async (doctor: string, dateTime: string, excludeId?: number): Promise<TimeSlotConflict> => {
    const params = new URLSearchParams({
      doctor,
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
