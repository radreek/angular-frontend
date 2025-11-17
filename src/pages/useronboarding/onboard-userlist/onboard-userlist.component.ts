

import { Component,ViewChild, Output, EventEmitter, Input ,HostListener } from '@angular/core';
import { TableModule,Table } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms'; 
import { CheckboxModule } from 'primeng/checkbox';
import { MultiSelectModule } from 'primeng/multiselect';
import { ToastModule } from 'primeng/toast';
import { MessageModule } from 'primeng/message';
import { CommonModule } from '@angular/common';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { UseronboardService } from '../Services/useronboard.service';
import { Users } from '../users.interface';
import { ProgressBarModule } from 'primeng/progressbar';


@Component({
  selector: 'app-onboard-userlist',
  imports: [CommonModule,
    TableModule
    ,InputTextModule
    ,ButtonModule
    ,DropdownModule
    ,FormsModule
    ,CheckboxModule
    ,MultiSelectModule
    ,ToastModule
    ,MessageModule
    ,ConfirmDialogModule
    ,IconFieldModule
    ,InputIconModule
    ,ProgressBarModule

    
  ],
 
 templateUrl: './onboard-userlist.component.html',
})
export class OnboardUserlistComponent {
  @Output() close = new EventEmitter;
  @Output() onboardedUsersEvent = new EventEmitter<any[]>();
  @Input() onboardedusers: any[] = [];
  @Input() onboardedcount: number = 0;
  @ViewChild('dt') dt!: Table; 
  @ViewChild('departmentFilter') departmentFilter: any;
  @ViewChild('designationFilter') designationFilter: any;
  @HostListener('document:click', ['$event'])
  onOutsideClick(event: MouseEvent) {
    const clickedElement = event.target as HTMLElement;

    const clickedInsideFilterPanel = clickedElement.closest('.p-datatable-filter-overlay');
    if (!clickedInsideFilterPanel) {
      this.departmentFilter.hide(); 
      this.designationFilter.hide();     
    }
  }

  searchStr:string="";
  selectedUsers: Users[]=[];
  onboarddisable:boolean=true;
  userToDelete: any;
  constructor(
    private userService:UseronboardService,
  ) {}

  ngOnInit() {
    this.selectedUsers=[];
    this.userslist();
  }

  get users() {
  return this.userService.users();
  }

  get count() {
    return this.userService.userCount();
  }

     get masterusers() {
  return this.userService.masterusers();
  }

  get masteruserCount() {
    return this.userService.masteruserCount();
  }

  onClose(reason :any) {
    this.close.emit(reason);
    
  }

  userslist(){
    this.userService.employeemaster().subscribe({

    next: (response: any) => {
      this.userService.masterusers.set(response.users);
      this.userService.masteruserCount.set(response.count);
    },
    error: (err) => {
      console.error('Error fetching users:', err);
    }
  });
  }

  getDepartmentFilterActive(): boolean {
    const filter = this.dt?.filters?.['department'];
    
    if (Array.isArray(filter)) {
      return filter.some(f => f.value && f.value.length > 0);
    } else if (filter && 'value' in filter) {
      return Array.isArray(filter.value) ? filter.value.length > 0 : !!filter.value;
    }
    return false;
  }

  getdesignationFilterActive(): boolean {
    const filter = this.dt?.filters?.['designation'];
    
    if (Array.isArray(filter)) {
      return filter.some(f => f.value && f.value.length > 0);
    } else if (filter && 'value' in filter) {
      return Array.isArray(filter.value) ? filter.value.length > 0 : !!filter.value;
    }
    return false;
  }

  isUserOnboarded(user: any): boolean {
    const result = this.users.some(u => 
      u.emp_id ? u.emp_id === user.emp_id : u === user.emp_id
    );
    return result;
  }
    
  onSelectionChange(event: any) {
    
    this.selectedUsers = event.filter((user: any) => !this.isUserOnboarded(user));
    this.onboarddisable = this.selectedUsers.length === 0;
  }

   departmentOptions = () => {
    const departments = new Set(this.userService.masterusers().map(users => users.department).filter(user => user!=null));
    return Array.from(departments).map(dep => ({ label: dep, value: dep }));
  }

  designationOptions = () => {
    const designations = new Set(this.userService.masterusers().map(users => users.designation).filter(user => user!=null));
    return Array.from(designations).map(dep => ({ label: dep, value: dep }));
  }

  searchItem = (e: any) => {
    this.searchStr = e.target.value;
  }

  clearSelection() {
    this.selectedUsers = []; 
  }

  onboard(){
    this.onboarddisable=true;
      this.userService.onboard(this.selectedUsers).subscribe({
      next: (res) => {
        const today = new Date().toISOString();;
        const updatedUsers = this.selectedUsers.map(user => ({
        ...user,
        created_at: today
      }));
        this.userService.users.update((users) => [
          ...users,
          ...updatedUsers,
        ]);
        
        this.userService.userCount.set( this.userService.userCount()+this.selectedUsers.length);
        const onboardcount=this.selectedUsers.length;
        this.selectedUsers = []; 
        this.onClose({reason:'success', count: onboardcount});

      },
      error: (err) => {
        console.error('Onboarding failed:', err);
       
         this.onClose({reason:'fail'});
      }
    });

  }

}

