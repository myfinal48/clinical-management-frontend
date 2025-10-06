"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2, AlertCircle, CheckCircle2, ArrowUp, ArrowDown } from "lucide-react"
import type { AppointmentResponseDTO } from "@/types/appointment"
import { AppointmentStatus, AppointmentStatusLabels, AppointmentStatusColors } from "@/types/appointment"
import { useDeleteAppointment, useCancelAppointment, useMarkAsCompleted } from "@/hooks/useAppointments"
import { useStaff } from "@/hooks/useUsers"
import { PaginationControls } from "@/components/global/pagination-controls"
import { LoadingContent } from "@/components/global"

interface AppointmentsTableProps {
  appointments: AppointmentResponseDTO[]
  onEdit?: (appointment: AppointmentResponseDTO) => void
  readOnly?: boolean
  query?: string
  showActionsColumn?: boolean
  allowEdit?: boolean
  allowCancel?: boolean
  allowComplete?: boolean
  allowDelete?: boolean
  initiatedBy?: "DOCTOR" | "SECRETARY" | "ADMIN"
  pageSize?: number
  isLoading?: boolean
}

export function AppointmentsTable({ appointments, onEdit, readOnly = false, query = "", showActionsColumn, allowEdit, allowCancel, allowComplete, allowDelete, initiatedBy = "SECRETARY", pageSize = 10, isLoading }: Readonly<AppointmentsTableProps>) {
  const deleteAppointment = useDeleteAppointment()
  const cancelAppointment = useCancelAppointment()
  const markAsCompleted = useMarkAsCompleted()

  const { getStaff } = useStaff({ role: 'DOCTOR' })
  const { data: doctors, isLoading: doctorsLoading } = getStaff

  const getDoctorName = useCallback(
    (doctorId: string | number | undefined | null): string => {
      if (!doctorId) return "Médecin inconnu"
      if (doctorsLoading) return "Chargement..."
      if (!doctors) return "Médecin inconnu"
      const doctor = doctors.find(d => d.id === Number(doctorId))
      return doctor ? `${doctor.firstName} ${doctor.lastName}` : "Médecin non trouvé"
    },
    [doctors, doctorsLoading]
  )

  const handleDelete = async (appointment: AppointmentResponseDTO): Promise<void> => {
    await deleteAppointment.mutateAsync(appointment.id)
  }

  const handleCancel = async (appointment: AppointmentResponseDTO): Promise<void> => {
    await cancelAppointment.mutateAsync({ id: appointment.id, initiatedBy })
  }

  const handleMarkAsCompleted = async (appointment: AppointmentResponseDTO): Promise<void> => {
    await markAsCompleted.mutateAsync(appointment.id)
  }

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR')
  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  const resolvedAllowEdit = allowEdit ?? (!!onEdit && !readOnly)
  const resolvedAllowCancel = allowCancel ?? !readOnly
  const resolvedAllowComplete = allowComplete ?? !readOnly
  const resolvedAllowDelete = allowDelete ?? !readOnly

  const showActions = showActionsColumn ?? (resolvedAllowEdit || resolvedAllowCancel || resolvedAllowComplete || resolvedAllowDelete)

  const columnCount = showActions ? 7 : 6

  const filteredAppointments = useMemo(() => {
    const q = query?.trim().toLowerCase()
    if (!q) return appointments
    return appointments.filter((apt) => {
      const patient = apt.patientName?.toLowerCase() ?? ""
      const room = apt.room?.toLowerCase() ?? ""
      const dateStr = formatDate(apt.dateTime).toLowerCase()
      const timeStr = formatTime(apt.dateTime).toLowerCase()
      const statusLabel = AppointmentStatusLabels[apt.status as AppointmentStatus]?.toLowerCase?.() ?? ""
      const doctorName = getDoctorName(apt.doctor)?.toLowerCase?.() ?? ""
      return (
        patient.includes(q) ||
        room.includes(q) ||
        dateStr.includes(q) ||
        timeStr.includes(q) ||
        statusLabel.includes(q) ||
        doctorName.includes(q)
      )
    })
  }, [appointments, query, getDoctorName])

  const [page, setPage] = useState(0)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const toggleDateSort = () => setSortDir((d) => (d === "asc" ? "desc" : "asc"))

  const sortedAppointments = useMemo(() => {
    const arr = [...filteredAppointments]
    arr.sort((a, b) => {
      const diff = new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      return sortDir === "asc" ? diff : -diff
    })
    return arr
  }, [filteredAppointments, sortDir])
  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize))

  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1))
  }, [filteredAppointments.length, pageSize, totalPages, page])

  const pagedAppointments = useMemo(() => {
    const start = page * pageSize
    const end = start + pageSize
    return sortedAppointments.slice(start, end)
  }, [sortedAppointments, page, pageSize])

  return (
    <>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Button variant="ghost" size="sm" className="p-0 h-auto font-medium" onClick={toggleDateSort}>
              <span className="mr-1">Date</span>
              {sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            </Button>
          </TableHead>
          <TableHead>
            <Button variant="ghost" size="sm" className="p-0 h-auto font-medium" onClick={toggleDateSort}>
              <span className="mr-1">Heure</span>
              {sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            </Button>
          </TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Médecin</TableHead>
          <TableHead>Salle</TableHead>
          <TableHead>Statut</TableHead>
          {showActions && <TableHead>Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableRow>
            <TableCell colSpan={columnCount} className="text-center">
              <LoadingContent loadingText={"Chargement des Rendez-vous"} />
            </TableCell>
          </TableRow>
        ) : (
          <>
            {filteredAppointments.length === 0 && (
              <TableRow>
                <TableCell colSpan={columnCount} className="text-center text-muted-foreground">Aucun rendez-vous</TableCell>
              </TableRow>
            )}
        {pagedAppointments.map((apt) => {
          const canCancel = apt.status === "SCHEDULED"
          const canEdit = apt.status === "SCHEDULED"
          const canComplete = apt.status === "SCHEDULED"
          const hasAnyAction = (
            (resolvedAllowEdit && canEdit && !!onEdit) ||
            (resolvedAllowComplete && canComplete) ||
            (resolvedAllowCancel && canCancel) ||
            resolvedAllowDelete
          )
          return (
            <TableRow key={apt.id}>
              <TableCell>{formatDate(apt.dateTime)}</TableCell>
              <TableCell>{formatTime(apt.dateTime)}</TableCell>
              <TableCell>{apt.patientName}</TableCell>
              <TableCell>{getDoctorName(apt.doctor)}</TableCell>
              <TableCell>{apt.room}</TableCell>
              <TableCell>
                <Badge className={AppointmentStatusColors[apt.status as AppointmentStatus]}>
                  {AppointmentStatusLabels[apt.status as AppointmentStatus]}
                </Badge>
              </TableCell>
              {showActions && (
                <TableCell>
                  {readOnly ? (
                    <span className="text-muted-foreground text-sm">—</span>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" disabled={!hasAnyAction}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {resolvedAllowEdit && canEdit && onEdit && (
                          <DropdownMenuItem onClick={() => onEdit?.(apt)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                        )}
                        {resolvedAllowComplete && canComplete && (
                          <DropdownMenuItem onClick={() => handleMarkAsCompleted(apt)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Marquer comme terminé
                          </DropdownMenuItem>
                        )}
                        {resolvedAllowCancel && canCancel && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleCancel(apt)}>
                              <AlertCircle className="h-4 w-4 mr-2" />
                              Annuler
                            </DropdownMenuItem>
                          </>
                        )}
                        {resolvedAllowDelete && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(apt)} className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              )}
            </TableRow>
          )
            })}
          </>
        )}
      </TableBody>
    </Table>

    {/* Pagination controls */}
    {!isLoading && filteredAppointments.length > 0 && (
      <div className="mt-4 flex items-center justify-end">
        <PaginationControls
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(p: number) => setPage(Math.min(Math.max(0, p), totalPages - 1))}
        />
      </div>
    )}
    </>
  )
}
