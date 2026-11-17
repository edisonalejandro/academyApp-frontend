import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule, MatChipSet } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';

import { EnrollmentService } from '../../../core/services/enrollment.service';
import { EnrollmentDTO, EnrollmentStatus } from '../../../core/models';

@Component({
  selector: 'app-enrollment-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <mat-icon class="header-icon">assignment</mat-icon>
        <div>
          <h1>Gestión de Inscripciones</h1>
          <p class="subtitle">Administra las inscripciones de todos los cursos</p>
        </div>
      </div>

      <!-- Buscador por curso -->
      <div class="search-bar">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Buscar por nombre de alumno o curso</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <input matInput [(ngModel)]="searchTerm" (input)="applyFilter()" placeholder="Escribir para filtrar...">
        </mat-form-field>
        <span class="result-count">{{ filtered().length }} inscripción(es)</span>
      </div>

      @if (loading()) {
        <div class="loading-center"><mat-spinner diameter="48"></mat-spinner></div>
      } @else if (error()) {
        <mat-card class="error-card">
          <mat-icon>error_outline</mat-icon>
          <p>{{ error() }}</p>
          <button mat-stroked-button (click)="load()">Reintentar</button>
        </mat-card>
      } @else if (filtered().length === 0) {
        <mat-card class="empty-card">
          <mat-icon>inbox</mat-icon>
          <p>No se encontraron inscripciones.</p>
        </mat-card>
      } @else {
        <mat-card>
          <table mat-table [dataSource]="filtered()" class="full-table">

            <ng-container matColumnDef="student">
              <th mat-header-cell *matHeaderCellDef>Alumno</th>
              <td mat-cell *matCellDef="let e">
                <div class="cell-main">{{ e.studentName }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="course">
              <th mat-header-cell *matHeaderCellDef>Curso</th>
              <td mat-cell *matCellDef="let e">
                <div class="cell-main">{{ e.courseName }}</div>
                <div class="cell-sub">{{ e.courseCode }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="hours">
              <th mat-header-cell *matHeaderCellDef>Horas</th>
              <td mat-cell *matCellDef="let e">
                {{ e.usedHours | number:'1.1-1' }} / {{ e.purchasedHours | number:'1.1-1' }}h
              </td>
            </ng-container>

            <ng-container matColumnDef="paid">
              <th mat-header-cell *matHeaderCellDef>Total</th>
              <td mat-cell *matCellDef="let e">{{ e.totalPaid | currency:'CLP':'symbol':'1.0-0' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let e">
                <mat-chip-set>
                  <mat-chip [color]="statusColor(e.status)" highlighted>
                    {{ statusLabel(e.status) }}
                  </mat-chip>
                </mat-chip-set>
              </td>
            </ng-container>

            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Inscripción</th>
              <td mat-cell *matCellDef="let e">{{ e.enrollmentDate | date:'dd/MM/yyyy' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Acciones</th>
              <td mat-cell *matCellDef="let e">
                @if (e.status === 'ACTIVE') {
                  <button mat-icon-button color="warn" matTooltip="Suspender" (click)="suspend(e)">
                    <mat-icon>pause_circle</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="Cancelar" (click)="cancel(e)">
                    <mat-icon>cancel</mat-icon>
                  </button>
                }
                @if (e.status === 'SUSPENDED') {
                  <button mat-icon-button color="primary" matTooltip="Reactivar" (click)="reactivate(e)">
                    <mat-icon>play_circle</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
          </table>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .page-container { padding: 28px; margin-top: 80px; min-height: calc(100vh - 80px); background: #f0f3f1; max-width: 1300px; margin-left: auto; margin-right: auto; }
    .page-header { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
    .header-icon { font-size: 2rem !important; height: 2rem !important; width: 2rem !important; color: #2d5a3d; }
    h1 { margin: 0; font-size: 1.65rem; font-weight: 700; color: #1a2e20; letter-spacing: -0.3px; }
    .subtitle { margin: 4px 0 0; color: #7a9484; font-size: 0.9rem; }
    .search-bar { display: flex; align-items: center; gap: 16px; margin-bottom: 14px; }
    .search-field { flex: 1; max-width: 460px; }
    .result-count { font-size: 0.82rem; color: #7a9484; font-weight: 500; }
    .loading-center { display: flex; justify-content: center; padding: 60px; }
    .error-card, .empty-card { display: flex; flex-direction: column; align-items: center; padding: 60px; gap: 12px; color: #7a9484; }
    .full-table { width: 100%; }
    .cell-main { font-weight: 600; color: #1a2e20; font-size: 0.9rem; }
    .cell-sub { font-size: 0.78rem; color: #7a9484; margin-top: 1px; }
  `]
})
export class EnrollmentManagementComponent implements OnInit {
  private enrollmentService = inject(EnrollmentService);
  private snackBar = inject(MatSnackBar);

  enrollments = signal<EnrollmentDTO[]>([]);
  filtered = signal<EnrollmentDTO[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  searchTerm = '';

  columns = ['student', 'course', 'hours', 'paid', 'status', 'date', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.enrollmentService.getAllEnrollments().subscribe({
      next: (data) => {
        this.enrollments.set(data);
        this.filtered.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las inscripciones.');
        this.loading.set(false);
      }
    });
  }

  applyFilter(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filtered.set(this.enrollments());
      return;
    }
    this.filtered.set(this.enrollments().filter(e =>
      e.studentName?.toLowerCase().includes(term) ||
      e.courseName?.toLowerCase().includes(term) ||
      e.courseCode?.toLowerCase().includes(term)
    ));
  }

  suspend(e: EnrollmentDTO): void {
    this.enrollmentService.suspendEnrollment(e.id).subscribe({
      next: () => { this.snackBar.open('Inscripción suspendida', 'X', { duration: 3000 }); this.load(); },
      error: () => this.snackBar.open('Error al suspender', 'X', { duration: 3000 })
    });
  }

  cancel(e: EnrollmentDTO): void {
    if (!confirm(`¿Cancelar la inscripción de ${e.studentName} en ${e.courseName}?`)) return;
    this.enrollmentService.cancelEnrollment(e.id, { reason: 'Cancelado por administrador' }).subscribe({
      next: () => { this.snackBar.open('Inscripción cancelada', 'X', { duration: 3000 }); this.load(); },
      error: () => this.snackBar.open('Error al cancelar', 'X', { duration: 3000 })
    });
  }

  reactivate(e: EnrollmentDTO): void {
    this.enrollmentService.reactivateEnrollment(e.id).subscribe({
      next: () => { this.snackBar.open('Inscripción reactivada', 'X', { duration: 3000 }); this.load(); },
      error: () => this.snackBar.open('Error al reactivar', 'X', { duration: 3000 })
    });
  }

  statusColor(status: EnrollmentStatus): string {
    const map: Record<string, string> = {
      ACTIVE: 'primary', COMPLETED: 'primary', PENDING: 'accent',
      SUSPENDED: 'warn', CANCELLED: 'warn', HOURS_EXHAUSTED: 'warn'
    };
    return map[status] ?? 'primary';
  }

  statusLabel(status: EnrollmentStatus): string {
    const map: Record<string, string> = {
      ACTIVE: 'Activa', COMPLETED: 'Completada', PENDING: 'Pendiente',
      SUSPENDED: 'Suspendida', CANCELLED: 'Cancelada',
      HOURS_EXHAUSTED: 'Horas agotadas', TRANSFERRED: 'Transferida'
    };
    return map[status] ?? status;
  }
}
