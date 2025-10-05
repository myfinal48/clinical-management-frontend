import { useMutation, useQuery } from "@tanstack/react-query"
import { invoiceService } from "@/services/invoiceService"
import { InvoicesCacheKeys } from "@/lib/const"
import { Invoice, InvoiceRequestData } from "@/types/invoice"
import { queryClient } from "@/providers"
import { toast } from "sonner"
import { Patient } from "@/types/patient"
import { ApiError, getErrorMessage } from "@/lib/axios"


export const useInvoices = ({ patientId }: { patientId?: Patient['id'] }) => {
  const getInvoices = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices],
    queryFn: () => invoiceService.getAll(),
    staleTime: 5 * 60 * 1000,
  })

  const getUnpaidInvoices = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, InvoicesCacheKeys.Unpaid],
    queryFn: () => invoiceService.getUnpaid(),
    staleTime: 5 * 60 * 1000,
  })

  const getPaidInvoices = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, InvoicesCacheKeys.Paid],
    queryFn: () => invoiceService.getPaid(),
    staleTime: 5 * 60 * 1000,
  })

  const getTotalPaid = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, InvoicesCacheKeys.TotalPaid],
    queryFn: () => invoiceService.getTotalPaid(),
    staleTime: 5 * 60 * 1000,
  })

  const getByPatient = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, patientId],
    queryFn: () => invoiceService.getByPatient(patientId as Patient['id']),
    enabled: !!patientId,
    staleTime: 5 * 60 * 1000,
  });

  return {
    getInvoices,
    getUnpaidInvoices,
    getPaidInvoices,
    getTotalPaid,
    getByPatient,
  }
}

export const useInvoice = ({ invoiceId }: { invoiceId?: Invoice['id'] }) => {
  const createInvoice = useMutation({
    mutationFn: ({ data }: { data: InvoiceRequestData }) =>
      invoiceService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      })
      toast.success("Succès", { description: "Facture créée avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la création de la facture")
      toast.error("", { description: message })
    },
  })

  const updateInvoice = useMutation({
    mutationFn: ({ id, data }: { id: Invoice['id'], data: InvoiceRequestData }) =>
      invoiceService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      })
      toast.success("Succès", { description: "Facture mise à jour avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la mise à jour de la facture")
      toast.error("", { description: message })
    },
  })

  const deleteInvoice = useMutation({
    mutationFn: (id: Invoice['id']) => invoiceService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      })
      toast.success("Succès", { description: "Facture supprimée avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec de la suppression de la facture")
      toast.error("", { description: message })
    },
  })

  const payInvoice = useMutation({
    mutationFn: (id: Invoice['id']) => invoiceService.pay(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      });
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Paid]
      });
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Unpaid]
      });
      toast.success("Succès", { description: "Facture payée avec succès" })
    },
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec du paiement de la facture")
      toast.error("", { description: message })
    },
  })

  const getInvoice = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, invoiceId],
    queryFn: () => invoiceService.getById(invoiceId as Invoice['id']),
    enabled: !!invoiceId,
  })

  const downloadInvoicePdf = useMutation({
    mutationFn: (id: Invoice['id']) => invoiceService.downloadPdf(id),
    onError: (error: ApiError) => {
      const message = getErrorMessage(error, "Échec du téléchargement du PDF")
      toast.error("Erreur", { description: message })
    },
  })

  return {
    getInvoice,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    payInvoice,
    downloadInvoicePdf,
  }
}

export default useInvoices; 