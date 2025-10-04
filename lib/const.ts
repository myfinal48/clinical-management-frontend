// const file to export query-key

export const UsersCacheKeys = Object.freeze({
  Users: 'users',
  List: 'list',
  Detail: 'detail',
  Staff: 'staff'
})

export const PatientsCacheKeys = Object.freeze({
  Patients: 'patients'
})

export const InvoicesCacheKeys = Object.freeze({
  Invoices: 'invoices',
  Paid: 'paid',
  Unpaid: 'unpaid',
  TotalPaid: 'totalPaid',
})

export const PrescriptionsCacheKeys = Object.freeze({
    Prescriptions: 'prescriptions',
    ByDoctor: 'by-doctor',
    Detail: 'detail'
})

export const HospitalCacheKeys = Object.freeze({
    Hospital: 'hospital'
})

export const NotificationsCacheKeys = Object.freeze({
    Notifications: 'notifications',
    Status: 'status',
    UnreadCount: 'unread-count'
})

export const AppointmentsCacheKeys = Object.freeze({
    Appointments: 'appointments',
    Filtered: 'filtered',
    ByDoctor: 'by-doctor',
    Detail: 'detail',
    Conflict: 'conflict',
    Alternatives: 'alternatives',
    Today: 'today',
    Count: 'count'
})