import { useQuery, useMutation } from "@tanstack/react-query"
import { queryClient } from "@/providers"
import { toast } from "sonner"
import { appointmentService } from "@/services/appointmentService"
import { ApiError, getErrorMessage } from "@/lib/axios"
import type { AppointmentUpdateDTO, AppointmentFilters, AppointmentResponseDTO } from "@/types/appointment"
import { format } from "date-fns"
import { AppointmentsCacheKeys } from "@/lib/const"
import { useMemo } from "react"

const QUERY_KEYS = {
  appointments: [AppointmentsCacheKeys.Appointments] as const,
  appointment: (id: number) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Detail, id] as const,
  filtered: (filters: AppointmentFilters) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Filtered, filters] as const,
  byDoctor: (doctorId: string) => [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.ByDoctor, doctorId] as const,
  conflict: (doctorId: string, dateTime: string, excludeId?: number) =>
    [AppointmentsCacheKeys.Appointments, AppointmentsCacheKeys.Conflict, doctorId, dateTime, excludeId] as const,
}

export function useAllAppointments() {
  return useQuery({
    queryKey: QUERY_KEYS.appointments,
    queryFn: () => appointmentService.getAll(),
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

export function useTimeSlotConflict(doctorId: string, dateTime: string, excludeId?: number) {
  return useQuery({
    queryKey: QUERY_KEYS.conflict(doctorId, dateTime, excludeId),
    queryFn: () => appointmentService.checkTimeSlotConflict(doctorId, dateTime, excludeId),
    enabled: !!(doctorId && dateTime),
    staleTime: 0,
  })
}


export function useMarkAsCompleted() {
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
    queryFn: () => appointmentService.getFiltered({date: today}),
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

type DoctorAppointmentFilters = {
  doctorId?: string
  dateFilter?: string
  statusFilter?: string
  searchQuery?: string
}

export function useDoctorAppointments(filters: DoctorAppointmentFilters) {
  const { doctorId, dateFilter, statusFilter, searchQuery } = filters

  const backendFilters = useMemo(() => ({
    doctorId,
    ...(dateFilter && { date: dateFilter }),
    ...(statusFilter && statusFilter !== "ALL" && { status: statusFilter })
  }), [doctorId, dateFilter, statusFilter])

  const { data: backendFiltered, isPending: isLoadingFiltered } = useFilteredAppointments(backendFilters)
  const { data: allAppointments, isPending: isLoadingAll } = useAllAppointments()
  
  const appointments = useMemo(() => {
    console.log('Debug - doctorId:', doctorId, 'backendFiltered:', backendFiltered?.length, 'allAppointments:', allAppointments?.length)
    
    if (backendFiltered && backendFiltered.length > 0) {
      console.log('Using backend filtered results:', backendFiltered.length)
      return backendFiltered
    }
    
    if (!allAppointments || !doctorId) {
      console.log('No appointments or doctorId available')
      return []
    }
    
    console.log('Filtering client-side. Sample appointment doctor fields:', 
      allAppointments.slice(0, 3).map(a => ({ id: a.id, doctor: a.doctor, doctorType: typeof a.doctor })))
    
    const filtered = allAppointments.filter(appointment => {
      const doctorMatch = String(appointment.doctor) === String(doctorId) || 
                         appointment.doctor === doctorId?.toString()
      
      const dateMatch = !dateFilter || 
                       new Date(appointment.dateTime).toISOString().split("T")[0] === dateFilter
      
      const statusMatch = !statusFilter || statusFilter === "ALL" || 
                         appointment.status === statusFilter
      
      if (doctorMatch) {
        console.log('Found matching appointment:', appointment.id, 'doctor:', appointment.doctor)
      }
      
      return doctorMatch && dateMatch && statusMatch
    })
    
    console.log('Client-side filtered results:', filtered.length)
    return filtered
  }, [backendFiltered, allAppointments, doctorId, dateFilter, statusFilter])
  
  const searchFilteredAppointments = useMemo(() => {
    if (!appointments) return []
    
    return appointments.filter((appointment: AppointmentResponseDTO) => {
      const matchesSearch =
        !searchQuery ||
        appointment.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appointment.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appointment.room?.toLowerCase().includes(searchQuery.toLowerCase())

      return matchesSearch
    })
  }, [appointments, searchQuery])

  const appointmentStats = useMemo(() => {
    if (!appointments) return { total: 0, scheduled: 0, completed: 0, cancelled: 0 }
    
    return {
      total: appointments.length,
      scheduled: appointments.filter((a: AppointmentResponseDTO) => a.status === 'SCHEDULED').length,
      completed: appointments.filter((a: AppointmentResponseDTO) => a.status === 'COMPLETED').length,
      cancelled: appointments.filter((a: AppointmentResponseDTO) => ['CANCELLED', 'LATE_CANCELLED', 'CLINIC_CANCELLED'].includes(a.status)).length,
    }
  }, [appointments])

  const isLoading = isLoadingFiltered || isLoadingAll
  const hasAppointments = !isLoading && Array.isArray(searchFilteredAppointments) && searchFilteredAppointments.length > 0
  const hasAnyAppointments = !isLoading && Array.isArray(appointments) && appointments.length > 0

  return {
    appointments: searchFilteredAppointments,
    allAppointments: appointments,
    appointmentStats,
    isLoading,
    hasAppointments,
    hasAnyAppointments
  }
}
