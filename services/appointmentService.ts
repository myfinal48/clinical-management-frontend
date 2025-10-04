import { apiClient } from "@/lib/axios"
import type {
  AppointmentResponseDTO,
  AppointmentCreateDTO,
  AppointmentUpdateDTO,
  AppointmentFilters,
  TimeSlotConflict,
} from "@/types/appointment"

export const appointmentService = {
  getAll: async (): Promise<AppointmentResponseDTO[]> => {
    const response = await apiClient.get("/appointments?size=100")
    return response.data.content
  },

  getByDoctor: async (doctorId: string): Promise<AppointmentResponseDTO[]> => {
    const response = await apiClient.get(`/appointments?doctor=${doctorId}&size=100`)
    return response.data.content
  },

  getFiltered: async (filters: AppointmentFilters): Promise<AppointmentResponseDTO[]> => {
    const params = new URLSearchParams()

    if (filters.doctor) params.append("doctor", filters.doctor)
    if (filters.date) params.append("date", filters.date)
    if (filters.room) params.append("room", filters.room)
    if (filters.status) params.append("status", filters.status)
    
    params.append("size", "100")

    const response = await apiClient.get(`/appointments?${params.toString()}`)
    return response.data.content
  },

  getById: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.get(`/appointments/${id}`)
    return response.data
  },

  create: async (data: AppointmentCreateDTO): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.post("/appointments", data)
    return response.data
  },

  // Mettre à jour un rendez-vous
  update: async (id: number, data: AppointmentUpdateDTO): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`/appointments/${id}`, data)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/appointments/${id}`)
  },

  cancel: async (id: number, initiatedBy: string, reason?: string): Promise<AppointmentResponseDTO> => {
    const params = new URLSearchParams({ initiatedBy })
    if (reason) params.append("reason", reason)
    const response = await apiClient.put(`/appointments/${id}/cancel?${params.toString()}`)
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

    const response = await apiClient.get(`/appointments/check-conflict?${params.toString()}`)
    return response.data
  },

  getAlternativeSlots: async (doctor: string, dateTime: string): Promise<string[]> => {
    const params = new URLSearchParams({
      doctor,
      dateTime,
    })

    // Backend endpoint is '/appointments/alternatives'
    const response = await apiClient.get(`/appointments/alternatives?${params.toString()}`)
    return response.data
  },

  markAsCompleted: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`/appointments/${id}/complete`)
    return response.data
  },

  markAsNoShow: async (id: number): Promise<AppointmentResponseDTO> => {
    const response = await apiClient.put(`/appointments/${id}`, { status: "NO_SHOW" })
    return response.data
  },
  
  // Get total count of appointments using pagination metadata
  getCount: async (): Promise<number> => {
    const response = await apiClient.get(`/appointments?size=1`)
    // Spring Data Page exposes totalElements
    return response.data?.totalElements ?? (Array.isArray(response.data?.content) ? response.data.content.length : 0)
  },
}
