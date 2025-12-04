import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

interface Planet {
  name: string;
  sign: string;
  degree: number;
  house?: number;
}

interface CalculatedChart {
  _id?: string;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  planets: Planet[];
}

interface ApiResponse {
  success: boolean;
  data: CalculatedChart;
  message?: string;
}

@Component({
  selector: 'app-task2',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <header class="header">
        <h1>✨ Birth Chart Calculator</h1>
        <p class="subtitle">Discover your cosmic blueprint</p>
      </header>

      <div class="content-wrapper">
        <!-- Form Section -->
        <div class="form-section">
          <form [formGroup]="chartForm" (ngSubmit)="onSubmit()" class="chart-form">
            <h2 class="form-title">Enter Birth Details</h2>

            <!-- Name Field -->
            <div class="form-group">
              <label for="name" class="form-label">
                Full Name <span class="required">*</span>
              </label>
              <input
                id="name"
                type="text"
                formControlName="name"
                class="form-control"
                [class.invalid]="isFieldInvalid('name')"
                placeholder="Enter your full name"
              />
              <div *ngIf="isFieldInvalid('name')" class="error-message">
                Name is required
              </div>
            </div>

            <!-- Birth Date Field -->
            <div class="form-group">
              <label for="birthDate" class="form-label">
                Birth Date <span class="required">*</span>
              </label>
              <input
                id="birthDate"
                type="date"
                formControlName="birthDate"
                class="form-control"
                [class.invalid]="isFieldInvalid('birthDate')"
              />
              <div *ngIf="isFieldInvalid('birthDate')" class="error-message">
                Birth date is required
              </div>
            </div>

            <!-- Birth Time Field -->
            <div class="form-group">
              <label for="birthTime" class="form-label">
                Birth Time <span class="required">*</span>
              </label>
              <input
                id="birthTime"
                type="time"
                formControlName="birthTime"
                class="form-control"
                [class.invalid]="isFieldInvalid('birthTime')"
              />
              <div *ngIf="isFieldInvalid('birthTime')" class="error-message">
                Birth time is required
              </div>
            </div>

            <!-- Birth Location Field -->
            <div class="form-group">
              <label for="birthLocation" class="form-label">
                Birth Location <span class="required">*</span>
              </label>
              <input
                id="birthLocation"
                type="text"
                formControlName="birthLocation"
                class="form-control"
                [class.invalid]="isFieldInvalid('birthLocation')"
                placeholder="City, State, Country"
              />
              <div *ngIf="isFieldInvalid('birthLocation')" class="error-message">
                Birth location is required
              </div>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              class="submit-btn"
              [disabled]="loading || chartForm.invalid"
            >
              <span *ngIf="!loading">Calculate My Chart</span>
              <span *ngIf="loading" class="loading-text">
                <span class="spinner-small"></span>
                Calculating...
              </span>
            </button>

            <!-- Error Alert -->
            <div *ngIf="error" class="alert alert-error">
              <span class="alert-icon">⚠️</span>
              {{ error }}
            </div>

            <!-- Success Alert -->
            <div *ngIf="showSuccess" class="alert alert-success">
              <span class="alert-icon">✓</span>
              Chart calculated successfully!
            </div>
          </form>
        </div>

        <!-- Result Section -->
        <div class="result-section" *ngIf="calculatedChart">
          <div class="result-card">
            <div class="result-header">
              <h2>Your Birth Chart</h2>
              <button (click)="resetForm()" class="reset-btn">Calculate Another</button>
            </div>

            <div class="chart-info">
              <h3 class="chart-name">{{ calculatedChart.name }}</h3>
              
              <div class="birth-details">
                <div class="detail-item">
                  <span class="detail-icon">📅</span>
                  <span>{{ formatDate(calculatedChart.birthDate) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-icon">🕐</span>
                  <span>{{ calculatedChart.birthTime }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-icon">📍</span>
                  <span>{{ calculatedChart.birthLocation }}</span>
                </div>
              </div>

              <div class="big-three-result">
                <div class="sign-card sun">
                  <div class="sign-icon-large">☉</div>
                  <div class="sign-info">
                    <span class="sign-label">Sun Sign</span>
                    <span class="sign-value">{{ calculatedChart.sunSign }}</span>
                  </div>
                </div>
                <div class="sign-card moon">
                  <div class="sign-icon-large">☽</div>
                  <div class="sign-info">
                    <span class="sign-label">Moon Sign</span>
                    <span class="sign-value">{{ calculatedChart.moonSign }}</span>
                  </div>
                </div>
                <div class="sign-card rising">
                  <div class="sign-icon-large">↗</div>
                  <div class="sign-info">
                    <span class="sign-label">Rising Sign</span>
                    <span class="sign-value">{{ calculatedChart.risingSign }}</span>
                  </div>
                </div>
              </div>

              <div class="planets-result">
                <h3 class="section-title">Planetary Positions</h3>
                <div class="planets-list">
                  <div *ngFor="let planet of calculatedChart.planets" class="planet-row">
                    <span class="planet-name">{{ planet.name }}</span>
                    <span class="planet-details">
                      <span class="planet-sign">{{ planet.sign }}</span>
                      <span class="planet-degree">{{ formatDegree(planet.degree) }}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    .header {
      text-align: center;
      margin-bottom: 3rem;
      color: white;
    }

    .header h1 {
      font-size: 3rem;
      margin: 0 0 0.5rem 0;
      font-weight: 700;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
    }

    .subtitle {
      font-size: 1.2rem;
      opacity: 0.9;
      margin: 0;
    }

    .content-wrapper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      align-items: start;
    }

    .form-section {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .form-title {
      margin: 0 0 1.5rem 0;
      font-size: 1.5rem;
      color: #333;
      font-weight: 600;
    }

    .chart-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      font-weight: 600;
      color: #495057;
      font-size: 0.95rem;
    }

    .required {
      color: #dc3545;
    }

    .form-control {
      padding: 0.75rem;
      border: 2px solid #dee2e6;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s, box-shadow 0.3s;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .form-control.invalid {
      border-color: #dc3545;
    }

    .form-control.invalid:focus {
      box-shadow: 0 0 0 3px rgba(220, 53, 69, 0.1);
    }

    .error-message {
      color: #dc3545;
      font-size: 0.85rem;
      margin-top: -0.25rem;
    }

    .submit-btn {
      padding: 1rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      margin-top: 0.5rem;
    }

    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .loading-text {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .spinner-small {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .alert {
      padding: 1rem;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 500;
    }

    .alert-error {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .alert-success {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .alert-icon {
      font-size: 1.25rem;
    }

    .result-section {
      position: sticky;
      top: 2rem;
    }

    .result-card {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #f0f0f0;
    }

    .result-header h2 {
      margin: 0;
      font-size: 1.5rem;
      color: #333;
    }

    .reset-btn {
      padding: 0.5rem 1rem;
      background: #6c757d;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: background 0.2s;
    }

    .reset-btn:hover {
      background: #5a6268;
    }

    .chart-info {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .chart-name {
      font-size: 1.75rem;
      color: #667eea;
      margin: 0;
      font-weight: 700;
    }

    .birth-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
      color: #495057;
    }

    .detail-icon {
      font-size: 1.25rem;
    }

    .big-three-result {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
    }

    .sign-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1.25rem;
      border-radius: 12px;
      text-align: center;
    }

    .sign-card.sun {
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
    }

    .sign-card.moon {
      background: linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%);
    }

    .sign-card.rising {
      background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
    }

    .sign-icon-large {
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .sign-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .sign-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      color: #666;
      letter-spacing: 0.5px;
    }

    .sign-value {
      font-size: 1.25rem;
      font-weight: 700;
      color: #333;
    }

    .planets-result {
      margin-top: 0.5rem;
    }

    .section-title {
      font-size: 1rem;
      color: #666;
      font-weight: 600;
      margin: 0 0 1rem 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .planets-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .planet-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f8f9fa;
      border-radius: 8px;
      transition: background 0.2s;
    }

    .planet-row:hover {
      background: #e9ecef;
    }

    .planet-name {
      font-weight: 600;
      color: #495057;
    }

    .planet-details {
      display: flex;
      gap: 1rem;
    }

    .planet-sign {
      color: #667eea;
      font-weight: 600;
    }

    .planet-degree {
      color: #6c757d;
      font-family: monospace;
    }

    @media (max-width: 1024px) {
      .content-wrapper {
        grid-template-columns: 1fr;
      }

      .result-section {
        position: static;
      }

      .big-three-result {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }

      .header h1 {
        font-size: 2rem;
      }

      .form-section, .result-card {
        padding: 1.5rem;
      }

      .result-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }
    }
  `]
})
export class Task2Component implements OnInit {
  chartForm!: FormGroup;
  calculatedChart: CalculatedChart | null = null;
  loading = false;
  error: string | null = null;
  showSuccess = false;
  private apiUrl = 'http://localhost:3000/api/charts/calculate';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.chartForm = this.fb.group({
      name: ['', Validators.required],
      birthDate: ['', Validators.required],
      birthTime: ['', Validators.required],
      birthLocation: ['', Validators.required]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.chartForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.chartForm.invalid) {
      Object.keys(this.chartForm.controls).forEach(key => {
        this.chartForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;
    this.showSuccess = false;

    const formData = this.chartForm.value;

    this.http.post<ApiResponse>(this.apiUrl, formData)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          this.error = error.error?.message || 'Failed to calculate chart. Please try again.';
          return of({ success: false, data: {} as CalculatedChart });
        }),
        finalize(() => this.loading = false)
      )
      .subscribe(response => {
        if (response.success) {
          this.calculatedChart = response.data;
          this.showSuccess = true;
          setTimeout(() => this.showSuccess = false, 3000);
        }
      });
  }

  resetForm(): void {
    this.chartForm.reset();
    this.calculatedChart = null;
    this.error = null;
    this.showSuccess = false;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  formatDegree(degree: number): string {
    return `${degree.toFixed(2)}°`;
  }
}