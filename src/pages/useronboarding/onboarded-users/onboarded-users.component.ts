// import { Component,  ViewChild,effect } from '@angular/core'; 
// import { TableModule, Table } from 'primeng/table';
// import { InputTextModule } from 'primeng/inputtext';
// import { ButtonModule } from 'primeng/button';
// import { FormsModule } from '@angular/forms'; 
// import { CheckboxModule } from 'primeng/checkbox';
// import { MultiSelect, MultiSelectModule } from 'primeng/multiselect';
// import { ToastModule } from 'primeng/toast';
// import { MessageService, ConfirmationService } from 'primeng/api';
// import { MessageModule } from 'primeng/message';
// import { CommonModule } from '@angular/common';
// import { ConfirmDialogModule } from 'primeng/confirmdialog';
// import { IconFieldModule } from 'primeng/iconfield';
// import { InputIconModule } from 'primeng/inputicon';
// import { OnboardUserlistComponent } from '../onboard-userlist/onboard-userlist.component';
// import { DialogModule, Dialog } from 'primeng/dialog';
// import { AppFooter } from '../../../common/components/app.footer';
// import { ListboxModule } from 'primeng/listbox';
// import { UseronboardService } from '../Services/useronboard.service';
// import { Popover, PopoverModule } from 'primeng/popover';
// import { MsalService } from '@azure/msal-angular';
// import { ProgressBarModule } from 'primeng/progressbar';
// import { SelectModule } from 'primeng/select';
// import { PaginatorModule } from 'primeng/paginator';

// @Component({
//   selector: 'app-onboarded-users',
//   imports: [
//     CommonModule
//     ,TableModule
//     ,InputTextModule
//     ,ButtonModule
//     ,FormsModule
//     ,CheckboxModule
//     ,MultiSelectModule
//     ,ToastModule
//     ,MessageModule
//     ,ConfirmDialogModule
//     ,IconFieldModule
//     ,InputIconModule
//     ,OnboardUserlistComponent
//     ,DialogModule
//     ,AppFooter
//     ,Dialog
//     ,ListboxModule
//     ,PopoverModule
//     ,ProgressBarModule
//     ,SelectModule
//     ,PaginatorModule
//   ],
//   providers: [ConfirmationService, MessageService],
//   templateUrl: './onboarded-users.component.html',
//   styleUrl: './onboarded-users.component.scss'
// })
// export class OnboardedUsersComponent {
//   @ViewChild('dt') dt!: Table;
//   @ViewChild('popoverdeletebulk') popoverdeletebulk!: Popover;
//   @ViewChild('popoverdeletesingle') popoverdeletesingle!: Popover;
//   @ViewChild('manageaccess') manageaccess!: Popover;

//   searchStr: string = "";
//   userroles :[]=[];
//   status: boolean = false;
//   selectedUsers: any[] = [];
//   userToDelete: any;
//   visible: boolean = false;
//   selectedValues: string[] = [];
//   selectedValuesingleuser: string[] = [];
//   options: { label: string; value: string }[] = [];
//   displayEditDialog: boolean = false;
//   deletedisabled: boolean = true;
//   selectedUser: any = null;
//   isModalOpen :boolean=false;
  
//   popoverVisible: boolean = false;
// popoverTarget: any = null;
//   searchItem = (e: any) => {
//     this.searchStr = e.target.value;
//   }
//   @ViewChild('designation',{ static: false }) designation!: MultiSelect;

//   constructor(
//     private messageService: MessageService,
//     private confirmationService: ConfirmationService,
//     private userService:UseronboardService,
//     private msalService:MsalService
//   ) {}

//   ngOnInit() {
//     this.alluserscall();
//     this.configdatas();
//   }
//   get users() {
//   return this.userService.users();
// }
//  get count() {
//   return this.userService.userCount();
// }


// getUserName = () => {
//     return this.msalService.instance.getActiveAccount()?.username;
//   };

//   alluserscall(){
//     this.userService.getusers().subscribe({
//       next: (response: any) => {
//         this.userService.users.set(response.users);
//         this.userService.userCount.set(response.count);
//         this.status=response.status;
//         this.generateFilterOptions();
//         const uniqueAgents = this.getUniqueAllowedAgents();
//         this.options = uniqueAgents.map(agent => ({ label: agent, value: agent }));

