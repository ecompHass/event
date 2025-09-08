// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp: string;
}

// User Types
export enum UserType {
  ADMIN = 'ADMIN',
  ORGANIZADOR = 'ORGANIZADOR',
  USUARIO = 'USUARIO'
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  userType: UserType;
  forcePasswordChange: boolean;
  passwordChangedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  phone?: string;
  userType?: UserType;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: Omit<User, 'password'>;
  token: string;
  forcePasswordChange?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForcePasswordChangeResponse {
  success: boolean;
  message: string;
  requiresPasswordChange: boolean;
}

// Magic Link Types
export interface MagicLinkRequest {
  email: string;
}

export interface MagicLinkResponse {
  success: boolean;
  message: string;
}

// Event Types
export interface Event {
  id: string;
  name: string;
  date: Date;
  location: string;
  description: string;
  organizerId: string; // Foreign key para User
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventRequest {
  name: string;
  date: string; // ISO string
  location: string;
  description: string;
}

export interface CreateEventResponse {
  success: boolean;
  message: string;
  data?: Event;
  error?: string;
  timestamp: string;
}

// Enrollment Types
export interface Enrollment {
  id: string;
  eventId: string;
  userId: string;
  status: 'confirmed';
  qrCodeHash?: string;
  ticketSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEnrollmentResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    eventId: string;
    userId: string;
    status: 'confirmed';
    createdAt: string;
  };
  error?: string;
  timestamp: string;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: ValidationError[];
  timestamp: string;
}

// Email & QR Code Types
export interface TicketEmail {
  to: string;
  subject: string;
  htmlContent: string;
  enrollmentId: string;
  eventName: string;
}

export interface QRCodeData {
  enrollmentId: string;
  eventId: string;
  userId: string;
  generatedAt: string;
  signature: string; // Para validação de autenticidade
}

// Enrollment with User Data Types
export interface EnrollmentWithUser {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'confirmed';
  checkedIn: boolean;
  enrolledAt: Date;
}

export interface GetEnrollmentsResponse {
  success: boolean;
  message: string;
  data?: {
    enrollments: EnrollmentWithUser[];
    total: number;
    page?: number;
    limit?: number;
  };
  error?: string;
  timestamp: string;
}

// Check-in Types
export interface CheckInRequest {
  qrCodeData: string;
}

export interface CheckInResponse {
  success: boolean;
  message: string;
  data?: {
    enrollmentId: string;
    userId: string;
    userName: string;
    status: 'success' | 'duplicate' | 'invalid';
    checkedInAt: string;
  };
  error?: string;
  timestamp: string;
}