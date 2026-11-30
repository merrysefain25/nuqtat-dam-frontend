import { Component, OnInit } from '@angular/core';
import { DashboardNavItem } from '../../../shared/dashboard-layout/dashboard-layout.component';
import { DonorService } from '../../../core/services/donor.service';

@Component({
  selector: 'app-donor-dashboard',
  templateUrl: './donor-dashboard.component.html',
  styleUrls: ['./donor-dashboard.component.css']
})
export class DonorDashboardComponent implements OnInit {

  navItems: DashboardNavItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/donor'
    },
    {
      label: 'My Profile',
      icon: 'person',
      route: '/donor/profile'
    },
    {
      label: 'Medical Check',
      icon: 'health_and_safety',
      route: '/donor/medical-check'
    },
    {
      label: 'Emergency Alerts',
      icon: 'notifications',
      route: '/donor/notifications'
    }
  ];

  loading = false;
  errorMessage = '';
  profileMissing = false;

  bloodType = '—';
  rh = '—';
  lastDonationDate = '—';
  eligibilityStatus = '—';
  availabilityStatus = '—';

  constructor(
    private donorService: DonorService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {

    this.loading = true;
    this.errorMessage = '';
    this.profileMissing = false;

    this.donorService.getMyProfile().subscribe({

      next: (response: any) => {

        this.loading = false;

        const donor =
          response?.donor ||
          response?.data ||
          response;

        if (!donor) {
          this.errorMessage =
            'Donor profile not found.';
          return;
        }

        this.bloodType =
          donor.bloodType || '—';

        this.rh =
          donor.rh || '—';

        this.lastDonationDate =
          this.formatDate(
            donor.lastDonationDate ||
            donor.lastDonation
          );

        this.eligibilityStatus =
          donor.eligibilityStatus || '—';

        this.availabilityStatus =
          donor.availabilityStatus || '—';
      },

      error: (error: any) => {

        console.error(
          'DONOR DASHBOARD ERROR:',
          error
        );

        this.loading = false;

        if (error?.status === 404) {
          // The donor account exists but has no donor profile yet.
          this.profileMissing = true;
          return;
        }

        this.errorMessage =
          error?.error?.message ||
          'Failed to load donor profile.';
      }

    });
  }

  formatDate(date: string | null | undefined): string {

    if (!date) {
      return '—';
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(
      'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    );
  }
}