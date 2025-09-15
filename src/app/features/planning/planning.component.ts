import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PlanningService } from '../../core/services/planning.service';
import { AuthService } from '../../core/services/auth.service';
import { Planning, PlanningCreateDto, PlanningResponse, WeekPlanningResponse, Plant, Shift, ActiveTechnician, Admin } from '../../core/models/planning.model';
import { UnifiedNavbarComponent } from '../../core/components/unified-navbar.component';
import { User } from '../../core/models/user.model';
import { interval, Subscription } from 'rxjs';
import { switchMap, catchError, tap } from 'rxjs/operators';





@Component({
  selector: 'app-planning',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, UnifiedNavbarComponent],
  templateUrl: './planning.component.html',
  styleUrls: ['./planning.component.scss']
})
export class PlanningComponent implements OnInit, OnDestroy {
  // Données principales
  plannings: any[] = [];
  currentPlantPlannings: any = null;
  plants: Plant[] = [];
  shifts: Shift[] = [];
  technicians: ActiveTechnician[] = [];
  admins: Admin[] = [];
  currentUser: User | null = null;

  // Auto-refresh properties
  private refreshSubscription?: Subscription;
  private isRefreshing = false;
  private refreshInterval = 60000; // 60 seconds (réduit la fréquence)
  private lastRefreshTime = new Date();
  private lastDataHash = ''; // Pour détecter les changements
  
  // Loading states
  isLoadingPlants = false;
  isLoadingShifts = false;
  isLoadingTechnicians = false;
  isLoadingAdmins = false;
  isLoadingPlannings = false;

  // État de chargement
  loading = false;
  error = '';
  success = '';
  
  // Navigation par mois
  currentMonthStart: Date = new Date();
  selectedPlant: Plant | null = null;
  selectedPlantId: string = '';
  monthLabel: string = '';
  today: Date = new Date();
  
  // Week start configuration
  selectedWeekStart: string = 'auto'; // 'auto', 'Monday', 'Saturday', etc.
  
  // Formulaires
  createWeekForm: FormGroup;
  editDayForm: FormGroup;
  updateWeekForm: FormGroup;
  createWeeklyPlanningForm: FormGroup;
  exportPlanningForm: FormGroup;
  
  // États des modals
  showCreateWeekModal = false;
  showEditDayModal = false;
  showUpdateWeekModal = false;
  showCreateWeeklyPlanningModal = false;
  showExportPlanningModal = false;
  showAccountModal = false;
  connectionError = false;
  editingDay: PlanningResponse | null = null;
  availableShifts: Shift[] = [];
  
  // États du formulaire de création
  currentStep = 1;
  
  // Math utility for template
  Math = Math;

  // Method to determine the week start day based on the plant
  getWeekStartDay(plantLocation: string): number {
    // TFZ starts the week on Saturday (6), others on Monday (1)
    return plantLocation === 'TFZ' ? 6 : 1; // 0=Sunday, 1=Monday, ..., 6=Saturday
  }

