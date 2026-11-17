import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/services/auth.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-reset-password',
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
              <mat-icon class="logo-icon">password</mat-icon>
              Nueva contraseña
            </mat-card-title>
            <mat-card-subtitle>Elige una contraseña segura para tu cuenta</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            @if (invalidToken) {
              <div class="error-state">
                <mat-icon class="error-icon">error_outline</mat-icon>
                <p>El enlace de restablecimiento es inválido o ha expirado.</p>
                <a mat-raised-button color="primary" routerLink="/auth/forgot-password">
                  Solicitar nuevo enlace
                </a>
              </div>
            } @else if (success) {
              <div class="success-state">
                <mat-icon class="success-icon">check_circle</mat-icon>
                <p>¡Contraseña restablecida correctamente!</p>
                <p class="hint">Ya puedes iniciar sesión con tu nueva contraseña.</p>
                <a mat-raised-button color="primary" routerLink="/auth/login">
                  Ir al inicio de sesión
                </a>
              </div>
            } @else {
              <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Nueva contraseña</mat-label>
                  <input matInput formControlName="newPassword"
                    [type]="showPass ? 'text' : 'password'"
                    autocomplete="new-password">
                  <button mat-icon-button matSuffix type="button" (click)="showPass = !showPass">
                    <mat-icon>{{ showPass ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  @if (form.get('newPassword')?.hasError('required') && form.get('newPassword')?.touched) {
                    <mat-error>La contraseña es requerida</mat-error>
                  }
                  @if (form.get('newPassword')?.hasError('minlength') && form.get('newPassword')?.touched) {
                    <mat-error>Mínimo 6 caracteres</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Confirmar contraseña</mat-label>
                  <input matInput formControlName="confirmPassword"
                    [type]="showPass ? 'text' : 'password'"
                    autocomplete="new-password">
                  @if (form.hasError('passwordMismatch') && form.get('confirmPassword')?.touched) {
                    <mat-error>Las contraseñas no coinciden</mat-error>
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
                    <mat-icon>save</mat-icon>
                  }
                  Guardar nueva contraseña
                </button>
              </form>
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
    .auth-form { display: flex; flex-direction: column; gap: 16px; padding: 16px 0; }
    .full-width { width: 100%; }
    .submit-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .inline-spinner { display: inline-block; }
    .success-state, .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 24px 0;
      text-align: center;
    }
    .success-icon { font-size: 56px; width: 56px; height: 56px; color: var(--mat-sys-primary); }
    .error-icon { font-size: 56px; width: 56px; height: 56px; color: var(--mat-sys-error); }
    .hint { font-size: 0.8rem; color: var(--mat-sys-outline); }
    .auth-actions { padding: 8px 24px 16px; display: flex; justify-content: center; }
  `]
})
export class ResetPasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  loading = false;
  success = false;
  invalidToken = false;
  showPass = false;
  private token = '';

  form = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: passwordMatchValidator });

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (!this.token) {
      this.invalidToken = true;
    }
  }

  submit(): void {
    if (this.form.invalid || !this.token) return;
    this.loading = true;
    this.authService.resetPassword(this.token, this.form.value.newPassword!).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.error ?? 'El enlace es inválido o ha expirado';
        if (msg.toLowerCase().includes('inválido') || msg.toLowerCase().includes('expirado')) {
          this.invalidToken = true;
        } else {
          this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        }
      }
    });
  }
}
