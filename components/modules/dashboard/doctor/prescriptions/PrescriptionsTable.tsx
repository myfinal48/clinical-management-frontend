"use client"

import { useEffect, useMemo, useState } from "react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Eye, Edit, Trash2, MoreHorizontal, Download } from "lucide-react"
import type { Prescription, Patient } from "@/types/prescription"
import { PrescriptionForm, DeletePrescriptionDialog, PrescriptionDetailsDialog } from "@/components/modules/dashboard/doctor/prescriptions"
import { useGeneratePrescriptionPdf } from "@/hooks/usePrescriptions"
import { PaginationControls } from "@/components/global"

interface PrescriptionsTableProps {
  readonly prescriptions: Prescription[]
  readonly patients?: Patient[]
  readonly pageSize?: number
}

export function PrescriptionsTable({ prescriptions, patients = [], pageSize = 10 }: Readonly<PrescriptionsTableProps>) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const selectedPrescription = selectedId ? prescriptions.find(p => p.id === selectedId) || null : null

  useEffect(() => {
    if (!showDetails && !showEdit && !showDelete) {
      setSelectedId(null)
    }
  }, [showDetails, showEdit, showDelete])

  const generatePdf = useGeneratePrescriptionPdf()

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getGenderBadgeColor = (gender: string) => {
    return gender === "MALE" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
  }

  const openDetails = (p: Prescription) => {
    setSelectedId(p.id)
    setShowDetails(true)
  }

  const openEdit = (p: Prescription) => {
    setSelectedId(p.id)
    setShowEdit(true)
  }

  const openDelete = (p: Prescription) => {
    setSelectedId(p.id)
    setShowDelete(true)
  }

  const handleGeneratePdf = (p: Prescription) => {
    generatePdf.mutate(p.id)
  }

  const [page, setPage] = useState(0)
  const totalPages = Math.max(1, Math.ceil(prescriptions.length / pageSize))

  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1))
  }, [prescriptions.length, pageSize, totalPages, page])

  const pagedPrescriptions = useMemo(() => {
    const start = page * pageSize
    const end = start + pageSize
    return prescriptions.slice(start, end)
  }, [prescriptions, page, pageSize])

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Sexe</TableHead>
            <TableHead>Médecin</TableHead>
            <TableHead>Diagnostic</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prescriptions.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">Aucune prescription trouvée</TableCell>
            </TableRow>
          )}
          {pagedPrescriptions.map((p) => (
            <TableRow key={p.id} className="cursor-pointer" onClick={() => openDetails(p)}>
              <TableCell>{formatDate(p.createdAt)}</TableCell>
              <TableCell>{p.patientFirstName} {p.patientLastName}</TableCell>
              <TableCell>
                <Badge className={getGenderBadgeColor(p.patientGender)}>
                  {p.patientGender === "MALE" ? "Homme" : "Femme"}
                </Badge>
              </TableCell>
              <TableCell>Dr. {p.medecinFirstName} {p.medecinLastName}</TableCell>
              <TableCell className="max-w-[280px] truncate" title={p.diagnostic}>{p.diagnostic}</TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openDetails(p)}>
                      <Eye className="mr-2 h-4 w-4" /> Voir
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openEdit(p)}>
                      <Edit className="mr-2 h-4 w-4" /> Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleGeneratePdf(p)} disabled={generatePdf.isPending}>
                      <Download className="mr-2 h-4 w-4" /> {generatePdf.isPending ? "Génération..." : "PDF"}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDelete(p)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {prescriptions.length > 0 && (
        <div className="mt-4 flex items-center justify-end">
          <PaginationControls
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p: number) => setPage(Math.min(Math.max(0, p), totalPages - 1))}
          />
        </div>
      )}

      {selectedPrescription && (
        <PrescriptionForm
          open={showEdit}
          onOpenChange={setShowEdit}
          prescription={selectedPrescription}
          mode="edit"
          patients={patients}
        />
      )}

      {selectedPrescription && (
        <DeletePrescriptionDialog
          open={showDelete}
          onOpenChange={setShowDelete}
          prescription={selectedPrescription}
        />
      )}

      {selectedPrescription && (
        <PrescriptionDetailsDialog
          open={showDetails}
          onOpenChange={setShowDetails}
          prescription={selectedPrescription}
        />
      )}
    </>
  )
}
