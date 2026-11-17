import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';

import { AttendanceService } from '../../../core/services/attendance.service';
import { AttendanceDTO } from '../../../core/models';

@Component({
  selector: 'app-my-attendance',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <mat-icon class="header-icon">fact_check</mat-icon>
        <div>
          <h1>Mi Asistencia</h1>
          <p class="subtitle">Historial de asistencia a tus clases</p>
        </div>
      </div>

      @if (loading()) {
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      } @else if (error()) {
        <mat-card class="error-card">
          <mat-icon>error_outline</mat-icon>
          <p>{{ error() }}</p>
          <button mat-stroked-button (click)="load()">Reintentar</button>
        </mat-card>
      } @else {
        <!-- Resumen global -->
        <div class="summary-row">
          <mat-card class="stat-card">
            <mat-icon color="primary">event_available</mat-icon>
            <span class="stat-value">{{ attendedCount() }}</span>
            <span class="stat-label">Clases asistidas</span>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon color="warn">event_busy</mat-icon>
            <span class="stat-value">{{ absenceCount() }}</span>
            <span class="stat-label">Ausencias</span>
          </mat-card>
          <mat-card class="stat-card rate-card">
            <mat-icon>
              {{ attendanceRate() >= 75 ? 'trending_up' : 'trending_down' }}
            </mat-icon>
            <span class="stat-value" [class.good]="attendanceRate() >= 75" [class.bad]="attendanceRate() < 75">
              {{ attendanceRate() | number:'1.0-0' }}%
            </span>
            <span class="stat-label">Tasa de asistencia</span>
            <mat-progress-bar
              [value]="attendanceRate()"
              [color]="attendanceRate() >= 75 ? 'primary' : 'warn'"
              class="rate-bar">
            </mat-progress-bar>
          </mat-card>
        </div>

        <!-- Listado de asistencias -->
        @if (attendances().length === 0) {
          <mat-card class="empty-card">
            <mat-icon>event_note</mat-icon>
            <p>Aún no tienes registros de asistencia.</p>
          </mat-card>
        } @else {
          <mat-card class="list-card">
            <mat-card-header>
              <mat-card-title>Historial de clases</mat-card-title>
              <mat-card-subtitle>{{ attendances().length }} registros en total</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              @for (a of attendances(); track a.id) {
                <div class="attendance-row" [class.attended]="a.attended" [class.absent]="!a.attended">
                  <div class="attendance-icon">
                    <mat-icon [color]="a.attended ? 'primary' : 'warn'">
                      {{ a.attended ? 'check_circle' : 'cancel' }}
                    </mat-icon>
                  </div>
                  <div class="attendance-info">
                    <span class="session-name">{{ a.sessionName }}</span>
                    <span class="course-name">{{ a.courseName }}</span>
                    <span class="session-date">{{ a.scheduledDate | date:'dd/MM/yyyy HH:mm' }}</span>
                  </div>
                  <div class="attendance-status">
                    <mat-chip [color]="a.attended ? 'primary' : 'warn'" highlighted>
                      {{ a.attended ? 'Asistió' : 'Ausente' }}
                    </mat-chip>
                    @if (a.isLate) {
                      <mat-chip color="accent" highlighted matTooltip="Llegó tarde">Tardanza</mat-chip>
                    }
                    @if (a.isExcused) {
                      <mat-chip matTooltip="Ausencia justificada">Justificada</mat-chip>
                    }
                  </div>
                </div>
                <mat-divider></mat-divider>
              }
            </mat-card-content>
          </mat-card>
        }
      }
    </div>
  `,
  styles: [`
    .page-container { padding: 28px; max-width: 960px; margin: 80px auto 0; min-height: calc(100vh - 80px); background: #f0f3f1; }
    .page-header { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
    .header-icon { font-size: 2rem !important; height: 2rem !important; width: 2rem !important; color: #2d5a3d; }
    h1 { margin: 0; font-size: 1.65rem; font-weight: 700; color: #1a2e20; letter-spacing: -0.3px; }
    .subtitle { margin: 4px 0 0; color: #7a9484; font-size: 0.9rem; }
    .loading-center, .error-card { display: flex; justify-content: center; align-items: center; gap: 12px; padding: 48px; }
    .summary-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 22px; }
    .stat-card { display: flex; flex-direction: column; align-items: center; padding: 20px; gap: 8px; border-radius: 14px !important; border: 1px solid rgba(0,0,0,0.07) !important; box-shadow: 0 1px 4px rgba(0,0,0,0.07) !important; }
    .stat-value { font-size: 2rem; font-weight: 800; color: #1a2e20; letter-spacing: -0.5px; }
    .stat-label { font-size: 0.78rem; color: #7a9484; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-value.good { color: #16a34a; }
    .stat-value.bad { color: #dc2626; }
    .rate-bar { width: 100%; margin-top: 8px; }
    .empty-card { display: flex; flex-direction: column; align-items: center; padding: 48px; gap: 12px; color: #7a9484; }
    .empty-card mat-icon { font-size: 3rem !important; height: 3rem !important; width: 3rem !important; }
    .list-card { overflow: hidden; border-radius: 14px !important; border: 1px solid rgba(0,0,0,0.07) !important; box-shadow: 0 1px 4px rgba(0,0,0,0.06) !important; }
    .attendance-row { display: flex; align-items: center; gap: 16px; padding: 13px 18px; transition: background 0.15s; border-bottom: 1px solid rgba(0,0,0,0.055); }
    .attendance-row:hover { background: #f7faf8; }
    .attendance-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .session-name { font-weight: 600; font-size: 0.9rem; color: #1a2e20; }
    .course-name { font-size: 0.82rem; color: #2d5a3d; font-weight: 500; }
    .session-date { font-size: 0.78rem; color: #7a9484; margin-top: 2px; }
    .attendance-status { display: flex; gap: 8px; align-items: center; }
    @media (max-width: 600px) {
      .page-container { padding: 14px; }
      .summary-row { grid-template-columns: 1fr; }
      .attendance-row { flex-wrap: wrap; }
    }
  `]
})
export class MyAttendanceComponent implements OnInit {
  private attendanceService = inject(AttendanceService);

  attendances = signal<AttendanceDTO[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  attendedCount = computed(() => this.attendances().filter(a => a.attended).length);
  absenceCount  = computed(() => this.attendances().filter(a => !a.attended).length);
  attendanceRate = computed(() => {
    const total = this.attendances().length;
    return total === 0 ? 0 : (this.attendedCount() / total) * 100;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.attendanceService.getMyAttendances().subscribe({
      next: (data) => {
        // Ordenar por fecha descendente
        this.attendances.set(data.sort((a, b) =>
          new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()
        ));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el historial de asistencia.');
        this.loading.set(false);
      }
    });
  }
}
