import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { ClassSessionService } from '../../../core/services/class-session.service';
import { CourseService } from '../../../core/services/course.service';
import { ClassSessionDTO, CourseDTO } from '../../../core/models';

@Component({
  selector: 'app-session-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSlideToggleModule,
    MatCheckboxModule
  ],
  template: `
    <div class="page-container">

      <div class="page-header">
        <button mat-icon-button routerLink="/classes" class="back-btn">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <div class="header-icon-wrapper">
          <mat-icon class="header-icon">{{ isEdit ? 'edit_calendar' : 'add_box' }}</mat-icon>
        </div>
        <div>
          <h1>{{ isEdit ? 'Editar Sesión' : 'Nueva Sesión' }}</h1>
          <p class="subtitle">{{ isEdit ? 'Modifica los datos de la sesión' : 'Crear una nueva sesión de clase' }}</p>
        </div>
      </div>

      @if (loadingSession) {
        <div class="loading-center"><mat-spinner diameter="48"></mat-spinner></div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="save()">

          <!-- Información principal -->
          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>info</mat-icon>
              <mat-card-title>Información Principal</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Curso</mat-label>
                <mat-select formControlName="courseId" required>
                  @for (c of courses; track c.id) {
                    <mat-option [value]="c.id">{{ c.title }} ({{ c.code }})</mat-option>
                  }
                </mat-select>
                <mat-error>El curso es requerido</mat-error>
              </mat-form-field>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nombre de la sesión</mat-label>
                  <input matInput formControlName="sessionName" required>
                  <mat-error>Requerido</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Tema</mat-label>
                  <input matInput formControlName="topic">
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Descripción</mat-label>
                <textarea matInput formControlName="description" rows="2"></textarea>
              </mat-form-field>
            </mat-card-content>
          </mat-card>

          <!-- Fecha y lugar -->
          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>event</mat-icon>
              <mat-card-title>Fecha y Lugar</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Fecha y hora</mat-label>
                  <input matInput type="datetime-local" formControlName="scheduledDate" required>
                  <mat-error>Requerido</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Duración planeada (min)</mat-label>
                  <input matInput type="number" formControlName="plannedDuration" min="15" required>
                  <mat-error>Requerido</mat-error>
                </mat-form-field>
              </div>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Lugar</mat-label>
                  <input matInput formControlName="location" required>
                  <mat-icon matSuffix>location_on</mat-icon>
                  <mat-error>Requerido</mat-error>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Capacidad máxima</mat-label>
                  <input matInput type="number" formControlName="maxCapacity" min="1" required>
                  <mat-error>Requerido</mat-error>
                </mat-form-field>
              </div>
              <div class="toggles-row">
                <mat-slide-toggle formControlName="isVirtual" color="primary">
                  Clase virtual
                </mat-slide-toggle>
              </div>
              @if (form.get('isVirtual')?.value) {
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Enlace reunión virtual</mat-label>
                  <input matInput formControlName="virtualMeetingUrl" type="url">
                  <mat-icon matSuffix>videocam</mat-icon>
                </mat-form-field>
              }
            </mat-card-content>
          </mat-card>

          <!-- Detalles adicionales -->
          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>tune</mat-icon>
              <mat-card-title>Detalles Adicionales</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nivel de dificultad</mat-label>
                  <mat-select formControlName="difficultyLevel">
                    <mat-option value="BEGINNER">Principiante</mat-option>
                    <mat-option value="INTERMEDIATE">Intermedio</mat-option>
                    <mat-option value="ADVANCED">Avanzado</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Requisitos especiales</mat-label>
                  <input matInput formControlName="specialRequirements">
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Materiales necesarios</mat-label>
                <textarea matInput formControlName="requiredMaterials" rows="2"></textarea>
              </mat-form-field>
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Notas del profesor</mat-label>
                <textarea matInput formControlName="teacherNotes" rows="2"></textarea>
              </mat-form-field>
            </mat-card-content>
          </mat-card>

          <div class="actions-row">
            <button mat-button type="button" routerLink="/classes">Cancelar</button>
            <button mat-raised-button color="primary" type="submit" [disabled]="saving || form.invalid">
              @if (saving) {
                <mat-spinner diameter="20" class="inline-spinner"></mat-spinner>
              } @else {
                <mat-icon>save</mat-icon>
              }
              {{ isEdit ? 'Actualizar' : 'Crear sesión' }}
            </button>
          </div>

        </form>
      }
    </div>
  `,
  styles: [`
    .page-container { max-width: 760px; margin: 0 auto; padding: 24px 16px; }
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
    .section-card { margin-bottom: 16px; }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    mat-form-field { width: 100%; }
    .full-width { width: 100%; }
    .toggles-row { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; }
    .actions-row {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 0 16px;
    }
    .actions-row button { display: flex; align-items: center; gap: 8px; }
    .inline-spinner { display: inline-block; }
    .loading-center { display: flex; justify-content: center; padding: 64px; }
    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class SessionFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sessionService = inject(ClassSessionService);
  private courseService = inject(CourseService);
  private snackBar = inject(MatSnackBar);

  isEdit = false;
  sessionId: number | null = null;
  courses: CourseDTO[] = [];
  loadingSession = false;
  saving = false;

  form: FormGroup = this.fb.group({
    courseId: [null, Validators.required],
    sessionName: ['', Validators.required],
    topic: [''],
    description: [''],
    scheduledDate: ['', Validators.required],
    plannedDuration: [60, [Validators.required, Validators.min(15)]],
    location: ['', Validators.required],
    maxCapacity: [20, [Validators.required, Validators.min(1)]],
    isVirtual: [false],
    virtualMeetingUrl: [''],
    difficultyLevel: [''],
    specialRequirements: [''],
    requiredMaterials: [''],
    teacherNotes: ['']
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('sessionId');
    if (id) {
      this.isEdit = true;
      this.sessionId = Number(id);
      this.loadingSession = true;
      this.sessionService.getSessionById(this.sessionId).subscribe({
        next: (session) => {
          this.form.patchValue({
            courseId: session.courseId,
            sessionName: session.sessionName,
            topic: session.topic ?? '',
            description: session.description ?? '',
            scheduledDate: session.scheduledDate?.slice(0, 16) ?? '',
            plannedDuration: session.plannedDuration,
            location: session.location,
            maxCapacity: session.maxCapacity,
            isVirtual: session.isVirtual,
            virtualMeetingUrl: session.virtualMeetingUrl ?? '',
            difficultyLevel: session.difficultyLevel ?? '',
            specialRequirements: session.specialRequirements ?? '',
            requiredMaterials: session.requiredMaterials ?? '',
            teacherNotes: session.teacherNotes ?? ''
          });
          this.loadingSession = false;
        },
        error: () => {
          this.loadingSession = false;
          this.snackBar.open('Error al cargar la sesión', 'Cerrar', { duration: 3000 });
        }
      });
    }

    // Carga todos los cursos activos (no solo "mis cursos") para que cualquier
    // profesor pueda crear sesiones sin importar si tiene cursos asignados aún.
    this.courseService.getActiveList().subscribe({
      next: (courses) => this.courses = courses,
      error: () => {}
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;

    const dto = this.form.value as ClassSessionDTO;

    const op = this.isEdit && this.sessionId
      ? this.sessionService.updateSession(this.sessionId, dto)
      : this.sessionService.createSession(dto);

    op.subscribe({
      next: () => {
        this.saving = false;
        const msg = this.isEdit ? 'Sesión actualizada' : 'Sesión creada';
        this.snackBar.open(msg, 'OK', { duration: 3000 });
        this.router.navigate(['/classes']);
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Error al guardar la sesión', 'Cerrar', { duration: 3000 });
      }
    });
  }
}
