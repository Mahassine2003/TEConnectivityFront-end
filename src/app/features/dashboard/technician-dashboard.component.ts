import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { LeaveRequestsService } from '../../core/services/leave-requests.service';
import { LeaveRequestResponse, CreateLeaveRequestRequest, LeaveBalance } from '../../core/models/leave-request.model';
import { environment } from '../../../environments/environment';
import { TechnicianNavbarComponent } from '../../core/components/technician-navbar.component';

@Component({
  selector: 'app-technician-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TechnicianNavbarComponent],
  template: `
    <div class="dashboard-container">
      <!-- Navigation technicien -->
      <app-technician-navbar
        [userName]="currentUser?.firstName || 'User'"
        [userRole]="currentUser?.role || 'Technicien'"
        (logout)="logout()">
      </app-technician-navbar>

      <!-- Contenu principal -->
      <div class="main-content">
        <div class="dashboard-card">
          <!-- Welcome banner -->
          <div class="welcome-banner">
            <h1>Welcome to TEConnectivity</h1>
            <p>Manage your profile, leave requests and view your planning!</p>
          </div>

          <!-- Navigation des sections -->
          <div class="section-nav">
            <button 
              (click)="activeSection = 'dashboard'" 
              [class.active]="activeSection === 'dashboard'"
              class="nav-btn"
            >
              Dashboard
            </button>
            <button 
              (click)="activeSection = 'leave-request'" 
              [class.active]="activeSection === 'leave-request'"
              class="nav-btn"
            >
              Create Request
            </button>
            <button 
              (click)="activeSection = 'my-leaves'" 
              [class.active]="activeSection === 'my-leaves'"
              class="nav-btn"
            >
              Requests
            </button>
            <button 
              (click)="activeSection = 'planning'" 
              [class.active]="activeSection === 'planning'"
              class="nav-btn"
            >
              My Planning
            </button>
          </div>

          <!-- Section Dashboard -->
          <div *ngIf="activeSection === 'dashboard'" class="section">
            <!-- Account Information (Profile) -->
            <div class="section">
              <h3>My Profile</h3>
              <div class="info-grid">
                <div class="info-item">
                  <div class="info-content">
                    <label>Full Name</label>
                    <span>{{ currentUser?.firstName }} {{ currentUser?.lastName || 'Not defined' }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <div class="info-content">
                    <label>Email</label>
                    <span>{{ currentUser?.email }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <div class="info-content">
                    <label>TE ID</label>
                    <span>{{ currentUser?.teId || 'Not defined' }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <div class="info-content">
                    <label>Station</label>
                    <span>{{ currentUser?.station || 'Not defined' }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <div class="info-content">
                    <label>Role</label>
                    <span class="role-badge">{{ currentUser?.role }}</span>
                  </div>
                </div>
                
                <div class="info-item">
                  <div class="info-content">
                    <label>Account Status</label>
                    <span class="status-badge" [class]="'status-' + (currentUser?.accountStatus || 'inactive')">
                      {{ currentUser?.accountStatus || 'Inactive' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Leave Balance Section -->
            <div class="section" *ngIf="leaveBalance">
              <h3>My Leave Balance</h3>
              <div class="leave-balance-grid">
                <div class="balance-card remaining">
                  <div class="balance-content">
                    <label>Available Days</label>
                    <span class="balance-value">{{ leaveBalance.remaining }}</span>
                  </div>
                </div>
                
                <div class="balance-card taken">
                  <div class="balance-content">
                    <label>Days Taken</label>
                    <span class="balance-value">{{ getTakenDays() }}</span>
                  </div>
                </div>
                
                <div class="balance-card total">
                  <div class="balance-content">
                    <label>Total Allocated</label>
                    <span class="balance-value">{{ getTotalAllocated() }}</span>
                  </div>
                </div>
              </div>
              
            </div>
          </div>

          <!-- Section Create Request -->
          <div *ngIf="activeSection === 'leave-request'" class="section">
            <h3>Create Request</h3>
            <form [formGroup]="leaveRequestForm" (ngSubmit)="onSubmitLeaveRequest()" class="leave-form">
              <div class="form-row">
                <div class="form-group">
                  <label for="startDate">Start Date *</label>
                  <!-- Input for recovery type (no min restriction) -->
                  <input 
                    *ngIf="leaveRequestForm.get('leaveType')?.value === 'recovery'"
                    type="date" 
                    id="startDate" 
                    formControlName="startDate" 
                    class="form-control"
                    [class.error]="isFieldInvalid('startDate') || hasDateValidationError()"
                  >
                  
                  <!-- Input for other types (with min restriction) -->
                  <input 
                    *ngIf="leaveRequestForm.get('leaveType')?.value !== 'recovery'"
                    type="date" 
                    id="startDate" 
                    formControlName="startDate" 
                    class="form-control"
                    [class.error]="isFieldInvalid('startDate') || hasDateValidationError()"
                    [min]="today"
                  >
                  <div class="error-message" *ngIf="isFieldInvalid('startDate') && !hasDateValidationError()">
                    Start date is required
                  </div>
                  <div class="error-message" *ngIf="hasDateValidationError()">
                    <span *ngIf="leaveRequestForm.get('leaveType')?.value === 'recovery'">
                      Recovery requests can only be made for dates within the last year.
                    </span>
                    <span *ngIf="leaveRequestForm.get('leaveType')?.value !== 'recovery'">
                      Start date must be today or in the future for this request type.
                    </span>
                  </div>
                </div>

                <div class="form-group">
                  <label for="duration">Duration (days) *</label>
                  <input 
                    type="number" 
                    id="duration" 
                    formControlName="duration" 
                    class="form-control"
                    min="1"
                    max="30"
                    [class.error]="isFieldInvalid('duration')"
                  >
                  <div class="error-message" *ngIf="isFieldInvalid('duration')">
                    Duration is required (1-30 days)
                  </div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="leaveType">Request Type *</label>
                  <select 
                    id="leaveType" 
                    formControlName="leaveType" 
                    class="form-control"
                    [class.error]="isFieldInvalid('leaveType')"
                  >
                    <option value="">Select request type</option>
                    <option value="recovery">Recovery</option>
                    <option value="sick">Sick</option>
                    <option value="maternity">Maternity</option>
                    <option value="vacation">Vacation</option>
                    <option value="personal">Personal</option>
                    <option value="emergency">Emergency</option>
                  </select>
                  <div class="error-message" *ngIf="isFieldInvalid('leaveType')">
                    Request type is required
                  </div>
                </div>
              </div>

              <div class="form-group">
                <label for="userComment">Comment (optional)</label>
                <textarea 
                  id="userComment" 
                  formControlName="userComment" 
                  class="form-control"
                  rows="4"
                  placeholder="Optional comment about your leave request..."
                ></textarea>
              </div>

              <!-- Leave Balance Display (not shown for recovery type) -->
              <div class="leave-balance-display" *ngIf="leaveBalance && leaveRequestForm.get('leaveType')?.value !== 'recovery'">
                <div class="balance-info">
                  <div class="balance-item">
                    <span class="balance-label">Available Days:</span>
                    <span class="balance-value available">{{ leaveBalance.remaining }}</span>
                  </div>
                  <div class="balance-item">
                    <span class="balance-label">Requested Days:</span>
                    <span class="balance-value requested">{{ leaveRequestForm.get('duration')?.value || 0 }}</span>
                  </div>
                  <div class="balance-item" *ngIf="leaveRequestForm.get('duration')?.value">
                    <span class="balance-label">Remaining After Request:</span>
                    <span class="balance-value remaining" 
                          [class.negative]="(leaveBalance.remaining - (leaveRequestForm.get('duration')?.value || 0)) < 0">
                      {{ leaveBalance.remaining - (leaveRequestForm.get('duration')?.value || 0) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Recovery Type Info -->
              <div class="recovery-info" *ngIf="leaveRequestForm.get('leaveType')?.value === 'recovery'">
                <div class="info-content">
                  <span class="info-icon">ℹ️</span>
                  <span class="info-message">Recovery time doesn't affect your leave balance. This request will be processed separately. You can select past dates (up to 1 year back) for recovery requests.</span>
                </div>
              </div>

              <!-- Date Selection Info -->
              <div class="date-info" *ngIf="leaveRequestForm.get('leaveType')?.value && leaveRequestForm.get('leaveType')?.value !== 'recovery'">
                <div class="info-content">
                  <span class="info-icon">📅</span>
                  <span class="info-message">For {{ leaveRequestForm.get('leaveType')?.value }} requests, you can only select today or future dates.</span>
                </div>
              </div>

              <!-- Balance Warning -->
              <div class="balance-warning" *ngIf="showBalanceWarning">
                <div class="warning-content">
                  <span class="warning-icon">⚠️</span>
                  <span class="warning-message">{{ balanceWarningMessage }}</span>
                </div>
              </div>

              <div class="form-actions">
                <button type="submit" [disabled]="isFormInvalid() || isSubmittingLeave" class="btn btn-primary">
                  <span *ngIf="!isSubmittingLeave">Submit Request</span>
                  <span *ngIf="isSubmittingLeave" class="loading-spinner">⏳</span>
                </button>
              </div>

              <div class="error-alert" *ngIf="leaveErrorMessage">
                <div class="alert-content">
                  <span class="alert-icon">⚠️</span>
                  <span class="alert-message">{{ leaveErrorMessage }}</span>
                </div>
              </div>

              <div class="success-alert" *ngIf="leaveSuccessMessage">
                <div class="alert-content">
                  <span class="alert-icon">✅</span>
                  <span class="alert-message">{{ leaveSuccessMessage }}</span>
                </div>
              </div>
            </form>
          </div>

          <!-- Section Requests -->
          <div *ngIf="activeSection === 'my-leaves'" class="section">
            <h3>Requests</h3>
            
            <!-- Leave Balance Summary -->
            <div class="leave-summary" *ngIf="leaveBalance">
              <div class="summary-card">
                <div class="summary-item">
                  <span class="summary-label">Available Days:</span>
                  <span class="summary-value available">{{ leaveBalance.remaining }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Days Taken:</span>
                  <span class="summary-value taken">{{ getTakenDays() }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Total Allocated:</span>
                  <span class="summary-value total">{{ getTotalAllocated() }}</span>
                </div>
              </div>
              <div class="balance-note">
                <span class="note-icon">ℹ️</span>
                <span class="note-text">Recovery requests do not affect your leave balance and are not counted in "Days Taken".</span>
              </div>
              
            </div>

            <div *ngIf="loadingLeaveRequests" class="loading">Loading leave requests...</div>
            <div *ngIf="!loadingLeaveRequests && myLeaveRequests.length === 0" class="empty">No leave requests yet.</div>
            <div *ngIf="!loadingLeaveRequests && myLeaveRequests.length > 0" class="table-wrapper">
              <table class="table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Type</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Comments</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let req of myLeaveRequests">
                    <td>
                      <div class="date-info">
                        <div class="start-date">{{ req.startDate | date:'shortDate' }}</div>
                        <div class="end-date">{{ req.end | date:'shortDate' }}</div>
                      </div>
                    </td>
                    <td>
                      <span class="leave-type-badge">{{ req.leaveType }}</span>
                    </td>
                    <td>{{ req.duration }} days</td>
                    <td>
                      <span class="status-badge" [class]="'status-' + req.status.toLowerCase()">
                        {{ req.status }}
                      </span>
                    </td>
                    <td>{{ req.submittedAt | date:'short' }}</td>
                    <td>
                      <div class="comments-cell">
                        <div class="user-comment" *ngIf="req.userComment">
                          <strong>You:</strong> {{ req.userComment }}
                        </div>
                        <div class="supervisor-comment" *ngIf="req.supervisorComment">
                          <strong>Supervisor:</strong> {{ req.supervisorComment }}
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Section My Planning -->
          <div *ngIf="activeSection === 'planning'" class="section">
            <h3>My Work Schedule</h3>
            
            <!-- Date Filter -->
            <div class="filter-section">
              <div class="date-filter">
                <label for="selectedDate">Select Date:</label>
                <input 
                  type="date" 
                  id="selectedDate" 
                  [(ngModel)]="selectedDate" 
                  (change)="onDateChange()"
                  class="date-input"
                >
              </div>
              <div class="view-toggle">
                <button 
                  (click)="toggleView()" 
                  class="btn btn-secondary"
                  [class.active]="showDailyView"
                >
                  {{ showDailyView ? 'Show All' : 'Show Daily' }}
                </button>
              </div>
            </div>

            <!-- Planning Content -->
            <div class="planning-section">
              <!-- Loading State -->
              <div class="loading-state" *ngIf="loadingPlanning">
                <p>Loading your work schedule...</p>
              </div>
              
              <!-- Error State -->
              <div class="error-state" *ngIf="planningErrorMessage && !loadingPlanning">
                <p class="error-message">{{ planningErrorMessage }}</p>
                <button (click)="loadPlanning()" class="retry-btn">Retry</button>
              </div>
              
              <!-- Daily View -->
              <div class="daily-view" *ngIf="!loadingPlanning && !planningErrorMessage && showDailyView && dailyPlanning">
                <div class="daily-header">
                  <h4>My Work Schedule for {{ formatDate(selectedDate) }}</h4>
                  <div class="plant-info" *ngIf="dailyPlanning.plant">
                    <strong>Location:</strong> {{ dailyPlanning.plant }}
                  </div>
                </div>
                
                <div class="assignment-details">
                  <div class="assignment-item">
                    <div class="assignment-header">
                      <div class="shift-info">
                        <span class="shift-badge">{{ dailyPlanning.shift }}</span>
                      </div>
                    </div>
                    <div class="assignment-comment" *ngIf="dailyPlanning.comment">
                      <strong>Note:</strong> {{ dailyPlanning.comment }}
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Weekly Planning View -->
              <div class="weekly-planning-view" *ngIf="!loadingPlanning && !planningErrorMessage && !showDailyView">
                <div class="weekly-header" *ngIf="weeklyPlanning">
                  <h4>My Week: {{ formatDate(weeklyPlanning.weekStart) }} - {{ formatDate(weeklyPlanning.weekEnd) }}</h4>
                </div>
                
                <div class="planning-list" *ngIf="weeklyPlanning?.days?.length > 0">
                  <div class="planning-item" *ngFor="let day of weeklyPlanning.days">
                    <div class="planning-header">
                      <div class="planning-date">
                        <h4>{{ formatDate(day.date) }}</h4>
                        <span class="plant-location" *ngIf="day.plant">{{ day.plant }}</span>
                        <span class="no-assignment" *ngIf="!day.plant">No assignment</span>
                      </div>
                      <div class="planning-stats">
                        <span class="shift-badge" *ngIf="day.shift">{{ day.shift }}</span>
                        <span class="no-shift" *ngIf="!day.shift">-</span>
                      </div>
                    </div>
                    
                    <div class="assignment-comment" *ngIf="day.comment">
                      <strong>Note:</strong> {{ day.comment }}
                    </div>
                  </div>
                </div>
                
                <div class="no-planning" *ngIf="!weeklyPlanning?.days || weeklyPlanning.days.length === 0">
                  <p>No work schedule found for the selected week.</p>
                </div>
              </div>
              
              <!-- No Planning State -->
              <div class="no-planning" *ngIf="!loadingPlanning && !planningErrorMessage && showDailyView && !dailyPlanning">
                <p>No work schedule found for {{ formatDate(selectedDate) }}.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>


  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #ec7a00, #ff9900);
      padding: 20px;
      position: relative;
    }

    /* Navigation Styles */
    .main-nav {
      background: white;
      padding: 1rem 0;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      border-radius: 15px;
      margin-bottom: 2rem;
    }

    .nav-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nav-left {
      display: flex;
      align-items: center;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .te-logo {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .logo-symbol {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .bar {
      height: 4px;
      border-radius: 2px;
      background: #ec7a00;
    }

    .bar-1 { width: 30px; }
    .bar-2 { width: 24px; }
    .bar-3 { width: 18px; }

    .logo-text { 
      display: flex; 
      flex-direction: column; 
      align-items: flex-start; 
    }
    
    .te-main { 
      font-size: 24px; 
      font-weight: bold; 
      color: #ec7a00; 
      font-style: italic; 
    }
    
    .te-sub { 
      font-size: 12px; 
      color: #ec7a00; 
      font-style: italic; 
      margin-top: -5px; 
    }

    .nav-right { 
      display: flex; 
      align-items: center; 
      gap: 1rem; 
    }
    
    .welcome-text { 
      color: #333; 
      font-size: 0.9rem; 
      font-weight: 600; 
    }

    .logout-btn {
      background: linear-gradient(135deg, #1E3A8A, #1e40af);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s ease-in-out;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(30, 58, 138, 0.3);
    }

    .logout-btn:hover {
      background: linear-gradient(135deg, #1e40af, #1E3A8A);
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(30, 58, 138, 0.4);
    }

    .logout-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .logout-btn:hover::before {
      left: 100%;
    }

    /* Main Content Styles */
    .main-content { 
      display: flex; 
      justify-content: center; 
      align-items: flex-start; 
      min-height: calc(100vh - 200px); 
    }

    .dashboard-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      width: 100%;
      max-width: 1200px;
      padding: 40px;
      animation: fadeInUp 0.6s ease-out;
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

    .welcome-banner { 
      background: linear-gradient(135deg, #ec7a00, #ff9900); 
      color: white; 
      padding: 2rem; 
      border-radius: 15px; 
      text-align: center; 
      margin-bottom: 2rem; 
    }
    
    .welcome-banner h1 { 
      margin: 0 0 0.5rem 0; 
      font-size: 2rem; 
      font-weight: bold; 
    }
    
    .welcome-banner p { 
      margin: 0; 
      opacity: 0.9; 
      font-size: 1.1rem; 
    }

    /* Section Navigation */
    .section-nav {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }

    .nav-btn {
      background: #f8f9fa;
      color: #666;
      border: 2px solid #e1e5e9;
      padding: 0.75rem 1.5rem;
      border-radius: 25px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .nav-btn:hover,
    .nav-btn.active {
      color: white;
      border-color: transparent;
      transform: translateY(-2px);
    }

    /* Dashboard - Orange */
    .nav-btn:nth-child(1):hover,
    .nav-btn:nth-child(1).active {
      background: linear-gradient(135deg, #E98300, #ff6b35);
      box-shadow: 0 4px 12px rgba(233, 131, 0, 0.3);
    }

    /* Create Leave Request - Bleu */
    .nav-btn:nth-child(2):hover,
    .nav-btn:nth-child(2).active {
      background: linear-gradient(135deg, #1E3A8A, #1e40af);
      box-shadow: 0 4px 12px rgba(30, 58, 138, 0.3);
    }

    /* My Leave Requests - Orange */
    .nav-btn:nth-child(3):hover,
    .nav-btn:nth-child(3).active {
      background: linear-gradient(135deg, #E98300, #ff6b35);
      box-shadow: 0 4px 12px rgba(233, 131, 0, 0.3);
    }

    /* My Planning - Bleu */
    .nav-btn:nth-child(4):hover,
    .nav-btn:nth-child(4).active {
      background: linear-gradient(135deg, #1E3A8A, #1e40af);
      box-shadow: 0 4px 12px rgba(30, 58, 138, 0.3);
    }

    /* Section Styles */
    .section { 
      margin-top: 2rem; 
      background: #f8f9fa; 
      padding: 1.5rem; 
      border-radius: 15px; 
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); 
    }

    .section h3 {
      color: #333;
      font-size: 1.5rem;
      margin-bottom: 1.5rem;
      font-weight: bold;
    }

    /* Form Styles */
    .leave-form { 
      display: flex; 
      flex-direction: column; 
      gap: 1.5rem; 
    }
    
    .form-row { 
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 1rem; 
    }
    
    .form-group { 
      display: flex; 
      flex-direction: column; 
    }
    
    .form-group label { 
      color: #333; 
      font-size: 0.9rem; 
      margin-bottom: 0.5rem; 
      font-weight: 600; 
    }
    
    .form-control { 
      padding: 12px 16px; 
      border: 2px solid #e1e5e9; 
      border-radius: 8px; 
      font-size: 1rem; 
      transition: all 0.3s ease; 
      background: white; 
    }

    .form-control:focus {
      outline: none;
      border-color: #ec7a00;
      box-shadow: 0 0 0 3px rgba(236, 122, 0, 0.1);
    }

    .form-control.error {
      border-color: #e74c3c;
    }

    .error-message {
      color: #e74c3c;
      font-size: 0.8rem;
      margin-top: 0.25rem;
      font-weight: 500;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1rem;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 120px;
    }

    .btn-primary {
      background: #ec7a00;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #ff9900;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(236, 122, 0, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover,
    .btn-secondary.active {
      background: #ec7a00;
      transform: translateY(-2px);
    }

    .error-alert {
      background: #fff5f5;
      color: #e74c3c;
      padding: 1rem;
      border-radius: 12px;
      border: 2px solid #fed7d7;
      font-size: 0.9rem;
      margin-top: 1rem;
      box-shadow: 0 2px 8px rgba(231, 76, 60, 0.1);
      animation: slideInDown 0.3s ease-out;
    }

    .success-alert {
      background: #f0fff4;
      color: #38a169;
      padding: 1rem;
      border-radius: 12px;
      border: 2px solid #c6f6d5;
      font-size: 0.9rem;
      margin-top: 1rem;
      box-shadow: 0 2px 8px rgba(56, 161, 105, 0.1);
      animation: slideInDown 0.3s ease-out;
    }

    .alert-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .alert-icon {
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .alert-message {
      font-weight: 500;
      line-height: 1.4;
    }

    @keyframes slideInDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .loading-spinner {
      display: inline-block;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Table Styles */
    .table-wrapper { 
      overflow-x: auto; 
    }
    
    .table { 
      width: 100%; 
      border-collapse: collapse; 
      background: #fff; 
      border-radius: 12px; 
      overflow: hidden; 
    }
    
    .table th, .table td { 
      padding: 0.75rem 1rem; 
      border-bottom: 1px solid #f0f0f0; 
      text-align: left; 
    }
    
    .table thead th { 
      background: #fafafa; 
      color: #333; 
      font-weight: 700; 
    }
    
    .loading, .empty { 
      color: #666; 
      padding: 1rem 0; 
      text-align: center;
    }

    /* Info Grid Styles */
    .info-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
      gap: 1rem; 
    }
    
    .info-item { 
      display: flex; 
      align-items: center; 
      padding: 1rem; 
      background: white; 
      border-radius: 12px; 
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05); 
      transition: all 0.3s ease; 
    }
    
    .info-item:hover { 
      transform: translateY(-2px); 
      box-shadow: 0 4px 12px rgba(236, 122, 0, 0.1); 
    }
    
    .info-content { 
      display: flex; 
      flex-direction: column; 
      flex: 1; 
    }
    
    .info-content label { 
      color: #666; 
      font-size: 0.75rem; 
      margin-bottom: 0.25rem; 
      font-weight: 600; 
      text-transform: uppercase; 
    }
    
    .info-content span { 
      font-weight: 600; 
      color: #333; 
      font-size: 0.9rem; 
    }

    /* Badge Styles */
    .status-badge { 
      padding: 0.25rem 0.5rem; 
      border-radius: 4px; 
      font-size: 0.75rem; 
      font-weight: 600; 
      text-transform: uppercase; 
    }
    
    .status-Active { 
      background: #d4edda; 
      color: #155724; 
    }
    
    .status-Inactive { 
      background: #f8d7da; 
      color: #721c24; 
    }

    .role-badge { 
      background: #E98300; 
      color: white; 
      padding: 0.25rem 0.75rem; 
      border-radius: 15px; 
      font-size: 0.8rem; 
      font-weight: 600; 
      text-transform: uppercase; 
    }

    /* Planning Styles */
    .filter-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: white;
      border-radius: 12px;
      border: 2px solid #e1e5e9;
    }

    .date-filter {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .date-filter label {
      color: #333;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .date-input {
      padding: 0.5rem 1rem;
      border: 2px solid #e1e5e9;
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s ease;
    }

    .date-input:focus {
      outline: none;
      border-color: #ec7a00;
      box-shadow: 0 0 0 3px rgba(236, 122, 0, 0.1);
    }

    .planning-section {
      background: white;
      padding: 2rem;
      border-radius: 15px;
      border: 2px solid #e1e5e9;
      margin-bottom: 2rem;
    }

    .loading-state,
    .error-state,
    .no-planning {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .error-message {
      color: #e74c3c;
      margin-bottom: 1rem;
    }

    .retry-btn {
      background: #ec7a00;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .daily-header {
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e1e5e9;
    }

    .daily-header h4 {
      color: #333;
      font-size: 1.5rem;
      font-weight: bold;
      margin: 0 0 0.5rem 0;
    }

    .weekly-header {
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e1e5e9;
    }

    .weekly-header h4 {
      color: #333;
      font-size: 1.5rem;
      font-weight: bold;
      margin: 0 0 0.5rem 0;
    }

    .no-assignment {
      color: #999;
      font-style: italic;
    }

    .no-shift {
      color: #999;
      font-style: italic;
    }

    .assignment-details {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .plant-info {
      color: #666;
      font-size: 1rem;
    }

    .assignments-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .assignment-item {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .assignment-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(236, 122, 0, 0.1);
    }

    .assignment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .person-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .name {
      font-weight: bold;
      color: #333;
      font-size: 1.1rem;
    }

    .role {
      color: #666;
      font-size: 0.9rem;
      text-transform: capitalize;
    }

    .shift-badge {
      background: #ec7a00;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .assignment-comment {
      color: #666;
      font-size: 0.9rem;
      font-style: italic;
    }

    .planning-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .planning-item {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .planning-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(236, 122, 0, 0.1);
    }

    .planning-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e1e5e9;
    }

    .planning-date h4 {
      color: #333;
      font-size: 1.2rem;
      font-weight: bold;
      margin: 0 0 0.25rem 0;
    }

    .plant-location {
      color: #666;
      font-size: 0.9rem;
    }

    .assignments-count {
      background: #ec7a00;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .assignments-preview {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .assignment-preview {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 8px;
    }

    .assignment-preview .name {
      font-size: 0.9rem;
      color: #333;
    }

    .assignment-preview .shift {
      font-size: 0.8rem;
      color: #666;
      font-weight: 600;
    }

    .more-assignments {
      text-align: center;
      color: #666;
      font-size: 0.8rem;
      font-style: italic;
      padding: 0.5rem;
    }

    /* New Styles for Leave Balance Grid */
    .leave-balance-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .balance-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border-radius: 12px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .balance-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(236, 122, 0, 0.1);
    }

    .balance-content {
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .balance-content label {
      color: #666;
      font-size: 0.8rem;
      margin-bottom: 0.25rem;
      font-weight: 600;
    }

    .balance-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #333;
    }

    .balance-card.remaining {
      background: #f0f4ff;
      border: 1px solid #c6d3ff;
    }

    .balance-card.taken {
      background: #fff5f5;
      border: 1px solid #fed7d7;
    }

    /* New Styles for Leave Summary */
    .leave-summary {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 12px;
      border: 2px solid #e1e5e9;
      margin-bottom: 2rem;
    }

    .summary-card {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .summary-label {
      color: #666;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .summary-value {
      font-size: 1.1rem;
      font-weight: bold;
      color: #333;
    }

    .summary-value.available {
      color: #1E3A8A;
    }

    .summary-value.taken {
      color: #e74c3c;
    }

    .summary-value.total {
      color: #ec7a00;
    }

    /* Balance Note Styles */
    .balance-note {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
      padding: 0.75rem 1rem;
      background: #f0f4ff;
      border: 1px solid #c6d3ff;
      border-radius: 8px;
      font-size: 0.85rem;
    }

    .note-icon {
      font-size: 1rem;
      flex-shrink: 0;
    }

    .note-text {
      color: #1E3A8A;
      font-weight: 500;
      line-height: 1.4;
    }

    /* New Styles for Leave Request Table */
    .leave-type-badge {
      background: #ec7a00;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .date-info {
      display: flex;
      gap: 0.5rem;
    }

    .start-date, .end-date {
      font-size: 0.9rem;
      color: #666;
    }

    .comments-cell {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .user-comment, .supervisor-comment {
      font-size: 0.9rem;
      color: #333;
      font-style: italic;
    }

    .user-comment strong, .supervisor-comment strong {
      color: #ec7a00;
      font-weight: 600;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .nav-content { 
        flex-direction: column; 
        gap: 1rem; 
        text-align: center; 
      }
      
      .nav-left { 
        flex-direction: column; 
        align-items: center; 
      }
      
      .nav-right { 
        flex-direction: column; 
        gap: 0.5rem; 
      }

      .dashboard-card { 
        margin: 1rem; 
        padding: 2rem; 
      }
      
      .form-row { 
        grid-template-columns: 1fr; 
      }
      
      .info-grid { 
        grid-template-columns: 1fr; 
      }
      
      .welcome-banner h1 { 
        font-size: 1.5rem; 
      }

      .section-nav {
        flex-direction: column;
      }

      .filter-section {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .date-filter {
        justify-content: center;
      }

      .planning-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }

      .leave-balance-grid {
        grid-template-columns: 1fr;
      }

      .summary-card {
        grid-template-columns: 1fr;
      }
    }

    .validation-errors {
      margin-top: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .validation-error {
      background: #fff5f5;
      color: #e74c3c;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      border: 1px solid #fed7d7;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      animation: slideInDown 0.3s ease-out;
    }

    .error-icon {
      font-size: 1rem;
      flex-shrink: 0;
    }

    .validation-error span:last-child {
      font-weight: 500;
    }

    /* Leave Balance Display Styles */
    .leave-balance-display {
      background: #f8f9fa;
      border: 2px solid #e1e5e9;
      border-radius: 12px;
      padding: 1.5rem;
      margin: 1rem 0;
      animation: slideInDown 0.3s ease-out;
    }

    .balance-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .balance-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .balance-label {
      color: #666;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      text-align: center;
    }

    .balance-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #333;
    }

    .balance-value.available {
      color: #1E3A8A;
    }

    .balance-value.requested {
      color: #ec7a00;
    }

    .balance-value.remaining {
      color: #38a169;
    }

    .balance-value.remaining.negative {
      color: #e74c3c;
    }

    /* Balance Warning Styles */
    .balance-warning {
      background: #fff5f5;
      border: 2px solid #fed7d7;
      border-radius: 12px;
      padding: 1rem;
      margin: 1rem 0;
      animation: slideInDown 0.3s ease-out;
    }

    .warning-content {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
    }

    .warning-icon {
      font-size: 1.2rem;
      flex-shrink: 0;
      margin-top: 0.1rem;
    }

    .warning-message {
      color: #e74c3c;
      font-weight: 600;
      font-size: 0.9rem;
      line-height: 1.4;
    }

    /* Recovery Info Styles */
    .recovery-info {
      background: #f0f4ff;
      border: 2px solid #c6d3ff;
      border-radius: 12px;
      padding: 1rem;
      margin: 1rem 0;
      animation: slideInDown 0.3s ease-out;
    }

    .recovery-info .info-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .recovery-info .info-icon {
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .recovery-info .info-message {
      color: #1E3A8A;
      font-weight: 600;
      font-size: 0.9rem;
    }

    /* Date Info Styles */
    .date-info {
      background: #f0f9ff;
      border: 2px solid #bae6fd;
      border-radius: 12px;
      padding: 1rem;
      margin: 1rem 0;
      animation: slideInDown 0.3s ease-out;
    }

    .date-info .info-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .date-info .info-icon {
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .date-info .info-message {
      color: #0C4A6E;
      font-weight: 600;
      font-size: 0.9rem;
    }

  `]
})
export class TechnicianDashboardComponent implements OnInit {
  currentUser: User | null = null;
  activeSection: string = 'dashboard';
  
