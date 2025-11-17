import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlossaryMainComponent } from './glossary-main.component';

describe('GlossaryMainComponent', () => {
  let component: GlossaryMainComponent;
  let fixture: ComponentFixture<GlossaryMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlossaryMainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlossaryMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
