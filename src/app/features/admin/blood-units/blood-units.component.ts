import { ADMIN_NAV } from '../admin-nav';
import { Component, OnInit } from '@angular/core';

import {
  DashboardNavItem
} from '../../../shared/dashboard-layout/dashboard-layout.component';

import {
  BloodUnit,
  BloodUnitService,
  CreateBloodUnit,
  BloodType,
  RhType,
  BloodUnitStatus,
  BloodUnitsResponse
} from '../../../core/services/blood-unit.service';

@Component({
  selector: 'app-blood-units',
  templateUrl: './blood-units.component.html',
  styleUrls: ['./blood-units.component.css']
})
export class BloodUnitsComponent implements OnInit {

  navItems: DashboardNavItem[] = ADMIN_NAV;

  bloodUnits: BloodUnit[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;

  editingUnit: BloodUnit | null = null;

  formData: CreateBloodUnit = {
    bloodType: 'A',
    rh: 'Positive',
    collectionDate: '',
    expirationDate: '',
    status: 'Available'
  };

  bloodTypes: BloodType[] = [
    'A',
    'B',
    'AB',
    'O'
  ];

  rhTypes: RhType[] = [
    'Positive',
    'Negative'
  ];

  statuses: BloodUnitStatus[] = [
    'Available',
    'Reserved',
    'Released',
    'Expired'
  ];

  constructor(
    private bloodUnitService: BloodUnitService
  ) {}

  ngOnInit(): void {
    this.loadBloodUnits();
  }

  loadBloodUnits(): void {

    this.loading = true;
    this.errorMessage = '';

    this.bloodUnitService.getAll().subscribe({

      next: (response: BloodUnitsResponse) => {

        this.loading = false;

        this.bloodUnits =
          response?.bloodUnits || [];

      },

      error: (error: any) => {

        this.loading = false;

        this.errorMessage =
          error?.error?.message ||
          'Failed to load blood units.';

      }

    });
  }

  openCreateForm(): void {

    this.editingUnit = null;

    this.formData = {
      bloodType: 'A',
      rh: 'Positive',
      collectionDate: '',
      expirationDate: '',
      status: 'Available'
    };

    this.errorMessage = '';
    this.successMessage = '';

    this.showForm = true;
  }

  openEditForm(unit: BloodUnit): void {

    this.editingUnit = unit;

    this.formData = {
      bloodType: unit.bloodType,
      rh: unit.rh,
      collectionDate:
        this.formatDateForInput(unit.collectionDate),
      expirationDate:
        this.formatDateForInput(unit.expirationDate),
      status: unit.status
    };

    this.errorMessage = '';
    this.successMessage = '';

    this.showForm = true;
  }

  closeForm(): void {

    this.showForm = false;
    this.editingUnit = null;
    this.errorMessage = '';
  }

  saveBloodUnit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.formData.bloodType ||
      !this.formData.rh ||
      !this.formData.collectionDate ||
      !this.formData.expirationDate
    ) {
      this.errorMessage =
        'Please fill in all required fields.';

      return;
    }

    const collectionDate =
      new Date(this.formData.collectionDate);

    const expirationDate =
      new Date(this.formData.expirationDate);

    if (
      expirationDate < collectionDate
    ) {
      this.errorMessage =
        'Expiration date must be after collection date.';

      return;
    }

    this.saving = true;

    if (this.editingUnit) {

      this.bloodUnitService
        .update(
          this.editingUnit._id,
          this.formData
        )
        .subscribe({

          next: (_response: any) => {

            this.saving = false;

            this.successMessage =
              'Blood unit updated successfully.';

            this.showForm = false;

            this.loadBloodUnits();
          },

          error: (error: any) => {

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Failed to update blood unit.';

          }

        });

    } else {

      this.bloodUnitService
        .create(this.formData)
        .subscribe({

          next: (_response: any) => {

            this.saving = false;

            this.successMessage =
              'Blood unit created successfully.';

            this.showForm = false;

            this.loadBloodUnits();
          },

          error: (error: any) => {

            this.saving = false;

            this.errorMessage =
              error?.error?.message ||
              'Failed to create blood unit.';

          }

        });
    }
  }

  deleteBloodUnit(unit: BloodUnit): void {

    const confirmed = confirm(
      `Delete blood unit ${unit.bloodType} ${unit.rh}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.bloodUnitService
      .delete(unit._id)
      .subscribe({

        next: (_response: any) => {

          this.successMessage =
            'Blood unit deleted successfully.';

          this.loadBloodUnits();
        },

        error: (error: any) => {

          this.errorMessage =
            error?.error?.message ||
            'Failed to delete blood unit.';

        }

      });
  }

  releaseBloodUnit(unit: BloodUnit): void {

    const confirmed = confirm(
      `Release blood unit ${unit.bloodType} ${unit.rh}?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.bloodUnitService
      .release(unit._id)
      .subscribe({

        next: (_response: any) => {

          this.successMessage =
            'Blood unit released successfully.';

          this.loadBloodUnits();
        },

        error: (error: any) => {

          this.errorMessage =
            error?.error?.message ||
            'Failed to release blood unit.';

        }

      });
  }

  getStatusClass(status: string): string {

    return status
      .toLowerCase()
      .replace(/\s+/g, '-');
  }

  formatDate(date: string): string {

    if (!date) {
      return '—';
    }

    return new Date(date)
      .toLocaleDateString();
  }

  private formatDateForInput(
    date: string
  ): string {

    if (!date) {
      return '';
    }

    const parsedDate = new Date(date);

    if (
      isNaN(parsedDate.getTime())
    ) {
      return '';
    }

    return parsedDate
      .toISOString()
      .split('T')[0];
  }
}