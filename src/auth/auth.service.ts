import { Inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';
// import {
//   MSAL_GUARD_CONFIG,
//   MsalGuardConfiguration,
//   MsalService,
// } from '@azure/msal-angular';
import { Router } from '@angular/router';
import { InteractionRequiredAuthError } from '@azure/msal-browser';
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  role = signal<string>('')
  constructor(
    private http: HttpClient,
    private router: Router,
    // @Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
    // private authService: MsalService,
  ) {}

  roles() {
    return this.http.get(environment.apiendpoint + 'roles', {
      responseType: 'json',
    });
  }

  // initializeUserRole(){
  //   this.authService.instance
  //     .initialize()
  //     .then(() => {
  //       if(typeof this.authService.instance.getActiveAccount()?.name != 'undefined'){
  //         this.roles().subscribe({
  //           next: (roles: any) => {
  //             this.role.set(roles.role)
  //             localStorage.setItem('role', roles.role);
  //           },
  //           error: (err) => {},
  //         });

  //       }
  //     });
  // }

  // logout() {
  //   this.authService.logout();
  // }

  // async getSlientAccessToken(forceRefresh: boolean) {
  //   if (this.msalGuardConfig.authRequest) {
  //     let user = this.authService.instance.getActiveAccount();
  //     this.authService.instance.getAccountByUsername(user?.username as any);
  //     var currentAccount = this.authService.instance.getAccountByUsername(
  //       user?.username as any,
  //     );
  //     var silentRequest = {
  //       scopes: ['user.read'],
  //       account: currentAccount,
  //       forceRefresh: forceRefresh,
  //     };

  //     var request = {
  //       scopes: ['user.read'],
  //       loginHint: currentAccount?.username, // For v1 endpoints, use upn from idToken claims
  //     };
  //     const tokenResponse = await this.authService.instance
  //       .acquireTokenSilent(silentRequest as any)
  //       .catch((error: any) => {
  //         if (error instanceof InteractionRequiredAuthError) {
  //           // fallback to interaction when silent call fails
  //           return this.authService.instance.acquireTokenRedirect(request);
  //         } else {
  //           console.log(error);
  //           return;
  //         }
  //       });
  //     if (tokenResponse) {
  //       return tokenResponse.accessToken;
  //     } else {
  //       return null;
  //     }
  //   } else {
  //     return null;
  //   }
  // }

  // async getSlientToken(forceRefresh: boolean) {
  //   if (this.msalGuardConfig.authRequest) {
  //     let user = this.authService.instance.getActiveAccount();
  //     this.authService.instance.getAccountByUsername(user?.username as any);
  //     var currentAccount = this.authService.instance.getAccountByUsername(
  //       user?.username as any,
  //     );
  //     var silentRequest = {
  //       scopes: ['user.read'],
  //       account: currentAccount,
  //       forceRefresh: forceRefresh,
  //     };

  //     var request = {
  //       scopes: ['user.read'],
  //       loginHint: currentAccount?.username, // For v1 endpoints, use upn from idToken claims
  //     };
  //     const tokenResponse = await this.authService.instance
  //       .acquireTokenSilent(silentRequest as any)
  //       .catch((error: any) => {
  //         if (error instanceof InteractionRequiredAuthError) {
  //           // fallback to interaction when silent call fails
  //           return this.authService.instance.acquireTokenRedirect(request);
  //         } else {
  //           console.log(error);
  //           this.logout();
  //           return null;
  //         }
  //       });
  //     if (tokenResponse) {
  //       return {
  //         accessToken: tokenResponse.accessToken,
  //         idToken: tokenResponse.idToken,
  //       };
  //     } else {
  //       this.logout();
  //       return null;
  //     }
  //   } else {
  //     this.logout();
  //     return null;
  //   }
  // }

  login(username: string, password: string) {
    // return this.http.post<any>(`${environment.apiendpoint}login`, { username, password }).pipe(
    //   tap(response => {
    //     if (response && response.token) {
    //       localStorage.setItem('token', response.token);
    //       localStorage.setItem('user', JSON.stringify({ username: response.username, role: response.role }));
    //       this.userSignal.set({ username: response.username, role: response.role });
    //     }
    //   }),
    //   // Map the response to a boolean indicating login success
    //   // Import 'map' from 'rxjs' if not already imported
    //   map(response => !!response?.token)
    // );

    return this.http.post(`${environment.apiendpoint}login`, { username, password })
  }
}
