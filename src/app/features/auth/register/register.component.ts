import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { RegisterRequest } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="register-container">
      <div class="background-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
      </div>
      <div class="register-card">
        <div class="register-header">
          <div class="header-icon">
            <div class="icon-circle">
              <i class="pi pi-user-plus"></i>
            </div>
          </div>
          <h1>Create Account</h1>
          <p>Join the TeConnectivity team</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="register-form">
          <div class="form-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <div class="input-wrapper">
                <i class="pi pi-user input-icon"></i>
                <input
                  type="text"
                  id="firstName"
                  formControlName="firstName"
                  placeholder="Enter your first name"
                  class="form-control"
                  [class.error]="isFieldInvalid('firstName')"
                />
              </div>
              <div class="error-message" *ngIf="isFieldInvalid('firstName')">
                First name is required
              </div>
            </div>

            <div class="form-group">
              <label for="lastName">Last Name</label>
              <div class="input-wrapper">
                <i class="pi pi-user input-icon"></i>
                <input
                  type="text"
                  id="lastName"
                  formControlName="lastName"
                  placeholder="Enter your last name"
                  class="form-control"
                  [class.error]="isFieldInvalid('lastName')"
                />
              </div>
              <div class="error-message" *ngIf="isFieldInvalid('lastName')">
                Last name is required
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <div class="input-wrapper">
              <i class="pi pi-envelope input-icon"></i>
              <input
                type="email"
                id="email"
                formControlName="email"
                placeholder="Enter your email"
                class="form-control"
                [class.error]="isFieldInvalid('email')"
              />
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('email')">
              A valid email is required
            </div>
          </div>

          <div class="form-group">
            <label for="teId">TE ID</label>
            <div class="input-wrapper">
              <i class="pi pi-id-card input-icon"></i>
              <input
                type="text"
                id="teId"
                formControlName="teId"
                placeholder="Your TE ID"
                class="form-control"
                [class.error]="isFieldInvalid('teId')"
              />
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('teId')">
              TE ID is required
            </div>
          </div>

          <div class="form-group">
            <label for="station">Station</label>
            <div class="input-wrapper">
              <i class="pi pi-map-marker input-icon"></i>
              <input
                type="text"
                id="station"
                formControlName="station"
                placeholder="Enter your station (optional)"
                class="form-control"
                [class.error]="isFieldInvalid('station')"
              />
            </div>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <i class="pi pi-lock input-icon"></i>
              <input
                type="password"
                id="password"
                formControlName="password"
                placeholder="Enter your password"
                class="form-control"
                [class.error]="isFieldInvalid('password')"
              />
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('password')">
              Password must contain at least 6 characters
            </div>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <div class="input-wrapper">
              <i class="pi pi-lock input-icon"></i>
              <input
                type="password"
                id="confirmPassword"
                formControlName="confirmPassword"
                placeholder="Confirm your password"
                class="form-control"
                [class.error]="isFieldInvalid('confirmPassword')"
              />
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('confirmPassword')">
              Passwords do not match
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="registerForm.invalid || isLoading" class="btn btn-primary">
              <i *ngIf="!isLoading" class="pi pi-user-plus"></i>
              <span *ngIf="!isLoading">Create Account</span>
              <span *ngIf="isLoading" class="loading-spinner">⏳</span>
            </button>
          </div>

          <div class="error-alert" *ngIf="errorMessage">
            {{ errorMessage }}
          </div>
        </form>

        <div class="form-footer">
          <p>
            Already have an account?
            <button type="button" (click)="goToLogin()" class="btn btn-secondary">
              <i class="pi pi-sign-in"></i>
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #E98300 0%, #ff6b35 100%);
      padding: 2rem;
      font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      position: relative;
      overflow: hidden;
    }

    /* Formes de fond animées */
    .background-shapes {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }

    .shape {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      animation: float 6s ease-in-out infinite;
    }

    .shape-1 {
      width: 80px;
      height: 80px;
      top: 20%;
      left: 10%;
      animation-delay: 0s;
    }

    .shape-2 {
      width: 120px;
      height: 120px;
      top: 60%;
      right: 15%;
      animation-delay: 2s;
    }

    .shape-3 {
      width: 60px;
      height: 60px;
      bottom: 20%;
      left: 20%;
      animation-delay: 4s;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(180deg); }
    }

    .register-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 20px;
      box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
      width: 100%;
      max-width: 600px;
      min-height: 450px;
      padding: 30px;
      text-align: center;
      animation: fadeInUp 0.6s ease-out;
      position: relative;
      z-index: 2;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .register-header {
      margin-bottom: 25px;
    }

    .logo-container {
      margin-bottom: 20px;
      display: flex;
      justify-content: center;
    }

    h1 {
      font-size: 2.2rem;
      font-weight: bold;
      color: #333;
      margin-bottom: 10px;
    }

    p {
      font-size: 1.1rem;
      color: #E98300;
      margin-bottom: 25px;
    }

    .register-form {
      text-align: left;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 15px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      font-size: 16px;
      color: #555;
      margin-bottom: 10px;
      font-weight: 600;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      border: 2px solid #e1e5e9;
      border-radius: 10px;
      padding: 12px 18px;
      background: #f8f9fa;
      transition: all 0.3s ease;
    }

    .input-wrapper:focus-within {
      border-color: #E98300;
      background: white;
      box-shadow: 0 0 0 3px rgba(233, 131, 0, 0.1);
    }

    .input-wrapper.error {
      border-color: #e74c3c;
    }

    .input-icon {
      position: absolute;
      left: 18px;
      color: #E98300;
      font-size: 20px;
    }

    .form-control {
      width: 100%;
      padding-left: 35px;
      border: none;
      font-size: 16px;
      transition: all 0.3s ease;
      box-sizing: border-box;
      background: transparent;
    }

    .form-control:focus {
      outline: none;
    }

    .form-control.error {
      border-color: #e74c3c;
    }

    .error-message {
      color: #e74c3c;
      font-size: 12px;
      margin-top: 5px;
      font-weight: 500;
    }

    .form-actions {
      margin-top: 25px;
    }

    .btn {
      width: 100%;
      padding: 14px 24px;
      border: none;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #1E3A8A 0%, #1e40af 100%);
      color: white;
      box-shadow: 0 8px 25px rgba(30, 58, 138, 0.4);
    }

    .btn-primary:hover:not(:disabled) {
      background: linear-gradient(135deg, #1e40af 0%, #1E3A8A 100%);
      transform: translateY(-2px);
      box-shadow: 0 15px 35px rgba(30, 58, 138, 0.6);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: transparent;
      color: #1E3A8A;
      border: 2px solid #1E3A8A;
      font-weight: 600;
      margin-top: 15px;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #1E3A8A;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(30, 58, 138, 0.3);
    }

    .error-alert {
      background: #fff5f5;
      color: #e74c3c;
      padding: 12px;
      border-radius: 8px;
      margin-top: 15px;
      font-size: 14px;
      border: 1px solid #fed7d7;
    }

    .form-footer {
      margin-top: 20px;
      text-align: center;
    }

    .form-footer p {
      color: #666;
      margin: 0;
    }

    .loading-spinner {
      display: inline-block;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .register-card {
        margin: 1rem;
        padding: 20px;
        max-width: 500px;
        min-height: 400px;
      }

      h1 {
        font-size: 1.8rem;
      }

      p {
        font-size: 1rem;
      }

      .icon-circle {
        width: 60px;
        height: 60px;
      }

      .icon-circle i {
        font-size: 28px;
      }

      .form-control {
        font-size: 16px;
      }

      .btn {
        font-size: 16px;
        padding: 15px 24px;
      }

      label {
        font-size: 14px;
      }
    }

    .header-icon {
      margin-bottom: 25px;
      display: flex;
      justify-content: center;
    }

    .icon-circle {
      width: 70px;
      height: 70px;
      background-color: #E98300;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 15px rgba(233, 131, 0, 0.3);
    }

    .icon-circle i {
      font-size: 32px;
      color: white;
    }

    .btn i {
      font-size: 16px;
      line-height: 1;
    }

    .btn span {
      line-height: 1;
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      teId: ['', [Validators.required]],
      station: [''],
      role: ['Admin', [Validators.required]], // Always Admin as per backend requirement
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }

    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const userData: RegisterRequest = {
        firstName: this.registerForm.get('firstName')?.value,
        lastName: this.registerForm.get('lastName')?.value,
        email: this.registerForm.get('email')?.value,
        teId: this.registerForm.get('teId')?.value,
        station: this.registerForm.get('station')?.value,
        role: this.registerForm.get('role')?.value,
        password: this.registerForm.get('password')?.value
      };

      this.authService.register(userData).subscribe({
        next: () => {
          this.isLoading = false;
          this.successMessage = 'Admin account created successfully! Redirecting to login page...';
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          // Handle specific backend error messages
          if (error.error?.message) {
            this.errorMessage = error.error.message;
          } else if (error.status === 400) {
            this.errorMessage = 'Invalid data provided. Please check your information.';
          } else if (error.status === 409) {
            this.errorMessage = 'A user with this email already exists.';
          } else {
            this.errorMessage = 'Error creating account. Please try again.';
          }
        }
      });
    }
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }
} 