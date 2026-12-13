import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpHandlerFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { SHOW_ERROR } from '../tokens/http-context.tokens';
import { APP_MESSAGES } from '../constants/app-messages.constants';
import { APP_ROUTES } from '../constants/app-routes.constants';
import { CustomerAuthService } from '../../services/customer-auth.service';

// Shared refresh state — prevents multiple simultaneous refresh calls
let isRefreshing = false;
const refreshDone$ = new BehaviorSubject<boolean>(false);

function handleUnauthorized(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  globalService: GlobalService,
  router: Router,
  customerAuthService: CustomerAuthService,
  message: string
) {
  const isAdminRoute = router.url.includes(APP_ROUTES.ADMIN.ROOT);
  const isCustomerRoute = !isAdminRoute;
  const isRefreshCall = req.url.includes('customer/refresh-token');
  const isOtpVerify = req.url.includes('customer/otp/verify');

  if (isAdminRoute) {
    globalService.logout();
    return throwError(() => new HttpErrorResponse({ status: 401 }));
  }

  if (isOtpVerify) {
    return throwError(() => new HttpErrorResponse({ status: 401 }));
  }

  if (isRefreshCall) {
    isRefreshing = false;
    globalService.customerLogout();
    return throwError(() => new HttpErrorResponse({ status: 401 }));
  }

  if (isCustomerRoute) {
    if (isRefreshing) {
      return refreshDone$.pipe(
        filter((done) => done),
        take(1),
        switchMap(() => next(req))
      );
    }

    isRefreshing = true;
    refreshDone$.next(false);

    return customerAuthService.refreshToken().pipe(
      switchMap(() => {
        isRefreshing = false;
        refreshDone$.next(true);
        return next(req);
      }),
      catchError(() => {
        isRefreshing = false;
        refreshDone$.next(false);
        globalService.customerLogout();
        return throwError(() => new HttpErrorResponse({ status: 401 }));
      })
    );
  }

  globalService.customerLogout();
  return throwError(() => new HttpErrorResponse({ status: 401 }));
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const globalService = inject(GlobalService);
  const router = inject(Router);
  const customerAuthService = inject(CustomerAuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const showError = req.context.get(SHOW_ERROR);

      let message =
        error?.error?.message ||
        error?.error?.Message ||
        error?.error?.errors?.Password?.[0] ||
        error?.error?.errors?.Email?.[0] ||
        APP_MESSAGES.SOMETHING_WENT_WRONG;

      if (error.status === 400) {
        if (error.error?.message || error?.error?.Message) {
          message = error.error.message || error?.error?.Message;
        } else if (error.error?.errors) {
          const firstKey = Object.keys(error.error.errors)[0];
          message = error.error.errors[firstKey][0];
        }
      }

      if (error.status === 401) {
        const isBlocked = message?.toLowerCase().includes('blocked');

        if (isBlocked) {
          globalService.showError(message);
          if (router.url.includes(APP_ROUTES.ADMIN.ROOT)) {
            globalService.logout();
          } else {
            globalService.customerLogout();
          }
          return throwError(() => ({ ...error, handled: true }));
        }

        return handleUnauthorized(req, next, globalService, router, customerAuthService, message);
      }

      if (showError && !req.url.includes(APP_ROUTES.AUTH.LOGIN)) {
        globalService.showError(message);
      }

      return throwError(() => error);
    })
  );
};