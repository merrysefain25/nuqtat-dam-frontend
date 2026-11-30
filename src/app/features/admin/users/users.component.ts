import { ADMIN_NAV } from '../admin-nav';
import { Component, OnInit } from '@angular/core';
import { DashboardNavItem } from '../../../shared/dashboard-layout/dashboard-layout.component';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  navItems: DashboardNavItem[] = ADMIN_NAV;

  users: any[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;
  editingUser: any = null;

  form = {
    name: '',
    email: '',
    password: '',
    role: 'requester'
  };

  constructor(
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getAll().subscribe({

      next: (response: any) => {
        this.loading = false;

        this.users =
          response?.users ||
          response?.data?.users ||
          response?.data ||
          [];

      },

      error: (error: any) => {
        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to load users.';
      }

    });
  }

  openCreateForm(): void {
    this.editingUser = null;

    this.form = {
      name: '',
      email: '',
      password: '',
      role: 'requester'
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  openEditForm(user: any): void {
    this.editingUser = user;

    this.form = {
      name: user.name || '',
      email: user.email || '',
      password: '',
      role: user.role || 'requester'
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  closeForm(): void {
    if (this.saving) {
      return;
    }

    this.showForm = false;
    this.editingUser = null;
  }

  saveUser(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.form.name.trim() || !this.form.email.trim()) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    if (!this.editingUser && !this.form.password) {
      this.errorMessage = 'Password is required.';
      return;
    }

    this.saving = true;

    const payload: any = {
      name: this.form.name.trim(),
      email: this.form.email.trim().toLowerCase(),
      role: this.form.role
    };

    if (this.form.password) {
      payload.password = this.form.password;
    }

    // Create
    if (!this.editingUser) {

      this.userService.create(payload).subscribe({

        next: () => {
          this.saving = false;
          this.showForm = false;

          this.successMessage =
            'User created successfully.';

          this.loadUsers();
        },

        error: (error: any) => {
          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to create user.';
        }

      });

      return;
    }

    // Update
    this.userService
      .update(this.editingUser.id || this.editingUser._id, payload)
      .subscribe({

        next: () => {
          this.saving = false;
          this.showForm = false;

          this.successMessage =
            'User updated successfully.';

          this.loadUsers();
        },

        error: (error: any) => {
          this.saving = false;

          this.errorMessage =
            error?.error?.message ||
            'Failed to update user.';
        }

      });
  }

  deleteUser(user: any): void {

    const id = user.id || user._id;

    if (!id) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.userService.delete(id).subscribe({

      next: () => {
        this.loading = false;

        this.successMessage =
          'User deleted successfully.';

        this.loadUsers();
      },

      error: (error: any) => {
        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to delete user.';
      }

    });
  }
}