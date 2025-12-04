import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

interface Planet {
  name: string;
  sign: string;
  degree: number;
  house?: number;
}

interface Chart {
  _id: string;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  planets: Planet[];
  createdAt: string;
  isPublic: boolean;
}

interface ApiResponse {
  success: boolean;
  data: Chart[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
}

@Component({
  selector: 'app-task1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <header class="header">
        <h1>Astrological Charts</h1>
        <p class="subtitle">Explore cosmic alignments and planetary positions</p>
      </header>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container">
        <div class="spinner"></div>
        <p>Loading charts...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="error-container">
        <div class="error-icon">⚠️</div>
        <h2>Oops! Something went wrong</h2>
        <p>{{ error }}</p>
        <button (click)="fetchCharts()" class="retry-btn">Try Again</button>
      </div>

      <!-- Charts Grid -->
      <div *ngIf="!loading && !error && charts.length > 0" class="charts-grid">
        <div *ngFor="let chart of charts" class="chart-card">
          <div class="card-header">
            <h2 class="chart-name">{{ chart.name }}</h2>
            <span class="badge" [class.public]="chart.isPublic">
              {{ chart.isPublic ? 'Public' : 'Private' }}
            </span>
          </div>

          <div class="birth-info">
            <div class="info-item">
              <span class="label">📅 Date:</span>
              <span class="value">{{ formatDate(chart.birthDate) }}</span>
            </div>
            <div class="info-item">
              <span class="label">🕐 Time:</span>
              <span class="value">{{ chart.birthTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">📍 Location:</span>
              <span class="value">{{ chart.birthLocation }}</span>
            </div>
          </div>

          <div class="big-three">
            <div class="sign-item sun">
              <div class="sign-icon">☉</div>
              <div class="sign-details">
                <span class="sign-label">Sun</span>
                <span class="sign-value">{{ chart.sunSign }}</span>
              </div>
            </div>
            <div class="sign-item moon">
              <div class="sign-icon">☽</div>
              <div class="sign-details">
                <span class="sign-label">Moon</span>
                <span class="sign-value">{{ chart.moonSign }}</span>
              </div>
            </div>
            <div class="sign-item rising">
              <div class="sign-icon">↗</div>
              <div class="sign-details">
                <span class="sign-label">Rising</span>
                <span class="sign-value">{{ chart.risingSign }}</span>
              </div>
            </div>
          </div>

          <div class="planets-section">
            <h3 class="section-title">Planetary Positions</h3>
            <div class="planets-grid">
              <div *ngFor="let planet of chart.planets" class="planet-item">
                <span class="planet-name">{{ planet.name }}</span>
                <span class="planet-sign">{{ planet.sign }}</span>
                <span class="planet-degree">{{ formatDegree(planet.degree) }}</span>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <span class="timestamp">Created {{ formatTimestamp(chart.createdAt) }}</span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading && !error && charts.length === 0" class="empty-state">
        <div class="empty-icon">🌙</div>
        <h2>No Charts Found</h2>
        <p>There are no astrological charts available at the moment.</p>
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

    .loading-container, .error-container, .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-container {
      color: #dc3545;
    }

    .error-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .retry-btn {
      margin-top: 1rem;
      padding: 0.75rem 2rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      transition: background 0.3s;
    }

    .retry-btn:hover {
      background: #5568d3;
    }

    .empty-icon {
      font-size: 5rem;
      margin-bottom: 1rem;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 2rem;
    }

    .chart-card {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .chart-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #f0f0f0;
    }

    .chart-name {
      font-size: 1.5rem;
      margin: 0;
      color: #333;
      font-weight: 600;
    }

    .badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      background: #6c757d;
      color: white;
    }

    .badge.public {
      background: #28a745;
    }

    .birth-info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
    }

    .label {
      color: #666;
      font-weight: 500;
    }

    .value {
      color: #333;
      font-weight: 600;
    }

    .big-three {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .sign-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem;
      border-radius: 12px;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .sign-item.sun {
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
    }

    .sign-item.moon {
      background: linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%);
    }

    .sign-item.rising {
      background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
    }

    .sign-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    .sign-details {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .sign-label {
      font-size: 0.75rem;
      color: #666;
      font-weight: 600;
      text-transform: uppercase;
    }

    .sign-value {
      font-size: 1rem;
      color: #333;
      font-weight: 700;
    }

    .planets-section {
      margin-bottom: 1rem;
    }

    .section-title {
      font-size: 1rem;
      color: #666;
      font-weight: 600;
      margin: 0 0 1rem 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .planets-grid {
      display: grid;
      gap: 0.5rem;
    }

    .planet-item {
      display: grid;
      grid-template-columns: 100px 1fr auto;
      align-items: center;
      padding: 0.75rem;
      background: #f8f9fa;
      border-radius: 8px;
      font-size: 0.9rem;
      transition: background 0.2s;
    }

    .planet-item:hover {
      background: #e9ecef;
    }

    .planet-name {
      font-weight: 600;
      color: #495057;
    }

    .planet-sign {
      color: #667eea;
      font-weight: 600;
    }

    .planet-degree {
      color: #6c757d;
      font-family: monospace;
    }

    .card-footer {
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 2px solid #f0f0f0;
      text-align: center;
    }

    .timestamp {
      font-size: 0.85rem;
      color: #999;
    }

    @media (max-width: 768px) {
      .container {
        padding: 1rem;
      }

      .header h1 {
        font-size: 2rem;
      }

      .charts-grid {
        grid-template-columns: 1fr;
      }

      .big-three {
        grid-template-columns: 1fr;
      }

      .planet-item {
        grid-template-columns: 80px 1fr auto;
        font-size: 0.85rem;
      }
    }
  `]
})
export class Task1Component implements OnInit {
  charts: Chart[] = [];
  loading = false;
  error: string | null = null;
  private apiUrl = 'http://localhost:3000/api/charts';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.fetchCharts();
  }

  fetchCharts(): void {
    this.loading = true;
    this.error = null;

    this.http.get<ApiResponse>(this.apiUrl)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          this.error = error.error?.message || 'Failed to load charts. Please try again.';
          return of({ success: false, data: [], pagination: { total: 0, page: 1, pages: 0 } });
        }),
        finalize(() => this.loading = false)
      )
      .subscribe(response => {
        if (response.success) {
          this.charts = response.data;
        }
      });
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

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return date.toLocaleDateString();
  }
}