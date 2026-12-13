import { Routes } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { Component } from '@angular/core';
import { APP_ROUTES } from './core/constants/app-routes.constants';

// Auth
import { AdminLogin } from './features/auth/admin-login.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password.component';

// Admin Layout & Pages
import { AdminLayoutComponent } from './admin/layout/admin-layout/admin-layout.component';
import { Dashboard } from './admin/dashboard/dashboard.component';
import { MasterDataComponent } from './admin/master-data/master-data.component';
import { MyProfileComponent } from './admin/my-profile-component/my-profile-component';
import { SupportComponent } from './admin/support/support.component';
import { OffersComponent } from './admin/offers/offers.component';
import { ServiceManagementComponent } from './admin/service-management/service-management.component';
import { ServicePartnersComponent } from './admin/users/components/service-partners/service-partners.component';
import { PaymentsComponent } from './admin/payments/payments_transaction/payments.component';
import { PaymentDetailsComponent } from './admin/payments/payment-details/payment-details.component';

// Customer Layout & Pages
import { CustomerLayoutComponent } from './customer/layout/customer-layout/customer-layout.component';
import { HomeComponent } from './customer/home.component/home.component';
import { ServiceTypeMainComponent } from './customer/services/service-type-main.component/service-type-main.component';
import { ServiceDetailsComponent } from './customer/services/service-details.component/service-details.component';
import { ServiceDiscoveryComponent } from './customer/services_discovery/service-discovery.component';
import { ProfileComponent } from './customer/profile/profile.component';
import { BookingComponent } from './customer/booking/booking.component';
import { ContactComponent } from './customer/contact/contact.component';
import { CheckoutComponent } from './customer/checkout/checkout.component';
import { PaymentComponent } from './customer/checkout/payment-gateway/payment.component';
import { BookingSuccessComponent } from './customer/checkout/success/success.component';

// Customer Auth
import { CustomerSignInComponent } from './customer/customer-auth/sign-in/customer-sign-in.component';
import { CustomerOtpVerifyComponent } from './customer/customer-auth/otp-verify/customer-otp-verify.component';

// Partner
import { SignupComponent } from './partner/signup/signup.component/signup.component';
import { ServiceTypeGridComponent } from './customer/services/service-type-grid.component/service-type-grid.component';
import { ThankYouNoteComponent } from './partner/signup/thank-you-note.component/thank-you-note.component';
import { BookingManagementComponent } from './admin/booking-management/booking-management.component';
import { AdminUsersComponent } from './admin/users/components/admin-users/admin-users.component';
import { CustomerDetailComponent } from './admin/users/components/customers/customer-detail/customer-detail.component';
import { CustomersComponent } from './admin/users/components/customers/customers.component';
import { ServicePartnerDetailComponent } from './admin/users/components/service-partners/service-partner-detail/service-partner-detail';
import { AdminServiceDetailComponent } from './admin/service-management/manage-service/components/service-detail/service-detail.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class AdminShellComponent {}

