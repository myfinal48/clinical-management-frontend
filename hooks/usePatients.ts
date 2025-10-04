import { useMutation, useQuery } from "@tanstack/react-query"
import { patientService } from "@/services/patientService"
import { PatientsCacheKeys } from "@/lib/const"
import type { Patient, PatientRequestData } from "@/types/patient"
import { queryClient } from "@/providers"
import { toast } from "sonner"
import { ApiError, getErrorMessage } from "@/lib/axios"

export const usePatients = () => {
  const patientsQuery = useQuery({
    queryKey: [PatientsCacheKeys.Patients],
    queryFn: () => patientService.getAll(),
    staleTime: 5 * 60 * 1000,
  })

  return { getPatients: patientsQuery }
}

export const usePatient = ({ patientId }: { patientId?: Patient["id"] }) => {
  const createPatient = useMutation({
    mutationFn: ({ data }: { data: PatientRequestData }) => patientService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PatientsCacheKeys.Patients] })
      toast.success("Succès", { description: "Patient créé avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la création du patient")
      toast.error("", { description: message })
    },
  })

  const updatePatient = useMutation({
    mutationFn: ({ id, data }: { id: Patient["id"]; data: PatientRequestData }) =>
      patientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PatientsCacheKeys.Patients] })
      toast.success("Succès", { description: "Patient mis à jour avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la mise à jour du patient")
      toast.error("", { description: message })
    },
  })

  const deletePatient = useMutation({
    mutationFn: (id: Patient["id"]) => patientService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PatientsCacheKeys.Patients] })
      toast.success("Succès", { description: "Patient supprimé avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la suppression du patient")
      toast.error("", { description: message })
    },
  })

  const getUser = useQuery({
    queryKey: [PatientsCacheKeys.Patients, patientId],
    queryFn: () => patientService.getById(patientId as Patient["id"]),
    enabled: !!patientId,
    staleTime: 5 * 60 * 1000,
  })

  return { getUser, createPatient, updatePatient, deletePatient }
}