  // Leave requests
  myLeaveRequests: LeaveRequestResponse[] = [];
  loadingLeaveRequests = false;
  isSubmittingLeave = false;
  leaveErrorMessage = '';
  leaveSuccessMessage = '';
  leaveRequestForm: FormGroup;

  // Leave balance
  leaveBalance: LeaveBalance | null = null;
  loadingBalance = false;

  // Planning
  myPlanning: any[] = [];
  dailyPlanning: any = null;
  weeklyPlanning: any = null;
  selectedDate: string = new Date().toISOString().split('T')[0];
  showDailyView: boolean = true;
  loadingPlanning = false;
  planningErrorMessage = '';



  // Date d'aujourd'hui pour la validation
  today = new Date().toISOString().split('T')[0];

  // Leave types with English labels
  leaveTypes = [
    { value: 'recovery', label: 'Recovery' },
    { value: 'sick', label: 'Sick' },
    { value: 'maternity', label: 'Maternity' },
    { value: 'vacation', label: 'Vacation' },
    { value: 'personal', label: 'Personal' },
    { value: 'emergency', label: 'Emergency' }
  ];

  // Balance warning properties
  showBalanceWarning = false;
  balanceWarningMessage = '';

  // Get minimum date based on leave type
  getMinDate(): string {
    const leaveType = this.leaveRequestForm.get('leaveType')?.value;
    const today = new Date();
    
    // For recovery type, allow past dates (1 year back)
    if (leaveType === 'recovery') {
      const oneYearAgo = new Date(today);
      oneYearAgo.setFullYear(today.getFullYear() - 1);
      return oneYearAgo.toISOString().split('T')[0];
    }
    
    // For other types, only allow today and future dates
    return today.toISOString().split('T')[0];
  }

