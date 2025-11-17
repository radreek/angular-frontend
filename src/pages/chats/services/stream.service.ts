import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
// import { Router } from '@angular/router';
// import { AuthService } from '../../../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class StreamService {
  constructor(
    // private authService: AuthService,
    // private router: Router,
  ) {}

  async chatQueryStreaming(reqBody: any) {
    try {
      // const tokenResponse = await this.authService.getSlientToken(false);
      // if (tokenResponse) {
      //   const response = await fetch(environment.apiendpoint + 'conversation', {
      //     method: 'POST',
      //     headers: {
      //       'Content-Type': 'application/json',
      //       Authorization: 'Bearer ' + tokenResponse?.idToken,
      //     },
      //     body: JSON.stringify(formData),
      //   });
      //   if (response.status == 401) {
      //     return this.handle401ErrorchatQueryStreaming(formData);
      //   } else if (response.status == 403) {
      //     this.router.navigate(['/auth/login']);
      //     throw new Error(`Access forbidden: ${response.status}`);
      //   } else if (response.ok) {
      //     return response.body?.getReader();
      //   } else {
      //     throw new Error(`HTTP error! Status: ${response.status}`);
      //   }
      // } else {
      //   throw new Error(`No IDToken `);
      // }

      const response = await fetch(environment.apiendpoint + 'chat/conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reqBody),
      });

      return response.body?.getReader();
    } catch (error: any) {
      console.error('Error:', error.message);
      throw new Error(error.message);
    }
  }

  // async handle401ErrorchatQueryStreaming(formData: any) {
  //   try {
  //     const tokenResponse = await this.authService.getSlientToken(true);
  //     if (tokenResponse) {
  //       const response = await fetch(environment.apiendpoint + 'conversation', {
  //         method: 'POST',
  //         headers: {
  //           'Content-Type': 'application/json',
  //           Authorization: 'Bearer ' + tokenResponse?.idToken,
  //         },
  //         body: JSON.stringify(formData),
  //       });
  //       console.log(response);
  //       if (response.status == 401) {
  //         this.authService.logout();
  //         throw new Error(`Session Expired: ${response.status}`);
  //       } else if (response.status == 403) {
  //         // this.authService.logouton403()
  //         throw new Error(`Access forbidden: ${response.status}`);
  //       } else if (response.ok) {
  //         return response.body?.getReader();
  //       } else {
  //         throw new Error(`HTTP error! Status: ${response.status}`);
  //       }
  //     } else {
  //       throw new Error(`No IDToken `);
  //     }
  //   } catch (error: any) {
  //     console.error('Error:', error.message);
  //     throw new Error(error.message);
  //   }
  // }
}
