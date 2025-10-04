"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import timeGridPlugin from "@fullcalendar/timegrid"
import interactionPlugin from "@fullcalendar/interaction"
import listPlugin from "@fullcalendar/list"
import frLocale from "@fullcalendar/core/locales/fr"
import type { EventClickArg, DateSelectArg, EventDropArg, EventContentArg } from "@fullcalendar/core"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Root as VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { Calendar, User, MapPin, Filter } from "lucide-react"

import { AppointmentForm } from "./AppointmentForm"
import { BUSINESS_HOURS, SLOT_DURATION, SLOT_LABEL_INTERVAL } from "@/lib/businessHours"
import { AppointmentDetails } from "./AppointmentDetails"
import { ConflictNotification } from "./ConflictNotification"

import {
  useAllAppointments,
  useUpdateAppointment,
  useTimeSlotConflict,
} from "@/hooks/useAppointments"
import type { AppointmentResponseDTO, CalendarEvent, CalendarView } from "@/types/appointment"
import { useStaff } from "@/hooks/useUsers"

function renderEventContent(eventInfo: EventContentArg) {
  return (
    <div className="p-1 text-xs">
      <div className="font-medium truncate">{eventInfo.event.extendedProps.patientName}</div>
    </div>
  )
}

export function AppointmentCalendar() {
  const [currentView] = useState<CalendarView["type"]>("timeGridWeek")
  const [selectedDoctor, setSelectedDoctor] = useState<string>("")
  const [selectedRoom, setSelectedRoom] = useState<string>("")
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentResponseDTO>()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<{ start: Date; end: Date }>()
  const [conflictCheck, setConflictCheck] = useState<{
    doctor: string
    dateTime: string
    show: boolean
  }>({ doctor: "", dateTime: "", show: false })
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const { data: appointments, isLoading, refetch } = useAllAppointments()
  const updateAppointment = useUpdateAppointment()

  const { getStaff } = useStaff({ role: 'DOCTOR' })
  const { data: doctors, isLoading: doctorsLoading, error: doctorsError } = getStaff

  
  const { data: conflictData } = useTimeSlotConflict(
    conflictCheck.doctor,
    conflictCheck.dateTime,
    selectedAppointment?.id,
  )
  const rooms = useMemo(() => ["Salle 101", "Salle 102", "Salle 103", "Salle 201", "Salle 202"], [])
  const statusColors = useMemo(() => ({
    SCHEDULED: { bg: "#3b82f6", border: "#2563eb", text: "#ffffff" },
    CONFIRMED: { bg: "#0ea5e9", border: "#0284c7", text: "#ffffff" },
    CANCELLED: { bg: "#ef4444", border: "#dc2626", text: "#ffffff" },
    COMPLETED: { bg: "#10b981", border: "#059669", text: "#ffffff" },
  } as const), [])

  const statusLabels = {
    SCHEDULED: "Programmé",
    CONFIRMED: "Confirmé",
    CANCELLED: "Annulé",
    COMPLETED: "Terminé",
  } as const

  
  const getDoctorName = useCallback(
    (doctorId: string | number | undefined | null): string => {
      if (!doctorId) return "Médecin inconnu"
      if (doctorsLoading) return "Chargement..."
      if (!doctors) return "Médecin inconnu"
      const doctor = doctors.find(d => d.id === Number(doctorId))
      console.log('doctorId:', doctorId, 'typeof:', typeof doctorId, 'doctors:', doctors, 'doctor trouvé:', doctor)
      return doctor ? `${doctor.firstName} ${doctor.lastName}` : "Médecin non trouvé"
    },
    [doctors, doctorsLoading]
  )

  // Safely resolve the doctor identifier from an appointment (some data may provide doctorId or doctor)
  const resolveDoctorId = useCallback((a: AppointmentResponseDTO): string => {
    const id = a.doctorId || a.doctor
    return id ? String(id) : ""
  }, [])

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    console.log('Appointments data:', appointments)
    console.log('Status filter:', statusFilter)
    const filtered = appointments?.filter(a => {
      const statusMatch = !statusFilter || a.status === statusFilter
      const doctorMatch = !selectedDoctor || resolveDoctorId(a) === String(selectedDoctor)
      const roomMatch = !selectedRoom || a.room === selectedRoom
      const dateMatch = !selectedDate || (new Date(a.dateTime).toDateString() === new Date(selectedDate).toDateString())
      return statusMatch && doctorMatch && roomMatch && dateMatch
    }) || []
    console.log('Filtered appointments:', filtered)
    return filtered.map((appointment) => {
      const startDate = new Date(appointment.dateTime)
      const endDate = new Date(startDate.getTime() + 30 * 60000) 
      const statusKey = ((appointment.status in statusColors) ? appointment.status : 'SCHEDULED') as keyof typeof statusColors
      const colors = statusColors[statusKey]
      const doctorName = getDoctorName(resolveDoctorId(appointment))
      return {
        id: appointment.id.toString(),
        title: `${appointment.patientName} - ${doctorName}`,
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        backgroundColor: colors.bg,
        borderColor: colors.border,
        textColor: colors.text,
        extendedProps: {
          appointment,
          doctor: doctorName,
          room: appointment.room,
          patientName: appointment.patientName,
          reason: appointment.reason,
          status: appointment.status,
        },
      }
    }) || []
  }, [appointments, statusColors, getDoctorName, statusFilter, selectedDoctor, selectedRoom, selectedDate, resolveDoctorId])

  const handleDateSelect = useCallback((selectInfo: DateSelectArg) => {
    setSelectedSlot({
      start: selectInfo.start,
      end: selectInfo.end,
    })
    setSelectedAppointment(undefined)
    setIsFormOpen(true)
  }, [])

  const handleEventClick = useCallback((clickInfo: EventClickArg) => {
    const appointment = clickInfo.event.extendedProps.appointment as AppointmentResponseDTO
    setSelectedAppointment(appointment)
    setIsDetailsOpen(true)
  }, [])

  const handleEventDrop = useCallback(
    async (dropInfo: EventDropArg) => {
      const appointment = dropInfo.event.extendedProps.appointment as AppointmentResponseDTO
      const newDateTime = dropInfo.event.start
      if (!newDateTime) return
      setConflictCheck({
        doctor: resolveDoctorId(appointment),
        dateTime: newDateTime.toISOString(),
        show: true,
      })
      try {
        await updateAppointment.mutateAsync({
          id: appointment.id,
          data: {
            dateTime: newDateTime.toISOString(),
            reason: appointment.reason,
            doctorId: resolveDoctorId(appointment),
            room: appointment.room,
            patientId: appointment.patientId,
            status: appointment.status,
          },
        })
      } catch (error: unknown) {
        dropInfo.revert()
        console.error("Event drop error:", error)
      }
    },
    [updateAppointment, resolveDoctorId]
  )

  useEffect(() => {
    if (conflictData?.hasConflict && conflictCheck.show) {
      setConflictCheck((prev) => ({ ...prev, show: false }))
    }
  }, [conflictData, conflictCheck.show])

  const handleFormSuccess = useCallback((): void => {
    setIsFormOpen(false)
    setSelectedAppointment(undefined)
    setSelectedSlot(undefined)
    refetch()
  }, [refetch])

  const handleFormCancel = useCallback((): void => {
    setIsFormOpen(false)
    setSelectedAppointment(undefined)
    setSelectedSlot(undefined)
  }, [])

  const resetFilters = useCallback((): void => {
    setSelectedDoctor("")
    setSelectedRoom("")
    setSelectedDate(null)
    setStatusFilter(undefined)
  }, [])

  const selectedDoctorName = useMemo(() => {
    if (!selectedDoctor) return ""
    return getDoctorName(selectedDoctor)
  }, [selectedDoctor, getDoctorName])

  if (doctorsLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center">
            <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Chargement des médecins...</p>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  if (doctorsError) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center">
            <User className="h-12 w-12 mx-auto mb-4 text-destructive" />
            <p className="text-destructive">Erreur lors du chargement des médecins</p>
            <p className="text-sm text-muted-foreground mt-2">
              {doctorsError.message ?? "Impossible de récupérer la liste des médecins"}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Chargement du calendrier...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-medium">Filtres:</span>
          </div>
          <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Médecin">
                {selectedDoctorName || "Médecin"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {doctors && doctors.length > 0 ? (
                doctors.map((doctor) => (
                  <SelectItem key={doctor.id} value={doctor.id.toString()}>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {doctor.firstName} {doctor.lastName}
                    </div>
                  </SelectItem>
                ))
              ) : (
                <div className="p-2 text-sm text-muted-foreground">
                  Aucun médecin disponible
                </div>
              )}
            </SelectContent>
          </Select>
          <Select value={selectedRoom} onValueChange={setSelectedRoom}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Salle" />
            </SelectTrigger>
            <SelectContent>
              {rooms.map((room) => (
                <SelectItem key={room} value={room}>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {room}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(selectedDoctor || selectedRoom || statusFilter) && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Réinitialiser
            </Button>
          )}
        </div>
        
      </div>
      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
        <span className="text-sm font-medium">Statuts:</span>
        {Object.entries(statusColors).map(([status, colors]) => (
          <Badge
            key={status}
            style={{
              backgroundColor: colors.bg,
              borderColor: colors.border,
              color: colors.text,
              cursor: "pointer",
              opacity: statusFilter && statusFilter !== status ? 0.5 : 1,
            }}
            className={`text-xs ${statusFilter === status ? "ring-2 ring-primary" : ""}`}
            onClick={() => setStatusFilter(statusFilter === status ? undefined : status)}
          >
            {statusLabels[status as keyof typeof statusLabels]}
          </Badge>
        ))}
      </div>
      {conflictData?.hasConflict && (
        <ConflictNotification
          conflict={conflictData}
          onClose={() => setConflictCheck((prev) => ({ ...prev, show: false }))}
        />
      )}
      <Card>
        <CardContent className="p-6">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "",
            }}
            initialView={currentView}
            locale={frLocale}
            events={calendarEvents}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={false}
            slotMinTime={BUSINESS_HOURS.START_TIME_FULL}
            slotMaxTime={BUSINESS_HOURS.END_TIME_FULL}
            slotDuration={SLOT_DURATION}
            slotLabelInterval={SLOT_LABEL_INTERVAL}
            height="auto"
            editable={true}
            droppable={true}
            eventResizableFromStart={false}
            eventDurationEditable={false}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventDrop={handleEventDrop}
            eventContent={renderEventContent}
            businessHours={{
              daysOfWeek: BUSINESS_HOURS.DAYS_OF_WEEK,
              startTime: BUSINESS_HOURS.START,
              endTime: BUSINESS_HOURS.END,
            }}
            selectConstraint="businessHours"
            eventConstraint="businessHours"
          />
        </CardContent>
      </Card>
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 rounded-[1rem]">
          <VisuallyHidden>
            <DialogTitle>{selectedAppointment ? "Modifier le rendez-vous" : "Nouveau rendez-vous"}</DialogTitle>
          </VisuallyHidden>
          <AppointmentForm
            appointment={selectedAppointment}
            selectedSlot={selectedSlot}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl p-0 rounded-[1rem]">
          <VisuallyHidden>
            <DialogTitle>Détails du rendez-vous</DialogTitle>
          </VisuallyHidden>
          {selectedAppointment && (
            <AppointmentDetails
              appointment={selectedAppointment}
              onEdit={() => {
                setIsDetailsOpen(false)
                setIsFormOpen(true)
              }}
              onClose={() => setIsDetailsOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
