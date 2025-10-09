import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerritoireFormComponent } from './territoire-form.component';

describe('TerritoireFormComponent', () => {
  let component: TerritoireFormComponent;
  let fixture: ComponentFixture<TerritoireFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TerritoireFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TerritoireFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
