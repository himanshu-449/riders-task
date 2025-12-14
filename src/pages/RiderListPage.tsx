import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Download, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Link, useNavigate } from 'react-router-dom'
import type { Filters, Rider } from '@/types/rider'

const ITEMS_PER_PAGE = 10
const LOCAL_STORAGE_KEY = 'riders_data'

export default function RiderListPage() {
  const navigate = useNavigate()
  const [riders, setRiders] = useState<Rider[]>([])
  const [filteredRiders, setFilteredRiders] = useState<Rider[]>([])
  const [displayedRiders, setDisplayedRiders] = useState<Rider[]>([])
  const initialFilters: Filters = {
    riderName: '',
    state: '',
    zone: '',
    supervisor: '',
    riderType: '',
    status: 'all',
  }
  const [filters, setFilters] = useState<Filters>(initialFilters)
  const [pendingFilters, setPendingFilters] =
    useState<Filters>(initialFilters)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [totalCount, setTotalCount] = useState(0)

  const loadingRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const loadRiders = () => {
      try {
        const storedData = localStorage.getItem(LOCAL_STORAGE_KEY)
        if (storedData) {
          const parsedRiders: Rider[] = JSON.parse(storedData)
          setRiders(parsedRiders)
          setFilteredRiders(parsedRiders)
          setTotalCount(parsedRiders.length)
          setDisplayedRiders(parsedRiders.slice(0, ITEMS_PER_PAGE))
          setHasMore(parsedRiders.length > ITEMS_PER_PAGE)
        } else {
          const initialRiders: Rider[] = []
          setRiders([])
          setFilteredRiders(initialRiders)
          setTotalCount(initialRiders.length)
          setDisplayedRiders(initialRiders.slice(0, ITEMS_PER_PAGE))
          setHasMore(initialRiders.length > ITEMS_PER_PAGE)
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialRiders))
        }
      } catch (error) {
        console.error('Error loading riders from localStorage:', error)
      }
    }

    loadRiders()
  }, [])

  const uniqueStates = Array.from(new Set(riders.map((r) => r.state))).filter(
    Boolean,
  ) as string[]
  const uniqueZones = Array.from(new Set(riders.map((r) => r.zone))).filter(
    Boolean,
  ) as string[]

  useEffect(() => {
    const applyFilters = () => {
      let result = [...riders]

      if (filters.riderName && filters.riderName !== 'all') {
        result = result.filter(
          (rider) => rider.employeeCode === filters.riderName,
        )
      }

      if (filters.state && filters.state !== 'all') {
        result = result.filter(
          (rider) =>
            rider.state.toLowerCase() === filters.state.toLowerCase(),
        )
      }

      if (filters.zone && filters.zone !== 'all') {
        result = result.filter(
          (rider) => rider.zone.toLowerCase() === filters.zone.toLowerCase(),
        )
      }

      if (filters.supervisor && filters.supervisor !== 'all') {
        result = result.filter(
          (rider) => rider.supervisor === filters.supervisor,
        )
      }

      if (filters.riderType && filters.riderType !== 'all') {
        result = result.filter(
          (rider) => rider.riderType === filters.riderType,
        )
      }

      if (filters.status && filters.status !== 'all') {
        result = result.filter((rider) => rider.status === filters.status)
      }

      setFilteredRiders(result)
      setTotalCount(result.length)
      setPage(1)
      setHasMore(result.length > ITEMS_PER_PAGE)
      setDisplayedRiders(result.slice(0, ITEMS_PER_PAGE))
    }

    applyFilters()
  }, [filters, riders])

  useEffect(() => {
    const loadMoreRiders = () => {
      if (loading || !hasMore || filteredRiders.length === 0) return

      setLoading(true)

      setTimeout(() => {
        const startIndex = 0
        const endIndex = page * ITEMS_PER_PAGE

        const newRiders = filteredRiders.slice(startIndex, endIndex)
        setDisplayedRiders(newRiders)

        setHasMore(endIndex < filteredRiders.length)
        setLoading(false)
      }, 500)
    }

    loadMoreRiders()
  }, [page, filteredRiders])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((prev) => prev + 1)
        }
      },
      { threshold: 1.0 },
    )

    if (loadingRef.current) {
      observer.observe(loadingRef.current)
    }

    return () => {
      if (loadingRef.current) {
        observer.unobserve(loadingRef.current)
      }
    }
  }, [hasMore, loading])

  const handleClear = () => {
    setFilters(initialFilters)
    setPendingFilters(initialFilters)
  }



  const handleEdit = (riderId: string) => {
    navigate(`/dashboard/rider-form?id=${riderId}`)
  }

  const handleDelete = (riderId: string) => {
    if (window.confirm('Are you sure you want to delete this rider?')) {
      const updatedRiders = riders.filter((rider) => rider.id !== riderId)
      setRiders(updatedRiders)
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedRiders))
    }
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(filteredRiders, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'riders-export.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Rider List</h1>
      </div>

      <div className="bg-white rounded-lg border p-6">
        <p className="mb-6 text-sm font-medium">
          Total Riders Count: <span className="font-bold">{totalCount}</span>
        </p>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="riderName">Rider Name/Code</Label>
            <Select
              value={pendingFilters.riderName}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, riderName: value })
              }
            >
              <SelectTrigger id="riderName">
                <SelectValue placeholder="Select rider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Riders</SelectItem>
                {riders.map((rider) => (
                  <SelectItem key={rider.id} value={rider.employeeCode}>
                    {rider.name} ({rider.employeeCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Select
              value={pendingFilters.state}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, state: value })
              }
            >
              <SelectTrigger id="state">
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All States</SelectItem>
                {uniqueStates.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="zone">Zone</Label>
            <Select
              value={pendingFilters.zone}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, zone: value })
              }
            >
              <SelectTrigger id="zone">
                <SelectValue placeholder="Select zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                {uniqueZones.map((zone) => (
                  <SelectItem key={zone} value={zone}>
                    {zone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supervisor">Supervisor</Label>
            <Select
              value={pendingFilters.supervisor}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, supervisor: value })
              }
            >
              <SelectTrigger id="supervisor">
                <SelectValue placeholder="Select supervisor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Supervisors</SelectItem>
                <SelectItem value="sup1">Supervisor 1</SelectItem>
                <SelectItem value="sup2">Supervisor 2</SelectItem>
                <SelectItem value="sup3">Supervisor 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="riderType">Rider Type</Label>
            <Select
              value={pendingFilters.riderType}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, riderType: value })
              }
            >
              <SelectTrigger id="riderType">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="fulltime">Full Time</SelectItem>
                <SelectItem value="parttime">Part Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={pendingFilters.status}
              onValueChange={(value) =>
                setPendingFilters({ ...pendingFilters, status: value })
              }
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            className="ml-auto bg-transparent"
            onClick={handleExport}
          >
            <Download className="h-5 w-5 text-green-600" />
          </Button>
    
        </div>

        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Employee Code</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedRiders.map((rider) => (
                <TableRow key={rider.id}>
                  <TableCell>{rider.name}</TableCell>
                  <TableCell>{rider.employeeCode}</TableCell>
                  <TableCell>{rider.state}</TableCell>
                  <TableCell>{rider.zone}</TableCell>
                  <TableCell>{rider.mobile}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        rider.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {rider.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(rider.id)}
                      >
                        <Edit className="h-4 w-4 text-blue-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(rider.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {hasMore && (
            <div ref={loadingRef} className="p-4 text-center">
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Scroll down to load more...
                </p>
              )}
            </div>
          )}

          {!hasMore && displayedRiders.length > 0 && (
            <div className="p-4 text-center text-sm text-gray-500">
              No more riders to load
            </div>
          )}

          {displayedRiders.length === 0 && !loading && (
            <div className="p-8 text-center text-gray-500">
              No riders found
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
