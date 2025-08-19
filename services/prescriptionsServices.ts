import { apiClient } from "@/lib/axios"
import type {
  Prescription,
  CreatePrescriptionRequest,
  UpdatePrescriptionRequest,
  ApiResponse,
} from "@/types/prescription"

export const prescriptionsService = {
  getAllPrescriptions: async (): Promise<Prescription[]> => {
    const response = await apiClient.get<Prescription[]>("/prescriptions/all")
    return response.data
  },

  getPrescriptionById: async (id: number): Promise<Prescription> => {
    const response = await apiClient.get<ApiResponse<Prescription>>(`/prescriptions/${id}`)
    return response.data.data
  },

  createPrescription: async (data: CreatePrescriptionRequest): Promise<Prescription> => {
    const response = await apiClient.post<ApiResponse<Prescription>>("/prescriptions/create", data)
    return response.data.data
  },

  updatePrescription: async (id: number, data: UpdatePrescriptionRequest): Promise<Prescription> => {
    const response = await apiClient.put<ApiResponse<Prescription>>(`/prescriptions/update/${id}`, data)
    return response.data.data
  },

  deletePrescription: async (id: number): Promise<void> => {
    await apiClient.delete(`/prescriptions/delete/${id}`)
  },

  generatePrescriptionPdf: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/prescriptions/${id}/pdf`, {
      responseType: "blob",
    })
    return response.data
  },
}