  // Check if selected date is valid for the leave type
  isDateValidForLeaveType(): boolean {
    const startDate = this.leaveRequestForm.get('startDate')?.value;
    const leaveType = this.leaveRequestForm.get('leaveType')?.value;
    
    if (!startDate || !leaveType) return true;
    
    const selectedDate = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    // For recovery type, allow past dates
    if (leaveType === 'recovery') {
      const oneYearAgo = new Date(today);
      oneYearAgo.setFullYear(today.getFullYear() - 1);
      return selectedDate >= oneYearAgo;
    }
    
    // For other types, only allow today and future dates
    return selectedDate >= today;
  }

  // Check if date field has validation error
  hasDateValidationError(): boolean {
    const startDate = this.leaveRequestForm.get('startDate')?.value;
    const leaveType = this.leaveRequestForm.get('leaveType')?.value;
    
    if (!startDate || !leaveType) return false;
    
    // For recovery type, only check if date is within the last year
    if (leaveType === 'recovery') {
      const selectedDate = new Date(startDate);
      const today = new Date();
      const oneYearAgo = new Date(today);
      oneYearAgo.setFullYear(today.getFullYear() - 1);
      
      return selectedDate < oneYearAgo;
    }
    
    // For other types, check if date is in the past
    const selectedDate = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    return selectedDate < today;
  }

