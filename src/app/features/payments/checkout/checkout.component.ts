import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';

import {
  StudentCategory,
  PaymentMethod,
  PricingCalculationDTO,
  PricingOptionDTO,
  PaymentRequestDTO,
  CourseDTO
} from '../../../core/models';
import { PaymentService } from '../../../core/services/payment.service';
import { CourseService } from '../../../core/services/course.service';

type CheckoutStep = 'options' | 'payment' | 'done';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatRadioModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDividerModule,
    RouterLink
  ],
  template: `
    <div class="checkout-page">
      <div class="checkout-container">

        @if (loadingCourse()) {
          <div class="loading-center"><mat-spinner diameter="48"></mat-spinner></div>
        } @else if (course()) {

          <!-- Header -->
          <div class="checkout-header">
            <button mat-icon-button (click)="goBack()"><mat-icon>arrow_back</mat-icon></button>
            <div>
              <h1>Inscripción al curso</h1>
              <p class="course-name">{{ course()!.title }}</p>
            </div>
          </div>

          <!-- Step 1: Configurar opción de precio -->
          @if (step() === 'options') {
            <div class="step-container">
              <h2><mat-icon>tune</mat-icon> Configurar inscripción</h2>

              <div class="config-row">
                <mat-form-field appearance="outline">
                  <mat-label>Categoría de alumno</mat-label>
                  <mat-select [(ngModel)]="selectedCategory" (ngModelChange)="loadPricing()">
                    <mat-option value="REGULAR">Regular</mat-option>
                    <mat-option value="UNIVERSITY">Universitario</mat-option>
                    <mat-option value="COUPLE">Pareja</mat-option>
                    <mat-option value="SENIOR">Senior (60+)</mat-option>
                    <mat-option value="CHILD">Niño</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Número de personas</mat-label>
                  <mat-select [(ngModel)]="personCount" (ngModelChange)="loadPricing()">
                    <mat-option [value]="1">1 persona</mat-option>
                    <mat-option [value]="2">2 personas (pareja)</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>

              @if (loadingPricing()) {
                <div class="loading-center"><mat-spinner diameter="36"></mat-spinner></div>
              } @else if (pricingError()) {
                <p class="error-msg">{{ pricingError() }}</p>
              } @else if (pricing()) {
                <h3>Opciones disponibles</h3>
                <mat-radio-group [(ngModel)]="selectedOption" class="options-group">
                  @for (opt of pricing()!.options; track opt.pricingRuleId) {
                    <mat-card class="option-card" [class.selected]="selectedOption?.pricingRuleId === opt.pricingRuleId"
                              (click)="selectOption(opt)">
                      <div class="option-header">
                        <mat-radio-button [value]="opt">{{ opt.name }}</mat-radio-button>
                        @if (opt.isRecommended) {
                          <span class="badge-recommended">Recomendado</span>
                        }
                      </div>
                      <p class="option-desc">{{ opt.description }}</p>
                      <div class="option-price">
                        @if (opt.discountPercentage > 0) {
                          <span class="original-price">{{ opt.originalPrice | currency:'CLP':'symbol':'1.0-0' }}</span>
                        }
                        <span class="final-price">{{ opt.finalPrice | currency:'CLP':'symbol':'1.0-0' }}</span>
                        <span class="per-class">{{ opt.pricePerClass | currency:'CLP':'symbol':'1.0-0' }}/clase · {{ opt.classQuantity }} clases</span>
                      </div>
                    </mat-card>
                  }
                </mat-radio-group>

                <div class="step-actions">
                  <button mat-raised-button color="primary" [disabled]="!selectedOption" (click)="step.set('payment')">
                    Continuar al pago <mat-icon>arrow_forward</mat-icon>
                  </button>
                </div>
              }
            </div>
          }

          <!-- Step 2: Método de pago -->
          @if (step() === 'payment') {
            <div class="step-container">
              <h2><mat-icon>payment</mat-icon> Método de pago</h2>

              <mat-card class="summary-card">
                <p><strong>Curso:</strong> {{ course()!.title }}</p>
                <p><strong>Opción:</strong> {{ selectedOption!.name }} · {{ selectedOption!.classQuantity }} clases</p>
                <p class="summary-total"><strong>Total:</strong> {{ selectedOption!.finalPrice | currency:'CLP':'symbol':'1.0-0' }}</p>
              </mat-card>

              <mat-form-field appearance="outline" class="payment-method-field">
                <mat-label>Forma de pago</mat-label>
                <mat-select [(ngModel)]="selectedPaymentMethod">
                  <mat-option value="WEBPAY">Webpay Plus (tarjetas online)</mat-option>
                  <mat-option value="CASH">Efectivo</mat-option>
                  <mat-option value="CREDIT_CARD">Tarjeta de crédito</mat-option>
                  <mat-option value="DEBIT_CARD">Tarjeta de débito</mat-option>
                  <mat-option value="BANK_TRANSFER">Transferencia bancaria</mat-option>
                  <mat-option value="MOBILE_PAYMENT">Pago móvil</mat-option>
                </mat-select>
              </mat-form-field>

              <div class="step-actions">
                <button mat-stroked-button (click)="step.set('options')">
                  <mat-icon>arrow_back</mat-icon> Volver
                </button>
                <button mat-raised-button color="primary" [disabled]="!selectedPaymentMethod || processing()"
                        (click)="confirmPayment()">
                  @if (processing()) {
                    <mat-spinner diameter="20"></mat-spinner>
                  } @else {
                    <ng-container>
                      <mat-icon>check_circle</mat-icon> Confirmar pago
                    </ng-container>
                  }
                </button>
              </div>
            </div>
          }

          <!-- Step 3: Confirmación -->
          @if (step() === 'done') {
            <div class="step-container success-step">
              <mat-icon class="success-icon">check_circle</mat-icon>
              <h2>¡Inscripción confirmada!</h2>
              <p>Tu inscripción al curso <strong>{{ course()!.title }}</strong> fue registrada correctamente.</p>
              @if (paymentResult()) {
                <mat-card class="summary-card">
                  <p><strong>Código de pago:</strong> {{ paymentResult()!.paymentCode }}</p>
                  <p><strong>Clases:</strong> {{ paymentResult()!.quantityClasses }}</p>
                  <p><strong>Monto:</strong> {{ paymentResult()!.finalPrice | currency:'CLP':'symbol':'1.0-0' }}</p>
                </mat-card>
              }
              <div class="step-actions">
                <button mat-raised-button color="primary" routerLink="/courses">Ver más cursos</button>
                <button mat-stroked-button routerLink="/dashboard">Ir al inicio</button>
              </div>
            </div>
          }

        } @else {
          <mat-card class="error-card">
            <mat-icon>error_outline</mat-icon>
            <p>No se encontró el curso.</p>
            <button mat-stroked-button (click)="goBack()">Volver</button>
          </mat-card>
        }

      </div>
    </div>
  `,
  styles: [`
    .checkout-page { min-height: 100vh; background: #f0f3f1; padding: 108px 16px 40px; }
    .checkout-container { max-width: 740px; margin: 0 auto; }
    .checkout-header { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }
    .checkout-header h1 { margin: 0; font-size: 1.6rem; font-weight: 700; color: #1a2e20; letter-spacing: -0.3px; }
    .course-name { margin: 4px 0 0; color: #7a9484; font-size: 0.9rem; }
    .step-container { background: white; border-radius: 14px; border: 1px solid rgba(0,0,0,0.07); box-shadow: 0 1px 4px rgba(0,0,0,0.07); padding: 24px; margin-bottom: 18px; }
    .step-container h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 18px; font-size: 1.1rem; font-weight: 700; color: #1a2e20; }
    .config-row { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
    .config-row mat-form-field { flex: 1; min-width: 200px; }
    .options-group { display: flex; flex-direction: column; gap: 10px; }
    .option-card { padding: 16px; cursor: pointer; border: 2px solid rgba(0,0,0,0.08) !important; border-radius: 12px !important; transition: border-color 0.2s, box-shadow 0.2s; }
    .option-card.selected { border-color: #2d5a3d !important; box-shadow: 0 0 0 3px rgba(45,90,61,0.12); }
    .option-header { display: flex; align-items: center; justify-content: space-between; }
    .option-desc { color: #7a9484; font-size: 0.85rem; margin: 6px 0 8px; }
    .option-price { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
    .original-price { text-decoration: line-through; color: #aaa; font-size: 0.9rem; }
    .final-price { font-size: 1.4rem; font-weight: 800; color: #2d5a3d; letter-spacing: -0.4px; }
    .per-class { font-size: 0.8rem; color: #7a9484; }
    .badge-recommended { background: #2d5a3d; color: white; border-radius: 12px; font-size: 0.75rem; padding: 2px 10px; font-weight: 600; }
    .summary-card { background: #e8f5ed; padding: 16px; margin-bottom: 20px; border-radius: 12px; border: 1px solid rgba(45,90,61,0.18); }
    .summary-card p { margin: 6px 0; font-size: 0.92rem; color: #4a6352; }
    .summary-total { font-size: 1.1rem; color: #1a2e20; font-weight: 700; margin-top: 8px !important; }
    .payment-method-field { width: 100%; max-width: 400px; }
    .step-actions { display: flex; gap: 12px; margin-top: 20px; flex-wrap: wrap; }
    .loading-center { display: flex; justify-content: center; padding: 32px; }
    .error-msg, .error-card { color: #dc2626; }
    .error-card { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px; }
    .success-step { text-align: center; padding: 48px; }
    .success-icon { font-size: 4rem !important; height: 4rem !important; width: 4rem !important; color: #16a34a; }
    .success-step h2 { justify-content: center; font-size: 1.6rem; color: #1a2e20; }
    .success-step .step-actions { justify-content: center; }
  `]
})
export class PaymentCheckoutComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentService = inject(PaymentService);
  private courseService = inject(CourseService);
  private snackBar = inject(MatSnackBar);

  course = signal<CourseDTO | null>(null);
  loadingCourse = signal(true);
  pricing = signal<PricingCalculationDTO | null>(null);
  loadingPricing = signal(false);
  pricingError = signal<string | null>(null);
  processing = signal(false);
  paymentResult = signal<any>(null);
  step = signal<CheckoutStep>('options');

  selectedCategory: StudentCategory = StudentCategory.REGULAR;
  personCount = 1;
  selectedOption: PricingOptionDTO | null = null;
  selectedPaymentMethod: PaymentMethod | null = null;

  ngOnInit(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.courseService.getCourseById(courseId).subscribe({
      next: (c) => { this.course.set(c); this.loadingCourse.set(false); this.loadPricing(); },
      error: () => { this.loadingCourse.set(false); }
    });
  }

  loadPricing(): void {
    if (!this.course()) return;
    this.loadingPricing.set(true);
    this.pricingError.set(null);
    this.selectedOption = null;
    this.paymentService.calculatePricing(this.course()!.id, this.selectedCategory, this.personCount).subscribe({
      next: (data) => {
        this.pricing.set(data);
        const recommended = data.options.find(o => o.pricingRuleId === data.recommendedOptionId);
        this.selectedOption = recommended ?? data.options[0] ?? null;
        this.loadingPricing.set(false);
      },
      error: () => {
        this.pricingError.set('No se pudieron cargar los precios para esta categoría.');
        this.loadingPricing.set(false);
      }
    });
  }

  selectOption(opt: PricingOptionDTO): void {
    this.selectedOption = opt;
  }

  confirmPayment(): void {
    if (!this.selectedOption || !this.selectedPaymentMethod || !this.course()) return;
    if (this.selectedPaymentMethod === PaymentMethod.WEBPAY) {
      this.payWithWebpay();
      return;
    }
    this.processing.set(true);
    const request: PaymentRequestDTO = {
      courseId: this.course()!.id,
      pricingRuleId: this.selectedOption.pricingRuleId,
      studentCategory: this.selectedCategory,
      paymentMethod: this.selectedPaymentMethod,
      personCount: this.personCount
    };
    this.paymentService.processPayment(request).subscribe({
      next: (result) => {
        this.paymentResult.set(result);
        this.processing.set(false);
        this.step.set('done');
      },
      error: (err) => {
        this.processing.set(false);
        const msg = err?.error?.message ?? 'Error al procesar el pago. Intenta nuevamente.';
        this.snackBar.open(msg, 'X', { duration: 5000 });
      }
    });
  }

  private payWithWebpay(): void {
    this.processing.set(true);
    const request: PaymentRequestDTO = {
      courseId: this.course()!.id,
      pricingRuleId: this.selectedOption!.pricingRuleId,
      studentCategory: this.selectedCategory,
      paymentMethod: PaymentMethod.WEBPAY,
      personCount: this.personCount
    };
    this.paymentService.initWebpayTransaction(request).subscribe({
      next: (res) => this.submitWebpayForm(res.url, res.token),
      error: (err) => {
        this.processing.set(false);
        const msg = err?.error?.message ?? 'No se pudo iniciar el pago con Webpay.';
        this.snackBar.open(msg, 'X', { duration: 5000 });
      }
    });
  }

  private submitWebpayForm(url: string, token: string): void {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = url;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'token_ws';
    input.value = token;
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit(); // navega fuera de la SPA hacia Webpay
  }

  goBack(): void {
    this.router.navigate(['/courses']);
  }
}
