import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { appointmentService } from "@/services/appointmentService"
import { ApiError, getErrorMessage } from "@/lib/axios"
import type { AppointmentUpdateDTO, AppointmentFilters } from "@/types/appointment"
import { format } from "date-fns"
import { AppointmentsCacheKeys } from "@/lib/const"

const QUERY_KEYS = {
  appointments: [AppointmentsCacheKeys.Appointments] as const,
  appointment: (id: number) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Detail, id] as const,
  filtered: (filters: AppointmentFilters) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered, filters] as const,
  byDoctor: (doctorId: string) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor, doctorId] as const,
  conflict: (doctor: string, dateTime: string, excludeId?: number) =>
    [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Conflict, doctor, dateTime, excludeId] as const,
}

export function useAllAppointments() {
  return useQuery({
    queryKey: QUERY_KEYS.appointments,
    queryFn: appointmentService.getAll,
    staleTime: 5 * 60 * 1000, 
  })
}

export function useFilteredAppointments(filters: AppointmentFilters) {
  return useQuery({
    queryKey: QUERY_KEYS.filtered(filters),
    queryFn: () => appointmentService.getFiltered(filters),
    enabled: Object.values(filters).some(Boolean),
    staleTime: 2 * 60 * 1000, 
  })
}

export function useAppointment(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.appointment(id),
    queryFn: () => appointmentService.getById(id),
    enabled: !!id,
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: appointmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      toast.success("Succès", { description: "Rendez-vous créé avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la création du rendez-vous")
      toast.error("", { description: message })
    },
  })
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: AppointmentUpdateDTO }) => appointmentService.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      queryClient.setQueryData(QUERY_KEYS.appointment(data.id), data)
      toast.success("Succès", { description: "Rendez-vous modifié avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la modification du rendez-vous")
      toast.error("", { description: message })
    },
  })
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: appointmentService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      toast.success("Succès", { description: "Rendez-vous supprimé avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la suppression du rendez-vous")
      toast.error("", { description: message })
    },
  })
}

export function useCancelAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, initiatedBy, reason }: { id: number; initiatedBy: string; reason?: string }) =>
      appointmentService.cancel(id, initiatedBy, reason),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      queryClient.setQueryData(QUERY_KEYS.appointment(data.id), data)
      toast.success("Succès", { description: "Rendez-vous annulé avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de l'annulation du rendez-vous")
      toast.error("", { description: message })
    },
  })
}

export function useTimeSlotConflict(doctor: string, dateTime: string, excludeId?: number) {
  return useQuery({
    queryKey: QUERY_KEYS.conflict(doctor, dateTime, excludeId),
    queryFn: () => appointmentService.checkTimeSlotConflict(doctor, dateTime, excludeId),
    enabled: !!(doctor && dateTime),
    staleTime: 0,
  })
}


export function useMarkAsCompleted() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: appointmentService.markAsCompleted,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      queryClient.setQueryData(QUERY_KEYS.appointment(data.id), data)
      toast.success("Succès", { description: "Rendez-vous marqué comme terminé" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la mise à jour du statut")
      toast.error("", { description: message })
    },
  })
}

export function useMarkAsNoShow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: appointmentService.markAsNoShow,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointments })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor] })
      queryClient.invalidateQueries({ queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered] })
      queryClient.setQueryData(QUERY_KEYS.appointment(data.id), data)
      toast.success("Succès", { description: "Rendez-vous marqué comme absent" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la mise à jour du statut")
      toast.error("", { description: message })
    },
  })
}

export function useAppointmentsByDoctor(doctorId?: string) {
  return useQuery({
    queryKey: QUERY_KEYS.byDoctor(doctorId || ""),
    queryFn: () => appointmentService.getByDoctor(doctorId!),
    enabled: !!doctorId,
    staleTime: 5 * 60 * 1000,
  })
}

export function useTodayAppointments() {
  const today = format(new Date(), "yyyy-MM-dd")
  return useQuery({
    queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Today, today],
    queryFn: () => appointmentService.getFiltered({ date: today }),
    staleTime: 60 * 1000,
  })
}

export function useAppointmentsCount() {
  return useQuery({
    queryKey: [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Count],
    queryFn: appointmentService.getCount,
    staleTime: 60 * 1000,
  })
}
