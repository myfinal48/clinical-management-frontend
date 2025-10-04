"use client"

import { useState, useMemo } from "react"
import { useAppointmentsByDoctor } from "@/hooks/useAppointments"
import { useAuth } from "@/hooks/useAuth"
import { AppointmentsTable } from "@/components/modules/dashboard/secretary/appointments/AppointmentsTable"
import { EmptyState } from "@/components/global"
import { AppointmentsLoading } from "@/components/modules/dashboard/secretary/appointments/AppointmentsLoading"
import { Calendar, Search, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import type { AppointmentResponseDTO } from "@/types/appointment"

export function DoctorAppointments() {
  const { userId } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [dateFilter, setDateFilter] = useState<string>("")

  const todayStr = useMemo(() => format(new Date(), "yyyy-MM-dd"), [])
  const isTodayActive = dateFilter === todayStr
  const toggleToday = () => setDateFilter((prev) => (prev === todayStr ? "" : todayStr))

  const { data: appointments, isLoading, error } = useAppointmentsByDoctor(userId?.toString())
  const filteredAppointments = useMemo(() => {
    if (!appointments) return []
    
    return appointments.filter((appointment: AppointmentResponseDTO) => {
      const matchesSearch =
        !searchQuery ||
        appointment.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appointment.reason?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appointment.room?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = !statusFilter || statusFilter === "ALL" || appointment.status === statusFilter

      const matchesDate =
        !dateFilter || new Date(appointment.dateTime).toISOString().split("T")[0] === dateFilter

      return matchesSearch && matchesStatus && matchesDate
    })
  }, [appointments, searchQuery, statusFilter, dateFilter])

  const appointmentStats = useMemo(() => {
    if (!appointments) return { total: 0, scheduled: 0, completed: 0, cancelled: 0 }
    
    return {
      total: appointments.length,
      scheduled: appointments.filter(a => a.status === 'SCHEDULED').length,
      completed: appointments.filter(a => a.status === 'COMPLETED').length,
      cancelled: appointments.filter(a => ['CANCELLED', 'LATE_CANCELLED', 'CLINIC_CANCELLED'].includes(a.status)).length,
    }
  }, [appointments])

  if (isLoading) return <AppointmentsLoading />

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold mb-4">Mes rendez-vous</h1>
        <div className="text-destructive">Erreur lors du chargement des rendez-vous.</div>
      </div>
    )
  }

  const hasAppointments = Array.isArray(filteredAppointments) && filteredAppointments.length > 0
  const hasAnyAppointments = Array.isArray(appointments) && appointments.length > 0

  const clearFilters = () => {
    setSearchQuery("")
    setStatusFilter("ALL")
    setDateFilter("")
  }

  return (
    <div className="space-y-4">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Mes rendez-vous</span>
            <div className="flex gap-2">
              <Badge variant="outline">{appointmentStats.total} Total</Badge>
              <Badge variant="default">{appointmentStats.scheduled} Programmés</Badge>
              <Badge variant="secondary">{appointmentStats.completed} Terminés</Badge>
              <Badge variant="destructive">{appointmentStats.cancelled} Annulés</Badge>
              <Badge
                onClick={toggleToday}
                variant={isTodayActive ? "default" : "outline"}
                className="cursor-pointer"
              >
                Aujourd&apos;hui
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher patient, motif, salle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tous les statuts</SelectItem>
                <SelectItem value="SCHEDULED">Programmé</SelectItem>
                <SelectItem value="COMPLETED">Terminé</SelectItem>
                <SelectItem value="CANCELLED">Annulé</SelectItem>
                <SelectItem value="LATE_CANCELLED">Annulé tard</SelectItem>
                <SelectItem value="CLINIC_CANCELLED">Annulé clinique</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-[180px]"
              placeholder="Date"
            />
            
            {(searchQuery || (statusFilter && statusFilter !== "ALL") || dateFilter) && (
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Effacer
              </button>
            )}
          </div>
          
          {/* Results count */}
          {hasAnyAppointments && (
            <p className="text-sm text-muted-foreground mb-4">
              {filteredAppointments.length} rendez-vous trouvé{filteredAppointments.length > 1 ? 's' : ''}
              {(searchQuery || (statusFilter && statusFilter !== "ALL") || dateFilter) && ` sur ${appointments?.length} au total`}
            </p>
          )}
        </CardContent>
      </Card>
      
      {/* Appointments Table */}
      {hasAppointments ? (
        <AppointmentsTable
          appointments={filteredAppointments}
          query=""
          allowEdit={false}
          allowCancel={true}
          allowComplete={true}
          allowDelete={false}
          initiatedBy="DOCTOR"
        />
      ) : hasAnyAppointments ? (
        <EmptyState 
          icon={Filter} 
          title="Aucun résultat" 
          description="Aucun rendez-vous ne correspond à vos critères de recherche." 
        />
      ) : (
        <EmptyState 
          icon={Calendar} 
          title="Aucun rendez-vous" 
          description="Vous n'avez aucun rendez-vous programmé." 
        />
      )}
    </div>
  )
}
