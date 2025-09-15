import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UsersService } from '../../core/services/users.service';
import { AuthService } from '../../core/services/auth.service';
import { User, UserCreateDto, UserUpdateDto, UserUpdateBackendDto, UserCreateDtoBackend, AdminSelfUpdateDto } from '../../core/models/user.model';
import { UnifiedNavbarComponent } from '../../core/components/unified-navbar.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, UnifiedNavbarComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  admins: any[] = [];
  currentUser: User | null = null;
  loading = false;
  error = '';
  success = '';
  
  // Math utility for template
  Math = Math;
  
  // Formulaires
  editForm: FormGroup;
  assignSupervisorForm: FormGroup;
  createForm: FormGroup;
  editProfileForm: FormGroup;
  
  // États
  editingUser: User | null = null;
  assigningSupervisor: User | null = null;
  showAssignModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showCreateModal = false;
  showAccountModal = false;
  showEditProfileModal = false;
  userToDelete: User | null = null;
  searchTerm: string = '';
  filteredUsers: User[] = [];
  currentPage = 1;
  pageSize = 5;
  
  get totalPages(): number {
    return Math.ceil(this.filteredUsers.length / this.pageSize);
  }
  
  get canLoadMore(): boolean { 
    return this.currentPage < this.totalPages; 
  }
  
  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }
  
  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.filteredUsers.length);
  }
  
  nextPage(): void {
    if (this.canLoadMore) {
      this.currentPage++;
    }
  }
  
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  constructor(
    private usersService: UsersService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.editForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      accountStatus: ['', Validators.required],
      station: [''],
      contractType: [''],
      startDate: [''],
      endDate: [''],
      soldeDeConge: [0],
      password: [''] // Nouveau champ optionnel pour le mot de passe
    });

    this.assignSupervisorForm = this.fb.group({
      supervisorId: ['', Validators.required]
    });

    this.createForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      teId: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      station: [''],
      contractType: [''],
      startDate: [''],
      endDate: [''],
      soldeDeConge: [0]
    });

    this.editProfileForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: ['', Validators.email],
      teId: [''],
      station: [''],
      contractType: [''],
      startDate: [''],
      endDate: [''],
      soldeDeConge: [0],
      role: [''],
      password: ['']
    });
  }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadUsers();
    this.loadAdmins();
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

  loadUsers(): void {
    this.loading = true;
    this.usersService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        this.currentPage = 1; // Reset to default
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error loading users';
        this.loading = false;
        console.error('Error loading users:', error);
      }
    });
  }

  loadAdmins(): void {
    this.usersService.getAdmins().subscribe({
      next: (admins) => {
        this.admins = admins;
        console.log('Admins loaded:', admins);
      },
      error: (error) => {
        console.error('Error loading admins:', error);
        this.error = 'Error loading admins list';
        setTimeout(() => this.error = '', 3000);
      }
    });
  }

  // ===== CRÉATION D'UTILISATEUR =====
  openCreateModal(): void {
    this.createForm.reset();
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.createForm.reset();
  }

  createUser(): void {
    if (this.createForm.valid) {
      // Validation supplémentaire pour les dates
      const startDate = this.createForm.get('startDate')?.value;
      const endDate = this.createForm.get('endDate')?.value;
      
      if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
        this.error = 'End date must be after start date';
        setTimeout(() => this.error = '', 3000);
        return;
      }
      
      this.loading = true;
      const formValue = this.createForm.value;
      
      // Créer un DTO de création valide
      const userData: UserCreateDto = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        teId: formValue.teId,
        email: formValue.email,
        password: formValue.password,
        station: formValue.station || '',
        contractType: formValue.contractType || '',
        startDate: formValue.startDate || new Date().toISOString().split('T')[0],
        endDate: formValue.endDate || undefined,
        soldeDeConge: formValue.soldeDeConge || 0,
        accountStatus: 'Active' // Nouveaux utilisateurs sont actifs par défaut
      };
      
      console.log('Sending create data:', userData);
      
      this.usersService.createUser(userData).subscribe({
        next: (response) => {
          this.success = response.message || 'User created successfully';
          this.loadUsers();
          this.closeCreateModal();
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          console.error('Error creating user:', error);
          this.error = this.getErrorMessage(error);
          this.loading = false;
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
  }

  // ===== GESTION DES ERREURS =====
  getErrorMessage(error: any): string {
    console.log('Full error object:', error);
    console.log('Error status:', error.status);
    console.log('Error statusText:', error.statusText);
    console.log('Error URL:', error.url);
    console.log('Error headers:', error.headers);
    
    if (error.error) {
      console.log('Error.error:', error.error);
      console.log('Error.error type:', typeof error.error);
      
      if (typeof error.error === 'string') {
        return error.error;
      } else if (error.error.message) {
        return error.error.message;
      } else if (error.error.detail) {
        return error.error.detail;
      } else if (error.error.errors) {
        // Gérer les erreurs de validation multiples
        console.log('Validation errors object:', error.error.errors);
        console.log('Validation errors keys:', Object.keys(error.error.errors));
        console.log('Validation errors values:', Object.values(error.error.errors));
        
        const validationErrors = Object.values(error.error.errors).flat();
        console.log('Flattened validation errors:', validationErrors);
        
        return Array.isArray(validationErrors) ? validationErrors.join(', ') : 'Validation errors occurred';
      }
    }
    
    // Ajouter le code de statut pour le débogage
    if (error.status) {
      return `Server error (Status: ${error.status})`;
    }
    
    return 'An error occurred';
  }

  openEditModal(user: User): void {
    this.editingUser = user;
    this.editForm.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      accountStatus: user.accountStatus,
      station: user.station || '',
      contractType: user.contractType || '',
      startDate: user.startDate || '',
      endDate: user.endDate || '',
      soldeDeConge: user.soldeDeConge || 0,
      password: '' // Initialiser le mot de passe comme vide
    });
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
    this.editForm.reset();
  }

  saveUser(): void {
    if (this.editForm.valid && this.editingUser) {
      // Validation supplémentaire pour les dates
      const startDate = this.editForm.get('startDate')?.value;
      const endDate = this.editForm.get('endDate')?.value;
      
      if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
        this.error = 'End date must be after start date';
        setTimeout(() => this.error = '', 3000);
        return;
      }
      
      this.loading = true;
      const formValue = this.editForm.value;
      
      // Créer un DTO de mise à jour valide (utiliser UserCreateDtoBackend comme le backend)
      const updatedData: UserCreateDtoBackend = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        teId: this.editingUser.teId, // Garder le TEId existant
        email: formValue.email,
        password: formValue.password || 'KEEP_CURRENT_PASSWORD', // Marqueur spécial pour garder l'ancien mot de passe
        station: formValue.station || '',
        contractType: formValue.contractType || '',
        startDate: formValue.startDate || new Date().toISOString().split('T')[0],
        endDate: formValue.endDate || undefined,
        soldeDeConge: formValue.soldeDeConge || 0,
        accountStatus: formValue.accountStatus
      };
      
      console.log('Sending update data:', updatedData);
      console.log('Data type:', typeof updatedData);
      console.log('Data stringified:', JSON.stringify(updatedData, null, 2));
      
      this.usersService.updateUser(this.editingUser.teId, updatedData).subscribe({
        next: (response) => {
          this.success = response.message || 'User updated successfully';
          this.loadUsers();
          this.closeEditModal();
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
                  error: (error) => {
            console.error('Error updating user:', error);
            this.error = this.getErrorMessage(error);
            this.loading = false;
            setTimeout(() => this.error = '', 3000);
          }
      });
    }
  }

  openAssignSupervisorModal(user: User): void {
    this.assigningSupervisor = user;
    this.assignSupervisorForm.reset();
    this.showAssignModal = true;
  }

  closeAssignSupervisorModal(): void {
    this.showAssignModal = false;
    this.assigningSupervisor = null;
    this.assignSupervisorForm.reset();
  }

  assignSupervisor(): void {
    if (this.assignSupervisorForm.valid && this.assigningSupervisor) {
      this.loading = true;
      const supervisorId = this.assignSupervisorForm.get('supervisorId')?.value;
      
      this.usersService.assignSupervisor(this.assigningSupervisor.teId, supervisorId).subscribe({
        next: (response) => {
          this.success = response.message || 'Supervisor assigned successfully';
          this.loadUsers();
          this.loadAdmins(); // Recharger les admins au cas où
          this.closeAssignSupervisorModal();
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          console.error('Error assigning supervisor:', error);
          this.error = this.getErrorMessage(error);
          this.loading = false;
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
  }

  openDeleteModal(user: User): void {
    this.userToDelete = user;
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.userToDelete = null;
  }

  deleteUser(): void {
    if (this.userToDelete) {
      this.loading = true;
      this.usersService.deleteUser(this.userToDelete.teId).subscribe({
        next: (response) => {
          this.success = response.message || 'User deleted successfully';
          this.loadUsers();
          this.closeDeleteModal();
          this.loading = false;
          setTimeout(() => this.success = '', 3000);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.error = this.getErrorMessage(error);
          this.loading = false;
          setTimeout(() => this.error = '', 3000);
        }
      });
    }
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

  filterUsers(): void {
    this.currentPage = 1; // Reset to default
    if (!this.searchTerm.trim()) {
      this.filteredUsers = this.users;
    } else {
      const searchLower = this.searchTerm.toLowerCase();
      this.filteredUsers = this.users.filter(user => 
        user.firstName.toLowerCase().includes(searchLower) ||
        user.lastName.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.teId.toLowerCase().includes(searchLower)
      );
    }
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.currentPage = 1; // Reset to default
    this.filteredUsers = this.users;
  }

  getSupervisorName(supervisorId?: number): string {
    if (!supervisorId) return 'None';
    const supervisor = this.admins.find(admin => admin.id === supervisorId);
    return supervisor ? `${supervisor.firstName} ${supervisor.lastName}` : 'Unknown';
  }

  getRoleLabel(role: string): string {
    const roleLabels: { [key: string]: string } = {
      'Admin': 'Administrator',
      'Supervisor': 'Supervisor',
      'Technician': 'Technician'
    };
    return roleLabels[role] || role;
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'Active': 'Active',
      'Inactive': 'Inactive',
      'Suspended': 'Suspended'
    };
    return statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'Active': 'status-active',
      'Inactive': 'status-inactive',
      'Suspended': 'status-suspended'
    };
    return statusClasses[status] || '';
  }

  // Méthodes pour l'édition du profil
  openEditProfileModal(): void {
    if (this.currentUser) {
      this.editProfileForm.patchValue({
        firstName: this.currentUser.firstName || '',
        lastName: this.currentUser.lastName || '',
        email: this.currentUser.email || '',
        teId: this.currentUser.teId || '',
        station: this.currentUser.station || '',
        contractType: this.currentUser.contractType || '',
        startDate: this.currentUser.startDate || '',
        endDate: this.currentUser.endDate || '',
        soldeDeConge: this.currentUser.soldeDeConge || 0,
        role: this.currentUser.role || '',
        password: ''
      });
      this.showEditProfileModal = true;
    }
  }

  closeEditProfileModal(): void {
    this.showEditProfileModal = false;
    this.editProfileForm.reset();
  }

  updateMyProfile(): void {
    if (this.editProfileForm.valid && this.currentUser) {
      const formValue = this.editProfileForm.value;
      
      // Préparer les données pour l'API (seulement les champs non vides)
      const profileData: AdminSelfUpdateDto = {};
      
      if (formValue.firstName?.trim()) profileData.firstName = formValue.firstName.trim();
      if (formValue.lastName?.trim()) profileData.lastName = formValue.lastName.trim();
      if (formValue.email?.trim()) profileData.email = formValue.email.trim();
      if (formValue.teId?.trim()) profileData.teId = formValue.teId.trim();
      if (formValue.station?.trim()) profileData.station = formValue.station.trim();
      if (formValue.contractType?.trim()) profileData.contractType = formValue.contractType.trim();
      if (formValue.startDate) profileData.startDate = formValue.startDate;
      if (formValue.endDate) profileData.endDate = formValue.endDate;
      if (formValue.soldeDeConge !== null && formValue.soldeDeConge !== undefined) profileData.soldeDeConge = formValue.soldeDeConge;
      if (formValue.role?.trim()) profileData.role = formValue.role.trim();
      if (formValue.password?.trim()) profileData.password = formValue.password.trim();

      this.usersService.updateMyProfile(profileData).subscribe({
        next: (response: any) => {
          console.log('Profile updated successfully:', response);
          this.success = 'Profile updated successfully!';
          this.closeEditProfileModal();
          
          // Mettre à jour les données utilisateur localement
          if (response.user) {
            this.currentUser = { ...this.currentUser, ...response.user };
            this.authService.updateCurrentUser(this.currentUser!);
          }
          
          setTimeout(() => this.success = '', 3000);
        },
        error: (error: any) => {
          console.error('Error updating profile:', error);
          this.error = error.error?.message || 'Failed to update profile. Please try again.';
          setTimeout(() => this.error = '', 5000);
        }
      });
    }
  }
} 

