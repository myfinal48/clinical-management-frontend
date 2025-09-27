"use client"

import { useState, useMemo } from "react"
import { useUsers } from "@/hooks/useUsers"
import { AdminUsersError, AdminUsersHeader, AdminUsersLoading } from "@/components/modules/dashboard/admin/users"
import { AdminUsersTable } from "@/components/modules/dashboard/admin/users/AdminUsersTable"

export function AdminUsers() {
  const [searchQuery, setSearchQuery] = useState("")
  
  const { getUsers } = useUsers()

  const users = getUsers.data
  const isLoading = getUsers.isLoading
  const error = getUsers.error

  const filteredUsers = useMemo(() => {
    if (!users) return []

    if (!searchQuery.trim()) return users

    const query = searchQuery.toLowerCase()
    return users.filter(
      (user) =>
        user.firstName.toLowerCase().includes(query) ||
        user.lastName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query),
    )
  }, [users, searchQuery])

  const handleRetry = () => {
    getUsers.refetch()
  }

  if (isLoading) {
    return <AdminUsersLoading />
  }

  if (error) {
    return <AdminUsersError error={error} onRetry={handleRetry} />
  }

  return (
    <div className="space-y-6 relative">
      <AdminUsersHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalCount={users?.length ?? 0}
      />
      <AdminUsersTable users={filteredUsers} />
    </div>
  )
}