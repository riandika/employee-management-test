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
    fixture.componentRef.setInput('initials', 'Andi Pratama');
    await fixture.whenStable();
  });

  it('should create and render computed initials', () => {
    expect(component).toBeTruthy();
    const text = (fixture.nativeElement as HTMLElement).textContent?.trim();
    expect(text).toBe('AP');
  });
});
