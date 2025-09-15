export interface LeaveRequest {
  id: number;
  technicianId: number;
  startDate: string;
  endDate?: string; // Calculé par le backend
  duration: number;
  leaveType: string;
  userComment?: string; // Renommé de 'reason'
  status: 'Pending' | 'Approved' | 'Rejected';
  supervisorComment?: string; // Renommé de 'supervisorComment'
  submittedAt: string; // Renommé de 'createdAt'
}

export interface CreateLeaveRequestRequest {
  startDate: string; // Format ISO string (YYYY-MM-DD) - sera converti en DateTime par le backend
  duration: number; // Plus besoin d'endDate, calculé par le backend
  leaveType: string;
  userComment?: string; // Renommé de 'reason'
}

export interface UpdateLeaveRequestRequest {
  status: 'Approved' | 'Rejected';
  comment: string; // Commentaire du superviseur
}

export interface LeaveRequestFilter {
  userId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}

// Nouvelle interface pour la réponse du backend
export interface LeaveRequestResponse {
  id: number;
  startDate: string;
  end: string; // Calculé par le backend
  duration: number;
  leaveType: string;
  status: string;
  supervisorComment?: string;
  userComment?: string;
  submittedAt: string;
  technician?: string; // Nom du technicien pour les admins
}

// Interface pour le solde de congés
export interface LeaveBalance {
  remaining: number;
  taken: number;
  year: number;
} 