'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Car,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import type { Vehicle } from '@/data/inventory'
import { fetchAdminVehicles } from '@/lib/admin/vehicles-store'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import GlassBadge from '@/components/admin/ui/GlassBadge'
import DataTable, { TableHead, TableHeadCell, TableBody, TableRow, TableCell } from '@/components/admin/ui/DataTable'

type VehicleListItem = Pick<Vehicle, 'id' | 'year' | 'make' | 'model' | 'price' | 'condition' | 'fuel' | 'mileage' | 'isFeatured'> & {
  status?: string
  images: string[]
}

export default function VehiclesListPage() {
  const [vehicles, setVehicles] = useState<VehicleListItem[]>([])
  const [filteredVehicles, setFilteredVehicles] = useState<VehicleListItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadVehicles()
  }, [])

  useEffect(() => {
    filterVehicles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, statusFilter, vehicles])

  async function loadVehicles() {
    const data = await fetchAdminVehicles()
    setVehicles(data.map(v => ({
      id: v.id,
      year: v.year,
      make: v.make,
      model: v.model,
      price: v.price,
      condition: v.condition,
      fuel: v.fuel as VehicleListItem['fuel'],
      mileage: v.mileage,
      isFeatured: v.isFeatured,
      status: v.status,
      images: v.images || [],
    })))
    setIsLoading(false)
  }

  function filterVehicles() {
    let filtered = [...vehicles]
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(v =>
        v.make.toLowerCase().includes(query) ||
        v.model.toLowerCase().includes(query) ||
        `${v.year}`.includes(query)
      )
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter(v => v.status === statusFilter)
    }
    setFilteredVehicles(filtered)
    setCurrentPage(1)
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this vehicle?')) return
    if (isSupabaseConfigured()) {
      const client = getSupabaseClient()
      if (client) {
        await client.from('vehicles').delete().eq('id', id)
        loadVehicles()
        return
      }
    }
    setVehicles(prev => prev.filter(v => v.id !== id))
  }

  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage)
  const paginatedVehicles = filteredVehicles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-sm text-muted-foreground">Loading vehicles...</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Vehicles"
        subtitle={`Manage your vehicle inventory (${vehicles.length} total)`}
        actions={
          <Link
            href="/admin/vehicles/new"
            className="glass-btn glass-btn-primary h-9 px-4 text-[13px] gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Vehicle
          </Link>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            placeholder="Search by make, model, or year..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="glass-select"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="reserved">Reserved</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <DataTable>
        <table className="w-full">
          <TableHead>
            <tr>
              <TableHeadCell>Vehicle</TableHeadCell>
              <TableHeadCell>Price</TableHeadCell>
              <TableHeadCell className="hidden md:table-cell">Mileage</TableHeadCell>
              <TableHeadCell className="hidden lg:table-cell">Fuel</TableHeadCell>
              <TableHeadCell>Status</TableHeadCell>
              <TableHeadCell className="text-right">Actions</TableHeadCell>
            </tr>
          </TableHead>
          <TableBody>
            {paginatedVehicles.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-sm text-muted-foreground">
                  {searchQuery || statusFilter !== 'all'
                    ? 'No vehicles match your filters'
                    : 'No vehicles yet. Add your first vehicle!'}
                </td>
              </tr>
            ) : (
              paginatedVehicles.map((vehicle) => (
                <TableRow key={vehicle.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/[0.04] overflow-hidden flex-shrink-0">
                        {vehicle.images?.[0] ? (
                          <img
                            src={vehicle.images[0]}
                            alt={`${vehicle.make} ${vehicle.model}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Car className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-foreground">
                          {vehicle.year} {vehicle.make} {vehicle.model}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {vehicle.condition === 'new' && (
                            <GlassBadge variant="success">NEW</GlassBadge>
                          )}
                          {vehicle.isFeatured && (
                            <GlassBadge variant="accent">Featured</GlassBadge>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-foreground">
                      €{vehicle.price.toLocaleString()}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-muted-foreground">
                      {vehicle.mileage.toLocaleString()} km
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <GlassBadge
                      variant={
                        vehicle.fuel === 'Electric' ? 'success'
                        : vehicle.fuel === 'Hybrid' ? 'info'
                        : 'neutral'
                      }
                    >
                      {vehicle.fuel}
                    </GlassBadge>
                  </TableCell>
                  <TableCell>
                    <GlassBadge
                      variant={
                        vehicle.status === 'active' ? 'success'
                        : vehicle.status === 'sold' ? 'neutral'
                        : vehicle.status === 'reserved' ? 'info'
                        : 'warning'
                      }
                    >
                      {vehicle.status || 'active'}
                    </GlassBadge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      <Link
                        href={`/vehicles/${vehicle.id}`}
                        target="_blank"
                        className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors"
                        title="View on site"
                      >
                        <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                      </Link>
                      <Link
                        href={`/admin/vehicles/${vehicle.id}`}
                        className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
                      </Link>
                      <button
                        onClick={() => handleDelete(vehicle.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.06]">
            <div className="text-xs text-muted-foreground">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredVehicles.length)} of {filteredVehicles.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="glass-btn h-8 w-8 !p-0 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-muted-foreground">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="glass-btn h-8 w-8 !p-0 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </DataTable>
    </div>
  )
}
