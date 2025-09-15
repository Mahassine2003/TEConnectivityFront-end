// Modèles pour le système de planning

export interface Plant {
  id: number;
  code: string;
  location: string;
}

export interface Shift {
  id: number;
  name: string; // 'Admin', 'Night', 'Morning', 'Afternoon'
  plantId: number;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'Technicien';
  accountStatus?: string; // Ajout de la propriété manquante
  isActive?: boolean;     // Propriété alternative
  status?: string;        // Propriété alternative
}

export interface PlanningAssignment {
  userId: number;
  shiftId: number;
  comment?: string;
}

export interface PlanningCreateDto {
  date: string; // ISO format (yyyy-MM-dd)
  plantId: number;
  assignments: PlanningAssignment[];
}

export interface PlanningCell {
  userId: number | null;
  comment?: string;
  isSelected: boolean;
}

export interface PlanningRow {
  shiftName: string;
  shiftId: number;
  cells: PlanningCell[];
}

export interface PlanningGrid {
  date: string;
  plantId: number;
  plantName: string;
  slots: number;
  rows: PlanningRow[];
}

// Types utilitaires
export type ShiftName = 'Admin' | 'Night' | 'Morning' | 'Afternoon';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface ExcelExportData {
  date: string;
  plant: string;
  slots: number;
  assignments: Array<{
    shift: string;
    slot: number;
    user: string;
    comment?: string;
  }>;
}
