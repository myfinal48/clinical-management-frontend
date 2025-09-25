import { useMutation, useQuery } from "@tanstack/react-query"
import { invoiceService } from "@/services/invoiceService"
import { InvoicesCacheKeys } from "@/lib/const"
import { Invoice, InvoiceRequestData } from "@/types/invoice"
import { queryClient } from "@/providers"
import { toast } from "sonner"
import { ApiError } from "@/types"
import { Patient } from "@/types/patient"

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
    },
    onError: (error: ApiError) => {
      toast.error("Erreur", {
        description: error.response?.data?.message ?? "Impossible de créer la facture",
      })
    },
  })

  const updateInvoice = useMutation({
    mutationFn: ({ id, data }: { id: Invoice['id'], data: InvoiceRequestData }) =>
      invoiceService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      })
    },
    onError: (error: ApiError) => {
      toast.error("Erreur", {
        description: error.response?.data?.message ?? "Impossible de mettre à jour la facture",
      })
    },
  })

  const deleteInvoice = useMutation({
    mutationFn: (id: Invoice['id']) => invoiceService.delete(id),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [InvoicesCacheKeys.Invoices],
      }),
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
    }
  })

  const getInvoice = useQuery({
    queryKey: [InvoicesCacheKeys.Invoices, invoiceId],
    queryFn: () => invoiceService.getById(invoiceId as Invoice['id']),
    enabled: !!invoiceId,
  })

  const downloadInvoicePdf = useMutation({
    mutationFn: (id: Invoice['id']) => invoiceService.downloadPdf(id),
    onError: (error: ApiError) => {
      toast.error("Erreur", {
        description: error.response?.data?.message ?? "Impossible de télécharger le PDF",
      })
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