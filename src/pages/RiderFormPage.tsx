import type React from 'react'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Link,
  useNavigate,
  useSearchParams,
  useParams,
} from 'react-router-dom'
import type { Rider } from '@/types/rider'

const LOCAL_STORAGE_KEY = 'riders_data'

export default function RiderFormPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const params = useParams()
  const riderIdFromQuery = searchParams.get('id') || ''
  const riderIdFromPath = (params?.id as string) || ''
  const riderId = riderIdFromQuery || riderIdFromPath
  console.log(riderId, 'riderId')
  const isEditMode = !!riderId
  console.log(isEditMode, 'isEdit')

  const [formData, setFormData] = useState({
    id: '',
    riderType: '',
    employeeCode: '',
    firstName: '',
    lastName: '',
    contactNumber: '',
    emailId: '',
    state: '',
    city: '',
    zone: '',
    address: '',
    locality: '',
    pincode: '',
    landmark: '',
    workStartTime: '06:00',
    workEndTime: '15:30',
    serviceablePincode: '',
    supervisor: '',
    experience: '',
    status: 'Active',
    employeeType: 'Company',
    nightRider: false,
  })

  // Common handler for all input field changes
  const handleInputChange = useCallback(
    (field: keyof typeof formData, value: string | boolean) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }))
    },
    [],
  )

  // Handler specifically for text inputs
  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target
      handleInputChange(id as keyof typeof formData, value)
    },
    [handleInputChange],
  )

  // Handler for select inputs
  const handleSelectChange = useCallback(
    (field: keyof typeof formData, value: string) => {
      handleInputChange(field, value)
    },
    [handleInputChange],
  )

  // Handler for checkbox
  const handleCheckboxChange = useCallback(
    (field: keyof typeof formData, checked: boolean) => {
      handleInputChange(field, checked)
    },
    [handleInputChange],
  )

  // Alternative: Single handler that can handle all input types
  const handleChange = useCallback(
    (field: keyof typeof formData, value: string | boolean) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }))
    },
    [],
  )

  // Or combine everything into one versatile handler
  const handleFieldChange = useCallback(
    (
      field: keyof typeof formData,
      value: string | boolean | React.ChangeEvent<HTMLInputElement>,
    ) => {
      if (typeof value === 'object' && 'target' in value) {
        // Handle React change event
        const { id, value: eventValue, type, checked } = value.target
        const actualField = field || (id as keyof typeof formData)
        const actualValue = type === 'checkbox' ? checked : eventValue
        setFormData((prev) => ({
          ...prev,
          [actualField]: actualValue,
        }))
      } else {
        // Handle direct value
        setFormData((prev) => ({
          ...prev,
          [field]: value,
        }))
      }
    },
    [],
  )

  // Simplified version - recommended approach
  const handleSimpleChange = (
    field: keyof typeof formData,
    value: string | boolean,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // For form inputs that need to be handled differently
  const handleInputEvent = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target
    handleSimpleChange(id as keyof typeof formData, value)
  }

  const normalizeStateValue = (value: string) => {
    const v = value.toLowerCase()
    if (v === 'delhi') return 'delhi'
    if (v === 'uttar pradesh' || v === 'up') return 'up'
    if (v === 'haryana') return 'haryana'
    return value
  }

  const normalizeZoneValue = (value: string) => {
    const v = value.toLowerCase()
    if (v === 'west delhi' || v === 'west') return 'west'
    if (v === 'east delhi' || v === 'east') return 'east'
    if (v === 'north delhi' || v === 'north') return 'north'
    if (v === 'south delhi' || v === 'south') return 'south'
    return value
  }

  // Load rider data for editing
  useEffect(() => {
    if (isEditMode) {
      const loadRiderData = () => {
        try {
          const storedData = localStorage.getItem(LOCAL_STORAGE_KEY)
          if (storedData) {
            const riders: Rider[] = JSON.parse(storedData)
            const riderToEdit = riders.find((rider) => rider.id === riderId)

            if (riderToEdit) {
              const fullName = riderToEdit.name || ''
              const [nameFirst, ...nameRest] = fullName.split(' ')
              const derivedFirstName = nameFirst || ''
              const derivedLastName = nameRest.join(' ')

              console.log(riderToEdit.state, 'state')

              // Map the rider data to form fields
              setFormData({
                id: riderToEdit.id,
                riderType: riderToEdit.riderType || '',
                employeeCode: riderToEdit.employeeCode,
                firstName: riderToEdit.firstName || derivedFirstName,
                lastName: riderToEdit.lastName || derivedLastName,
                contactNumber: riderToEdit.mobile || '',
                emailId: riderToEdit.emailId || '',
                state: normalizeStateValue(riderToEdit.state || ''),
                city: riderToEdit.city || '',
                zone: normalizeZoneValue(riderToEdit.zone || ''),
                address: riderToEdit.address || '',
                locality: riderToEdit.locality || '',
                pincode: riderToEdit.pincode || '',
                landmark: riderToEdit.landmark || '',
                workStartTime: riderToEdit.workStartTime || '06:00',
                workEndTime: riderToEdit.workEndTime || '15:30',
                serviceablePincode: riderToEdit.serviceablePincode || '',
                supervisor: riderToEdit.supervisor || '',
                experience: riderToEdit.experience || '',
                status: riderToEdit.status || 'Active',
                employeeType: riderToEdit.employeeType || 'Company',
                nightRider: riderToEdit.nightRider || false,
              })
            }
          }
        } catch (error) {
          console.error('Error loading rider data:', error)
        }
      }

      loadRiderData()
    } else {
      // Generate new ID for new rider
      setFormData((prev) => ({
        ...prev,
        id: `rider_${Date.now()}`,
        employeeCode: `EMP_${Math.floor(1000 + Math.random() * 9000)}`,
      }))
    }
  }, [isEditMode, riderId])

  console.log(formData, 'form')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const storedData = localStorage.getItem(LOCAL_STORAGE_KEY)
      let riders: Rider[] = storedData ? JSON.parse(storedData) : []

      const riderData: Rider = {
        id: formData.id,
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        employeeCode: formData.employeeCode,
        state: formData.state,
        zone: formData.zone,
        mobile: formData.contactNumber,
        riderType: formData.riderType,
        supervisor: formData.supervisor,
        status: formData.status,
        // Additional form fields
        firstName: formData.firstName,
        lastName: formData.lastName,
        contactNumber: formData.contactNumber,
        emailId: formData.emailId,
        city: formData.city,
        address: formData.address,
        locality: formData.locality,
        pincode: formData.pincode,
        landmark: formData.landmark,
        workStartTime: formData.workStartTime,
        workEndTime: formData.workEndTime,
        serviceablePincode: formData.serviceablePincode,
        experience: formData.experience,
        employeeType: formData.employeeType,
        nightRider: formData.nightRider,
      }

      if (isEditMode) {
        // Update existing rider
        riders = riders.map((rider) =>
          rider.id === riderId ? { ...rider, ...riderData } : rider,
        )
      } else {
        // Add new rider
        riders.push(riderData)
      }

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(riders))

      alert(`Rider ${isEditMode ? 'updated' : 'added'} successfully!`)
      navigate('/dashboard/rider-list')
    } catch (error) {
      console.error('Error saving rider:', error)
      alert('Error saving rider. Please try again.')
    }
  }

  const generateEmployeeCode = () => {
    const newCode = `EMP_${Math.floor(1000 + Math.random() * 9000)}`
    handleSimpleChange('employeeCode', newCode)
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/dashboard/rider-list">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">
            {isEditMode ? 'Edit Rider' : 'Rider On-Boarding Form'}
          </h1>
        </div>
        {!isEditMode && (
          <Button
            type="button"
            variant="outline"
            onClick={generateEmployeeCode}
          >
            Generate Employee Code
          </Button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg border p-6 space-y-8"
      >
        {/* Personal Information */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Personal Information</h2>

          <div className="space-y-2">
            <Label htmlFor="riderType">
              Rider Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.riderType}
              onValueChange={(value) => handleSimpleChange('riderType', value)}
              required
            >
              <SelectTrigger id="riderType">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fulltime">Full Time</SelectItem>
                <SelectItem value="parttime">Part Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="employeeCode">Employee Code</Label>
              {!isEditMode && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={generateEmployeeCode}
                  className="h-auto p-0"
                >
                  Generate
                </Button>
              )}
            </div>
            <Input
              id="employeeCode"
              value={formData.employeeCode}
              onChange={handleInputEvent}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">
                First Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={handleInputEvent}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">
                Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={handleInputEvent}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactNumber">
              Contact Number <span className="text-destructive">*</span>
              <span className="text-xs text-blue-600">
                {' '}
                (it will be used as rider login id)
              </span>
            </Label>
            <Input
              id="contactNumber"
              type="tel"
              value={formData.contactNumber}
              onChange={handleInputEvent}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emailId">Email Id</Label>
            <Input
              id="emailId"
              type="email"
              value={formData.emailId}
              onChange={handleInputEvent}
            />
          </div>
        </div>

        {/* Work Start Address */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Work Start Address</h2>

          <div className="space-y-2">
            <Label htmlFor="state">
              State <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.state}
              onValueChange={(value) => handleSimpleChange('state', value)}
              required
            >
              <SelectTrigger id="state">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="delhi">Delhi</SelectItem>
                <SelectItem value="up">Uttar Pradesh</SelectItem>
                <SelectItem value="haryana">Haryana</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">
              City <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.city}
              onValueChange={(value) => handleSimpleChange('city', value)}
              required
            >
              <SelectTrigger id="city">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newdelhi">New Delhi</SelectItem>
                <SelectItem value="noida">Noida</SelectItem>
                <SelectItem value="gurgaon">Gurgaon</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="zone">
              Zone <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.zone}
              onValueChange={(value) => handleSimpleChange('zone', value)}
              required
            >
              <SelectTrigger id="zone">
                <SelectValue placeholder="select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="west">West Delhi</SelectItem>
                <SelectItem value="east">East Delhi</SelectItem>
                <SelectItem value="north">North Delhi</SelectItem>
                <SelectItem value="south">South Delhi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={handleInputEvent}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="locality">Locality</Label>
              <Input
                id="locality"
                value={formData.locality}
                onChange={handleInputEvent}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pincode">Pin-code</Label>
              <Input
                id="pincode"
                value={formData.pincode}
                onChange={handleInputEvent}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="landmark">Landmark</Label>
            <Input
              id="landmark"
              value={formData.landmark}
              onChange={handleInputEvent}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workStartTime">Work Start Time (24 Hours)</Label>
              <Select
                value={formData.workStartTime}
                onValueChange={(value) =>
                  handleSimpleChange('workStartTime', value)
                }
              >
                <SelectTrigger id="workStartTime">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="06:00">06:00</SelectItem>
                  <SelectItem value="07:00">07:00</SelectItem>
                  <SelectItem value="08:00">08:00</SelectItem>
                  <SelectItem value="09:00">09:00</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workEndTime">Work End Time (24 Hours)</Label>
              <Select
                value={formData.workEndTime}
                onValueChange={(value) =>
                  handleSimpleChange('workEndTime', value)
                }
              >
                <SelectTrigger id="workEndTime">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15:30">15:30</SelectItem>
                  <SelectItem value="16:30">16:30</SelectItem>
                  <SelectItem value="17:30">17:30</SelectItem>
                  <SelectItem value="18:30">18:30</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceablePincode">Serviceable Pincode</Label>
            <Input
              id="serviceablePincode"
              value={formData.serviceablePincode}
              onChange={handleInputEvent}
              placeholder="e.g., 110001,110002,110003"
            />
          </div>
        </div>

        {/* Other Information */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Other Information</h2>

          <div className="space-y-2">
            <Label htmlFor="supervisor">
              Supervisor <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.supervisor}
              onValueChange={(value) =>
                handleSimpleChange('supervisor', value)
              }
              required
            >
              <SelectTrigger id="supervisor">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sup1">Supervisor 1</SelectItem>
                <SelectItem value="sup2">Supervisor 2</SelectItem>
                <SelectItem value="sup3">Supervisor 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Experience (in years)</Label>
            <Input
              id="experience"
              type="number"
              min="0"
              max="50"
              value={formData.experience}
              onChange={handleInputEvent}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => handleSimpleChange('status', value)}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Choose Employee Type</Label>
            <RadioGroup
              value={formData.employeeType}
              onValueChange={(value) =>
                handleSimpleChange('employeeType', value)
              }
            >
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Company" id="company" />
                  <Label htmlFor="company" className="font-normal">
                    Company
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Client" id="client" />
                  <Label htmlFor="client" className="font-normal">
                    Client
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Vendor" id="vendor" />
                  <Label htmlFor="vendor" className="font-normal">
                    Vendor
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          <div className="flex items-start space-x-2">
            <Checkbox
              id="nightRider"
              checked={formData.nightRider}
              onCheckedChange={(checked) =>
                handleSimpleChange('nightRider', checked === true)
              }
            />
            <div>
              <Label htmlFor="nightRider" className="font-normal">
                Night Rider
              </Label>
              <p className="text-xs text-blue-600">
                (Night Rider doesn't need to check-in on day change)
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            {isEditMode ? 'Update Rider' : 'Submit'}
          </Button>
          <Link to="/dashboard/rider-list" className="flex-1">
            <Button type="button" variant="outline" className="w-full">
              Cancel
            </Button>
          </Link>
        </div>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        © 2025 @ copyright
      </p>
    </div>
  )
}
