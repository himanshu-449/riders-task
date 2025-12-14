export interface Rider {
  id: string
  name: string
  employeeCode: string
  state: string
  zone: string
  mobile: string
  riderType: string
  supervisor: string
  status: string
  firstName?: string
  lastName?: string
  contactNumber?: string
  emailId?: string
  city?: string
  address?: string
  locality?: string
  pincode?: string
  landmark?: string
  workStartTime?: string
  workEndTime?: string
  serviceablePincode?: string
  experience?: string
  employeeType?: string
  nightRider?: boolean
}

export interface Filters {
  riderName: string
  state: string
  zone: string
  supervisor: string
  riderType: string
  status: string
}
