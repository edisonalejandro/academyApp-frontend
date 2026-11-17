import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TeacherService } from '../../../core/services/teacher.service';
import { TeacherProfileDTO } from '../../../core/models';

@Component({
  selector: 'app-teacher-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="teacher-profile-page">

      @if (loading) {
        <div class="loading-center">
          <mat-spinner diameter="56"></mat-spinner>
        </div>
      } @else if (teacher) {

        <!-- Hero -->
        <div class="hero-section">
          <button mat-icon-button class="back-btn" routerLink="/" [fragment]="'nosotros'" matTooltip="Volver">
            <mat-icon>arrow_back</mat-icon>
          </button>

          <div class="hero-content">
            <div class="hero-photo-wrapper">
              @if (teacher.photoUrl) {
                <img [src]="teacher.photoUrl" [alt]="teacher.firstName + ' ' + teacher.lastName" class="hero-photo">
              } @else {
                <div class="hero-initials">
                  {{ (teacher.firstName?.[0] ?? '') + (teacher.lastName?.[0] ?? '') | uppercase }}
                </div>
              }
            </div>

            <div class="hero-info">
              <h1 class="teacher-name">{{ teacher.firstName }} {{ teacher.lastName }}</h1>
              @if (teacher.specialties) {
                <p class="teacher-specialties">{{ teacher.specialties }}</p>
              }
              @if (teacher.yearsOfExperience) {
                <div class="years-badge">
                  <mat-icon>star</mat-icon>
                  <span>{{ teacher.yearsOfExperience }} años de experiencia</span>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="profile-content">

          @if (teacher.bio) {
            <section class="profile-section">
              <h2><mat-icon>info</mat-icon> Sobre mí</h2>
              <p class="bio-text">{{ teacher.bio }}</p>
            </section>
            <mat-divider></mat-divider>
          }

          @if (teacher.titles) {
            <section class="profile-section">
              <h2><mat-icon>school</mat-icon> Títulos y Formación</h2>
              <p class="section-text">{{ teacher.titles }}</p>
            </section>
            <mat-divider></mat-divider>
          }

          @if (teacher.achievements) {
            <section class="profile-section">
              <h2><mat-icon>emoji_events</mat-icon> Logros y Reconocimientos</h2>
              <p class="section-text">{{ teacher.achievements }}</p>
            </section>
            <mat-divider></mat-divider>
          }

          <!-- Redes sociales -->
          @if (hasSocials) {
            <section class="profile-section socials-section">
              <h2><mat-icon>share</mat-icon> Redes Sociales</h2>
              <div class="socials-row">
                @if (teacher.instagram) {
                  <a [href]="teacher.instagram" target="_blank" rel="noopener noreferrer" mat-stroked-button class="social-btn instagram">
                    <mat-icon>photo_camera</mat-icon>
                    Instagram
                  </a>
                }
                @if (teacher.facebook) {
                  <a [href]="teacher.facebook" target="_blank" rel="noopener noreferrer" mat-stroked-button class="social-btn facebook">
                    <mat-icon>thumb_up</mat-icon>
                    Facebook
                  </a>
                }
                @if (teacher.youtube) {
                  <a [href]="teacher.youtube" target="_blank" rel="noopener noreferrer" mat-stroked-button class="social-btn youtube">
                    <mat-icon>play_circle</mat-icon>
                    YouTube
                  </a>
                }
                @if (teacher.tiktok) {
                  <a [href]="teacher.tiktok" target="_blank" rel="noopener noreferrer" mat-stroked-button class="social-btn tiktok">
                    <mat-icon>music_note</mat-icon>
                    TikTok
                  </a>
                }
                @if (teacher.website) {
                  <a [href]="teacher.website" target="_blank" rel="noopener noreferrer" mat-stroked-button class="social-btn website">
                    <mat-icon>language</mat-icon>
                    Sitio Web
                  </a>
                }
              </div>
            </section>
          }

        </div>

      } @else {
        <div class="error-state">
          <mat-icon>person_off</mat-icon>
          <p>No se encontró el perfil del profesor.</p>
          <a mat-raised-button color="primary" routerLink="/" [fragment]="'nosotros'">Volver</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .teacher-profile-page {
      min-height: 100vh;
      background: var(--background-color, #f5f5f5);
    }

    /* Loading */
    .loading-center {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 120px 0;
    }

    /* Hero */
    .hero-section {
      background: linear-gradient(135deg, var(--primary-color, #1a1a2e) 0%, var(--secondary-color, #16213e) 100%);
      color: white;
      padding: 32px 24px 48px;
      position: relative;
    }
    .back-btn {
      color: rgba(255,255,255,0.8);
      margin-bottom: 24px;
    }
    .back-btn:hover { color: white; }
    .hero-content {
      display: flex;
      align-items: center;
      gap: 32px;
      max-width: 800px;
      margin: 0 auto;
    }
    .hero-photo-wrapper {
      flex-shrink: 0;
      width: 140px;
      height: 140px;
      border-radius: 50%;
      overflow: hidden;
      border: 4px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.1);
    }
    .hero-photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .hero-initials {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 3rem;
      font-weight: 700;
      color: white;
    }
    .hero-info { display: flex; flex-direction: column; gap: 8px; }
    .teacher-name {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.2;
    }
    .teacher-specialties {
      margin: 0;
      font-size: 1.1rem;
      color: rgba(255,255,255,0.75);
    }
    .years-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255,255,255,0.15);
      border-radius: 20px;
      padding: 4px 14px 4px 8px;
      font-size: 0.9rem;
      width: fit-content;
    }
    .years-badge mat-icon { font-size: 18px; width: 18px; height: 18px; color: #ffd700; }

    /* Content */
    .profile-content {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px 16px;
    }
    .profile-section {
      padding: 24px 0;
    }
    .profile-section h2 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.15rem;
      font-weight: 600;
      margin: 0 0 12px;
      color: var(--mat-sys-on-surface, #1c1b1f);
    }
    .profile-section h2 mat-icon { color: var(--mat-sys-primary, #6750a4); }
    .bio-text, .section-text {
      margin: 0;
      line-height: 1.7;
      color: var(--mat-sys-on-surface-variant, #49454f);
      white-space: pre-line;
    }

    /* Socials */
    .socials-section {}
    .socials-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 4px;
    }
    .social-btn {
      display: inline-flex !important;
      align-items: center;
      gap: 6px;
      text-decoration: none;
    }
    .social-btn.instagram { color: #e1306c; border-color: #e1306c; }
    .social-btn.facebook  { color: #1877f2; border-color: #1877f2; }
    .social-btn.youtube   { color: #ff0000; border-color: #ff0000; }
    .social-btn.tiktok    { color: #000000; border-color: #000000; }
    .social-btn.website   { color: var(--mat-sys-primary, #6750a4); }

    /* Error */
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 80px 24px;
      color: var(--mat-sys-outline, #79747e);
      text-align: center;
    }
    .error-state mat-icon { font-size: 64px; width: 64px; height: 64px; }

    @media (max-width: 600px) {
      .hero-content { flex-direction: column; text-align: center; }
      .hero-photo-wrapper { width: 110px; height: 110px; }
      .teacher-name { font-size: 1.5rem; }
      .years-badge { align-self: center; }
    }
  `]
})
export class TeacherProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private teacherService = inject(TeacherService);

  teacher: TeacherProfileDTO | null = null;
  loading = true;

  get hasSocials(): boolean {
    return !!(this.teacher?.instagram || this.teacher?.facebook ||
              this.teacher?.youtube || this.teacher?.tiktok || this.teacher?.website);
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.teacherService.getPublicTeacher(id).subscribe({
      next: (data) => {
        this.teacher = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
