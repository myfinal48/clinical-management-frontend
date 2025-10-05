"use client"

import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar, Clock, User, MapPin, FileText, AlertCircle } from "lucide-react"
import React from "react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ButtonGroup } from "@/components/ui/button-group"

import { useDeleteAppointment, useCancelAppointment, useMarkAsCompleted } from "@/hooks/useAppointments"
import { useStaffMember } from "@/hooks/useUsers"
import type { AppointmentResponseDTO } from "@/types/appointment"
import { AppointmentStatus, AppointmentStatusLabels, AppointmentStatusColors } from "@/types/appointment"
import { SubmitButton } from "@/components/global"

interface AppointmentDetailsProps {
  appointment: AppointmentResponseDTO
  onEdit: () => void
  onClose: () => void
  isUpdateAppointment: boolean
}
export function AppointmentDetails({ appointment, onEdit, onClose, isUpdateAppointment }: Readonly<AppointmentDetailsProps>) {
  const deleteAppointment = useDeleteAppointment()
  const cancelAppointment = useCancelAppointment()
  const markAsCompleted = useMarkAsCompleted()

  const { getStaffMember } = useStaffMember({ staffId: Number(appointment.doctor) })
  const { data: doctor, isLoading, error } = getStaffMember

  const getDoctorName = (): string => {
    if (isLoading) return "Chargement..."
    if (error) {
      return appointment.doctor || "Erreur de chargement"
    }
    if (!doctor) return "Médecin non trouvé"
    return `${doctor.firstName} ${doctor.lastName}`
  }

  const handleDelete = async (): Promise<void> => {
    await deleteAppointment.mutateAsync(appointment.id)
    onClose()
  }

  const handleCancel = async (): Promise<void> => {
    await cancelAppointment.mutateAsync({
      id: appointment.id,
      initiatedBy: "SECRETARY",
    })
    onClose()
  }

  const handleMarkAsCompleted = async (): Promise<void> => {
    await markAsCompleted.mutateAsync(appointment.id)
    onClose()
  }

  const appointmentDate = new Date(appointment.dateTime)
  const canCancel = appointment.status === "SCHEDULED"
  const canEdit = appointment.status === "SCHEDULED"

  return (
    <div className="space-y-8 p-4 md:p-8 rounded-2xl shadow-2xl bg-white w-full max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-4 mr-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 rounded-xl shadow-sm">
            <Calendar className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-bold text-xl leading-tight">Rendez-vous #{appointment.id}</h3>
            <p className="text-sm text-muted-foreground font-medium">
              {format(appointmentDate, "EEEE dd MMMM yyyy", { locale: fr })}
            </p>
          </div>
        </div>
        <Badge className={`px-4 py-1 text-xs rounded-full font-semibold ${AppointmentStatusColors[appointment.status as AppointmentStatus]}`}>{AppointmentStatusLabels[appointment.status as AppointmentStatus]}</Badge>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-blue-500" />
            <div>
              <p className="font-semibold">Heure</p>
              <p className="text-base text-muted-foreground">{format(appointmentDate, "HH:mm", { locale: fr })}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-emerald-500" />
            <div>
              <p className="font-semibold">Patient</p>
              <p className="text-base text-muted-foreground">{appointment.patientName}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-indigo-500" />
            <div>
              <p className="font-semibold">Médecin</p>
              <p className="text-base text-muted-foreground">{getDoctorName()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-pink-500" />
            <div>
              <p className="font-semibold">Salle</p>
              <p className="text-base text-muted-foreground">{appointment.room}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-orange-400" />
          <p className="font-semibold">Motif de consultation</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 shadow-inner">
          <p className="text-base text-muted-foreground break-words">{appointment.reason}</p>
        </div>
      </div>

      {appointment.cancellationInitiator && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-500" />
            <p className="font-semibold">Informations d&apos;annulation</p>
          </div>
          <div className="bg-orange-50 p-3 rounded-lg space-y-1 border border-orange-200">
            <p className="text-sm">
              <span className="font-medium">Annulé par:</span> {appointment.cancellationInitiator}
            </p>
            {appointment.cancellationReason && (
              <p className="text-sm">
                <span className="font-medium">Raison:</span> {appointment.cancellationReason}
              </p>
            )}
          </div>
        </div>
      )}

      <Separator className="mt-0" />

      <div className="flex justify-center">
        <ButtonGroup aria-label="Actions du rendez-vous" className="mt-0">
          <SubmitButton
            onClick={onEdit}
            variant="outline"
            loading={isUpdateAppointment}
            label="Modifier"
            showSpinnerOnly
          />
          {canCancel && (
            <SubmitButton
              onClick={handleCancel}
              variant="outline"
              loading={cancelAppointment.isPending}
              label="Annuler"
              showSpinnerOnly
            />
          )}
          {canEdit && (
            <SubmitButton
              onClick={handleMarkAsCompleted}
              variant="secondary"
              loading={markAsCompleted.isPending}
              label="✓ terminé"
              showSpinnerOnly
            />
          )}
          <SubmitButton
            onClick={handleDelete}
            variant="destructive"
            loading={deleteAppointment.isPending}
            label="Supprimer"
            showSpinnerOnly
          />
        </ButtonGroup>
      </div>
    </div>    
  )
}