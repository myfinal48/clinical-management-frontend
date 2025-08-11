import { apiClient } from "@/lib/axios"
import type { HospitalInfo, CreateHospitalInfoRequest, UpdateHospitalInfoRequest } from "@/types/hospital"

export const hospitalService = {
  getAllHospitalInfo: async (): Promise<HospitalInfo[]> => {
    const response = await apiClient.get<HospitalInfo[]>("/hospital/info")
    return response.data
  },

  createHospitalInfo: async (data: CreateHospitalInfoRequest): Promise<HospitalInfo> => {
    const formData = new FormData()

    if (data.name) formData.append("name", data.name)
    if (data.address) formData.append("address", data.address)
    if (data.phone) formData.append("phone", data.phone)
    if (data.email) formData.append("email", data.email)
    if (data.logo) formData.append("logo", data.logo)

    const response = await apiClient.post<HospitalInfo>("/hospital/info", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  },

  updateHospitalInfo: async (id: number, data: UpdateHospitalInfoRequest): Promise<HospitalInfo> => {
    const formData = new FormData()

    if (data.name) formData.append("name", data.name)
    if (data.address) formData.append("address", data.address)
    if (data.phone) formData.append("phone", data.phone)
    if (data.email) formData.append("email", data.email)
    if (data.logo) formData.append("logo", data.logo)

    const response = await apiClient.put<HospitalInfo>(`/hospital/info/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  },

  deleteHospitalInfo: async (): Promise<void> => {
    await apiClient.delete("/hospital/info")
  },

  getLogoUrl: (logoPath: string): string => {
    if (!logoPath) return ""
    return `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9090"}/files/${logoPath}`
  },
}