//       },
//       error: (err) => {
//         console.error('Error fetching users:', err);
//       }
//     });
//   }

//   onRoleChange(user: any) {

//     if (!user?.emp_id || !user?.role) return;
//      console.log("clicked");
//     this.userService.updateUserRole(user.emp_id, user.role).subscribe({
//       next: (res) => {
//         console.log('Role updated successfully', res);
//       },
//       error: (err) => {
//         console.error('Error updating role:', err);
//       }
//     });
//   }

//   configdatas(){
//     this.userService.configdata().subscribe({
//       next: (response: any) => {
//         this.userroles = response.user_roles.map((role: string) => ({
//         label: this.capitalizeFirstLetter(role), 
//         value: role                            
//       }));
//       },
//       error: (err) => {
//         console.error('Error fetching users:', err);
//       }
//     });
//   }
//   capitalizeFirstLetter(role: string): string {
//   return role.charAt(0).toUpperCase() + role.slice(1);
// }


//   getUniqueAllowedAgents(): string[] {
//     const allAgents = this.users.flatMap(users => users.allowed_agents);
//     return Array.from(new Set(allAgents));
//   }

//   showDialog() {
//     this.visible = true;
//   }

//   openModal() {
//     // console.log("modal");
//     this.isModalOpen=true;
//   }

//   closeModal(event :any) {
//     console.log("event",event.reason=='success',event.count);
//     if(event.reason=='success'){
//     if(event.count==1){
//       this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Successfully Onboarded User' });
//     }else{
//          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Successfully Onboarded Users' });
//     }
      
//     }else{
//        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Onboarding failed' });
//     }
//     this.isModalOpen=false;
    
//   }

//   getDepartmentFilterActive(): boolean {
//     const filter = this.dt?.filters?.['department'];
//     if (Array.isArray(filter)) {
//       return filter.some(f => f.value && f.value.length > 0);
//     } else if (filter && 'value' in filter) {
//       return Array.isArray(filter.value) ? filter.value.length > 0 : !!filter.value;
//     }
//     // console.log("returning false");
//     return false;
//   }

//   getdesignationFilterActive(): boolean {
//     const filter = this.dt?.filters?.['designation'];
//     if (Array.isArray(filter)) {
//       return filter.some(f => f.value && f.value.length > 0);
//     } else if (filter && 'value' in filter) {
//       return Array.isArray(filter.value) ? filter.value.length > 0 : !!filter.value;
//     }
//     // console.log("returning false");
//     return false;
//   }

//   departmentOptions = () => {
//     const departments = new Set(this.userService.users().map(users => users.department).filter(user => user!=null));
//     return Array.from(departments).map(dep => ({ label: dep, value: dep }));
//   }

//   designationOptions = () => {
//     const designations = new Set(this.userService.users().map(users => users.designation).filter(user => user!=null));
//     return Array.from(designations).map(dep => ({ label: dep, value: dep }));
//   }

//   generateFilterOptions() {
//     // console.log("Users array:", this.users);
//     // const departments = new Set(this.users.map(users => users.department).filter(user => user!=null));
//     // this.departmentOptions = Array.from(departments).map(dep => ({ label: dep, value: dep }));

//     // const designations = new Set(this.users.map(users => users.designation).filter(user => user!=null));
//     // this.designationOptions = Array.from(designations).map(des => ({ label: des, value: des }));
//     // console.log("departments           ",departments);
//   }

//   onSelectionChange(event: any[]) {
//     this.selectedUsers = event.filter(users => users.role !== 'admin');
//     console.log("selectedUsers",this.selectedUsers);
//    this.deletedisabled = this.selectedUsers.length <2;
//   }

//   clearSelection() {
//     this.selectedUsers = [];
//   }

//   // Delete multiple & single API calls
//   deleteSelectedUsers(emplIdsToDelete: any[], onSuccess?: () => void, onError?: () => void) {
//     this.deletedisabled=true;
//     console.log(emplIdsToDelete,"emplIdsToDelete");
//     const payload = emplIdsToDelete.map(id => ({ emp_id: id }));
//     this.userService.deleteuser(payload).subscribe({
//       next: (response: any) => {
//         // console.log('delete successful:', response);
//         if (onSuccess) onSuccess();
//          this.userService.users.set(this.users.filter(user => !emplIdsToDelete.includes(user.emp_id)));
//         this.userService.userCount.set( this.userService.userCount()-emplIdsToDelete.length);

