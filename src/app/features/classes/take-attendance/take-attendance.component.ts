import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { ClassSessionService } from '../../../core/services/class-session.service';
import { AttendanceService } from '../../../core/services/attendance.service';
import { EnrollmentService } from '../../../core/services/enrollment.service';
import { ClassSessionDTO, AttendanceDTO, EnrollmentDTO } from '../../../core/models';

interface AttendanceRow {
  studentId: number;
  studentName: string;
  studentEmail: string;
  attended: boolean;
  notes: string;
  existingId?: number;
}

@Component({
  selector: 'app-take-attendance',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatSnackBarModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="page-container">

      <div class="page-header">
        <button mat-icon-button routerLink="/classes" class="back-btn">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <div class="header-icon-wrapper">
          <mat-icon class="header-icon">fact_check</mat-icon>
        </div>
        <div>
          <h1>Pasar Lista</h1>
          @if (session) {
            <p class="subtitle">{{ session.sessionName }} — {{ session.scheduledDate | date:'dd/MM/yyyy HH:mm' }}</p>
          }
        </div>
      </div>

      @if (loading) {
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      } @else if (error) {
        <div class="empty-state">
          <mat-icon>error_outline</mat-icon>
          <p>No se pudieron cargar los datos. Intenta de nuevo.</p>
        </div>
      } @else {

        <!-- Info de la sesión -->
        @if (session) {
          <mat-card class="session-info-card">
            <mat-card-content>
              <div class="session-details">
                <div class="detail-item">
                  <mat-icon>class</mat-icon>
                  <span>{{ session.courseName }}</span>
                </div>
                <div class="detail-item">
                  <mat-icon>location_on</mat-icon>
                  <span>{{ session.location }}</span>
                </div>
                <div class="detail-item">
                  <mat-icon>people</mat-icon>
                  <span>{{ presentCount }}/{{ rows.length }} presentes</span>
                </div>
                <mat-chip [color]="session.status === 'IN_PROGRESS' ? 'primary' : 'accent'" highlighted>
                  {{ session.status }}
                </mat-chip>
              </div>
            </mat-card-content>
          </mat-card>
        }

        <!-- Lista de alumnos -->
        @if (rows.length === 0) {
          <div class="empty-state">
            <mat-icon>person_off</mat-icon>
            <p>No hay alumnos inscritos en este curso.</p>
          </div>
        } @else {
          <mat-card class="attendance-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>group</mat-icon>
              <mat-card-title>Alumnos ({{ rows.length }})</mat-card-title>
              <mat-card-subtitle>Marca la asistencia de cada alumno</mat-card-subtitle>
              <div class="header-actions">
                <button mat-stroked-button (click)="markAll(true)">
                  <mat-icon>done_all</mat-icon> Todos presentes
                </button>
                <button mat-stroked-button (click)="markAll(false)">
                  <mat-icon>remove_done</mat-icon> Todos ausentes
                </button>
              </div>
            </mat-card-header>
            <mat-card-content>
              @for (row of rows; track row.studentId) {
                <div class="student-row" [class.present]="row.attended">
                  <mat-checkbox
                    [(ngModel)]="row.attended"
                    color="primary"
                    class="attendance-check">
                  </mat-checkbox>
                  <div class="student-info">
                    <span class="student-name">{{ row.studentName }}</span>
                    <span class="student-email">{{ row.studentEmail }}</span>
                  </div>
                  <mat-form-field appearance="outline" class="notes-field">
                    <mat-label>Notas</mat-label>
                    <input matInput [(ngModel)]="row.notes" placeholder="Opcional">
                  </mat-form-field>
                </div>
                <mat-divider></mat-divider>
              }
            </mat-card-content>
          </mat-card>

          <div class="save-actions">
            <div class="summary-text">
              {{ presentCount }} presentes · {{ rows.length - presentCount }} ausentes
            </div>
            <button
              mat-raised-button
              color="primary"
              (click)="saveAttendance()"
              [disabled]="saving">
              @if (saving) {
                <mat-spinner diameter="20" class="inline-spinner"></mat-spinner>
              } @else {
                <mat-icon>save</mat-icon>
              }
              Guardar asistencia
            </button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .page-container { max-width: 800px; margin: 0 auto; padding: 24px 16px; }
    .page-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
    }
    .back-btn { margin-right: 4px; }
    .header-icon-wrapper {
      background: var(--mat-sys-primary-container);
      border-radius: 50%;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .header-icon {
      color: var(--mat-sys-on-primary-container);
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    h1 { margin: 0; font-size: 1.5rem; font-weight: 600; }
    .subtitle { margin: 0; color: var(--mat-sys-outline); font-size: 0.875rem; }
    .session-info-card { margin-bottom: 16px; }
    .session-details {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }
    .detail-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.875rem;
    }
    .detail-item mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--mat-sys-primary); }
    mat-card-header { position: relative; }
    .header-actions {
      position: absolute;
      right: 16px;
      top: 16px;
      display: flex;
      gap: 8px;
    }
    .attendance-card { margin-bottom: 16px; }
    .student-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      transition: background 0.2s;
    }
    .student-row.present { background: rgba(var(--mat-sys-primary-rgb, 103,80,164), 0.04); }
    .attendance-check { flex-shrink: 0; }
    .student-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .student-name { font-weight: 500; }
    .student-email { font-size: 0.8rem; color: var(--mat-sys-outline); }
    .notes-field { width: 200px; }
    .save-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
    }
    .summary-text { color: var(--mat-sys-outline); font-size: 0.875rem; }
    .save-actions button { display: flex; align-items: center; gap: 8px; }
    .inline-spinner { display: inline-block; }
    .loading-center { display: flex; justify-content: center; padding: 64px; }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 64px 24px;
      color: var(--mat-sys-outline);
    }
    .empty-state mat-icon { font-size: 56px; width: 56px; height: 56px; }
    @media (max-width: 600px) {
      .notes-field { display: none; }
      .header-actions { display: none; }
    }
  `]
})
export class TakeAttendanceComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private sessionService = inject(ClassSessionService);
  private attendanceService = inject(AttendanceService);
  private enrollmentService = inject(EnrollmentService);
  private snackBar = inject(MatSnackBar);

  session: ClassSessionDTO | null = null;
  rows: AttendanceRow[] = [];
  loading = true;
  error = false;
  saving = false;

  get presentCount(): number {
    return this.rows.filter(r => r.attended).length;
  }

  ngOnInit(): void {
    const sessionId = Number(this.route.snapshot.paramMap.get('sessionId'));
    if (!sessionId) {
      this.error = true;
      this.loading = false;
      return;
    }

    this.sessionService.getSessionById(sessionId).subscribe({
      next: (session) => {
        this.session = session;
        forkJoin({
          enrollments: this.enrollmentService.getEnrollmentsByCourse(session.courseId),
          attendances: this.attendanceService.getAttendancesBySession(sessionId)
        }).subscribe({
          next: ({ enrollments, attendances }) => {
            this.buildRows(enrollments, attendances, sessionId);
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.error = true;
          }
        });
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  private buildRows(enrollments: EnrollmentDTO[], attendances: AttendanceDTO[], sessionId: number): void {
    const attendanceMap = new Map<number, AttendanceDTO>();
    attendances.forEach(a => attendanceMap.set(a.studentId, a));

    this.rows = enrollments.map(e => {
      const existing = attendanceMap.get(e.studentId);
      return {
        studentId: e.studentId,
        studentName: e.studentName,
        studentEmail: e.studentEmail,
        attended: existing?.attended ?? false,
        notes: existing?.notes ?? '',
        existingId: existing?.id
      };
    });
  }

  markAll(attended: boolean): void {
    this.rows.forEach(r => r.attended = attended);
  }

  saveAttendance(): void {
    if (!this.session) return;
    this.saving = true;

    const sessionId = this.session.id;
    const requests = this.rows.map(row =>
      this.attendanceService.createAttendance({
        studentId: row.studentId,
        classSessionId: sessionId,
        attended: row.attended,
        notes: row.notes || undefined
      })
    );

    let completed = 0;
    let hasError = false;

    if (requests.length === 0) {
      this.saving = false;
      this.snackBar.open('No hay alumnos para registrar', 'OK', { duration: 2000 });
      return;
    }

    forkJoin(requests).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open('Asistencia guardada correctamente', 'OK', { duration: 3000 });
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Hubo un error al guardar algunos registros', 'Cerrar', { duration: 4000 });
      }
    });
  }
}
