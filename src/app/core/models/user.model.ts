export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  teId: string;
  role: string;
  accountStatus: string;
  supervisorId?: number;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  soldeDeConge?: number;
  station?: string;
  passwordHash?: string;
}

export interface UserUpdateDto {
  firstName: string;
  lastName: string;
  email: string;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  soldeDeConge?: number;
  accountStatus: string;
}

// DTO qui correspond exactement au backend pour la mise à jour
export interface UserUpdateBackendDto {
  firstName: string;
  lastName: string;
  email: string;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  soldeDeConge?: number;
  accountStatus: string;
}

// DTO qui correspond EXACTEMENT au UserCreateDto du backend
export interface UserCreateDtoBackend {
  firstName: string;
  lastName: string;
  teId: string;
  email: string;
  password: string;
  station: string;
  contractType: string;
  startDate: string;
  endDate?: string;
  soldeDeConge: number;
  accountStatus: string;
}

export interface UserCreateDto {
  firstName: string;
  lastName: string;
  teId: string;
  email: string;
  password: string;
  station?: string;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  soldeDeConge?: number;
  accountStatus: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: string;
  userId: number;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  teId: string;
  station?: string;
  role: string;
  password: string;
}

export interface AdminSelfUpdateDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  teId?: string;
  station?: string;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  soldeDeConge?: number;
  role?: string;
  password?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
} 