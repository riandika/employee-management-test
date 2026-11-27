import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarInitialsComponent } from './avatar-initials.component';

describe('AvatarInitialsComponent', () => {
  let component: AvatarInitialsComponent;
  let fixture: ComponentFixture<AvatarInitialsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarInitialsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AvatarInitialsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
