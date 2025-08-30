import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterNamePage } from './register-name.page';

describe('RegisterNamePage', () => {
  let component: RegisterNamePage;
  let fixture: ComponentFixture<RegisterNamePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(RegisterNamePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
