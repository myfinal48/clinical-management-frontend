"use client"

import { useEffect, useMemo, useState } from "react"
import type { User } from "@/types"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Eye, Edit, Trash2, MoreHorizontal } from "lucide-react"
import { UserForm } from "./UserForm"
import { DeleteUserDialog } from "./DeleteUserDialog"
import { UserDetailsDialog } from "./UserDetailsDialog"
import { PaginationControls } from "@/components/global/pagination-controls"

interface AdminUsersTableProps {
  readonly users: User[]
  readonly pageSize?: number
}

export function AdminUsersTable({ users, pageSize = 10 }: Readonly<AdminUsersTableProps>) {
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  // Pagination
  const [page, setPage] = useState(0)
  const totalPages = Math.max(1, Math.ceil(users.length / pageSize))

  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1))
  }, [users.length, pageSize, totalPages, page])

  const pagedUsers = useMemo(() => {
    const start = page * pageSize
    const end = start + pageSize
    return users.slice(start, end)
  }, [users, page, pageSize])

  const openDetails = (user: User) => {
    setSelectedUser(user)
    setShowDetails(true)
  }

  const openEdit = (user: User) => {
    setSelectedUser(user)
    setShowEdit(true)
  }

  const openDelete = (user: User) => {
    setSelectedUser(user)
    setShowDelete(true)
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "Administrateur"
      case "DOCTOR":
        return "Médecin"
      case "SECRETARY":
        return "Secrétaire"
      default:
        return role
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-red-100 text-red-800"
      case "DOCTOR":
        return "bg-blue-100 text-blue-800"
      case "SECRETARY":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Nom d&apos;utilisateur</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">Aucun utilisateur trouvé</TableCell>
            </TableRow>
          )}
          {pagedUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
              <TableCell>@{user.username}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Badge className={getRoleBadgeColor(user.role)}>{getRoleLabel(user.role)}</Badge>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openDetails(user)}>
                      <Eye className="mr-2 h-4 w-4" /> Voir
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openEdit(user)}>
                      <Edit className="mr-2 h-4 w-4" /> Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openDelete(user)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Pagination */}
      {users.length > 0 && (
        <div className="mt-4 flex items-center justify-end">
          <PaginationControls
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p: number) => setPage(Math.min(Math.max(0, p), totalPages - 1))}
          />
        </div>
      )}

      {selectedUser && (
        <UserForm open={showEdit} onOpenChange={setShowEdit} user={selectedUser} mode="edit" />
      )}
      {selectedUser && (
        <DeleteUserDialog open={showDelete} onOpenChange={setShowDelete} user={selectedUser} />
      )}
      {selectedUser && (
        <UserDetailsDialog open={showDetails} onOpenChange={setShowDetails} user={selectedUser} />
      )}
    </>
  )
}
