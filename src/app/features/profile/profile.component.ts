import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { StudentService } from '../../core/services/student.service';
import { UserService } from '../../core/services/user.service';
import { TeacherService } from '../../core/services/teacher.service';
import { AuthService } from '../../core/services/auth.service';
import { StudentDTO, TeacherProfileDTO } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule,
    MatSlideToggleModule
  ],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <div class="header-icon-wrapper">
          <mat-icon class="header-icon">manage_accounts</mat-icon>
        </div>
        <div>
          <h1>Mi Perfil</h1>
          <p class="subtitle">Gestiona tu información personal</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      } @else if (profile || teacherProfile) {

        <!-- Avatar / Foto de perfil -->
        <mat-card class="section-card avatar-card">
          <mat-card-content>
            <div class="avatar-section">
              <div class="avatar-wrapper">
                @if (isTeacher() && teacherProfile?.photoUrl) {
                  <img [src]="teacherProfile!.photoUrl" alt="Foto de perfil" class="avatar-img">
                } @else if (!isTeacher() && profile?.profilePhotoUrl) {
                  <img [src]="profile!.profilePhotoUrl" alt="Foto de perfil" class="avatar-img">
                } @else {
                  <div class="avatar-initials">
                    {{ ((isTeacher() ? teacherProfile?.firstName : profile?.firstName)?.[0] ?? '') +
                       ((isTeacher() ? teacherProfile?.lastName  : profile?.lastName)?.[0]  ?? '') | uppercase }}
                  </div>
                }
                @if (photoUploading) {
                  <div class="avatar-overlay">
                    <mat-spinner diameter="32" color="accent"></mat-spinner>
                  </div>
                }
              </div>
              <div class="avatar-info">
                <p class="avatar-name">
                  {{ (isTeacher() ? teacherProfile?.firstName : profile?.firstName) }}
                  {{ (isTeacher() ? teacherProfile?.lastName  : profile?.lastName)  }}
                </p>
                <p class="avatar-hint">Foto de perfil · Recomendado: cuadrada, mín. 200×200 px</p>
                <button mat-stroked-button color="primary" type="button" (click)="photoInput.click()" [disabled]="photoUploading">
                  <mat-icon>photo_camera</mat-icon>
                  Cambiar foto
                </button>
                <input #photoInput type="file" accept="image/*" (change)="onPhotoSelected($event)" style="display:none">
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <form [formGroup]="form" (ngSubmit)="save()">

          <!-- Datos personales -->
          <mat-card class="section-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>person</mat-icon>
              <mat-card-title>Datos Personales</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nombre</mat-label>
                  <input matInput formControlName="firstName">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Apellido</mat-label>
                  <input matInput formControlName="lastName">
                </mat-form-field>
              </div>
              @if (!isTeacher()) {
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Teléfono</mat-label>
                    <input matInput formControlName="phone" type="tel">
                    <mat-icon matSuffix>phone</mat-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Fecha de nacimiento</mat-label>
                    <input matInput formControlName="dateOfBirth" type="date">
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Dirección</mat-label>
                  <input matInput formControlName="address">
                  <mat-icon matSuffix>home</mat-icon>
                </mat-form-field>
              }
            </mat-card-content>
          </mat-card>

          <!-- Contacto de emergencia (solo alumnos) -->
          @if (!isTeacher()) {
            <mat-card class="section-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>emergency</mat-icon>
                <mat-card-title>Contacto de Emergencia</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Nombre contacto</mat-label>
                    <input matInput formControlName="emergencyContact">
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Teléfono contacto</mat-label>
                    <input matInput formControlName="emergencyPhone" type="tel">
                  </mat-form-field>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Experiencia en baile (solo alumnos) -->
            <mat-card class="section-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>music_note</mat-icon>
                <mat-card-title>Experiencia en Baile</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Experiencia previa</mat-label>
                  <textarea matInput formControlName="danceExperience" rows="3"></textarea>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Nivel de fitness</mat-label>
                  <input matInput formControlName="fitnessLevel">
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Limitaciones físicas</mat-label>
                  <textarea matInput formControlName="physicalLimitations" rows="2"></textarea>
                </mat-form-field>
              </mat-card-content>
            </mat-card>

            <!-- Preferencias de contacto (solo alumnos) -->
            <mat-card class="section-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>notifications</mat-icon>
                <mat-card-title>Preferencias de Comunicación</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Método de contacto preferido</mat-label>
                  <mat-select formControlName="preferredContactMethod">
                    <mat-option value="EMAIL">Email</mat-option>
                    <mat-option value="PHONE">Teléfono</mat-option>
                    <mat-option value="WHATSAPP">WhatsApp</mat-option>
                  </mat-select>
                </mat-form-field>
                <div class="toggles-row">
                  <mat-slide-toggle formControlName="newsletterSubscription" color="primary">
                    Suscripción al newsletter
                  </mat-slide-toggle>
                  <mat-slide-toggle formControlName="promotionalEmails" color="primary">
                    Emails promocionales
                  </mat-slide-toggle>
                </div>
              </mat-card-content>
            </mat-card>
          }

          <!-- Perfil profesional (solo profesores) -->
          @if (isTeacher()) {
            <mat-card class="section-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>record_voice_over</mat-icon>
                <mat-card-title>Perfil Profesional</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Biografía</mat-label>
                  <textarea matInput formControlName="bio" rows="4" placeholder="Cuéntanos sobre ti y tu trayectoria en el baile..."></textarea>
                </mat-form-field>
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Especialidades</mat-label>
                    <input matInput formControlName="specialties" placeholder="Ej: Salsa, Bachata, Merengue">
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Años de experiencia</mat-label>
                    <input matInput formControlName="yearsOfExperience" type="number" min="0">
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Títulos y Formación</mat-label>
                  <textarea matInput formControlName="titles" rows="3" placeholder="Ej: Instructor certificado WRSCDF 2019..."></textarea>
                </mat-form-field>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Logros y Reconocimientos</mat-label>
                  <textarea matInput formControlName="achievements" rows="3" placeholder="Premios, competencias, menciones..."></textarea>
                </mat-form-field>
              </mat-card-content>
            </mat-card>

            <!-- Redes sociales (solo profesores) -->
            <mat-card class="section-card">
              <mat-card-header>
                <mat-icon mat-card-avatar>share</mat-icon>
                <mat-card-title>Redes Sociales</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>Instagram</mat-label>
                    <input matInput formControlName="instagram" placeholder="https://instagram.com/...">
                    <mat-icon matSuffix>photo_camera</mat-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>Facebook</mat-label>
                    <input matInput formControlName="facebook" placeholder="https://facebook.com/...">
                    <mat-icon matSuffix>thumb_up</mat-icon>
                  </mat-form-field>
                </div>
                <div class="form-row">
                  <mat-form-field appearance="outline">
                    <mat-label>YouTube</mat-label>
                    <input matInput formControlName="youtube" placeholder="https://youtube.com/...">
                    <mat-icon matSuffix>play_circle</mat-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>TikTok</mat-label>
                    <input matInput formControlName="tiktok" placeholder="https://tiktok.com/@...">
                    <mat-icon matSuffix>music_note</mat-icon>
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Sitio Web</mat-label>
                  <input matInput formControlName="website" placeholder="https://...">
                  <mat-icon matSuffix>language</mat-icon>
                </mat-form-field>
              </mat-card-content>
            </mat-card>
          }

          <div class="actions-row">
            <button mat-raised-button color="primary" type="submit" [disabled]="saving || form.invalid">
              @if (saving) {
                <mat-spinner diameter="20" class="inline-spinner"></mat-spinner>
              } @else {
                <mat-icon>save</mat-icon>
              }
              Guardar cambios
            </button>
          </div>

        </form>
      } @else {
        <div class="empty-state">
          <mat-icon>error_outline</mat-icon>
          <p>No se pudo cargar el perfil. Intenta de nuevo.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px 16px;
    }
    /* Avatar */
    .avatar-card { margin-bottom: 20px; }
    .avatar-section {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .avatar-wrapper {
      position: relative;
      flex-shrink: 0;
      width: 96px;
      height: 96px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--mat-sys-primary-container);
    }
    .avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .avatar-initials {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: 700;
      color: var(--mat-sys-on-primary-container);
    }
    .avatar-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .avatar-info { display: flex; flex-direction: column; gap: 6px; }
    .avatar-name { margin: 0; font-weight: 600; font-size: 1.1rem; }
    .avatar-hint { margin: 0; font-size: 0.75rem; color: var(--mat-sys-outline); }
    .avatar-info button { align-self: flex-start; display: flex; align-items: center; gap: 6px; }
    .profile-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .header-icon-wrapper {
      background: var(--mat-sys-primary-container);
      border-radius: 50%;
      width: 56px;
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .header-icon {
      color: var(--mat-sys-on-primary-container);
      font-size: 28px;
      width: 28px;
      height: 28px;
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
    .toggles-row {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 0;
    }
    .actions-row {
      display: flex;
      justify-content: flex-end;
      padding: 8px 0 16px;
    }
    .actions-row button { display: flex; align-items: center; gap: 8px; }
    .inline-spinner { display: inline-block; }
    .loading-center { display: flex; justify-content: center; padding: 64px; }
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 48px;
      color: var(--mat-sys-outline);
    }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private userService = inject(UserService);
  private teacherService = inject(TeacherService);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  isTeacher = this.authService.isTeacher;

  profile: StudentDTO | null = null;
  teacherProfile: TeacherProfileDTO | null = null;
  loading = true;
  saving = false;
  photoUploading = false;

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    phone: [''],
    // Student-only fields
    dateOfBirth: [''],
    address: [''],
    emergencyContact: [''],
    emergencyPhone: [''],
    danceExperience: [''],
    fitnessLevel: [''],
    physicalLimitations: [''],
    preferredContactMethod: [''],
    newsletterSubscription: [false],
    promotionalEmails: [false],
    // Teacher-only fields
    bio: [''],
    specialties: [''],
    yearsOfExperience: [null],
    titles: [''],
    achievements: [''],
    instagram: [''],
    facebook: [''],
    youtube: [''],
    tiktok: [''],
    website: ['']
  });

  ngOnInit(): void {
    if (this.isTeacher()) {
      this.teacherService.getMyProfile().subscribe({
        next: (data) => {
          this.teacherProfile = data;
          this.form.patchValue({
            firstName: data.firstName ?? '',
            lastName:  data.lastName  ?? '',
            bio:               data.bio               ?? '',
            specialties:       data.specialties        ?? '',
            yearsOfExperience: data.yearsOfExperience  ?? null,
            titles:            data.titles             ?? '',
            achievements:      data.achievements       ?? '',
            instagram:         data.instagram          ?? '',
            facebook:          data.facebook           ?? '',
            youtube:           data.youtube            ?? '',
            tiktok:            data.tiktok             ?? '',
            website:           data.website            ?? ''
          });
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Error al cargar el perfil', 'Cerrar', { duration: 3000 });
        }
      });
    } else {
      this.studentService.getMyProfile().subscribe({
        next: (data) => {
          this.profile = data;
          this.form.patchValue({
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone ?? '',
            dateOfBirth: data.dateOfBirth ?? '',
            address: data.address ?? '',
            emergencyContact: data.emergencyContact ?? '',
            emergencyPhone: data.emergencyPhone ?? '',
            danceExperience: data.danceExperience ?? '',
            fitnessLevel: data.fitnessLevel ?? '',
            physicalLimitations: data.physicalLimitations ?? '',
            preferredContactMethod: data.preferredContactMethod ?? '',
            newsletterSubscription: data.newsletterSubscription ?? false,
            promotionalEmails: data.promotionalEmails ?? false
          });
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.snackBar.open('Error al cargar el perfil', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.photoUploading = true;
    this.userService.uploadProfilePhoto(file).subscribe({
      next: (res) => {
        if (this.profile) {
          this.profile = { ...this.profile, profilePhotoUrl: res.url };
        }
        if (this.teacherProfile) {
          this.teacherProfile = { ...this.teacherProfile, photoUrl: res.url };
        }
        this.photoUploading = false;
        this.snackBar.open('Foto actualizada correctamente', 'OK', { duration: 3000 });
      },
      error: () => {
        this.photoUploading = false;
        this.snackBar.open('Error al subir la foto', 'Cerrar', { duration: 3000 });
      }
    });
    input.value = '';
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;

    if (this.isTeacher()) {
      const { bio, specialties, yearsOfExperience, titles, achievements,
              instagram, facebook, youtube, tiktok, website } = this.form.value;
      this.teacherService.updateMyProfile({
        bio, specialties, yearsOfExperience, titles, achievements,
        instagram, facebook, youtube, tiktok, website
      }).subscribe({
        next: (updated) => {
          this.teacherProfile = updated;
          this.saving = false;
          this.snackBar.open('Perfil actualizado correctamente', 'OK', { duration: 3000 });
        },
        error: () => {
          this.saving = false;
          this.snackBar.open('Error al guardar los cambios', 'Cerrar', { duration: 3000 });
        }
      });
    } else {
      this.studentService.updateMyProfile(this.form.value).subscribe({
        next: (updated) => {
          this.profile = updated;
          this.saving = false;
          this.snackBar.open('Perfil actualizado correctamente', 'OK', { duration: 3000 });
        },
        error: () => {
          this.saving = false;
          this.snackBar.open('Error al guardar los cambios', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }
}
