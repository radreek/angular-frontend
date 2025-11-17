import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DocumentsViewerService {
  allFoldersSubject: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([])
  selectedFolderSubject = new BehaviorSubject('')
  selectedFileSubject = new BehaviorSubject('')
  selectedFilesSubject: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([])
  folderOperationInProgress = new BehaviorSubject<boolean>(false);

  username = localStorage.getItem('username') ?? ''


  constructor(
    private readonly http: HttpClient
  ) { }

  createNewFolder = (username: string, newFolderName: string) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/create-folder?username=${username}`,
      { "name": newFolderName },
      { headers: { 'x-user-role': 'admin' } }
    )
  }

  deleteFile = (folderName: string, fileName: string) => {
    // TODO: convert request body from FormData to JSON later
    // return this.http.delete(
    //   `${environment.apiendpoint}viewer/delete-file`,
    //   { body: { "key": `${folderName}/${fileName}` } }
    // )

    const formData = new FormData()
    formData.append('key', `${folderName}/${fileName}`)

    return this.http.delete(
      `${environment.apiendpoint}viewer/delete-file?key=${folderName}/${fileName}`,
    )
  }

  deleteFolder = (username: string, folderName: string) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/delete-folder?username=${username}`,
      { "folder_name": folderName },
      { headers: { 'x-user-role': 'admin' } }
    );
  }

  getCombinedReport = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/generate-report`,
      reqBody
    )
  }

  getFiles = (folderName: string) => {
    return this.http.get(
      `${environment.apiendpoint}viewer/files?folder=${folderName}&username=${this.username}`
    )
  }

  getFolders = () => {
    return this.http.get(
      `${environment.apiendpoint}file/folders?username=${this.username}`
    )
  }

  getFileDetails = (folderName: string, fileName: string) => {
    return this.http.get(
      `${environment.apiendpoint}viewer/file-details?key=${folderName}/${fileName}`
    )
  }

  getTextract = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/run-textract`,
      reqBody
    )
  }

  saveInfluenceMapping = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/tag-repair`,
      reqBody
    )
  }

  uploadFile = (formData: FormData) => {
    return this.http.post(
      `${environment.apiendpoint}viewer/upload?username=${this.username}`,
      formData
    )
  }
  
  getFoldersTree = () => {
    return this.http.get(
      `${environment.apiendpoint}viewer/folders-tree?username=${this.username}`
    )
  }
}
