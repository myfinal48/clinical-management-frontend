"use client"

import { useState } from "react"
import { useFilteredAppointments } from "@/hooks/useAppointments"
import { useUserStore } from "@/stores/userStore"
import { AppointmentsTable } from "@/components/modules/dashboard/secretary/appointments/AppointmentsTable"
import { EmptyState } from "@/components/global/empty-state"
import { AppointmentsLoading } from "@/components/modules/dashboard/secretary/appointments/AppointmentsLoading"
import { Calendar, Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export function DoctorAppointments() {
  const user = useUserStore((state) => state.user)
  const [searchQuery, setSearchQuery] = useState("")

  const { data: appointments, isLoading, error } = useFilteredAppointments({ doctor: user?.id?.toString() })

  if (isLoading) return <AppointmentsLoading />

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold mb-4">Mes rendez-vous</h1>
        <div className="text-destructive">Erreur lors du chargement des rendez-vous.</div>
      </div>
    )
  }

  const hasAppointments = Array.isArray(appointments) && appointments.length > 0

  return (
    <div className="space-y-4">
      
      <Card className="mb-2">
        <CardContent className="pt-1">
        <h1 className="text-2xl font-bold mb-4">Mes rendez-vous</h1>
          <div className="relative max-w-sm w-full">
            
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardContent>
      </Card>
      {hasAppointments ? (
        <AppointmentsTable
          appointments={appointments ?? []}
          query={searchQuery}
          allowEdit={false}
          allowCancel={true}
          allowComplete={true}
          allowDelete={false}
          initiatedBy="DOCTOR"
        />
      ) : (
        <EmptyState icon={Calendar} title="Aucun rendez-vous" description="Aucun rendez-vous trouvé." />
      )}
    </div>
  )
}
