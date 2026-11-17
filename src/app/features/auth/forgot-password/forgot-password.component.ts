import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-container">
      <div class="auth-card-wrapper">
        <mat-card class="auth-card">
          <mat-card-header class="auth-header">
            <mat-card-title>
              <mat-icon class="logo-icon">lock_reset</mat-icon>
              Olvidé mi contraseña
            </mat-card-title>
            <mat-card-subtitle>Ingresa tu email y te enviaremos un enlace de recuperación</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            @if (!sent) {
              <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Email</mat-label>
                  <input matInput formControlName="email" type="email" autocomplete="email">
                  <mat-icon matSuffix>email</mat-icon>
                  @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
                    <mat-error>El email es requerido</mat-error>
                  }
                  @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                    <mat-error>El email no es válido</mat-error>
                  }
                </mat-form-field>

                <button
                  mat-raised-button
                  color="primary"
                  type="submit"
                  class="submit-btn"
                  [disabled]="loading || form.invalid">
                  @if (loading) {
                    <mat-spinner diameter="20" class="inline-spinner"></mat-spinner>
                  } @else {
                    <mat-icon>send</mat-icon>
                  }
                  Enviar enlace
                </button>
              </form>
            } @else {
              <div class="success-state">
                <mat-icon class="success-icon">mark_email_read</mat-icon>
                <p>Si el email está registrado, recibirás un enlace para restablecer tu contraseña en los próximos minutos.</p>
                <p class="hint">Revisa también tu carpeta de spam.</p>
              </div>
            }
          </mat-card-content>

          <mat-card-actions class="auth-actions">
            <a mat-button routerLink="/auth/login">
              <mat-icon>arrow_back</mat-icon> Volver al inicio de sesión
            </a>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--mat-sys-primary) 0%, var(--mat-sys-tertiary) 100%);
      padding: 16px;
    }
    .auth-card-wrapper { width: 100%; max-width: 420px; }
    .auth-card { padding: 8px; }
    .auth-header { padding: 24px 24px 8px; flex-direction: column; align-items: center; text-align: center; }
    .logo-icon { font-size: 40px; width: 40px; height: 40px; color: var(--mat-sys-primary); margin-bottom: 8px; }
    mat-card-title { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 1.3rem; }
    mat-card-subtitle { text-align: center; margin-top: 4px; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; padding: 16px 0; }
    .full-width { width: 100%; }
    .submit-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .inline-spinner { display: inline-block; }
    .success-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 24px 0;
      text-align: center;
    }
    .success-icon { font-size: 56px; width: 56px; height: 56px; color: var(--mat-sys-primary); }
    .hint { font-size: 0.8rem; color: var(--mat-sys-outline); }
    .auth-actions { padding: 8px 24px 16px; display: flex; justify-content: center; }
  `]
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  loading = false;
  sent = false;

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.authService.forgotPassword(this.form.value.email!).subscribe({
      next: () => {
        this.loading = false;
        this.sent = true;
      },
      error: () => {
        this.loading = false;
        // Mostrar igual que en éxito — no revelar si email existe
        this.sent = true;
      }
    });
  }
}
