import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { PublicService, PublicStats } from '../../../core/services/public.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading: boolean = false;
  errorMessage: string | null = null;
  stats: PublicStats | null = null;
  showPassword: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    public themeService: ThemeService,
    private toastService: ToastService,
    private publicService: PublicService,
    private router: Router
  ) {}

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  ngOnInit(): void {
    this.publicService.getStats().subscribe({ next: (r) => (this.stats = r.stats), error: () => (this.stats = null) });
    if (this.authService.token && this.authService.currentUserValue) {
      const role = this.authService.userRole;
      if (role === 'donor') {
        this.router.navigate(['/donor']);
      } else if (role === 'requester') {
        this.router.navigate(['/requester']);
      } else {
        this.router.navigate(['/admin']);
      }
    }

    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['donor', [Validators.required]]
    });
  }

  get f() {
    return this.registerForm.controls;
  }

  setRole(role: 'donor' | 'requester'): void {
    this.registerForm.patchValue({ role });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = null;

    this.authService.register(this.registerForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.toastService.success('Your account has been created successfully!', 'Welcome to Nuqtat Dam');
        if (res.user?.role === 'donor') {
          // A new donor has no donor profile yet, so send them
          // straight to the profile form.
          this.router.navigate(['/donor/profile']);
        } else {
          this.router.navigate(['/requester']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Registration failed. Please check your details.';
        this.toastService.error(this.errorMessage || 'Registration failed', 'Registration Error');
      }
    });
  }
}
