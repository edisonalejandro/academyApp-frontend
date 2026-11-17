import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PaymentResponseDTO } from '../../../core/models';
import { PaymentService } from '../../../core/services/payment.service';

type WebpayResultStatus = 'success' | 'failed' | 'cancelled' | 'error';

@Component({
  selector: 'app-webpay-result',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  template: `
    <div class="result-page">
      <div class="result-container">
        @if (loading()) {
          <div class="loading-center"><mat-spinner diameter="48"></mat-spinner></div>
        } @else {
          <div class="result-step" [class.is-success]="status() === 'success'" [class.is-failed]="status() !== 'success'">
            <mat-icon class="result-icon">{{ iconFor(status()) }}</mat-icon>
            <h2>{{ titleFor(status()) }}</h2>
            <p>{{ messageFor(status()) }}</p>

            @if (payment()) {
              <mat-card class="summary-card">
                <p><strong>Código de pago:</strong> {{ payment()!.paymentCode }}</p>
                <p><strong>Curso:</strong> {{ payment()!.courseName }}</p>
                <p><strong>Clases:</strong> {{ payment()!.quantityClasses }}</p>
                <p><strong>Monto:</strong> {{ payment()!.finalPrice | currency:'CLP':'symbol':'1.0-0' }}</p>
              </mat-card>
            }

            <div class="step-actions">
              @if (status() === 'success') {
                <button mat-raised-button color="primary" routerLink="/courses">Ver más cursos</button>
                <button mat-stroked-button routerLink="/dashboard">Ir al inicio</button>
              } @else {
                <button mat-raised-button color="primary" (click)="retry()">Reintentar pago</button>
                <button mat-stroked-button routerLink="/courses">Volver al catálogo</button>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .result-page { min-height: 100vh; background: #f0f3f1; padding: 108px 16px 40px; }
    .result-container { max-width: 740px; margin: 0 auto; }
    .result-step { background: white; border-radius: 14px; border: 1px solid rgba(0,0,0,0.07); box-shadow: 0 1px 4px rgba(0,0,0,0.07); padding: 48px; text-align: center; }
    .result-step h2 { font-size: 1.6rem; color: #1a2e20; margin: 12px 0 8px; }
    .result-step p { color: #4a6352; margin: 0 0 8px; }
    .result-icon { font-size: 4rem !important; height: 4rem !important; width: 4rem !important; }
    .is-success .result-icon { color: #16a34a; }
    .is-failed .result-icon { color: #dc2626; }
    .summary-card { background: #e8f5ed; padding: 16px; margin: 20px 0; border-radius: 12px; border: 1px solid rgba(45,90,61,0.18); text-align: left; }
    .summary-card p { margin: 6px 0; font-size: 0.92rem; color: #4a6352; }
    .step-actions { display: flex; gap: 12px; justify-content: center; margin-top: 20px; flex-wrap: wrap; }
    .loading-center { display: flex; justify-content: center; padding: 64px; }
  `]
})
export class WebpayResultComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentService = inject(PaymentService);

  loading = signal(true);
  status = signal<WebpayResultStatus>('error');
  payment = signal<PaymentResponseDTO | null>(null);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const status = (params.get('status') as WebpayResultStatus) ?? 'error';
    const paymentCode = params.get('paymentCode');
    this.status.set(status);

    if (!paymentCode) {
      this.loading.set(false);
      return;
    }

    this.paymentService.getPaymentStatus(paymentCode).subscribe({
      next: (result) => {
        this.payment.set(result);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  retry(): void {
    this.router.navigate(['/courses']);
  }

  iconFor(status: WebpayResultStatus): string {
    return status === 'success' ? 'check_circle' : status === 'cancelled' ? 'cancel' : 'error_outline';
  }

  titleFor(status: WebpayResultStatus): string {
    switch (status) {
      case 'success': return '¡Inscripción confirmada!';
      case 'cancelled': return 'Pago cancelado';
      case 'failed': return 'Pago rechazado';
      default: return 'Ocurrió un error';
    }
  }

  messageFor(status: WebpayResultStatus): string {
    switch (status) {
      case 'success': return 'Tu pago con Webpay fue aprobado y la inscripción fue registrada correctamente.';
      case 'cancelled': return 'Cancelaste el pago desde Webpay. No se realizó ningún cargo.';
      case 'failed': return 'El banco rechazó el pago. Puedes intentar nuevamente con otro medio de pago.';
      default: return 'No pudimos confirmar el estado del pago. Si el monto fue cargado, contáctanos con tu código de pago.';
    }
  }
}
