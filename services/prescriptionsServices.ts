import { apiClient } from "@/lib/axios"
import type {
  Prescription,
  CreatePrescriptionRequest,
  UpdatePrescriptionRequest,
  ApiResponse,
} from "@/types/prescription"

const BASE_URL="/prescriptions"

export const prescriptionsService = {
  getAllPrescriptions: async (): Promise<Prescription[]> => {
    const response = await apiClient.get<Prescription[]>(`${BASE_URL}/all`)
    return response.data
  },

  getPrescriptionsByDoctor: async (id: number): Promise<Prescription[]> => {
    const response = await apiClient.get<Prescription[]>(`${BASE_URL}/doctor/${id}`)
    return response.data
  },

  getPrescriptionById: async (id: number): Promise<Prescription> => {
    const response = await apiClient.get<ApiResponse<Prescription>>(`${BASE_URL}/${id}`)
    return response.data.data
  },

  createPrescription: async (data: CreatePrescriptionRequest): Promise<Prescription> => {
    const response = await apiClient.post<ApiResponse<Prescription>>(`${BASE_URL}/create`, data)
    return response.data.data
  },

  updatePrescription: async (id: number, data: UpdatePrescriptionRequest): Promise<Prescription> => {
    const response = await apiClient.put<ApiResponse<Prescription>>(`${BASE_URL}/update/${id}`, data)
    return response.data.data
  },

  deletePrescription: async (id: number): Promise<void> => {
    await apiClient.delete(`${BASE_URL}/delete/${id}`)
  },

  generatePrescriptionPdf: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`${BASE_URL}/${id}/pdf`, {
      responseType: "blob",
    })
    return response.data
  },
}
