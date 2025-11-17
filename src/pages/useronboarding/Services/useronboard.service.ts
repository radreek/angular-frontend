// import { Inject, Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { environment } from '../../../environments/environment';
// import { signal } from '@angular/core';
// import { Users } from '../users.interface';
 
// @Injectable({
//   providedIn: 'root',
// })
// export class UseronboardService {
//   users=signal<Users[]>([])
//   userCount=signal<number>(0);
//   masterusers=signal<Users[]>([])
//   masteruserCount=signal<number>(0);
//   masterselectedUsers=signal<Users[]>([])
//   constructor(private http: HttpClient) {}
//   getusers() {
//     return this.http.get(environment.apiendpoint + 'users', {
//       responseType: 'json',
//     });
//   }

//   employeemaster() {
//     return this.http.get(environment.apiendpoint + 'users/master', {
//       responseType: 'json',
//     });
//   }
//   configdata() {
//     return this.http.get(environment.apiendpoint + 'configdata', {
//       responseType: 'json',
//     });
//   }
//   onboard(users: any[]) {
//     return this.http.post(environment.apiendpoint + 'onboard', users, {
//       headers: { 'Content-Type': 'application/json' },
//       responseType: 'json',
//     });
//   }
//     updateUserRole(emplid: string, role: string) {
//     const body = { role };
//     return this.http.patch(`${environment.apiendpoint}users/${emplid}`, body, {
//       headers: { 'Content-Type': 'application/json' },
//       responseType: 'json',
//     });
//   }

//   deleteuser(users: any[]) {
//     return this.http.put(environment.apiendpoint + 'users', users, {
//       headers: { 'Content-Type': 'application/json' },
//       responseType: 'json',
//     });
//   }
// }