export const routes: Routes = [
  // ── Auth ──────────────────────────────────────────────────────────────────
  {
    path: APP_ROUTES.AUTH.LOGIN,
    component: AdminLogin,
  },
  {
    path: APP_ROUTES.AUTH.FORGOT_PW,
    component: ForgotPasswordComponent,
  },
  {
    path: APP_ROUTES.AUTH.RESET_PW,
    component: ResetPasswordComponent,
  },

  {
    path: `${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.CHECKOUT}/:id`,
    component: CheckoutComponent,
  },

  {
    path: `${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.PAYMENT}`,
    component: PaymentComponent,
  },
  {
    path: `${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.PAYMENT_SUCCESS}`,
    component: BookingSuccessComponent,
  },

  // ── Customer ──────────────────────────────────────────────────────────────
  {
    path: APP_ROUTES.CUSTOMER.ROOT,
    component: CustomerLayoutComponent,
    children: [
      {
        path: '',
        redirectTo: APP_ROUTES.CUSTOMER.HOME,
        pathMatch: 'full',
      },
      {
        path: APP_ROUTES.CUSTOMER.HOME,
        component: HomeComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.SERVICES,
        component: ServiceTypeGridComponent,
      },
      {
        path: `${APP_ROUTES.CUSTOMER.SERVICE_TYPE_MAIN}/:id`,
        component: ServiceTypeMainComponent,
      },
      {
        path: `${APP_ROUTES.CUSTOMER.SERVICE_DETAILS}/:id`,
        component: ServiceDetailsComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.SERVICE_DISCOVERY,
        component: ServiceDiscoveryComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.CHECKOUT,
        component: CheckoutComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.PROFILE,
        component: ProfileComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.BOOKINGS,
        component: BookingComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.CONTACT,
        component: ContactComponent,
      },
      {
        path: `${APP_ROUTES.CUSTOMER.SERVICE_DETAILS}/:id`,
        component: ServiceDetailsComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER.CHECKOUT,
        component: CheckoutComponent,
      },
    ],
  },

  {
    path: APP_ROUTES.ADMIN.ROOT,
    component: AdminLayoutComponent,
    children: [
      {
        path: APP_ROUTES.ADMIN.DASHBOARD,
        component: Dashboard,
      },
      {
        path: APP_ROUTES.ADMIN.MASTER_DATA,
        component: MasterDataComponent,
      },
      {
        path: APP_ROUTES.ADMIN.PROFILE,
        component: MyProfileComponent,
      },
      {
        path: APP_ROUTES.ADMIN.SUPPORT,
        component: SupportComponent,
      },
      {
        path: APP_ROUTES.ADMIN.OFFERS,
        component: OffersComponent,
      },
      {
        path: APP_ROUTES.ADMIN.SERVICES,
        component: ServiceManagementComponent,
      },
      {
        path: `${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.CUSTOMERS}`,
        component: CustomersComponent,
      },
      {
        path: `${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.PARTNERS}`,
        component: ServicePartnersComponent,
      },
      {
        path: `${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.ADMINS}`,
        component: AdminUsersComponent,
      },
      {
        path: APP_ROUTES.ADMIN.SERVICE_DETAIL,
        component: AdminServiceDetailComponent,
      },
      { path: APP_ROUTES.ADMIN.BOOKINGS, component: BookingManagementComponent },
      {
        path: APP_ROUTES.ADMIN.PAYMENTS,
        children: [
          {
            path: '',
            component: PaymentsComponent,
          },
          {
            path: ':id',
            component: PaymentDetailsComponent,
          },
        ],
      },
      {
        path: `${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.CUSTOMER_DETAIL}`,
        component: CustomerDetailComponent,
      },
      {
        path: `${APP_ROUTES.ADMIN.USERS.ROOT}/${APP_ROUTES.ADMIN.USERS.PARTNERS}/:id`,
        component: ServicePartnerDetailComponent,
      },

      {
        path: APP_ROUTES.ADMIN.SERVICE_DETAIL,
        component: ServiceDetailsComponent,
      },
      {
        path: APP_ROUTES.ADMIN.SERVICE_DETAIL,
        component: ServiceDetailsComponent,
      },
    ],
  },

  {
    path: APP_ROUTES.PARTNER.ROOT,
    children: [
      {
        path: APP_ROUTES.PARTNER.SIGNUP,
        component: SignupComponent,
      },
      {
        path: APP_ROUTES.PARTNER.THANK_YOU,
        component: ThankYouNoteComponent,
      },
    ],
  },

  // ── Customer Auth ─────────────────────────────────────────────────────────
  {
    path: APP_ROUTES.CUSTOMER_AUTH.ROOT,
    children: [
      {
        path: APP_ROUTES.CUSTOMER_AUTH.SIGN_IN,
        component: CustomerSignInComponent,
      },
      {
        path: APP_ROUTES.CUSTOMER_AUTH.OTP_VERIFY,
        component: CustomerOtpVerifyComponent,
      },
      {
        path: '',
        redirectTo: APP_ROUTES.CUSTOMER_AUTH.SIGN_IN,
        pathMatch: 'full',
      },
    ],
  },

  // ── Fallback ──────────────────────────────────────────────────────────────
  {
    path: '',
    redirectTo: `${APP_ROUTES.CUSTOMER.ROOT}/${APP_ROUTES.CUSTOMER.HOME}`,
    pathMatch: 'full',
  },
];
