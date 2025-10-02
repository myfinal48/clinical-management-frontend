"use client"

import { useState, useMemo } from "react"
import { usePrescriptionsByDoctor } from "@/hooks/usePrescriptions"
import { usePatients } from "@/hooks/usePatients"
import { PrescriptionsError, PrescriptionsHeader, PrescriptionsLoading, PrescriptionForm, PrescriptionsTable } from "@/components/modules/dashboard/doctor/prescriptions"
import { useAuth } from "@/hooks/useAuth"

export function Prescriptions() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const { userId } = useAuth()
  
  const { data: prescriptions, isLoading: prescriptionsLoading, error: prescriptionsError, refetch: refetchPrescriptions } = usePrescriptionsByDoctor(userId ?? undefined)
  const { getPatients } = usePatients()

  const {data : patients, isLoading: patientsLoading, error: patientsError} = getPatients

  const isLoading = prescriptionsLoading ?? patientsLoading
  const error = prescriptionsError ?? patientsError


  const filteredPrescriptions = useMemo(() => {
    if (!prescriptions) return []

    if (!searchQuery.trim()) return prescriptions

    const query = searchQuery.toLowerCase()
    return prescriptions.filter(
      (prescription) =>
        prescription.patientFirstName.toLowerCase().includes(query) ??
        prescription.patientLastName.toLowerCase().includes(query) ??
        prescription.medecinFirstName.toLowerCase().includes(query) ??
        prescription.medecinLastName.toLowerCase().includes(query) ??
        prescription.diagnostic.toLowerCase().includes(query) ??
        prescription.recommandations.toLowerCase().includes(query),
    )
  }, [prescriptions, searchQuery])

  const handleRetry = () => {
    refetchPrescriptions()
  }

  if (isLoading) {
    return <PrescriptionsLoading />
  }

  if (error) {
    return <PrescriptionsError error={error} onRetry={handleRetry} />
  }

  return (
    <div className="space-y-6 relative w-full">
      <PrescriptionsHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalCount={prescriptions?.length ?? 0}
        patients={patients ?? []}
      />
      <PrescriptionsTable prescriptions={filteredPrescriptions} patients={patients ?? []} />

      <PrescriptionForm
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        mode="create"
        patients={patients ?? []}
      />
    </div>
  )
}
