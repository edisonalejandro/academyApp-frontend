import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders every landing section with its anchor id', () => {
    const el: HTMLElement = fixture.nativeElement;
    for (const id of ['inicio', 'nosotros', 'camino', 'clases', 'redes', 'ubicacion', 'contacto']) {
      expect(el.querySelector('#' + id)).withContext(id).not.toBeNull();
    }
  });

  it('shows the price per class', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('$3.500');
  });
});
