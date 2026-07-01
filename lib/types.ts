export type Sex = 'male' | 'female'
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
export type MemberStatus = 'active' | 'expired' | 'due'
export type PaymentMethod = 'cash'
export type PaymentType = 'new' | 'renewal'
export type Duration = 1 | 3 | 6 | 12

export interface Member {
  id: string
  name: string
  age: number
  dateOfJoining: string   // ISO date string
  address: string
  birthDate: string       // ISO date string
  sex: Sex
  bloodGroup: BloodGroup
  phone: string
  fee: number             // custom fee per person in ₹
  duration: Duration      // months
  expiryDate: string      // ISO date string (auto-calculated)
  status: MemberStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Payment {
  id: string
  memberId: string
  memberName: string
  amount: number
  method: PaymentMethod
  date: string            // ISO date string
  notes?: string
  type: PaymentType
  duration: Duration
}

export interface DailyCollection {
  date: string            // YYYY-MM-DD
  total: number
  cash: number
}

export interface GymSettings {
  gymName: string
  adminName: string
  adminPhone: string
  defaultFee: number
  defaultDuration: Duration
}
