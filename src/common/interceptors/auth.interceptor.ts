// import {
//   HttpInterceptorFn,
//   HttpRequest,
//   HttpHandlerFn,
//   HttpErrorResponse,
// } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { AuthService } from '../../auth/auth.service'; // adjust path if needed
// import { Router } from '@angular/router';
// import { Observable, throwError } from 'rxjs';
// import { catchError, switchMap } from 'rxjs/operators';

// export const authInterceptor: HttpInterceptorFn = (
//   req: HttpRequest<any>,
//   next: HttpHandlerFn,
// ) => {
  // const authService = inject(AuthService);
  // const router = inject(Router);

  // return getIDToken(authService, false).pipe(
  //   switchMap((token) => {
  //     const authReq = addTokenToHeader(req, token);
  //     return next(authReq).pipe(
  //       catchError((error: HttpErrorResponse) => {       
  //         if (error instanceof HttpErrorResponse && error.status === 401) {
  //           return handle401Error(req, next, authService);
  //         } else if (error instanceof HttpErrorResponse && error.status === 403) {
  //           router.navigate(['/unauthorized']);
  //           return throwError(() => error);
  //         } else {
  //           return throwError(() => error);
  //         }
  //       }),
  //     );
  //   }),
  // );
// };

// function addTokenToHeader(
//   req: HttpRequest<any>,
//   tokenResponse: any | null,
// ): HttpRequest<any> {
//   if (tokenResponse) {
//     const token =
//       req.headers.get('EXT') === 'True'
//         ? tokenResponse?.accessToken
//         : tokenResponse?.idToken;
//     return req.clone({
//       headers: req.headers.set('Authorization', `Bearer ${token}`),
//     });
//   }
//   return req.clone({ headers: req.headers.set('Accept', 'application/json') });
// }

// function getIDToken(
//   authService: AuthService,
//   forceRefresh: boolean,
// ): Observable<any | null> {
//   return new Observable((observer) => {
//     (async () => {
      // const tokenResponse = await authService.getSlientToken(forceRefresh);
      // observer.next(tokenResponse);
//       observer.complete();
//     })();
//   });
// }

// function handle401Error(
//   req: HttpRequest<any>,
//   next: HttpHandlerFn,
//   authService: AuthService,
// ) {
//   return getIDToken(authService, true).pipe(
//     switchMap((token) => {
//       const authReq = addTokenToHeader(req, token);
//       return next(authReq);
//     }),
//   );
// }
