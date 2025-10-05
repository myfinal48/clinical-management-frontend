"use client"

import { useState, useMemo } from "react"
import { useDoctorAppointments } from "@/hooks/useAppointments"
import { useAuth } from "@/hooks/useAuth"
import { AppointmentsTable } from "@/components/modules/dashboard/secretary/appointments/AppointmentsTable"
import { EmptyState } from "@/components/global"
import { LoadingContent } from "@/components/global"
import { Calendar, Search, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"

export function DoctorAppointments() {
  const { userId } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [dateFilter, setDateFilter] = useState<string>("")

  const todayStr = useMemo(() => format(new Date(), "yyyy-MM-dd"), [])
  const isTodayActive = dateFilter === todayStr
  const toggleToday = () => setDateFilter((prev) => (prev === todayStr ? "" : todayStr))

  const {
    appointments,
    appointmentStats,
    isLoading,
    hasAppointments,
    hasAnyAppointments
  } = useDoctorAppointments({
    doctorId: userId?.toString(),
    dateFilter,
    statusFilter,
    searchQuery
  })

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
              <Button
                onClick={clearFilters}
                variant="outline"
              >
                Effacer
              </Button>
            )}
          </div>
          
          {/* Results count */}
          {hasAnyAppointments && (
            <p className="text-sm text-muted-foreground mb-4">
              {appointments.length} rendez-vous trouvé{appointments.length > 1 ? 's' : ''}
              {(searchQuery || (statusFilter && statusFilter !== "ALL") || dateFilter) && ` filtré${appointments.length !== appointmentStats.total ? 's' : ''}`}
            </p>
          )}
        </CardContent>
      </Card>
      
      {/* Appointments Table - Always present */}
      <Card>
        <CardContent className="p-0">
          {hasAppointments ? (
            <AppointmentsTable
              appointments={appointments}
              query=""
              allowEdit={false}
              allowCancel={true}
              allowComplete={true}
              allowDelete={false}
              initiatedBy="DOCTOR"
              isLoading={isLoading}
            />
          ) : isLoading ? (
            <LoadingContent loadingText="Chargement de vos rendez-vous..." />
          ) : hasAnyAppointments ? (
            <EmptyState 
              icon={Filter} 
              title="Aucun résultat" 
              description="Aucun rendez-vous ne correspond à vos critères de recherche."
              action={{
                label: "Effacer les filtres",
                onClick: clearFilters
              }}
            />
          ) : (
            <EmptyState 
              icon={Calendar} 
              title="Aucun rendez-vous" 
              description="Vous n'avez aucun rendez-vous programmé."
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
