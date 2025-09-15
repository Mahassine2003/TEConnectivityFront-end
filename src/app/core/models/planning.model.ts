export interface Plant {
  id: number;
  code: string;
  location: string;
}

export interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  plantId: number;
}

export interface User {
  id: number;
  teId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  accountStatus: string;
}

export interface ShiftAssignment {
  id?: number;
  userId: number;
  shiftId: number;
  comment?: string;
  user?: User;
  shift?: Shift;
}

export interface Planning {
  id: number;
  date: string;
  plantId: number;
  createdByAdminId?: number;
  plant?: Plant;
  assignments: ShiftAssignment[];
}

// Modèle pour la réponse de l'endpoint GetPlanningByPlant
// Minimal DTOs for backend communication
export interface PlanningDto {
  id: number;
  date: string;
  plantId: number;
  assignments: AssignmentDto[];
}

export interface AssignmentDto {
  id: number;
  technicianId: number;
  shiftId: number;
  comment?: string;
}

// Legacy interface for backward compatibility
export interface PlanningByPlantResponse {
  id: number;
  date: string;
  plantId: number;
  assignments: {
    id: number;
    userId: number;
    shiftId: number;
    comment?: string;
    user?: {
      id: number;
      firstName: string;
      lastName: string;
      role: string;
    };
    shift?: {
      id: number;
      name: string;
      startTime: string;
      endTime: string;
    };
  }[];
}

export interface PlanningCreateDto {
  date: string;
  plantId: number;
  assignments: {
    userId: number;
    shiftId: number;
    comment?: string;
  }[];
}

export interface PlanningResponse {
  id: number;
  date: string;
  plant: string;
  assignments: {
    firstName: string;
    lastName: string;
    role: string;
    shift: string;
    comment?: string;
    accountStatus?: string;
  }[];
}

export interface WeekPlanningResponse {
  message: string;
  weekStart: string;
  weekEnd: string;
}

export interface ActiveTechnician {
  id: number;
  teId: string;
  firstName: string;
  lastName: string;
  email: string;
  contractType?: string;
  startDate?: string;
  endDate?: string;
  supervisorId?: number;
  accountStatus: string;
}

export interface Admin {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  teId: string;
}