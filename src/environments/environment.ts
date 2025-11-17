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
      redirectUri: 'http://localhost:4200/',
      postLogoutRedirectUri: 'http://localhost:4200/',
    },
  },
  apiConfig: {
    scopes: ['openid', 'email', 'profile', 'offline_access', 'user.read'],
    uri: 'https://graph.microsoft.com/v1.0/me',
  },
  apiendpoint: 'http://localhost:8000/',
  // apiendpoint: 'https://digital-assistant-dev.exponentia.ai/',

  // apiendpoint: "https://exponentiasmartsearch.azurewebsites.net/",
  // containerName: "gptxponent-dev",
  // sas: "?si=gptxponent-dev&spr=https&sv=2022-11-02&sr=c&sig=OtuRy1wgWK6n%2B2E4MyFmH5prdqd75O9FbQAkVcFWdUY%3D",
  // chatContainerName: "local-data",
  // bloburl:"https://adlsgen2gptxponentmeta.blob.core.windows.net",
  // morePptListIndex:'6',
  // maslClientID:'44bbec44-ec70-46dc-a615-97b8820b2cab',
  // msalRedirectionUrl:'http://localhost:4200/',
  // graphAPIUrl:"https://graph.microsoft.com/beta/",
  // folderName: 'ppt-data',
  // categoryFolderName: 'category-csv-data',
  // testingInstructionsFolder: 'application-instruction-test',
  // accessSyncInterval:3600000 //3600000  //every hour // 60000 every minute
};
