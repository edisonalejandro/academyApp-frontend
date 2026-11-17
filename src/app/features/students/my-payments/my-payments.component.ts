import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import { PaymentService } from '../../../core/services/payment.service';
import { PaymentResponseDTO, PaymentStatus } from '../../../core/models';

@Component({
  selector: 'app-my-payments',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    RouterLink
  ],
  template: `
    <div class="page-container">

      <div class="page-header">
        <div class="header-icon-wrapper">
          <mat-icon class="header-icon">receipt_long</mat-icon>
        </div>
        <div>
          <h1>Mis Pagos</h1>
          <p class="subtitle">Historial de pagos y transacciones</p>
        </div>
      </div>

      @if (loading) {
        <div class="loading-center">
          <mat-spinner diameter="48"></mat-spinner>
        </div>
      } @else if (error) {
        <div class="empty-state">
          <mat-icon>error_outline</mat-icon>
          <p>No se pudo cargar el historial. Intenta de nuevo.</p>
        </div>
      } @else if (payments.length === 0) {
        <div class="empty-state">
          <mat-icon>payments</mat-icon>
          <p>Aún no tienes pagos registrados.</p>
          <a mat-stroked-button routerLink="/courses">Ver cursos disponibles</a>
        </div>
      } @else {

        <!-- Cards de resumen -->
        <div class="summary-row">
          <div class="summary-chip">
            <mat-icon>check_circle</mat-icon>
            <span>{{ completedCount }} completados</span>
          </div>
          <div class="summary-chip">
            <mat-icon>euro_symbol</mat-icon>
            <span>{{ totalPaid | number:'1.2-2' }} € total</span>
          </div>
        </div>

        <!-- Tabla de pagos -->
        <mat-card class="table-card">
          <mat-card-content>
            <div class="table-wrapper">
              <table mat-table [dataSource]="payments" class="full-width">

                <ng-container matColumnDef="paymentCode">
                  <th mat-header-cell *matHeaderCellDef>Código</th>
                  <td mat-cell *matCellDef="let p">
                    <span class="payment-code">{{ p.paymentCode }}</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="courseName">
                  <th mat-header-cell *matHeaderCellDef>Curso</th>
                  <td mat-cell *matCellDef="let p">{{ p.courseName }}</td>
                </ng-container>

                <ng-container matColumnDef="paymentDate">
                  <th mat-header-cell *matHeaderCellDef>Fecha</th>
                  <td mat-cell *matCellDef="let p">{{ p.paymentDate | date:'dd/MM/yyyy' }}</td>
                </ng-container>

                <ng-container matColumnDef="quantityClasses">
                  <th mat-header-cell *matHeaderCellDef>Clases</th>
                  <td mat-cell *matCellDef="let p">{{ p.quantityClasses }}</td>
                </ng-container>

                <ng-container matColumnDef="finalPrice">
                  <th mat-header-cell *matHeaderCellDef>Importe</th>
                  <td mat-cell *matCellDef="let p" class="amount">{{ p.finalPrice | number:'1.2-2' }} €</td>
                </ng-container>

                <ng-container matColumnDef="paymentMethod">
                  <th mat-header-cell *matHeaderCellDef>Método</th>
                  <td mat-cell *matCellDef="let p">{{ methodLabel(p.paymentMethod) }}</td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let p">
                    <mat-chip-set>
                      <mat-chip [color]="statusColor(p.status)" highlighted>
                        {{ statusLabel(p.status) }}
                      </mat-chip>
                    </mat-chip-set>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="columns"></tr>
                <tr mat-row *matRowDef="let row; columns: columns;"></tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>

      }
    </div>
  `,
  styles: [`
    .page-container { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
    .page-header {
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
    .summary-row {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .summary-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      background: var(--mat-sys-surface-container);
      border-radius: 20px;
      padding: 6px 14px;
      font-size: 0.875rem;
    }
    .summary-chip mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .table-card { overflow: hidden; }
    .table-wrapper { overflow-x: auto; }
    .full-width { width: 100%; }
    .payment-code { font-family: monospace; font-size: 0.85rem; }
    .amount { font-weight: 600; }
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
  `]
})
export class MyPaymentsComponent implements OnInit {
  private paymentService = inject(PaymentService);

  payments: PaymentResponseDTO[] = [];
  loading = true;
  error = false;

  readonly columns = ['paymentCode', 'courseName', 'paymentDate', 'quantityClasses', 'finalPrice', 'paymentMethod', 'status'];

  get completedCount(): number {
    return this.payments.filter(p => p.status === PaymentStatus.COMPLETED).length;
  }

  get totalPaid(): number {
    return this.payments
      .filter(p => p.status === PaymentStatus.COMPLETED)
      .reduce((sum, p) => sum + p.finalPrice, 0);
  }

  ngOnInit(): void {
    this.paymentService.getMyPayments().subscribe({
      next: (data) => {
        this.payments = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = true;
      }
    });
  }

  statusColor(status: PaymentStatus): 'primary' | 'accent' | 'warn' {
    switch (status) {
      case PaymentStatus.COMPLETED: return 'primary';
      case PaymentStatus.PENDING: return 'accent';
      case PaymentStatus.REFUNDED: return 'accent';
      case PaymentStatus.CANCELLED: return 'warn';
      default: return 'warn'; // FAILED
    }
  }

  statusLabel(status: PaymentStatus): string {
    const labels: Record<string, string> = {
      COMPLETED: 'Completado',
      PENDING: 'Pendiente',
      FAILED: 'Fallido',
      REFUNDED: 'Reembolsado',
      CANCELLED: 'Cancelado'
    };
    return labels[status] ?? status;
  }

  methodLabel(method: string): string {
    const labels: Record<string, string> = {
      CASH: 'Efectivo',
      CREDIT_CARD: 'Tarjeta crédito',
      DEBIT_CARD: 'Tarjeta débito',
      BANK_TRANSFER: 'Transferencia',
      MOBILE_PAYMENT: 'Pago móvil'
    };
    return labels[method] ?? method;
  }
}
