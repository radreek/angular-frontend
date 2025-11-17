import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  // Inject,
  signal
} from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, UntypedFormGroup, Validators } from '@angular/forms';
// import {
//   MSAL_GUARD_CONFIG,
//   MsalBroadcastService,
//   MsalGuardConfiguration,
//   MsalModule,
//   MsalService,
// } from '@azure/msal-angular';
import {
  BehaviorSubject,
  // filter,
  Subject,
  Subscription,
  // takeUntil,
  // tap
} from 'rxjs';
// import {
//   AuthenticationResult,
//   EventMessage,
//   EventType,
//   InteractionStatus,
//   RedirectRequest,
// } from '@azure/msal-browser';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { MessageModule } from 'primeng/message';
import { AsyncPipe, NgIf } from '@angular/common';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-login',
  imports: [
    NgIf,
    FormsModule,
    // MsalModule,
    MessageModule,
    ReactiveFormsModule,
    AsyncPipe,
    FloatLabelModule,
    InputTextModule,
    ButtonModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoginComponent {
  // isIframe = false;
  loginError = false;
  private readonly _destroying$ = new Subject<void>();
  private loginSubscription = new Subscription();
  loginForm: UntypedFormGroup | any;
  errMsg: string = '';
  isLoading$ = new BehaviorSubject(false);
  loading = signal(false);

  constructor(
    // @Inject(MSAL_GUARD_CONFIG) private msalGuardConfig: MsalGuardConfiguration,
    // private msalService: MsalService,
    // private msalBroadcastService: MsalBroadcastService,
    private router: Router,
    private authService: AuthService,
    private readonly fb: FormBuilder
  ) { }

  ngOnInit(): void {
    // this.msalInit();
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  // msalInit() {
  //   this.msalService.instance
  //     .initialize()
  //     .then(() => {
  //       this.msalService.handleRedirectObservable().subscribe();
  //       this.msalService.instance.enableAccountStorageEvents(); // Optional - This will enable ACCOUNT_ADDED and ACCOUNT_REMOVED events emitted when a user logs in or out of another tab or window

  //       this.msalBroadcastService.msalSubject$
  //         .pipe(
  //           filter(
  //             (msg: EventMessage) => msg.eventType === EventType.LOGIN_SUCCESS,
  //           ),
  //           tap(() => {
  //             // this.loading = true; // Set loading to true immediately on login success
  //           }),
  //         )
  //         .subscribe((result: EventMessage) => {
  //           const payload = result.payload as AuthenticationResult;
  //           this.msalService.instance.setActiveAccount(payload.account);
  //           this.login();
  //         });

  //       this.msalBroadcastService.inProgress$
  //         .pipe(
  //           filter(
  //             (status: InteractionStatus) => status === InteractionStatus.None,
  //           ),
  //           takeUntil(this._destroying$),
  //         )
  //         .subscribe(() => {
  //           this.checkAndSetActiveAccount();
  //         });

  //       const account = this.msalService.instance.getActiveAccount();
  //       if (account && localStorage.getItem('role') != 'undefined') {
  //         this.router.navigate(['/chat']);
  //       }
  //     })
  //     .catch((err) => {
  //       console.error('Error during MSAL init in guard:', err);
  //     });
  // }

  // checkAndSetActiveAccount() {
  //   let activeAccount = this.msalService.instance.getActiveAccount();
  //   if (
  //     !activeAccount &&
  //     this.msalService.instance.getAllAccounts().length > 0
  //   ) {
  //     let accounts = this.msalService.instance.getAllAccounts();
  //     this.msalService.instance.setActiveAccount(accounts[0]);
  //     localStorage.getItem('role') == null ? this.login() : '';
  //     this.router.navigate(['/chat']);
  //   }
  // }

  // loginRedirect() {
  //   if (this.msalGuardConfig.authRequest) {
  //     this.msalService
  //       .loginRedirect({
  //         ...this.msalGuardConfig.authRequest,
  //       } as RedirectRequest)
  //       .subscribe((response) => {
  //         // console.log(response);
  //       });
  //   } else {
  //     this.msalService.loginRedirect();
  //   }
  // }

  // login() {
  //   if (typeof this.loginSubscription != 'undefined') {
  //     this.loginSubscription = this.authService.roles().subscribe({
  //       next: (roles: any) => {
  //         //200
  //         // this.loading = false; // Set loading to true immediately on login success
  //         this.authService.role.set(roles.role)
  //         localStorage.setItem('role', roles.role);
  //         this.router.navigate(['/chat']);
  //       },
  //       error: (err) => {
  //         // other 200
  //         this.msalService.instance.setActiveAccount(null);
  //         this.loginSubscription.unsubscribe();
  //         this.loginError = true;
  //       },
  //     });
  //   }
  // }

  // logout(popup?: boolean) {
  //   if (popup) {
  //     this.msalService.logoutPopup({
  //       mainWindowRedirectUri: '/',
  //     });
  //   } else {
  //     this.msalService.logoutRedirect();
  //   }
  // }

  onSubmit(): void {
    if (this.loginForm.valid && !this.loading()) {
      this.loading.set(true);
      this.errMsg = '';
      const { username, password } = this.loginForm.value;
      this.authService.login(username, password).subscribe({
        next: (loginResponse: any) => {
          const username = loginResponse?.username ?? ''
          const role = loginResponse?.role ?? ''
          const domain = loginResponse?.domain ?? ''
          localStorage.setItem('username', username);
          localStorage.setItem('role', role);
          localStorage.setItem('domain', domain);
          this.router.navigate(['/']);

          // this.loading.set(false);
          // if (success) {
          //   console.log('Navigating to chatbot');
          //   this.router.navigate(['/']);
          //   // this.router.navigate(['/home']);
          // } else {
          //   this.error.set('Invalid credentials. Please use username: admin, password: admin');
          // }
        },
        error: (err) => {
          this.loading.set(false);
          console.error('Login error:', err);
          if (err.status === 401) {
            this.errMsg = 'Invalid username or password. Please try again.';
          } else {
            this.errMsg = 'Login failed. Please check your Username or Password and try again.';
          }
        },
      });
    } else {
      this.errMsg = 'Please fill out the form correctly.';
    }
  }

  ngOnDestroy(): void {
    this._destroying$.next(undefined);
    this._destroying$.complete();
    if (typeof this.loginSubscription != 'undefined') {
      this.loginSubscription.unsubscribe();
    }
  }
}
