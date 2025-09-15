import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-container">
      <div class="login-background">
        <div class="background-shapes">
          <div class="shape shape-1"></div>
          <div class="shape shape-2"></div>
          <div class="shape shape-3"></div>
        </div>
      </div>
      
      <div class="login-card">
        <div class="login-header">
          <div class="header-icon">
            <div class="icon-circle">
              <i class="pi pi-user"></i>
            </div>
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to your TeConnectivity space</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <div class="input-wrapper">
              <i class="pi pi-envelope input-icon"></i>
              <input 
                type="email" 
                id="email" 
                formControlName="email" 
                class="form-control"
                placeholder="Enter your email"
                [class.error]="isFieldInvalid('email')"
              >
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('email')">
              <i class="pi pi-exclamation-triangle"></i>
              A valid email is required
            </div>
          </div>

          <div class="form-group">
            <div class="input-wrapper">
              <i class="pi pi-lock input-icon"></i>
              <input 
                type="password" 
                id="password" 
                formControlName="password" 
                class="form-control"
                placeholder="Enter your password"
                [class.error]="isFieldInvalid('password')"
              >
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('password')">
              <i class="pi pi-exclamation-triangle"></i>
              Password is required
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="loginForm.invalid || isLoading" class="btn btn-primary">
              <span *ngIf="!isLoading">
                <i class="pi pi-sign-in"></i>
                Sign In
              </span>
              <span *ngIf="isLoading" class="loading-spinner">
                <i class="pi pi-spin pi-spinner"></i>
              </span>
            </button>
          </div>

          <div class="error-alert" *ngIf="errorMessage">
            <i class="pi pi-exclamation-circle"></i>
            {{ errorMessage }}
          </div>
        </form>

        <div class="form-footer">
          <p>
            Don't have an account yet?
            <button type="button" (click)="goToRegister()" class="btn btn-secondary">
              <i class="pi pi-user-plus"></i>
              Create account
            </button>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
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

    .login-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 24px;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
      width: 100%;
      max-width: 600px;
      padding: 50px;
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

    .login-header {
      margin-bottom: 40px;
    }

    .header-icon {
      margin-bottom: 20px;
      display: flex;
      justify-content: center;
    }

    .icon-circle {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background-color: #E98300;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 15px rgba(233, 131, 0, 0.3);
    }

    .icon-circle i {
      font-size: 45px;
      color: white;
    }

    h1 {
      font-size: 3rem;
      font-weight: bold;
      color: #333;
      margin-bottom: 15px;
    }

    p {
      font-size: 1.3rem;
      color: #E98300;
      margin-bottom: 40px;
    }

    .login-form {
      text-align: left;
    }

    .form-group {
      margin-bottom: 30px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      border: 2px solid #e1e5e9;
      border-radius: 12px;
      padding: 18px 25px;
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
      padding-left: 45px; /* Adjust for icon */
      border: none;
      font-size: 18px;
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
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .error-message i {
      font-size: 14px;
    }

    .form-actions {
      margin-top: 40px;
    }

    .btn {
      width: 100%;
      padding: 18px 30px;
      border: none;
      border-radius: 12px;
      font-size: 18px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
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
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-alert i {
      font-size: 18px;
    }

    .form-footer {
      margin-top: 30px;
      text-align: center;
    }

    .form-footer p {
      color: #E98300;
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
      .login-card {
        margin: 1rem;
        padding: 2.5rem;
        max-width: 500px;
      }

      h1 {
        font-size: 2.5rem;
      }

      p {
        font-size: 1.1rem;
      }

      .icon-circle {
        width: 80px;
        height: 80px;
      }

      .icon-circle i {
        font-size: 36px;
      }

      .form-control {
        font-size: 16px;
      }

      .btn {
        font-size: 16px;
        padding: 15px 24px;
      }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          // Redirection selon le rôle de l'utilisateur
          let redirectUrl = '/dashboard';
          
          if (response.role === 'Technicien') {
            redirectUrl = '/technician-dashboard';
          }
          
          // Vérifier s'il y a une URL de retour spécifique
          const returnUrl = this.route.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            redirectUrl = returnUrl;
          }
          
          this.router.navigateByUrl(redirectUrl);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Login error';
        }
      });
    }
  }

  goToRegister(): void {
    this.router.navigate(['/auth/register']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }
} 