"use client"

import { useState, useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { CalendarIcon, Clock, User, MapPin, FileText, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"
import { SearchableSelect, type OptionItem } from "@/components/global/searchable-select"
import { toast } from "sonner"

import { ConflictNotification } from "@/components/modules/dashboard/secretary/appointments/ConflictNotification"
import {
  useCreateAppointment,
  useUpdateAppointment,
  useAlternativeSlots,
  useTimeSlotConflict,
} from "@/hooks/useAppointments"
import type { AppointmentResponseDTO } from "@/types/appointment"
import { usePatients } from "@/hooks/usePatients"
import { useStaff } from "@/hooks/useUsers"

const appointmentSchema = z.object({
  dateTime: z.string().min(1, "La date et l'heure sont requises"),
  reason: z.string().min(1, "La raison est requise").max(200, "Maximum 200 caractères"),
  doctorId: z.string().min(1, "Le médecin est requis"),
  room: z.string().min(1, "La salle est requise"),
  patientId: z.number().min(1, "Le patient est requis"),
})

type AppointmentFormData = z.infer<typeof appointmentSchema>

interface AppointmentFormProps {
  appointment?: AppointmentResponseDTO
  selectedSlot?: { start: Date; end: Date }
  onSuccess?: () => void
  onCancel?: () => void
}

const rooms = ["Salle 101", "Salle 102", "Salle 103", "Salle 201", "Salle 202"]

type TimeSlotOption = { value: string; label: string }

const timeSlots: TimeSlotOption[] = [
  { value: "08:00", label: "08:00" },
  { value: "08:30", label: "08:30" },
  { value: "09:00", label: "09:00" },
  { value: "09:30", label: "09:30" },
  { value: "10:00", label: "10:00" },
  { value: "10:30", label: "10:30" },
  { value: "11:00", label: "11:00" },
  { value: "11:30", label: "11:30" },
  { value: "14:00", label: "14:00" },
  { value: "14:30", label: "14:30" },
  { value: "15:00", label: "15:00" },
  { value: "15:30", label: "15:30" },
  { value: "16:00", label: "16:00" },
  { value: "16:30", label: "16:30" },
  { value: "17:00", label: "17:00" },
  { value: "17:30", label: "17:30" },
  { value: "18:00", label: "18:00" },
]

export function AppointmentForm({ appointment, selectedSlot, onSuccess, onCancel }: Readonly<AppointmentFormProps>) {
  // Prefill from props for immediate render (edit or slot selection)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() => {
    if (appointment) return new Date(appointment.dateTime)
    return selectedSlot?.start
  })
  const [selectedTime, setSelectedTime] = useState<string>(() => {
    const d = appointment ? new Date(appointment.dateTime) : selectedSlot?.start
    return d ? format(d, "HH:mm") : ""
  })
  const [showAlternatives, setShowAlternatives] = useState(false)
  const [checkConflicts, setCheckConflicts] = useState(false)

  // Ensure the chosen time appears in the dropdown even if it's not in the predefined list
  const effectiveTimeSlots = useMemo<TimeSlotOption[]>(() => {
    if (!selectedTime) return timeSlots
    if (timeSlots.some(ts => ts.value === selectedTime)) return timeSlots
    const merged: TimeSlotOption[] = [...timeSlots, { value: selectedTime, label: selectedTime }]
    // Sort lexicographically which works for HH:mm
    return merged.sort((a, b) => a.value.localeCompare(b.value))
  }, [selectedTime])

  const createAppointment = useCreateAppointment()
  const updateAppointment = useUpdateAppointment()

  const { getStaff } = useStaff({ role: 'DOCTOR' })
  const { data: doctors, isLoading: doctorsLoading } = getStaff

  const form = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      dateTime: appointment?.dateTime ?? "",
      reason: appointment?.reason ?? "",
      // fallback to appointment.doctor when appointment.doctorId is missing
      doctorId: appointment?.doctorId ?? appointment?.doctor ?? "",
      room: appointment?.room ?? "",
      patientId: appointment?.patientId ?? 0,
    },
  })

  const watchedDoctor = form.watch("doctorId")
  const watchedDateTime = form.watch("dateTime")

  const { data: alternativeSlots } = useAlternativeSlots(watchedDoctor, watchedDateTime)
  const { data: conflictData } = useTimeSlotConflict(watchedDoctor, watchedDateTime, appointment?.id)

  // Keep local selectedTime/selectedDate in sync with the form dateTime (covers edit + any programmatic changes)
  useEffect(() => {
    if (watchedDateTime) {
      const d = new Date(watchedDateTime)
      const t = format(d, "HH:mm")
      setSelectedDate(d)
      setSelectedTime(t)
    }
  }, [watchedDateTime])

  const { getPatients } = usePatients()
  const patients = getPatients.data || []
  // Patient select now uses a dropdown; no search input state

  useEffect(() => {
    if (selectedSlot && !appointment) {
      const date = selectedSlot.start
      const time = format(date, "HH:mm")
      setSelectedDate(date)
      setSelectedTime(time)
      form.setValue("dateTime", date.toISOString())
    }
  }, [selectedSlot, appointment, form])

  useEffect(() => {
    if (appointment) {
      const date = new Date(appointment.dateTime)
      const time = format(date, "HH:mm")
      setSelectedDate(date)
      setSelectedTime(time)
      // Keep RHF values in sync so watchers and validations see the right state
      form.setValue("dateTime", date.toISOString())
      if (appointment.doctorId || appointment.doctor) {
        form.setValue("doctorId", appointment.doctorId ?? appointment.doctor ?? "")
      }
      if (appointment.room) {
        form.setValue("room", appointment.room)
      }
      if (appointment.patientId) {
        form.setValue("patientId", appointment.patientId)
      }
      if (appointment.reason) {
        form.setValue("reason", appointment.reason)
      }
    }
  }, [appointment, form])

  const handleSubmit = async (data: AppointmentFormData): Promise<void> => {
    if (conflictData?.hasConflict && !checkConflicts) {
      setCheckConflicts(true)
      return
    }

    try {
      const apiData = {
        ...data,
        doctorId: data.doctorId,
      }

      if (appointment) {
        await updateAppointment.mutateAsync({ id: appointment.id, data: apiData })
      } else {
        await createAppointment.mutateAsync(apiData)
      }
      onSuccess?.()
    } catch (error: unknown) {
      console.error("Form submission error:", error)
      toast.error("Échec de l'enregistrement du rendez-vous", {
        description: error instanceof Error ? error.message : "Une erreur inattendue est survenue. Veuillez réessayer."
      })
    }
  }

  const handleDateTimeChange = (date: Date, time: string): void => {
    if (date && time) {
      const dateTime = new Date(date)
      const [hours, minutes] = time.split(":").map(Number)
      dateTime.setHours(hours, minutes, 0, 0)
      form.setValue("dateTime", dateTime.toISOString())
      setSelectedDate(date)
      setSelectedTime(time)
      setCheckConflicts(false) 
    }
  }

  const handleAlternativeSelect = (alternativeDateTime: string): void => {
    const date = new Date(alternativeDateTime)
    setSelectedDate(date)
    setSelectedTime(format(date, "HH:mm"))
    form.setValue("dateTime", alternativeDateTime)
    setShowAlternatives(false)
    setCheckConflicts(false)
  }

  const isLoading = createAppointment.isPending || updateAppointment.isPending
  // Avoid nested ternaries in JSX for readability/lint
  let submitLabel = "Créer"
  if (isLoading) {
    submitLabel = "Enregistrement..."
  } else if (conflictData?.hasConflict && checkConflicts) {
    submitLabel = "Forcer la création"
  } else if (appointment) {
    submitLabel = "Modifier"
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          {appointment ? "Modifier le rendez-vous" : "Nouveau rendez-vous"}
        </CardTitle>
        <CardDescription>
          {appointment ? "Modifiez les informations du rendez-vous" : "Planifiez un nouveau rendez-vous"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {conflictData?.hasConflict && checkConflicts && (
          <div className="mb-6">
            <ConflictNotification conflict={conflictData} onClose={() => setCheckConflicts(false)} />
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Un conflit a été détecté. Vous pouvez continuer si vous souhaitez forcer la création du rendez-vous, ou
                choisir un autre créneau.
              </AlertDescription>
            </Alert>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              name="patientId"
              render={({ field }) => {
                const options: OptionItem[] = patients.map(p => ({
                  value: String(p.id),
                  label: `${p.firstName} ${p.lastName}`
                }))
                return (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Patient
                    </FormLabel>
                    <FormControl>
                      <SearchableSelect
                        value={field.value ? String(field.value) : undefined}
                        onChange={(v) => field.onChange(Number(v))}
                        options={options}
                        placeholder={getPatients.isLoading ? "Chargement..." : "Sélectionner un patient"}
                        loading={getPatients.isLoading}
                        emptyText="Aucun patient trouvé"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )
              }}
            />

            <FormField
              name="dateTime"
              render={() => (
                <FormItem className="flex flex-col">
                  <FormLabel className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Date et heure
                  </FormLabel>
                  <div className="grid grid-cols-2 gap-4">
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn("pl-3 text-left font-normal", !selectedDate && "text-muted-foreground")}
                          >
                            {selectedDate ? format(selectedDate, "PPP", { locale: fr }) : <span>Choisir une date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => {
                            if (date && selectedTime) {
                              handleDateTimeChange(date, selectedTime)
                            } else {
                              setSelectedDate(date)
                            }
                          }}
                          disabled={(date) => date < new Date() || date.getDay() === 0 || date.getDay() === 6}
                        />
                      </PopoverContent>
                    </Popover>

                    <Select
                      value={selectedTime}
                      onValueChange={(time) => {
                        if (selectedDate && time) {
                          handleDateTimeChange(selectedDate, time)
                        } else {
                          setSelectedTime(time)
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Heure" />
                      </SelectTrigger>
                      <SelectContent>
                        {effectiveTimeSlots.map((slot) => (
                          <SelectItem key={slot.value} value={slot.value}>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              {slot.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="doctorId"
              render={({ field }) => {
                const options: OptionItem[] = (doctors || []).map(d => ({
                  value: d.id.toString(),
                  label: `${d.firstName} ${d.lastName}`
                }))
                return (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Médecin
                    </FormLabel>
                    <FormControl>
                      <SearchableSelect
                        value={field.value || undefined}
                        onChange={field.onChange}
                        options={options}
                        placeholder={doctorsLoading ? "Chargement..." : "Sélectionner un médecin"}
                        loading={doctorsLoading}
                        emptyText="Aucun médecin trouvé"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )
              }}
            />

            <FormField
              name="room"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Salle
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une salle" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {rooms.map((room) => (
                        <SelectItem key={room} value={room}>
                          {room}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Motif de consultation
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Consultation générale, contrôle, urgence..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {alternativeSlots && alternativeSlots.length > 0 && (
              <div className="space-y-2">
                <Button type="button" variant="outline" onClick={() => setShowAlternatives(!showAlternatives)}>
                  {showAlternatives ? "Masquer" : "Voir"} les créneaux alternatifs ({alternativeSlots.length})
                </Button>

                {showAlternatives && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Créneaux disponibles pour {watchedDoctor} :</p>
                    <div className="flex flex-wrap gap-2">
                      {alternativeSlots.map((slot) => (
                        <Badge
                          key={slot}
                          variant="secondary"
                          className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                          onClick={() => handleAlternativeSelect(slot)}
                        >
                          {format(new Date(slot), "dd/MM à HH:mm", { locale: fr })}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                Annuler
              </Button>
              <Button type="submit" disabled={isLoading}>
                {submitLabel}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
