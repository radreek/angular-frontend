import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlossaryLayoutComponent } from './glossary-layout.component';

describe('GlossaryLayoutComponent', () => {
  let component: GlossaryLayoutComponent;
  let fixture: ComponentFixture<GlossaryLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlossaryLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlossaryLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