  // Utility method to calculate the start of week based on the plant
  getStartOfWeek(date: Date, plantLocation: string): Date {
    const weekStartDay = this.getWeekStartDay(plantLocation);
    const dayOfWeek = date.getDay();
    const diff = dayOfWeek - weekStartDay;
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);
    return startOfWeek;
  }

  // Utility method to calculate the start of week for a specific day
  getStartOfWeekForDay(date: Date, weekStartDay: number): Date {
    const dayOfWeek = date.getDay();
    const diff = dayOfWeek - weekStartDay;
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);
    return startOfWeek;
  }

  // Method to get the name of the week start day
  getWeekStartDayName(plantLocation: string): string {
    const weekStartDay = this.getWeekStartDay(plantLocation);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return dayNames[weekStartDay];
  }

  // Method to convert a day name to a number
  getWeekStartDayFromString(dayName: string): number {
    const dayMap: { [key: string]: number } = {
      'Sunday': 0,
      'Monday': 1,
      'Tuesday': 2,
      'Wednesday': 3,
      'Thursday': 4,
      'Friday': 5,
      'Saturday': 6
    };
    return dayMap[dayName] || 1; // Default to Monday
  }

  constructor(
    private planningService: PlanningService,
    private authService: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.createWeekForm = this.fb.group({
      plantId: ['', Validators.required],
      date: ['', Validators.required],
      assignments: this.fb.array([])
    });

    this.editDayForm = this.fb.group({
      plantId: ['', Validators.required],
      date: ['', Validators.required],
      adminUserIds: [[]],
      adminComment: [''],
      morningUserIds: [[]],
      morningComment: [''],
      afternoonUserIds: [[]],
      afternoonComment: [''],
      nightUserIds: [[]],
      nightComment: ['']
    });

    this.updateWeekForm = this.fb.group({
      adminUserId: [''],
      adminComment: [''],
      morningUserId: [''],
      morningComment: [''],
      afternoonUserId: [''],
      afternoonComment: [''],
      nightUserId: [''],
      nightComment: ['']
    });

    this.createWeeklyPlanningForm = this.fb.group({
      plantId: ['', Validators.required],
      month: ['', Validators.required],
      year: ['', Validators.required],
      weekStart: ['auto'], // 'auto', 'Monday', 'Saturday'
      adminUserIds: [[]],
      adminComment: [''],
      morningUserIds: [[]],
      morningComment: [''],
      afternoonUserIds: [[]],
      afternoonComment: [''],
      nightUserIds: [[]],
      nightComment: ['']
    });

    this.exportPlanningForm = this.fb.group({
      plantId: ['', Validators.required],
      month: ['', Validators.required],
      year: ['', Validators.required],
      weekNumber: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.initializeMonth();
    this.updateMonthLabel();
    this.loadCurrentUser();
    // Load data only if no connection error
    if (!this.connectionError) {
    this.loadPlants();
    this.loadTechnicians();
    this.loadAdmins();
    }
    
    // Don't load planning automatically - wait for plant selection
    
    // Disabled automatic refresh - only after modifications
    // this.startAutoRefresh();
  }

  initializeMonth(): void {
    // Start with current month
    const today = new Date();
    this.currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  }


  loadUsersAndShifts(): Promise<void> {
    return new Promise((resolve) => {
      console.log('Loading users and shifts...');
      // Load technicians
      this.planningService.getActiveTechnicians().subscribe({
        next: (technicians) => {
          console.log('Technicians loaded:', technicians);
          this.technicians = technicians;
          // Load admins
          this.planningService.getAllAdmins().subscribe({
            next: (admins: any) => {
              console.log('Admins loaded:', admins);
              this.admins = admins;
              // Load shifts
              this.loadShifts();
              console.log('All users and shifts loaded');
              resolve();
            },
            error: (error: any) => {
              console.error('Error loading admins:', error);
              resolve();
            }
          });
        },
        error: (error) => {
          console.error('Error loading technicians:', error);
          resolve();
        }
      });
    });
  }

  loadPlantPlanningsForMonth(plantId?: number, month?: Date, silent: boolean = false): void {
    const targetPlantId = plantId || this.selectedPlantId;
    const targetMonth = month || this.currentMonthStart;
    
    if (!targetPlantId) {
      this.plannings = [];
      this.currentPlantPlannings = null;
      return;
    }

    // Create a hash to detect changes
    const dataHash = `${targetPlantId}-${targetMonth.getTime()}`;
    if (silent && dataHash === this.lastDataHash) {
      return; // No change, don't reload
    }

    if (!silent) {
      this.loading = true;
      this.isLoadingPlannings = true;
    }
    this.error = '';
    
    const plantIdNum = typeof targetPlantId === 'number' ? targetPlantId : parseInt(targetPlantId);
    
    // Validation supplémentaire
    if (isNaN(plantIdNum) || plantIdNum <= 0) {
      console.error('Invalid plant ID:', targetPlantId);
      this.loading = false;
      this.isLoadingPlannings = false;
      if (!silent) {
        this.error = 'Invalid plant ID';
      }
      return;
    }
    
    this.planningService.getPlantPlanningsForMonth(plantIdNum, targetMonth).subscribe({
      next: (response: any) => {
        try {
          // Check if data has really changed
          const newDataHash = JSON.stringify(response);
          if (silent && newDataHash === this.lastDataHash) {
            return; // No real change
          }

          this.currentPlantPlannings = response;
          // Adapt to the new backend response structure
          this.plannings = response?.Plannings || response?.plannings || [];
          this.loading = false;
          this.isLoadingPlannings = false;
          this.updateMonthLabel();
          this.lastDataHash = dataHash;
          
          if (!silent) {
            this.cdr.detectChanges();
          }
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
          this.loading = false;
          this.isLoadingPlannings = false;
          if (!silent) {
            this.error = 'Error processing received data';
          }
        }
      },
      error: (error) => {
        console.error('Error loading plant plannings:', error);
        this.loading = false;
        this.isLoadingPlannings = false;
        
        if (!silent) {
          this.error = this.getErrorMessage(error);
        }
      }
    });
  }


  loadCurrentMonthPlanning(): void {
    if (!this.selectedPlantId) {
      return;
    }

    this.loading = true;
    const plantId = parseInt(this.selectedPlantId);
    
    // Calculate month start and end dates
    const monthStart = new Date(this.currentMonthStart);
    const monthEnd = new Date(this.currentMonthStart.getFullYear(), this.currentMonthStart.getMonth() + 1, 0);
    
    // Clear existing plannings first
    this.plannings = [];
    
    // Ensure we have users and shifts loaded first
    if (this.technicians.length === 0 || this.admins.length === 0 || this.shifts.length === 0) {
      this.loadShiftsForPlantAndThenPlanning();
      return;
    }
    
    
    this.planningService.getPlannings(plantId, this.currentMonthStart, monthEnd).subscribe({
      next: (plannings: any[]) => {
        if (!plannings || plannings.length === 0) {
          this.plannings = [];
          this.loading = false;
          return;
        }
        
        // Create a map of existing plannings by date
        const planningMap = new Map<string, any>();
        plannings.forEach(planning => {
          const dateStr = planning.date.split('T')[0];
          planningMap.set(dateStr, planning);
        });
        
        // Generate all days of the month
        const daysInMonth = new Date(this.currentMonthStart.getFullYear(), this.currentMonthStart.getMonth() + 1, 0).getDate();
        this.plannings = [];
        
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(this.currentMonthStart.getFullYear(), this.currentMonthStart.getMonth(), day);
          const dateStr = date.toISOString().split('T')[0];
          const existingPlanning = planningMap.get(dateStr);
          
          if (existingPlanning) {
            this.plannings.push({
              id: existingPlanning.id,
              date: existingPlanning.date,
              plant: this.selectedPlant!.location,
              assignments: existingPlanning.assignments.map((assignment: any, index: number) => {
                // Find user details
                const user = this.technicians.find(t => t.id === assignment.technicianId) || 
                           this.admins.find(a => a.id === assignment.technicianId);
                
                // Use real shift assignment from database
                let shiftName = 'Unknown';
                
                // First, try to find the real shift from database
                const shift = this.shifts.find(s => s.id === assignment.shiftId);
                if (shift) {
                  shiftName = shift.name;
                } else {
                  // If no real shift found, use fallback logic
                  if (user && (user as any).role === 'Admin') {
                    shiftName = 'Admin';
                  } else {
                    // For technicians without real shift, show "No Shift Assigned"
                    shiftName = 'No Shift Assigned';
                  }
                }
                
                return {
                  firstName: user?.firstName || 'Unknown',
                  lastName: user?.lastName || 'User',
                  role: (user as any)?.role || 'Unknown',
                  shift: shiftName,
                  comment: assignment.comment || ''
                };
              })
            });
          } else {
            // Create empty planning for days without data
            this.plannings.push({
              id: day,
              date: date.toISOString(),
              plant: this.selectedPlant!.location,
              assignments: []
            });
          }
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading month planning:', error);
        this.error = this.getErrorMessage(error);
        this.plannings = []; // Clear plannings on error
        this.loading = false;
        setTimeout(() => this.error = '', 5000);
      }
    });
  }



  loadCurrentUser(): void {
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
      },
      error: (error) => {
        console.error('Error loading current user:', error);
        this.authService.authState$.subscribe(state => {
          this.currentUser = state.user;
        });
      }
    });
  }

        loadPlants(silent: boolean = false): void {
    if (!silent) {
      this.isLoadingPlants = true;
    }
    
    this.planningService.getPlants().subscribe({
      next: (plants) => {
        this.plants = plants;
        // Don't automatically select the first plant
        // User must choose manually
        this.selectedPlant = null;
        this.shifts = [];
        this.plannings = [];
        this.isLoadingPlants = false;
        
        if (!silent) {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error loading plants:', error);
        this.isLoadingPlants = false;
        if (!silent) {
        this.error = 'Error loading plants';
        setTimeout(() => this.error = '', 3000);
        }
      }
    });
  }

  loadShifts(silent: boolean = false): void {
    if (!this.selectedPlant) {
      return;
    }
    
    if (!silent) {
      this.isLoadingShifts = true;
    }
    
    this.planningService.getShiftsByPlant(this.selectedPlant.id).subscribe({
      next: (shifts) => {
        this.shifts = shifts;
        this.isLoadingShifts = false;
        
        if (!silent) {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error loading shifts:', error);
        this.isLoadingShifts = false;
        this.shifts = [];
        
        if (!silent) {
          this.error = 'Error loading shifts from backend';
        setTimeout(() => this.error = '', 5000);
        }
      }
    });
  }



  loadTechnicians(silent: boolean = false): void {
    if (!silent) {
      this.isLoadingTechnicians = true;
    }
    
    this.planningService.getActiveTechnicians().subscribe({
      next: (technicians) => {
        this.technicians = technicians;
        this.isLoadingTechnicians = false;
        
        if (!silent) {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error loading technicians:', error);
        this.isLoadingTechnicians = false;
        this.technicians = [];
        
        if (!silent) {
          this.error = `Error loading technicians: ${error.status} ${error.statusText}`;
        setTimeout(() => this.error = '', 5000);
        }
      }
    });
  }

  loadAdmins(silent: boolean = false): void {
    if (!silent) {
      this.isLoadingAdmins = true;
    }
    
    this.planningService.getAllAdmins().subscribe({
      next: (admins) => {
        this.admins = admins;
        this.isLoadingAdmins = false;
        
        if (!silent) {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error loading admins:', error);
        this.isLoadingAdmins = false;
        this.admins = [];
        
        if (!silent) {
          this.error = `Error loading admins: ${error.status} ${error.statusText}`;
        setTimeout(() => this.error = '', 5000);
        }
      }
    });
  }

    loadCurrentWeekPlanning(): void {
    if (!this.selectedPlant) {
      return;
    }

    this.loading = true;
    const monthEnd = new Date(this.currentMonthStart.getFullYear(), this.currentMonthStart.getMonth() + 1, 0);


    // Load planning for each day of the week individually
    this.loadWeekPlanningDayByDay();
  }

  // New method to load planning day by day
  loadWeekPlanningDayByDay(): void {
    if (!this.selectedPlant) {
      return;
    }

    this.plannings = []; // Clear existing plannings
    const weekDays = this.getMonthDays();
    let completedRequests = 0;
    const totalRequests = weekDays.length;


    weekDays.forEach((day: Date, index: number) => {
      const dayName = this.getDayName(day);
      
      this.planningService.getDailyPlanningForPlant(this.selectedPlant!.id, day).subscribe({
        next: (response: any) => {
          
          // Check if response has the expected structure
          if (response && response.id) {
            // Direct response structure with lowercase properties
            const newPlanning = {
              id: response.id,
              date: response.date,
              plant: response.plant,
              assignments: response.assignments.map((a: any) => ({
                firstName: a.firstName,
                lastName: a.lastName,
                role: a.role,
                shift: a.shift,
                comment: a.comment || ''
              }))
            };
            this.plannings.push(newPlanning);
          } else if (response && response.planning) {
            const planning = response.planning;
            const newPlanning = {
              id: planning.Id,
              date: planning.Date,
              plant: planning.Plant,
              assignments: planning.Assignments.map((a: any) => ({
                firstName: a.FirstName,
                lastName: a.LastName,
                role: a.Role,
                shift: a.Shift,
                comment: a.Comment || ''
              }))
            };
            this.plannings.push(newPlanning);
          } else if (response && response.Id) {
            // Direct response structure with uppercase properties
            const newPlanning = {
              id: response.Id,
              date: response.Date,
              plant: response.Plant,
              assignments: response.Assignments.map((a: any) => ({
                firstName: a.FirstName,
                lastName: a.LastName,
                role: a.Role,
                shift: a.Shift,
                comment: a.Comment || ''
              }))
            };
            this.plannings.push(newPlanning);
          }
          
          completedRequests++;
          if (completedRequests === totalRequests) {
            // Sort plannings by date to ensure correct order
            this.plannings.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            // Create a new array to force Angular change detection
            this.plannings = [...this.plannings];
            
            
            this.loading = false;
            this.error = '';
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          // Don't add anything to plannings for this day
          
          completedRequests++;
          if (completedRequests === totalRequests) {
            // Sort plannings by date to ensure correct order
            this.plannings.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            // Create a new array to force Angular change detection
            this.plannings = [...this.plannings];
            
      this.loading = false;
            this.cdr.detectChanges();
            
            // If no plannings found at all, show empty state
            if (this.plannings.length === 0) {
              // No plannings found for this week
            }
          }
        }
      });
    });
  }

  // Navigation par semaine


  onPlantChange(event?: any): void {
    if (event && event.target) {
      // Handle select change event
      const plantId = event.target.value;
      this.selectedPlantId = plantId || '';
      const plantIdNum = plantId ? parseInt(plantId) : null;
      this.selectedPlant = plantIdNum ? this.plants.find(p => p.id === plantIdNum) || null : null;
    } else if (event && event.value) {
      // Handle PrimeNG dropdown event
      this.selectedPlantId = event.value;
      this.selectedPlant = this.plants.find(p => p.id === event.value) || null;
    } else if (this.selectedPlantId) {
      const plantIdNum = parseInt(this.selectedPlantId);
      this.selectedPlant = this.plants.find(p => p.id === plantIdNum) || null;
    } else {
      this.selectedPlant = null;
    }

    // Clear existing data when changing plant
    this.plannings = [];
    this.shifts = [];
    this.currentPlantPlannings = null;

    if (this.selectedPlant) {
      this.updateMonthLabel();
      // Load plannings for the selected plant and current month
      this.loadPlantPlanningsForMonth();
    } else {
      this.shifts = [];
      this.plannings = [];
      this.error = '';
      this.updateMonthLabel();
    }
  }

  // Méthode pour gérer le changement de weekStart
  onWeekStartChange(event: any): void {
    this.selectedWeekStart = event.target.value;
    // Forcer la mise à jour de l'affichage
    this.cdr.detectChanges();
  }

  loadShiftsForPlantAndThenPlanning(): void {
    if (!this.selectedPlant) {
      return;
    }
    
    this.planningService.getShiftsByPlant(this.selectedPlant.id).subscribe({
      next: (shifts) => {
        this.shifts = shifts;
        // Now load planning with the shifts available
        this.loadCurrentMonthPlanning();
      },
      error: (error) => {
        console.error('Error loading shifts:', error);
        this.error = 'Error loading shifts from backend';
        this.shifts = [];
        setTimeout(() => this.error = '', 5000);
      }
    });
  }

  // Week planning creation
  openCreateWeekModal(): void {
    if (!this.selectedPlant) {
      this.error = 'Please select a plant first';
      setTimeout(() => this.error = '', 3000);
      return;
    }

    this.createWeekForm.patchValue({
      plantId: this.selectedPlant.id,
      date: this.currentMonthStart.toISOString().split('T')[0]
    });

    this.showCreateWeekModal = true;
  }

  closeCreateWeekModal(): void {
    this.showCreateWeekModal = false;
    this.createWeekForm.reset();
  }

  createWeekPlanning(): void {
    if (this.createWeekForm.valid && this.selectedPlant) {
      this.loading = true;
      
      const formValue = this.createWeekForm.value;
      const dto = {
        Date: new Date(formValue.date),
        PlantId: formValue.plantId,
        Assignments: this.getFormAssignments().map(a => ({
          UserId: a.userId,
          ShiftId: a.shiftId,
          Comment: a.comment
        }))
      };

      this.planningService.generateWeekPlanning(dto as any, true).subscribe({
        next: (response) => {
          this.success = response.message;
          this.closeCreateWeekModal();
          this.forceRefreshAfterChange(); // Rafraîchir après modification
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          console.error('Error creating week planning:', error);
          this.error = this.getErrorMessage(error);
      this.loading = false;
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
  }

  // Day editing
  openEditDayModal(planning: PlanningResponse): void {
    this.editingDay = planning;
    
    console.log('=== GET Planning Data ===');
    console.log('Planning ID:', planning.id);
    console.log('Planning Date:', planning.date);
    console.log('Planning Plant:', planning.plant);
    console.log('Planning Assignments:', planning.assignments);
    
    // Load shifts for the selected plant
    if (this.selectedPlant) {
    this.loadShifts();
    }
    
    // Initialize form with current values
    const formData: any = {
      plantId: this.selectedPlant?.id,
      date: planning.date,
      adminUserIds: [],
      adminComment: '',
      morningUserIds: [],
      morningComment: '',
      afternoonUserIds: [],
      afternoonComment: '',
      nightUserIds: [],
      nightComment: ''
    };

    // Fill form with existing assignments (multiple selection)
    const shiftGroups: { [key: string]: number[] } = {
      'Admin': [],
      'Morning': [],
      'Afternoon': [],
      'Night': []
    };
    
    planning.assignments.forEach((assignment: any) => {
      // Check that firstName and lastName exist
      if (!assignment.FirstName || !assignment.LastName) {
        console.warn('Assignment missing FirstName or LastName:', assignment);
        return;
      }
      
      const userId = this.getUserIdByName(assignment.FirstName, assignment.LastName);
      const comment = assignment.Comment || '';
      
      if (shiftGroups[assignment.Shift] && userId !== null) {
        shiftGroups[assignment.Shift].push(userId);
      }
      
      // Set comment from first assignment (assuming all assignments for a shift have same comment)
      switch (assignment.Shift) {
        case 'Admin':
          if (!formData.adminComment) formData.adminComment = comment;
          break;
        case 'Morning':
          if (!formData.morningComment) formData.morningComment = comment;
          break;
        case 'Afternoon':
          if (!formData.afternoonComment) formData.afternoonComment = comment;
          break;
        case 'Night':
          if (!formData.nightComment) formData.nightComment = comment;
          break;
      }
    });
    
    // Set the arrays of user IDs for each shift
    formData.adminUserIds = shiftGroups['Admin'];
    formData.morningUserIds = shiftGroups['Morning'];
    formData.afternoonUserIds = shiftGroups['Afternoon'];
    formData.nightUserIds = shiftGroups['Night'];
    

    this.editDayForm.patchValue(formData);
    this.showEditDayModal = true;
  }

  closeEditDayModal(): void {
    this.showEditDayModal = false;
    this.editingDay = null;
    this.editDayForm.reset();
  }

  updateDayPlanning(): void {
    if (this.editDayForm.valid && this.editingDay) {
      this.loading = true;
      
      const formValue = this.editDayForm.value;
      const assignments: { userId: number; shiftId: number; comment?: string }[] = [];

      // Get shift IDs
      const adminShift = this.shifts.find(s => s.name === 'Admin');
      const morningShift = this.shifts.find(s => s.name === 'Morning');
      const afternoonShift = this.shifts.find(s => s.name === 'Afternoon');
      const nightShift = this.shifts.find(s => s.name === 'Night');

      // Get ALL existing assignments from the original planning
      const originalAssignments = this.editingDay.assignments || [];
      console.log('Original assignments from planning:', originalAssignments);

      // Build ALL assignments - ALWAYS include the 4 shifts
      
      // Admin assignments - ALWAYS include
      if (adminShift) {
        // Check if user has modified Admin assignments
        const hasAdminChanges = formValue.adminUserIds && formValue.adminUserIds.length > 0;
        
        if (hasAdminChanges) {
          // Use new assignments from the form
          formValue.adminUserIds.forEach((adminId: number) => {
            assignments.push({
              userId: adminId,
              shiftId: adminShift.id,
              comment: formValue.adminComment || ''
            });
          });
        } else {
          // Keep existing assignments for Admin
          const existingAdminAssignments = originalAssignments.filter((a: any) => a.shift === 'Admin');
          console.log('Filtering Admin assignments from:', originalAssignments);
          console.log('Found Admin assignments:', existingAdminAssignments);
          existingAdminAssignments.forEach((a: any) => {
            assignments.push({
              userId: a.userId,
              shiftId: adminShift.id,
              comment: a.comment || ''
            });
          });
        }
      }

      // Morning assignments - ALWAYS include
      if (morningShift) {
        // Check if user has modified Morning assignments
        const hasMorningChanges = formValue.morningUserIds && formValue.morningUserIds.length > 0;
        
        if (hasMorningChanges) {
          // Use new assignments from the form
          formValue.morningUserIds.forEach((techId: number) => {
            assignments.push({
              userId: techId,
              shiftId: morningShift.id,
              comment: formValue.morningComment || ''
            });
          });
        } else {
          // Keep existing assignments for Morning
          const existingMorningAssignments = originalAssignments.filter((a: any) => a.shift === 'Morning');
          console.log('Found Morning assignments:', existingMorningAssignments);
          existingMorningAssignments.forEach((a: any) => {
            assignments.push({
              userId: a.userId,
              shiftId: morningShift.id,
              comment: a.comment || ''
            });
          });
        }
      }

      // Afternoon assignments - ALWAYS include
      if (afternoonShift) {
        // Check if user has modified Afternoon assignments
        const hasAfternoonChanges = formValue.afternoonUserIds && formValue.afternoonUserIds.length > 0;
        
        if (hasAfternoonChanges) {
          // Use new assignments from the form
          formValue.afternoonUserIds.forEach((techId: number) => {
            assignments.push({
              userId: techId,
              shiftId: afternoonShift.id,
              comment: formValue.afternoonComment || ''
            });
          });
        } else {
          // Keep existing assignments for Afternoon
          const existingAfternoonAssignments = originalAssignments.filter((a: any) => a.shift === 'Afternoon');
          console.log('Found Afternoon assignments:', existingAfternoonAssignments);
          existingAfternoonAssignments.forEach((a: any) => {
            assignments.push({
              userId: a.userId,
              shiftId: afternoonShift.id,
              comment: a.comment || ''
            });
          });
        }
      }

      // Night assignments - ALWAYS include
      if (nightShift) {
        // Check if user has modified Night assignments
        const hasNightChanges = formValue.nightUserIds && formValue.nightUserIds.length > 0;
        
        if (hasNightChanges) {
          // Use new assignments from the form
          formValue.nightUserIds.forEach((techId: number) => {
            assignments.push({
              userId: techId,
              shiftId: nightShift.id,
              comment: formValue.nightComment || ''
            });
          });
        } else {
          // Keep existing assignments for Night
          const existingNightAssignments = originalAssignments.filter((a: any) => a.shift === 'Night');
          console.log('Found Night assignments:', existingNightAssignments);
          existingNightAssignments.forEach((a: any) => {
            assignments.push({
              userId: a.userId,
              shiftId: nightShift.id,
              comment: a.comment || ''
            });
          });
        }
      }

      console.log('=== Assignments Analysis ===');
      console.log('Original Planning Assignments:', this.editingDay.assignments);
      console.log('Form Assignments Built:', assignments.length);
      console.log('Form Values:', formValue);
      console.log('Admin changes detected:', formValue.adminUserIds && formValue.adminUserIds.length > 0);
      console.log('Morning changes detected:', formValue.morningUserIds && formValue.morningUserIds.length > 0);
      console.log('Afternoon changes detected:', formValue.afternoonUserIds && formValue.afternoonUserIds.length > 0);
      console.log('Night changes detected:', formValue.nightUserIds && formValue.nightUserIds.length > 0);
      
      // Debug détaillé pour chaque shift
      console.log('=== Detailed Shift Analysis ===');
      console.log('Admin shift exists:', !!adminShift);
      console.log('Morning shift exists:', !!morningShift);
      console.log('Afternoon shift exists:', !!afternoonShift);
      console.log('Night shift exists:', !!nightShift);
      
      if (adminShift) {
        const existingAdmin = originalAssignments.filter((a: any) => a.shift === 'Admin');
        console.log('Existing Admin assignments:', existingAdmin);
        console.log('Admin will keep existing:', !(formValue.adminUserIds && formValue.adminUserIds.length > 0));
      }
      
      if (morningShift) {
        const existingMorning = originalAssignments.filter((a: any) => a.shift === 'Morning');
        console.log('Existing Morning assignments:', existingMorning);
        console.log('Morning will keep existing:', !(formValue.morningUserIds && formValue.morningUserIds.length > 0));
      }
      
      if (afternoonShift) {
        const existingAfternoon = originalAssignments.filter((a: any) => a.shift === 'Afternoon');
        console.log('Existing Afternoon assignments:', existingAfternoon);
        console.log('Afternoon will keep existing:', !(formValue.afternoonUserIds && formValue.afternoonUserIds.length > 0));
      }
      
      if (nightShift) {
        const existingNight = originalAssignments.filter((a: any) => a.shift === 'Night');
        console.log('Existing Night assignments:', existingNight);
        console.log('Night will keep existing:', !(formValue.nightUserIds && formValue.nightUserIds.length > 0));
      }

      // ALWAYS take plantId and date from the loaded planning (GET), not from the form
      const originalPlantId = this.selectedPlant?.id; // From the selected plant (corresponds to the planning)
      const originalDate = this.editingDay.date.split('T')[0]; // Format string "yyyy-MM-dd"
      
      const dto = {
        Date: originalDate, // String YYYY-MM-DD like the original planning
        PlantId: originalPlantId, // Use the original plantId
        Assignments: assignments.map(a => ({
          UserId: a.userId,
          ShiftId: a.shiftId,
          Comment: a.comment
        }))
      };

      console.log('=== PUT DTO Verification ===');
      console.log('Form Values:', formValue);
      console.log('Total Assignments Built:', assignments.length);
      console.log('DTO Date:', dto.Date);
      console.log('DTO PlantId:', dto.PlantId);
      console.log('DTO Assignments:', dto.Assignments);
      console.log('Original Planning Date:', this.editingDay.date);
      console.log('Original Planning Plant:', this.editingDay.plant);
      console.log('Selected Plant ID:', this.selectedPlant?.id);
      console.log('Form Date:', formValue.date);
      console.log('Form PlantId:', formValue.plantId);
      console.log('Full DTO Object:', dto);
      
      // Vérification spécifique pour le debugging
      console.log('=== DEBUGGING INFO ===');
      console.log('Planning ID:', this.editingDay.id);
      console.log('DTO Date type:', typeof dto.Date);
      console.log('DTO Date value:', dto.Date);
      console.log('DTO Date as string:', dto.Date);
      console.log('DTO PlantId type:', typeof dto.PlantId);
      console.log('DTO PlantId value:', dto.PlantId);
      console.log('Original Planning Plant:', this.editingDay.plant);
      console.log('Selected Plant ID:', this.selectedPlant?.id);
      console.log('Form PlantId:', formValue.plantId);
      console.log('Using PlantId from selected plant:', originalPlantId);
      console.log('Original Date from Planning:', this.editingDay.date);
      console.log('Date as string (yyyy-MM-dd):', originalDate);

      this.planningService.updatePlanning(this.editingDay.id, dto as any).subscribe({
        next: (response) => {
          this.success = response.message;
          this.closeEditDayModal();
          this.forceRefreshAfterChange(); // Rafraîchir après modification
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          console.error('Error updating day planning:', error);
          console.error('Error details:', error.error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          this.error = this.getErrorMessage(error);
          this.loading = false;
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
  }






  shouldShowSunday(): boolean {
    if (!this.selectedPlant) {
      return false;
    }
    
    const plantCode = this.selectedPlant.code?.toUpperCase();
    const plantLocation = this.selectedPlant.location?.toUpperCase();
    
    
    // Check both code and location for TFZ, TAC2, TM1, and TM2
    const result = plantCode === 'TFZ' || plantCode === 'TAC2' || plantCode === 'TM1' || plantCode === 'TM2' || 
                   plantCode === 'L74' || plantCode === 'L75' ||
                   plantLocation === 'TFZ' || plantLocation === 'TAC2' || plantLocation === 'TAC 2 - TM1' || plantLocation === 'TAC 2 - TM2';
    
    return result;
  }

  isTac2OrTm1(): boolean {
    if (!this.selectedPlant) {
      return false;
    }
    
    const plantCode = this.selectedPlant.code?.toUpperCase();
    const plantLocation = this.selectedPlant.location?.toUpperCase();
    
    
    // Check if plant is TAC2 or TM1
    const result = plantCode === 'TAC2' || plantCode === 'TM1' || 
           plantCode === 'L75' || // Assuming L75 is TAC2
           plantLocation === 'TAC2' || plantLocation === 'TM1';
    
    return result;
  }

  getPlanningForDate(date: Date): any | null {
    // Create date string in YYYY-MM-DD format without timezone issues
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    const found = this.plannings.find(p => {
      const planningDate = p.date.split('T')[0];
      return planningDate === dateStr;
    });
    
    // Return a new object reference to force Angular change detection
    if (found) {
      return {
        ...found,
        assignments: found.assignments.map((assignment: any) => ({ ...assignment }))
      };
    }
    
    return null;
  }


  trackByDate(index: number, date: Date): string {
    return date.toISOString().split('T')[0];
  }

  getShiftAssignments(planning: any, shiftName: string): any[] {
    return planning.assignments.filter((a: any) => a.shift === shiftName);
  }

  isUserInactive(assignment: any): boolean {
    // Les admins sont toujours considérés comme actifs
    if (assignment.role === 'Admin') {
      return false;
    }
    
    // Pour les techniciens seulement
    if (assignment.role === 'Technicien') {
      // Si accountStatus est disponible, l'utiliser
      if (assignment.accountStatus !== undefined) {
        return assignment.accountStatus === 'Inactive';
      }
      
      // Sinon, vérifier si l'utilisateur est dans la liste des techniciens actifs
      // Si l'utilisateur n'est pas dans la liste des actifs, considérer comme inactif
      const fullName = `${assignment.fullName}`.toLowerCase();
      const isInActiveList = this.technicians.some(tech => 
        `${tech.firstName} ${tech.lastName}`.toLowerCase() === fullName
      );
      
      return !isInActiveList;
    }
    
    // Pour tous les autres rôles, considérer comme actif par défaut
    return false;
  }

  logout(): void {
    this.authService.logout();
  }

  showAccountInfo(): void {
    this.showAccountModal = true;
  }

  closeAccountInfo(): void {
    this.showAccountModal = false;
  }



  hasNightShift(): boolean {
    return this.shifts.some(shift => shift.name === 'Night');
  }

  hasAdminShift(): boolean {
    return this.shifts.some(shift => shift.name === 'Admin');
  }

  // Vérifier si le plant sélectionné a un shift Admin
  hasAdminShiftForSelectedPlant(): boolean {
    if (this.availableShifts.length > 0) {
      // Pour le formulaire de création hebdomadaire
      return this.availableShifts.some(shift => shift.name === 'Admin');
    } else {
      // Pour les formulaires d'update (jour unique et semaine)
      return this.shifts.some(shift => shift.name === 'Admin' && shift.plantId === this.selectedPlant?.id);
    }
  }

  hasShiftForSelectedPlant(shiftName: string): boolean {
    return this.availableShifts.some(shift => shift.name === shiftName);
  }

  // Helper method to get user ID by name
  getUserIdByName(firstName: string, lastName: string): number | null {
    // Vérifier que les paramètres ne sont pas vides
    if (!firstName || !lastName) {
      console.warn('getUserIdByName: firstName or lastName is empty', { firstName, lastName });
      return null;
    }
    
    // Check in technicians
    const technician = this.technicians.find(t => 
      t.firstName && t.lastName &&
      t.firstName.toLowerCase() === firstName.toLowerCase() && 
      t.lastName.toLowerCase() === lastName.toLowerCase()
    );
    if (technician) {
      return technician.id;
    }
    
    // Check in admins
    const admin = this.admins.find(a => 
      a.firstName && a.lastName &&
      a.firstName.toLowerCase() === firstName.toLowerCase() && 
      a.lastName.toLowerCase() === lastName.toLowerCase()
    );
    if (admin) {
      return admin.id;
    }
    
    return null;
  }

  getUserIdByFullName(fullName: string): number | null {
    // Check in technicians
    const technician = this.technicians.find(t => 
      `${t.firstName} ${t.lastName}`.toLowerCase() === fullName.toLowerCase()
    );
    if (technician) {
      return technician.id;
    }
    
    // Check in admins
    const admin = this.admins.find(a => 
      `${a.firstName} ${a.lastName}`.toLowerCase() === fullName.toLowerCase()
    );
    if (admin) {
      return admin.id;
    }
    
    return null;
  }

  // Helper methods for getting names from IDs
  getTechnicianName(technicianId: number): string {
    const technician = this.technicians.find(t => t.id === technicianId);
    if (technician) {
      return `${technician.firstName} ${technician.lastName}`;
    }
    
    return `Technician ${technicianId}`;
  }

  getShiftName(shiftId: number): string {
    const shift = this.shifts.find(s => s.id === shiftId);
    if (shift) {
      return shift.name;
    }
    
    return `Shift ${shiftId}`;
  }

  getShiftColor(shiftName: string): string {
    const colors: { [key: string]: string } = {
      'Admin': '#dc3545',
      'Morning': '#28a745',
      'Afternoon': '#ffc107',
      'Night': '#6f42c1'
    };
    return colors[shiftName] || '#6c757d';
  }



  // Récupérer les assignments du formulaire
  getFormAssignments(): { userId: number; shiftId: number; comment?: string }[] {
    const assignments: { userId: number; shiftId: number; comment?: string }[] = [];
    const formValue = this.createWeekForm.value;

    // Admin assignments
    if (formValue.adminUserId && formValue.adminShiftId) {
      assignments.push({
        userId: formValue.adminUserId,
        shiftId: formValue.adminShiftId,
        comment: formValue.adminComment || ''
      });
    }

    // Technician assignments
    if (formValue.technicianUserId && formValue.technicianShiftId) {
      assignments.push({
        userId: formValue.technicianUserId,
        shiftId: formValue.technicianShiftId,
        comment: formValue.technicianComment || ''
      });
    }

    return assignments;
  }

  // Méthode pour obtenir des messages d'erreur plus détaillés
  getErrorMessage(error: any): string {
    // Gérer le cas où error est undefined ou null
    if (!error) {
      return 'Unknown error: No error information available';
    }
    
    if (error.status === 500) {
      return 'Server error (500): Check that your backend is properly configured';
    } else if (error.status === 404) {
      return 'Endpoint not found (404): Check that the endpoint exists in your backend';
    } else if (error.status === 401) {
      return 'Unauthorized (401): Check your authentication';
    } else if (error.status === 403) {
      return 'Access forbidden (403): You do not have the necessary permissions';
    } else if (error.error && error.error.message) {
      return `Error: ${error.error.message}`;
    } else if (error.message) {
      return `Error: ${error.message}`;
    } else if (error.status) {
      return `Error ${error.status}: ${error.statusText || 'Unknown error'}`;
    } else {
      return 'Unknown error: Unable to determine the cause of the error';
    }
  }

  // ===== MISE À JOUR DE SEMAINE =====
  
  openUpdateWeekModal(): void {
    if (!this.selectedPlant || this.plannings.length === 0) {
      this.error = 'No planning data available for this week';
      return;
    }

    // Load shifts for the selected plant
    this.loadShifts();

    // Initialize form with current week's data
    this.initializeUpdateWeekForm();
    this.showUpdateWeekModal = true;
  }

  closeUpdateWeekModal(): void {
    this.showUpdateWeekModal = false;
    this.updateWeekForm.reset();
  }

  initializeUpdateWeekForm(): void {
    // Get the most common assignments for the week
    const formData: any = {
      adminUserId: '',
      adminComment: '',
      morningUserId: '',
      morningComment: '',
      afternoonUserId: '',
      afternoonComment: '',
      nightUserId: '',
      nightComment: ''
    };

    // Analyze all plannings to find the most common assignments
    const adminAssignments = this.plannings.flatMap(p => 
      p.assignments.filter((a: any) => a.shift === 'Admin')
    );
    const morningAssignments = this.plannings.flatMap(p => 
      p.assignments.filter((a: any) => a.shift === 'Morning')
    );
    const afternoonAssignments = this.plannings.flatMap(p => 
      p.assignments.filter((a: any) => a.shift === 'Afternoon')
    );
    const nightAssignments = this.plannings.flatMap(p => 
      p.assignments.filter((a: any) => a.shift === 'Night')
    );

    // Set the most common assignment for each shift
    if (adminAssignments.length > 0) {
      const mostCommonAdmin = this.getMostCommonAssignment(adminAssignments);
      if (mostCommonAdmin) {
        formData.adminUserId = this.getUserIdByFullName(mostCommonAdmin.fullName);
        formData.adminComment = mostCommonAdmin.comment || '';
      }
    }

    if (morningAssignments.length > 0) {
      const mostCommonMorning = this.getMostCommonAssignment(morningAssignments);
      if (mostCommonMorning) {
        formData.morningUserId = this.getUserIdByFullName(mostCommonMorning.fullName);
        formData.morningComment = mostCommonMorning.comment || '';
      }
    }

    if (afternoonAssignments.length > 0) {
      const mostCommonAfternoon = this.getMostCommonAssignment(afternoonAssignments);
      if (mostCommonAfternoon) {
        formData.afternoonUserId = this.getUserIdByFullName(mostCommonAfternoon.fullName);
        formData.afternoonComment = mostCommonAfternoon.comment || '';
      }
    }

    if (nightAssignments.length > 0) {
      const mostCommonNight = this.getMostCommonAssignment(nightAssignments);
      if (mostCommonNight) {
        formData.nightUserId = this.getUserIdByFullName(mostCommonNight.fullName);
        formData.nightComment = mostCommonNight.comment || '';
      }
    }

    this.updateWeekForm.patchValue(formData);
  }

  getMostCommonAssignment(assignments: any[]): any {
    if (assignments.length === 0) return null;
    
    // Count occurrences of each assignment
    const counts = new Map<string, { assignment: any, count: number }>();
    
    assignments.forEach((assignment: any) => {
      const key = `${assignment.fullName}`;
      if (counts.has(key)) {
        counts.get(key)!.count++;
      } else {
        counts.set(key, { assignment, count: 1 });
      }
    });

    // Return the assignment with the highest count
    let mostCommon = null;
    let maxCount = 0;
    
    counts.forEach(({ assignment, count }) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommon = assignment;
      }
    });

    return mostCommon;
  }

  updateWeekPlanning(): void {
    if (this.updateWeekForm.invalid || !this.selectedPlant) {
      this.error = 'Please fill in all required fields';
      return;
    }

    this.loading = true;
    const formValue = this.updateWeekForm.value;

    // Update each day of the week with rotation
    const updatePromises = this.getMonthDays().map((day: Date, dayIndex: number) => {
      const planning = this.getPlanningForDate(day);
      if (planning) {
        return this.updateDayPlanningWithRotation(planning, formValue, dayIndex);
      }
      return Promise.resolve();
    });

    Promise.all(updatePromises).then(() => {
      this.success = 'Week planning updated successfully with rotation';
      this.closeUpdateWeekModal();
      this.forceRefreshAfterChange(); // Rafraîchir après modification
      this.loading = false;
      setTimeout(() => this.success = '', 3000);
    }).catch(error => {
      console.error('Error updating week planning:', error);
      this.error = this.getErrorMessage(error);
      this.loading = false;
      setTimeout(() => this.error = '', 5000);
    });
  }

  updateDayPlanningWithRotation(planning: PlanningResponse, formValue: any, dayIndex: number): Promise<any> {
    const assignments: { UserId: number; ShiftId: number; Comment?: string }[] = [];

    // Get shift IDs
    const adminShift = this.shifts.find(s => s.name === 'Admin' && s.plantId === this.selectedPlant!.id);
    const morningShift = this.shifts.find(s => s.name === 'Morning' && s.plantId === this.selectedPlant!.id);
    const afternoonShift = this.shifts.find(s => s.name === 'Afternoon' && s.plantId === this.selectedPlant!.id);
    const nightShift = this.shifts.find(s => s.name === 'Night' && s.plantId === this.selectedPlant!.id);

    // Define the rotation order for technicians
    const techShifts = [morningShift, afternoonShift, nightShift].filter(shift => shift !== undefined);
    
    // Add admin assignment (same for all days)
    if (formValue.adminUserId && adminShift) {
      assignments.push({
        UserId: formValue.adminUserId,
        ShiftId: adminShift.id,
        Comment: formValue.adminComment || ''
      });
    }

    // Add technician assignments with rotation
    const technicians = [
      formValue.morningUserId,
      formValue.afternoonUserId, 
      formValue.nightUserId
    ].filter(id => id !== null && id !== undefined);

    technicians.forEach((technicianId, techIndex) => {
      if (technicianId && techShifts.length > 0) {
        // Calculate which shift this technician should have based on day and rotation
        const shiftIndex = (techIndex + dayIndex) % techShifts.length;
        const targetShift = techShifts[shiftIndex];
        
        if (targetShift) {
          assignments.push({
            UserId: technicianId,
            ShiftId: targetShift.id,
            Comment: formValue.morningComment || formValue.afternoonComment || formValue.nightComment || ''
          });
        }
      }
    });

    const dto = {
      PlantId: this.selectedPlant!.id,
      Date: planning.date,
      Assignments: assignments
    } as any;

    return this.planningService.updatePlanning(planning.id, dto).toPromise();
  }

  updateDayPlanningForWeek(planning: PlanningResponse, formValue: any): Promise<any> {
    const assignments: { userId: number; shiftId: number; comment?: string }[] = [];

    // Get shift IDs
    const adminShift = this.shifts.find(s => s.name === 'Admin' && s.plantId === this.selectedPlant!.id);
    const morningShift = this.shifts.find(s => s.name === 'Morning' && s.plantId === this.selectedPlant!.id);
    const afternoonShift = this.shifts.find(s => s.name === 'Afternoon' && s.plantId === this.selectedPlant!.id);
    const nightShift = this.shifts.find(s => s.name === 'Night' && s.plantId === this.selectedPlant!.id);

    // Add assignments based on form values
    if (formValue.adminUserId && adminShift) {
      assignments.push({
        userId: formValue.adminUserId,
        shiftId: adminShift.id,
        comment: formValue.adminComment || ''
      });
    }

    if (formValue.morningUserId && morningShift) {
      assignments.push({
        userId: formValue.morningUserId,
        shiftId: morningShift.id,
        comment: formValue.morningComment || ''
      });
    }

    if (formValue.afternoonUserId && afternoonShift) {
      assignments.push({
        userId: formValue.afternoonUserId,
        shiftId: afternoonShift.id,
        comment: formValue.afternoonComment || ''
      });
    }

    if (formValue.nightUserId && nightShift) {
      assignments.push({
        userId: formValue.nightUserId,
        shiftId: nightShift.id,
        comment: formValue.nightComment || ''
      });
    }

    const dto = {
      Date: new Date(planning.date),
      PlantId: this.selectedPlant!.id,
      Assignments: assignments.map(a => ({
        UserId: a.userId,
        ShiftId: a.shiftId,
        Comment: a.comment
      }))
    };

    return this.planningService.updatePlanning(planning.id, dto as any).toPromise();
  }

  // ===== CREATE WEEKLY PLANNING =====
  
  openCreateWeeklyPlanningModal(): void {
    this.createWeeklyPlanningForm.reset();
    this.availableShifts = [];
    this.showCreateWeeklyPlanningModal = true;
    
    // Set default weekStart to auto
    this.createWeeklyPlanningForm.patchValue({
      weekStart: 'auto'
    });
  }

  closeCreateWeeklyPlanningModal(): void {
    this.showCreateWeeklyPlanningModal = false;
    this.createWeeklyPlanningForm.reset();
    this.availableShifts = [];
  }

  // Export Planning Modal Methods
  openExportPlanningModal(): void {
    this.showExportPlanningModal = true;
    // Pre-fill with current plant if available
    if (this.selectedPlant) {
      this.exportPlanningForm.patchValue({
        plantId: this.selectedPlant.id.toString()
      });
    }
  }

  closeExportPlanningModal(): void {
    this.showExportPlanningModal = false;
    this.exportPlanningForm.reset();
  }

  isExportFormValid(): boolean {
    const formValue = this.exportPlanningForm.value;
    return formValue.plantId && formValue.month && formValue.year && formValue.weekNumber;
  }

  getMaxDate(): string {
    // Set max date to today
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  getAvailableMonths(): { value: number; label: string }[] {
    return [
      { value: 1, label: 'January' },
      { value: 2, label: 'February' },
      { value: 3, label: 'March' },
      { value: 4, label: 'April' },
      { value: 5, label: 'May' },
      { value: 6, label: 'June' },
      { value: 7, label: 'July' },
      { value: 8, label: 'August' },
      { value: 9, label: 'September' },
      { value: 10, label: 'October' },
      { value: 11, label: 'November' },
      { value: 12, label: 'December' }
    ];
  }

  getAvailableYears(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear - 2; year <= currentYear + 2; year++) {
      years.push(year);
    }
    return years;
  }



  retryConnection(): void {
    this.connectionError = false;
    this.error = '';
    this.loadPlants();
    this.loadTechnicians();
    this.loadAdmins();
    this.loadShifts();
  }


  exportPlanning(): void {
    if (!this.isExportFormValid()) {
      this.error = 'Please select plant, month, year and week';
      return;
    }

    this.loading = true;
    const formValue = this.exportPlanningForm.value;
    
    // Calculate the start of the selected week based on plant
    const year = parseInt(formValue.year);
    const month = parseInt(formValue.month);
    const weekNumber = parseInt(formValue.weekNumber);
    
    // Get plant location to determine week start day
    const plant = this.plants.find(p => p.id === parseInt(formValue.plantId));
    const plantLocation = plant?.location || '';
    
    // Get the first day of the month
    const firstDay = new Date(year, month - 1, 1);
    
    // Calculate the first week start day of the month based on plant
    const firstWeekStart = this.getStartOfWeek(firstDay, plantLocation);
    
    // Calculate the start of the selected week
    const selectedWeekStart = new Date(firstWeekStart);
    selectedWeekStart.setDate(firstWeekStart.getDate() + (weekNumber - 1) * 7);
    
    // Utiliser le début de semaine normal (lundi) pour tous les plants
    const anchorDate = this.getStartOfWeek(selectedWeekStart, 'OTHER'); // Force lundi pour tous
    
    this.planningService.exportWeekPlanning(parseInt(formValue.plantId), anchorDate).subscribe({
      next: (blob: Blob) => {
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Get plant name for filename
        const selectedPlant = this.plants.find(p => p.id.toString() === formValue.plantId);
        const plantName = selectedPlant ? selectedPlant.location.replace(/\s+/g, '_').replace(/[–-]/g, '-') : 'Plant';
        
        // Format date for filename
        const year = selectedWeekStart.getFullYear();
        const month = (selectedWeekStart.getMonth() + 1).toString().padStart(2, '0');
        const day = selectedWeekStart.getDate().toString().padStart(2, '0');
        const fileName = `Planning_${plantName}_Week_${year}-${month}-${day}.xlsx`;
        
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.success = 'Planning exported successfully';
        this.closeExportPlanningModal();
        this.loading = false;
        setTimeout(() => this.success = '', 3000);
      },
      error: (error: any) => {
        this.error = 'Error exporting planning: ' + (error.error?.message || error.message || 'Unknown error');
        this.loading = false;
        setTimeout(() => this.error = '', 5000);
      }
    });
  }



  onPlantSelectionChange(): void {
    const plantId = this.createWeeklyPlanningForm.get('plantId')?.value;
    if (plantId) {
      this.loadShiftsForPlant(plantId);
    } else {
      this.availableShifts = [];
    }
  }


  onMonthSelectionChange(): void {
    // Auto-select current year if not selected
    const year = this.createWeeklyPlanningForm.get('year')?.value;
    if (!year) {
      const currentYear = new Date().getFullYear();
      this.createWeeklyPlanningForm.patchValue({ year: currentYear });
    }
  }

  onYearSelectionChange(): void {
    // Auto-select current month if not selected
    const month = this.createWeeklyPlanningForm.get('month')?.value;
    if (!month) {
      const currentMonth = new Date().getMonth() + 1; // Convert 0-11 to 1-12
      this.createWeeklyPlanningForm.patchValue({ month: currentMonth });
    }
  }


  loadShiftsForPlant(plantId: number): void {
    this.planningService.getShiftsByPlant(plantId).subscribe({
      next: (shifts) => {
        this.availableShifts = shifts;
      },
      error: (error) => {
        console.error('Error loading shifts:', error);
        this.availableShifts = [];
      }
    });
  }


  isFormValid(): boolean {
    const formValue = this.createWeeklyPlanningForm.value;
    const plantId = formValue.plantId;
    const month = formValue.month;
    const year = formValue.year;
    
    if (!plantId || month === '' || year === '' || this.availableShifts.length === 0) return false;
    
    // Check if at least one assignment is made for available shifts
    const hasAdminAssignment = this.hasShiftForSelectedPlant('Admin') ? (formValue.adminUserIds && formValue.adminUserIds.length > 0) : true;
    
    // For TAC2/TM1, check morning assignment (which is used for admins)
    if (this.isTac2OrTm1()) {
      const hasMorningAssignment = this.hasShiftForSelectedPlant('Morning') ? (formValue.morningUserIds && formValue.morningUserIds.length > 0) : true;
      return hasMorningAssignment;
    }
    
    // For other plants, check all shifts
    const hasMorningAssignment = this.hasShiftForSelectedPlant('Morning') ? (formValue.morningUserIds && formValue.morningUserIds.length > 0) : true;
    const hasAfternoonAssignment = this.hasShiftForSelectedPlant('Afternoon') ? (formValue.afternoonUserIds && formValue.afternoonUserIds.length > 0) : true;
    const hasNightAssignment = this.hasShiftForSelectedPlant('Night') ? (formValue.nightUserIds && formValue.nightUserIds.length > 0) : true;
    
    return hasAdminAssignment && hasMorningAssignment && hasAfternoonAssignment && hasNightAssignment;
  }

  createWeeklyPlanning(): void {
    if (!this.isFormValid()) {
      this.error = 'Please configure at least one shift assignment';
      return;
    }

    this.loading = true;
    const formValue = this.createWeeklyPlanningForm.value;
    
    
    // Start planning from the first day of the selected month
    const year = parseInt(formValue.year);
    const month = parseInt(formValue.month);
    const firstDayOfMonth = new Date(year, month - 1, 1);
    
    
    // Build assignments array
    const assignments: { UserId: number; ShiftId: number; Comment?: string }[] = [];
    
    // Get shift IDs for the selected plant
    const adminShift = this.availableShifts.find(s => s.name === 'Admin');
    const morningShift = this.availableShifts.find(s => s.name === 'Morning');
    const afternoonShift = this.availableShifts.find(s => s.name === 'Afternoon');
    const nightShift = this.availableShifts.find(s => s.name === 'Night');


    // Add admin assignments if exists
    if (formValue.adminUserIds && formValue.adminUserIds.length > 0 && adminShift) {
      formValue.adminUserIds.forEach((adminId: number) => {
      assignments.push({
          UserId: adminId,
        ShiftId: adminShift.id,
        Comment: formValue.adminComment || ''
        });
      });
    }

    // Special case for TAC2/TM1: use Morning shift for admins
    if (this.isTac2OrTm1() && formValue.morningUserIds && formValue.morningUserIds.length > 0 && morningShift) {
      formValue.morningUserIds.forEach((adminId: number) => {
      assignments.push({
          UserId: adminId,
        ShiftId: morningShift.id,
        Comment: formValue.morningComment || ''
        });
      });
    }

    // Add technician assignments for rotation - each technician gets ONE initial shift
    // The backend will rotate them weekly (Morning -> Afternoon -> Night -> Morning...)
    if (!this.isTac2OrTm1()) {
      // Morning shift technicians
      if (formValue.morningUserIds && formValue.morningUserIds.length > 0 && morningShift) {
        formValue.morningUserIds.forEach((techId: number) => {
      assignments.push({
            UserId: techId,
            ShiftId: morningShift.id,
            Comment: formValue.morningComment || ''
          });
        });
      }

      // Afternoon shift technicians
      if (formValue.afternoonUserIds && formValue.afternoonUserIds.length > 0 && afternoonShift) {
        formValue.afternoonUserIds.forEach((techId: number) => {
          assignments.push({
            UserId: techId,
        ShiftId: afternoonShift.id,
        Comment: formValue.afternoonComment || ''
          });
      });
    }

      // Night shift technicians
      if (formValue.nightUserIds && formValue.nightUserIds.length > 0 && nightShift) {
        formValue.nightUserIds.forEach((techId: number) => {
      assignments.push({
            UserId: techId,
        ShiftId: nightShift.id,
        Comment: formValue.nightComment || ''
          });
      });
      }
    }

    // Create date string without timezone issues
    const dateString = `${year}-${month.toString().padStart(2, '0')}-01`;

    const dto = {
      PlantId: formValue.plantId,
      Date: dateString,
      Assignments: assignments
    } as any;


    // Déterminer le weekStart selon le formulaire ou le plant
    let weekStart: string;
    if (formValue.weekStart === 'auto') {
      const plantLocation = this.selectedPlant?.location || '';
      const weekStartDay = this.getWeekStartDay(plantLocation);
      weekStart = weekStartDay === 6 ? 'Saturday' : 'Monday';
    } else {
      weekStart = formValue.weekStart;
    }
    
    this.planningService.generateMonthPlanning(dto, true, weekStart).subscribe({
      next: (response: any) => {
        this.success = response.message;
        this.closeCreateWeeklyPlanningModal();
        this.forceRefreshAfterChange(); // Rafraîchir après modification
        this.loading = false;
        setTimeout(() => this.success = '', 3000);
      },
      error: (error: any) => {
        console.error('Error creating monthly planning:', error);
        this.error = this.getErrorMessage(error);
        this.loading = false;
        setTimeout(() => this.error = '', 5000);
      }
    });
  }










  onMonthYearChange(): void {
    // Reset week selection when month/year changes
    this.exportPlanningForm.patchValue({ weekNumber: '' });
  }














  getMonthDays(): Date[] {
    const days: Date[] = [];
    const year = this.currentMonthStart.getFullYear();
    const month = this.currentMonthStart.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }

  getDayName(date: Date): string {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return dayNames[date.getDay()];
  }

  getDaysNames(): string {
    const days = this.getMonthDays();
    return days.map(d => this.getDayName(d)).join(', ');
  }

  getAvailableWeeks(): { value: number; label: string }[] {
    const formValue = this.exportPlanningForm.value;
    if (!formValue.month || !formValue.year || !formValue.plantId) {
      return [];
    }

    const year = parseInt(formValue.year);
    const month = parseInt(formValue.month);
    const weeks = [];

    // Get plant location to determine week start day
    const plant = this.plants.find(p => p.id === parseInt(formValue.plantId));
    const plantLocation = plant?.location || '';

    // Get the first day of the month
    const firstDay = new Date(year, month - 1, 1);
    
    // Calculate the first week start day of the month based on plant
    const firstWeekStart = this.getStartOfWeek(firstDay, plantLocation);

    // Generate weeks for the month
    let weekNumber = 1;
    let currentWeekStart = new Date(firstWeekStart);
    
    while (currentWeekStart.getMonth() === month - 1 || 
           (currentWeekStart.getMonth() === month - 2 && currentWeekStart.getDate() > 20)) {
      const weekEnd = new Date(currentWeekStart);
      weekEnd.setDate(currentWeekStart.getDate() + 6);
      
      // Only include weeks that have at least one day in the selected month
      if (weekEnd.getMonth() === month - 1 || currentWeekStart.getMonth() === month - 1) {
        const weekStartDay = this.getWeekStartDay(plantLocation);
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = dayNames[weekStartDay];
        weeks.push({
          value: weekNumber,
          label: `Week ${weekNumber} (${dayName} ${currentWeekStart.getDate()}/${currentWeekStart.getMonth() + 1} - ${weekEnd.getDate()}/${weekEnd.getMonth() + 1})`
        });
      }
      
      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
      weekNumber++;
    }

    return weeks;
  }

  updateMonthLabel(): void {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const month = monthNames[this.currentMonthStart.getMonth()];
    const year = this.currentMonthStart.getFullYear();
    this.monthLabel = `${month} ${year}`;
  }

  changeMonth(direction: number): void {
    const newMonth = new Date(this.currentMonthStart);
    newMonth.setMonth(newMonth.getMonth() + direction);
    this.currentMonthStart = newMonth;
    this.updateMonthLabel();
    
    // Recharger le planning avec les nouveaux paramètres
    if (this.selectedPlantId) {
      this.loadPlantPlanningsForMonth(parseInt(this.selectedPlantId), this.currentMonthStart, false);
    } else {
      this.plannings = [];
      this.currentPlantPlannings = null;
    }
  }

  goToCurrentMonth(): void {
    const today = new Date();
    this.currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    this.updateMonthLabel();
    
    // Recharger le planning avec les nouveaux paramètres
    if (this.selectedPlantId) {
      this.loadPlantPlanningsForMonth(parseInt(this.selectedPlantId), this.currentMonthStart, false);
    } else {
      this.plannings = [];
      this.currentPlantPlannings = null;
    }
  }

  getWeekdayNames(): string[] {
    let weekStartDay: number;
    
    if (this.selectedWeekStart === 'auto') {
      // Utiliser la logique basée sur le plant
      const plantLocation = this.selectedPlant?.location || '';
      weekStartDay = this.getWeekStartDay(plantLocation);
    } else {
      // Utiliser le weekStart sélectionné
      weekStartDay = this.getWeekStartDayFromString(this.selectedWeekStart);
    }
    
    // Réorganiser les jours selon le jour de début de semaine
    const allDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const reorderedDays = [];
    
    for (let i = 0; i < 7; i++) {
      const dayIndex = (weekStartDay + i) % 7;
      reorderedDays.push(allDays[dayIndex]);
    }
    
    return reorderedDays;
  }

  // Méthode pour obtenir les noms des jours selon un jour de début spécifique
  getWeekdayNamesForStartDay(startDay: number): string[] {
    const allDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const reorderedDays = [];
    
    for (let i = 0; i < 7; i++) {
      const dayIndex = (startDay + i) % 7;
      reorderedDays.push(allDays[dayIndex]);
    }
    
    return reorderedDays;
  }

  getCalendarDays(): Date[] {
    const days: Date[] = [];
    const year = this.currentMonthStart.getFullYear();
    const month = this.currentMonthStart.getMonth();
    
    // Get first day of month
    const firstDay = new Date(year, month, 1);
    
    let startDate: Date;
    
    if (this.selectedWeekStart === 'auto') {
      // Utiliser la logique basée sur le plant
      const plantLocation = this.selectedPlant?.location || '';
      startDate = this.getStartOfWeek(firstDay, plantLocation);
    } else {
      // Utiliser le weekStart sélectionné
      const weekStartDay = this.getWeekStartDayFromString(this.selectedWeekStart);
      startDate = this.getStartOfWeekForDay(firstDay, weekStartDay);
    }
    
    // Generate 42 days (6 weeks) to ensure we cover the entire month
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    
    return days;
  }

  // ==================== AUTO-REFRESH METHODS ====================

  /**
   * Start automatic refresh
   */
  private startAutoRefresh(): void {
    this.refreshSubscription = interval(this.refreshInterval)
      .pipe(
        tap(() => {
          if (!this.isRefreshing) {
            this.refreshData();
          }
        }),
        catchError(error => {
          console.error('Erreur lors du rafraîchissement automatique:', error);
          return [];
        })
      )
      .subscribe();
  }

  /**
   * Stop automatic refresh
   */
  private stopAutoRefresh(): void {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
      this.refreshSubscription = undefined;
    }
  }

  /**
   * Refresh data smoothly (only if necessary)
   */
  private refreshData(): void {
    if (this.isRefreshing || this.connectionError) {
      return;
    }

    // Only refresh planning if a plant is selected
    if (this.selectedPlantId && this.currentMonthStart) {
      this.loadPlantPlanningsForMonth(parseInt(this.selectedPlantId), this.currentMonthStart, true);
    }
  }



  /**
   * Check if data is being refreshed
   */
  public isDataRefreshing(): boolean {
    return this.isRefreshing;
  }

  /**
   * Force refresh after a modification
   */
  public forceRefreshAfterChange(): void {
    this.lastDataHash = ''; // Reset hash to force reload
    if (this.selectedPlantId && this.currentMonthStart) {
      this.loadPlantPlanningsForMonth(parseInt(this.selectedPlantId), this.currentMonthStart, false);
    }
  }

  // ==================== USER SELECTION METHODS ====================

  /**
   * Get available admins (not selected)
   */
  getAvailableAdmins(): Admin[] {
    const selectedIds = this.getSelectedAdminIds();
    return this.admins.filter(admin => !selectedIds.includes(admin.id));
  }

  /**
   * Get available technicians (not selected)
   */
  getAvailableTechnicians(): ActiveTechnician[] {
    const selectedIds = this.getAllSelectedTechnicianIds();
    return this.technicians.filter(tech => !selectedIds.includes(tech.id));
  }

  /**
   * Get selected admin IDs
   */
  getSelectedAdminIds(): number[] {
    return this.createWeeklyPlanningForm.get('adminUserIds')?.value || [];
  }

  /**
   * Get selected technician IDs for a specific shift
   */
  getSelectedTechnicianIds(shift: string): number[] {
    const controlName = `${shift}UserIds`;
    return this.createWeeklyPlanningForm.get(controlName)?.value || [];
  }

  /**
   * Get all selected technician IDs (all shifts combined)
   */
  getAllSelectedTechnicianIds(): number[] {
    const morningIds = this.getSelectedTechnicianIds('morning');
    const afternoonIds = this.getSelectedTechnicianIds('afternoon');
    const nightIds = this.getSelectedTechnicianIds('night');
    return [...morningIds, ...afternoonIds, ...nightIds];
  }

  /**
   * Get an admin by their ID
   */
  getAdminById(id: number): Admin | undefined {
    return this.admins.find(admin => admin.id === id);
  }

  /**
   * Get a technician by their ID
   */
  getTechnicianById(id: number): ActiveTechnician | undefined {
    return this.technicians.find(tech => tech.id === id);
  }

  /**
   * Add an admin to the shift
   */
  addAdminToShift(adminId: number): void {
    const currentIds = this.getSelectedAdminIds();
    if (!currentIds.includes(adminId)) {
      currentIds.push(adminId);
      this.createWeeklyPlanningForm.patchValue({
        adminUserIds: currentIds
      });
    }
  }

  /**
   * Remove an admin from the shift
   */
  removeAdminFromShift(adminId: number): void {
    const currentIds = this.getSelectedAdminIds();
    const updatedIds = currentIds.filter(id => id !== adminId);
    this.createWeeklyPlanningForm.patchValue({
      adminUserIds: updatedIds
    });
  }

  /**
   * Add a technician to the specified shift
   */
  addTechnicianToShift(shift: string, techId: number): void {
    const controlName = `${shift}UserIds`;
    const currentIds = this.getSelectedTechnicianIds(shift);
    if (!currentIds.includes(techId)) {
      currentIds.push(techId);
      this.createWeeklyPlanningForm.patchValue({
        [controlName]: currentIds
      });
    }
  }

  /**
   * Retirer un technicien du shift spécifié
   */
  removeTechnicianFromShift(shift: string, techId: number): void {
    const controlName = `${shift}UserIds`;
    const currentIds = this.getSelectedTechnicianIds(shift);
    const updatedIds = currentIds.filter(id => id !== techId);
    this.createWeeklyPlanningForm.patchValue({
      [controlName]: updatedIds
    });
  }

  // ==================== EDIT DAY PLANNING METHODS ====================

  /**
   * Obtenir les admins disponibles pour la modale Edit Day (non sélectionnés)
   */
  getAvailableAdminsForEdit(): Admin[] {
    const selectedIds = this.getSelectedAdminIdsForEdit();
    return this.admins.filter(admin => !selectedIds.includes(admin.id));
  }

  /**
   * Obtenir les techniciens disponibles pour la modale Edit Day (non sélectionnés)
   */
  getAvailableTechniciansForEdit(): ActiveTechnician[] {
    const selectedIds = this.getAllSelectedTechnicianIdsForEdit();
    return this.technicians.filter(tech => !selectedIds.includes(tech.id));
  }

  /**
   * Obtenir les IDs des admins sélectionnés pour Edit Day
   */
  getSelectedAdminIdsForEdit(): number[] {
    return this.editDayForm.get('adminUserIds')?.value || [];
  }

  /**
   * Obtenir les IDs des techniciens sélectionnés pour un shift spécifique dans Edit Day
   */
  getSelectedTechnicianIdsForEdit(shift: string): number[] {
    const controlName = `${shift}UserIds`;
    return this.editDayForm.get(controlName)?.value || [];
  }

  /**
   * Obtenir tous les IDs des techniciens sélectionnés dans Edit Day (tous shifts confondus)
   */
  getAllSelectedTechnicianIdsForEdit(): number[] {
    const morningIds = this.getSelectedTechnicianIdsForEdit('morning');
    const afternoonIds = this.getSelectedTechnicianIdsForEdit('afternoon');
    const nightIds = this.getSelectedTechnicianIdsForEdit('night');
    return [...morningIds, ...afternoonIds, ...nightIds];
  }

  /**
   * Ajouter un admin au shift dans Edit Day
   */
  addAdminToEditShift(adminId: number): void {
    const currentIds = this.getSelectedAdminIdsForEdit();
    if (!currentIds.includes(adminId)) {
      currentIds.push(adminId);
      this.editDayForm.patchValue({
        adminUserIds: currentIds
      });
    }
  }

  /**
   * Retirer un admin du shift dans Edit Day
   */
  removeAdminFromEditShift(adminId: number): void {
    const currentIds = this.getSelectedAdminIdsForEdit();
    const updatedIds = currentIds.filter(id => id !== adminId);
    this.editDayForm.patchValue({
      adminUserIds: updatedIds
    });
  }

  /**
   * Ajouter un technicien au shift spécifié dans Edit Day
   */
  addTechnicianToEditShift(shift: string, techId: number): void {
    const controlName = `${shift}UserIds`;
    const currentIds = this.getSelectedTechnicianIdsForEdit(shift);
    if (!currentIds.includes(techId)) {
      currentIds.push(techId);
      this.editDayForm.patchValue({
        [controlName]: currentIds
      });
    }
  }

  /**
   * Retirer un technicien du shift spécifié dans Edit Day
   */
  removeTechnicianFromEditShift(shift: string, techId: number): void {
    const controlName = `${shift}UserIds`;
    const currentIds = this.getSelectedTechnicianIdsForEdit(shift);
    const updatedIds = currentIds.filter(id => id !== techId);
    this.editDayForm.patchValue({
      [controlName]: updatedIds
    });
  }

  // ==================== LIFECYCLE METHODS ====================

  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }


}