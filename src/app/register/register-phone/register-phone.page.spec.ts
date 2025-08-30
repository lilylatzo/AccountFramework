import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterPhonePage } from './register-phone.page';

describe('RegisterPhonePage', () => {
  let component: RegisterPhonePage;
  let fixture: ComponentFixture<RegisterPhonePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RegisterPhonePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
