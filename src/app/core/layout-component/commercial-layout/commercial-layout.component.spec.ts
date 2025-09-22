import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialLayoutComponent } from './commercial-layout.component';

describe('CommercialLayoutComponent', () => {
  let component: CommercialLayoutComponent;
  let fixture: ComponentFixture<CommercialLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
