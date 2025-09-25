"use client"
import { useMemo, useState } from "react"
import { useAllAppointments } from "@/hooks/useAppointments"
import { AppointmentsTable } from "@/components/modules/dashboard/secretary/appointments/AppointmentsTable"
import { EmptyState } from "@/components/global/empty-state"
import { AppointmentsLoading } from "@/components/modules/dashboard/secretary/appointments/AppointmentsLoading"
import { Calendar, Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AppointmentStatus, AppointmentStatusLabels } from "@/types/appointment"

export function AdminAppointments() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"ALL" | AppointmentStatus>("ALL")
  const { data: appointments, isLoading } = useAllAppointments()

  const filteredByStatus = useMemo(() => {
    const all = appointments ?? []
    if (statusFilter === "ALL") return all
    return all.filter((a) => a.status === (statusFilter as unknown as string))
  }, [appointments, statusFilter])

  return (
    <div className="space-y-8 gap-4">
      <h1 className="text-2xl font-bold mb-4 space-y-4">Tous les rendez-vous</h1>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="w-full sm:w-64">
              <Select
                value={statusFilter}
                onValueChange={(v: string) =>
                  setStatusFilter(v === "ALL" ? "ALL" : (v as AppointmentStatus))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filtrer par statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les statuts</SelectItem>
                  <SelectItem value={AppointmentStatus.SCHEDULED}>{AppointmentStatusLabels[AppointmentStatus.SCHEDULED]}</SelectItem>
                  <SelectItem value={AppointmentStatus.COMPLETED}>{AppointmentStatusLabels[AppointmentStatus.COMPLETED]}</SelectItem>
                  <SelectItem value={AppointmentStatus.CANCELLED}>{AppointmentStatusLabels[AppointmentStatus.CANCELLED]}</SelectItem>
                  <SelectItem value={AppointmentStatus.LATE_CANCELLED}>{AppointmentStatusLabels[AppointmentStatus.LATE_CANCELLED]}</SelectItem>
                  <SelectItem value={AppointmentStatus.CLINIC_CANCELLED}>{AppointmentStatusLabels[AppointmentStatus.CLINIC_CANCELLED]}</SelectItem>
                  <SelectItem value={AppointmentStatus.NO_SHOW}>{AppointmentStatusLabels[AppointmentStatus.NO_SHOW]}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <AppointmentsLoading />
      ) : filteredByStatus.length > 0 ? (
        <AppointmentsTable
          appointments={filteredByStatus}
          readOnly
          query={searchQuery}
          showActionsColumn={false}
          allowEdit={false}
          allowCancel={false}
          allowComplete={false}
          allowDelete={false}
        />
      ) : (
        <EmptyState
          icon={Calendar}
          title="Aucun rendez-vous"
          description="Aucun rendez-vous ne correspond aux critères."
        />
      )}
    </div>
  )
}