//         this.clearSelection();
//       },
//       error: (err) => {
//         console.error('Error deleting users:', err);
//         if (onError) onError();
//       }
//     });
//   }

//   // Delete multiple user modal
//   confirmDelete() {
//     const emplIdsToDelete = this.selectedUsers.map(user => user.emp_id);

//     this.deleteSelectedUsers(
//       emplIdsToDelete,
//       () => { // onSuccess
//         this.messageService.add({
//           severity: 'success',
//           summary: 'Success',
//           detail: 'Selected users deleted successfully.',
//         });
//         this.popoverdeletebulk.hide();
//       },
//       () => { // onError
//         this.messageService.add({
//           severity: 'error',
//           summary: 'Failed',
//           detail: 'Failed to delete selected users.',
//         });
//         this.popoverdeletebulk.hide();
//       }
//     );
//     this.popoverdeletebulk.hide();
//   }


//   // Single delete modal users
//   confirmDeleteuser() {
//     if (!this.userToDelete) return;

//     const emplIdsToDelete = [this.userToDelete.emp_id];

//     this.deleteSelectedUsers(
//       emplIdsToDelete,
//       () => { // onSuccess
//         this.messageService.add({
//           severity: 'success',
//           summary: 'Success',
//           detail: 'User successfully deleted.',
//         });
//         this.userToDelete = null;
//         this.popoverdeletesingle.hide();
//       },
//       () => { // onError
//         this.messageService.add({
//           severity: 'error',
//           summary: 'Failed',
//           detail: 'Failed to delete user.',
//         });
//        this.popoverdeletesingle.hide();
//       }
//     );
//   }

//   selectAllUser() {
//     // this.selectedValues = this.options.map(option => option.value);
//   }

//   removeValue(value: string): void {
//     this.selectedValues = this.selectedValues.filter(v => v !== value);
//   }

//   clearAll() {
//     try {
//       this.messageService.add({
//         severity: 'success',
//         summary: 'Success',
//         detail: 'Access Revoked from Users.',
//       });
//     } catch (error) {
//       this.messageService.add({
//         severity: 'error',
//         summary: 'Failed',
//         detail: 'Failed to Revoked Access from Users..',
//       });
//     } finally {
//       this.visible = false;
//       this.selectedValues = [];
//     }
//   }

//   grant() {
//     try {
//       this.messageService.add({
//         severity: 'success',
//         summary: 'Success',
//         detail: 'Successfully Granted access to Users.',
//       });
//     } catch (error) {
//       this.messageService.add({
//         severity: 'error',
//         summary: 'Failed',
//         detail: 'Failed to Grant access to Users.',
//       });
//     } finally {
//       this.visible = false;
//       this.selectedValues = [];
//     }
//   }

//   onEditAllowedAgents(user: any) {
//     // console.log("inside the jhh");
//     this.selectedUser = user;
//     this.displayEditDialog = true;
   
//   }

//   hideDialog() {
//     this.displayEditDialog = false;
//     this.selectedUser = null;
//   }

//   onEditUser(event: any, user: any) {
//     if(user.role=='user'){
//         this.selectedUser = user;
//     this.selectedValuesingleuser = [...user.allowed_agents];
//     this.popoverVisible = true;
//      this.manageaccess.toggle(event);
//     }
  
    
//   }

//   grantsingleuser(){
//     try {
//       this.messageService.add({
//         severity: 'success',
//         summary: 'Success',
//         detail: 'Successfully Granted access to User.',
//       });
//     } catch (error) {
//       this.messageService.add({
//         severity: 'error',
//         summary: 'Failed',
//         detail: 'Failed to Grant access to User.',
//       });
//     } finally {
//       this.manageaccess.hide();
//     }
//   }
//   handleOnboardedUsers(newUsers: any[]) {

//   const allupdatedusers = [...this.users, ...newUsers];

// }

//   cancel(){
//     this.manageaccess.hide();
//   }
// }