  // Check if form is invalid for submission
  isFormInvalid(): boolean {
    const startDate = this.leaveRequestForm.get('startDate')?.value;
    const leaveType = this.leaveRequestForm.get('leaveType')?.value;
    const duration = this.leaveRequestForm.get('duration')?.value;
    
    // Check required fields
    if (!startDate || !leaveType || !duration) {
      return true;
    }
    
    // Check if date is valid for the selected leave type
    if (this.hasDateValidationError()) {
      return true;
    }
    
    // Check duration validation
    if (duration < 1 || duration > 30) {
      return true;
    }
    
    return false;
  }

  // Check balance warning
  checkBalanceWarning(): void {
    const duration = this.leaveRequestForm.get('duration')?.value;
    const leaveType = this.leaveRequestForm.get('leaveType')?.value;
    
    // Recovery type doesn't affect leave balance
    if (leaveType === 'recovery') {
      this.showBalanceWarning = false;
      this.balanceWarningMessage = '';
      return;
    }
    
    if (this.leaveBalance && duration && duration > this.leaveBalance.remaining) {
      this.showBalanceWarning = true;
      this.balanceWarningMessage = `⚠️ WARNING: You are requesting ${duration} day(s) but you only have ${this.leaveBalance.remaining} day(s) of leave available. This request will exceed your balance by ${duration - this.leaveBalance.remaining} day(s). The supervisor will be notified of this overage.`;
    } else {
      this.showBalanceWarning = false;
      this.balanceWarningMessage = '';
    }
  }

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private leaveRequestsService: LeaveRequestsService,
    private fb: FormBuilder
  ) {
    this.leaveRequestForm = this.fb.group({
      startDate: ['', Validators.required],
      duration: ['', [Validators.required, Validators.min(1), Validators.max(30)]],
      leaveType: ['', Validators.required],
      userComment: ['']
    });

    // Listen to changes in duration and leave type to check balance
    this.leaveRequestForm.get('duration')?.valueChanges.subscribe(() => {
      this.checkBalanceWarning();
    });
    
    this.leaveRequestForm.get('leaveType')?.valueChanges.subscribe(() => {
      this.checkBalanceWarning();
    });
  }

  ngOnInit(): void {
    // Retrieve connected user information
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        console.log('Current user data from API:', user);
        console.log('User station:', user?.station);
        this.currentUser = user;
        this.loadMyLeaveRequests();
        this.loadLeaveBalance();
        this.loadPlanning();
      },
      error: () => {
        // Fallback to locally stored information
        this.authService.authState$.subscribe(state => {
          this.currentUser = state.user;
          this.loadMyLeaveRequests();
          this.loadLeaveBalance();
          this.loadPlanning();
        });
      }
    });

    // Set minimum date to today and update form validation
    const today = new Date().toISOString().split('T')[0];
    this.leaveRequestForm.patchValue({
      startDate: today
    });
    
    // Mettre à jour la validation de la date minimum
    this.updateDateValidation();
  }

  updateDateValidation(): void {
    const today = new Date().toISOString().split('T')[0];
    const startDateControl = this.leaveRequestForm.get('startDate');
    if (startDateControl) {
      startDateControl.setValidators([
        Validators.required,
        this.minDateValidator(today)
      ]);
      startDateControl.updateValueAndValidity();
    }
  }

  minDateValidator(minDate: string) {
    return (control: any) => {
      if (!control.value) return null;
      const selectedDate = new Date(control.value);
      const minDateObj = new Date(minDate);
      return selectedDate >= minDateObj ? null : { minDate: true };
    };
  }

  hasOverlappingRequests(startDate: string, duration: number): boolean {
    if (!this.myLeaveRequests || this.myLeaveRequests.length === 0) {
      return false;
    }

    const newStart = new Date(startDate);
    const newEnd = new Date(startDate);
    newEnd.setDate(newStart.getDate() + duration - 1);

    return this.myLeaveRequests.some(request => {
      // Vérifier seulement les demandes approuvées ou en attente
      if (request.status !== 'Approved' && request.status !== 'Pending') {
        return false;
      }

      const existingStart = new Date(request.startDate);
      const existingEnd = new Date(request.end);

      // Vérifier le chevauchement
      return (newStart <= existingEnd && newEnd >= existingStart);
    });
  }

  loadLeaveBalance(): void {
    this.loadingBalance = true;
    this.leaveRequestsService.getMyBalance().subscribe({
      next: (balance: LeaveBalance) => {
        this.leaveBalance = balance;
        this.loadingBalance = false;
      },
      error: (error: any) => {
        console.error('Error loading leave balance:', error);
        this.loadingBalance = false;
      }
    });
  }





  isValidDate(dateString: string): boolean {
    if (!dateString) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime()) && date > new Date('1900-01-01');
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.leaveRequestForm.get(fieldName);
    
    if (!field) return false;
    
    // Special handling for startDate field
    if (fieldName === 'startDate') {
      const leaveType = this.leaveRequestForm.get('leaveType')?.value;
      
      // For recovery type, only check if field is empty, not if it's a past date
      if (leaveType === 'recovery') {
        return field.hasError('required') && (field.dirty || field.touched);
      }
    }
    
    return field.invalid && (field.dirty || field.touched);
  }

  onSubmitLeaveRequest(): void {
    // Check if form is valid
    if (this.isFormInvalid()) {
      this.leaveErrorMessage = 'Please fill all required fields correctly.';
      return;
    }

    this.isSubmittingLeave = true;
    this.leaveErrorMessage = '';
    this.leaveSuccessMessage = '';
    this.showBalanceWarning = false;

    const formData: CreateLeaveRequestRequest = this.leaveRequestForm.value;
    
    // Check available leave balance (except for recovery type)
    if (formData.leaveType !== 'recovery' && this.leaveBalance && formData.duration > this.leaveBalance.remaining) {
      this.showBalanceWarning = true;
      this.balanceWarningMessage = `⚠️ WARNING: You are requesting ${formData.duration} day(s) but you only have ${this.leaveBalance.remaining} day(s) of leave available. This request will exceed your balance by ${formData.duration - this.leaveBalance.remaining} day(s). The supervisor will be notified of this overage.`;
      
      // The request can be submitted even if the balance is exceeded
      // but with a warning
    }
    
    // Debug: Log des données envoyées
    console.log('Submitting leave request with data:', formData);
    console.log('Form validation state:', this.leaveRequestForm.valid);
    console.log('Form errors:', this.leaveRequestForm.errors);
    console.log('Form raw values:', this.leaveRequestForm.getRawValue());
    
    // Validation supplémentaire des données
    if (!formData.startDate || !formData.duration || !formData.leaveType) {
      this.leaveErrorMessage = 'Missing required fields.';
      this.isSubmittingLeave = false;
      return;
    }
    
    // Vérification du format des données
    console.log('StartDate type:', typeof formData.startDate, 'value:', formData.startDate);
    console.log('Duration type:', typeof formData.duration, 'value:', formData.duration);
    console.log('LeaveType type:', typeof formData.leaveType, 'value:', formData.leaveType);
    
    // Validation du format de date
    if (!this.isValidDate(formData.startDate)) {
      this.leaveErrorMessage = 'Invalid date format. Please select a valid date.';
      this.isSubmittingLeave = false;
      return;
    }
    
    // Validation de la durée
    if (formData.duration < 1 || formData.duration > 30) {
      this.leaveErrorMessage = 'Duration must be between 1 and 30 days.';
      this.isSubmittingLeave = false;
      return;
    }
    
    // Validation des chevauchements avec les demandes existantes
    if (this.hasOverlappingRequests(formData.startDate, formData.duration)) {
      this.leaveErrorMessage = 'This leave period overlaps with an existing approved or pending request. Please choose different dates.';
      this.isSubmittingLeave = false;
      return;
    }
    
    // Conversion et nettoyage des données
    const requestData: CreateLeaveRequestRequest = {
      startDate: formData.startDate, // Format YYYY-MM-DD (sera converti en DateTime par le backend)
      duration: Number(formData.duration),
      leaveType: formData.leaveType.trim(),
      userComment: formData.userComment?.trim() || ''
    };
    
    console.log('Final request data:', requestData);
    console.log('Request data JSON:', JSON.stringify(requestData));
    
    this.leaveRequestsService.createLeaveRequest(requestData).subscribe({
      next: (response: any) => {
        console.log('Leave request created:', response);
        
        // Success message with overage information (except for recovery type)
        if (requestData.leaveType !== 'recovery' && this.leaveBalance && requestData.duration > this.leaveBalance.remaining) {
          this.leaveSuccessMessage = `✅ Leave request submitted successfully! ⚠️ WARNING: This request exceeds your balance by ${requestData.duration - this.leaveBalance.remaining} day(s). The supervisor has been notified of this overage.`;
        } else {
          this.leaveSuccessMessage = response.message || 'Leave request submitted successfully!';
        }
        
        this.isSubmittingLeave = false;
        this.showBalanceWarning = false;
        
        // Reset form after successful submission
        this.leaveRequestForm.reset();
        this.leaveRequestForm.patchValue({
          startDate: new Date().toISOString().split('T')[0]
        });
        
        // Reload leave requests and balance
        this.loadMyLeaveRequests();
        this.loadLeaveBalance();
        
        // Switch to my leaves section
        setTimeout(() => {
          this.activeSection = 'my-leaves';
        }, 2000);
      },
              error: (error) => {
          console.error('Error creating leave request:', error);
          console.error('Error details:', error.error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Full error object:', error);
          
          // Message d'erreur plus détaillé et convivial
          if (error.error?.message) {
            const backendMessage = error.error.message;
            
            // Traduire les messages backend en français
            if (backendMessage.includes('Chevauchement')) {
              this.leaveErrorMessage = '⚠️ Cette période chevauche une demande déjà approuvée. Veuillez choisir d\'autres dates.';
            } else if (backendMessage.includes('Solde')) {
              this.leaveErrorMessage = '⚠️ Solde de congés insuffisant pour cette durée.';
            } else if (backendMessage.includes('Durée invalide')) {
              this.leaveErrorMessage = '⚠️ Durée invalide. La durée doit être d\'au moins 1 jour.';
            } else if (backendMessage.includes('compte n\'est pas actif')) {
              this.leaveErrorMessage = '⚠️ Votre compte n\'est pas actif. Contactez votre administrateur.';
            } else {
              this.leaveErrorMessage = `⚠️ ${backendMessage}`;
            }
          } else if (error.status === 400) {
            this.leaveErrorMessage = '⚠️ Erreur de validation. Veuillez vérifier vos données.';
          } else if (error.status === 401) {
            this.leaveErrorMessage = '⚠️ Session expirée. Veuillez vous reconnecter.';
          } else if (error.status === 403) {
            this.leaveErrorMessage = '⚠️ Accès refusé.';
          } else if (error.status === 500) {
            this.leaveErrorMessage = '⚠️ Erreur serveur. Veuillez réessayer plus tard.';
          } else {
            this.leaveErrorMessage = `⚠️ Échec de la demande (Status: ${error.status}). Veuillez réessayer.`;
          }
          
          this.isSubmittingLeave = false;
        }
    });
  }

  loadMyLeaveRequests(): void {
    this.loadingLeaveRequests = true;
    this.leaveRequestsService.getMyLeaveRequests().subscribe({
      next: (list: LeaveRequestResponse[]) => {
        this.myLeaveRequests = list || [];
        this.loadingLeaveRequests = false;
      },
      error: (error) => {
        console.error('Error loading leave requests:', error);
        this.myLeaveRequests = [];
        this.loadingLeaveRequests = false;
      }
    });
  }

  // Calculer les jours pris (excluant les demandes de type "recovery")
  getTakenDays(): number {
    if (!this.myLeaveRequests || this.myLeaveRequests.length === 0) {
      return 0;
    }
    
    return this.myLeaveRequests
      .filter(request => 
        request.status === 'Approved' && 
        request.leaveType.toLowerCase() !== 'recovery'
      )
      .reduce((total, request) => total + request.duration, 0);
  }

  // Calculer le total alloué (excluant les demandes de type "recovery")
  getTotalAllocated(): number {
    if (!this.leaveBalance) {
      return 0;
    }
    
    return this.leaveBalance.remaining + this.getTakenDays();
  }


  loadPlanning(): void {
    this.loadingPlanning = true;
    this.planningErrorMessage = '';
    
    if (this.showDailyView) {
      this.loadDailyPlanning();
    } else {
      this.loadWeeklyPlanning();
    }
  }

  loadDailyPlanning(): void {
    const params = new URLSearchParams({
      date: this.selectedDate
    });
    
    this.http.get<any>(`${environment.apiUrl}/my-planning/daily?${params}`).subscribe({
      next: (planning) => {
        console.log('Daily planning loaded:', planning);
        this.dailyPlanning = planning;
        this.loadingPlanning = false;
      },
      error: (error) => {
        console.error('Error loading daily planning:', error);
        this.dailyPlanning = null;
        this.loadingPlanning = false;
        
        if (error.status === 404) {
          this.planningErrorMessage = 'Aucun planning trouvé pour cette date.';
        } else if (error.status === 401) {
          this.planningErrorMessage = 'Session expirée. Veuillez vous reconnecter.';
        } else if (error.status === 500) {
          this.planningErrorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
        } else {
          this.planningErrorMessage = 'Échec du chargement du planning quotidien. Veuillez réessayer.';
        }
      }
    });
  }

  loadWeeklyPlanning(): void {
    const params = new URLSearchParams({
      date: this.selectedDate
    });
    
    this.http.get<any>(`${environment.apiUrl}/my-planning/weekly?${params}`).subscribe({
      next: (planning) => {
        console.log('Weekly planning loaded:', planning);
        this.weeklyPlanning = planning;
        this.loadingPlanning = false;
      },
      error: (error) => {
        console.error('Error loading weekly planning:', error);
        this.planningErrorMessage = 'Échec du chargement du planning hebdomadaire. Veuillez réessayer.';
        this.loadingPlanning = false;
        
        if (error.status === 404) {
          this.planningErrorMessage = 'Aucun planning trouvé pour cette semaine.';
        } else if (error.status === 401) {
          this.planningErrorMessage = 'Session expirée. Veuillez vous reconnecter.';
        } else if (error.status === 500) {
          this.planningErrorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
        }
      }
    });
  }

  onDateChange(): void {
    this.loadPlanning();
  }

  toggleView(): void {
    this.showDailyView = !this.showDailyView;
    this.loadPlanning();
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  logout(): void {
    this.authService.logout();
  }


}

