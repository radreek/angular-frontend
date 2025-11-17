// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  msalConfig: {
    auth: {
      clientId: '8dcee9a6-7f3a-4a37-9ecb-bfe14b564dfe',
      authority:
        'https://login.microsoftonline.com/fb33e7e1-6a98-4d5a-bd25-f47acf95078a',
      redirectUri: 'https://aixponent.exponentia.ai/',
      postLogoutRedirectUri: 'https://aixponent.exponentia.ai/',
    },
  },
  apiConfig: {
    scopes: ['openid', 'email', 'profile', 'offline_access', 'user.read'],
    uri: 'https://graph.microsoft.com/v1.0/me',
  },
  apiendpoint: 'https://aixponent-v2-backend-prod.azurewebsites.net/api/v1/',
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
