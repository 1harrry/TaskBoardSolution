import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { TaskService } from './services/task.service';
import { Task, TaskStatus, Priority } from './models/task.model';
import { Subscription } from 'rxjs';
import { skip } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
    DatePipe
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'TaskFlow';
  tasks: Task[] = [];
  todoList: Task[] = [];
  inProgressList: Task[] = [];
  doneList: Task[] = [];
  loading = false;
  error: string | null = null;
  successMessage: string | null = null;
  showAddModal = false;
  showEditModal = false;
  selectedTask: Task | null = null;

  taskForm: FormGroup;
  taskStatus = TaskStatus;
  priorities = Object.values(Priority);

  private subscriptions: Subscription[] = [];

  totalTasks = 0;
  completedTasks = 0;
  inProgressTasks = 0;
  todoTasks = 0;
  today: Date = new Date();

  constructor(
    private taskService: TaskService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.taskForm = this.createTaskForm();
  }

  trackByTaskId(index: number, task: Task): number | undefined {
    return task.id;
  }

  isOverdue(task: Task): boolean {
    if (!task || !task.dueDate) return false;
    return new Date(task.dueDate).getTime() < this.today.getTime();
  }

  ngOnInit(): void {
    console.log('AppComponent initialized - loading tasks...');
    this.loadTasks();
    this.setupRefreshListener();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private createTaskForm(): FormGroup {
    return this.fb.group({
      title:       ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      status:      [TaskStatus.TODO, Validators.required],
      dueDate:     [new Date(), Validators.required],
      priority:    [Priority.MEDIUM, Validators.required],
      assignedTo:  ['', Validators.email],
      tags:        ['']
    });
  }

  setupRefreshListener(): void {
    this.subscriptions.push(
      this.taskService.refreshTrigger
        .pipe(skip(1))
        .subscribe(() => {
          console.log('Refresh triggered - reloading tasks...');
          this.loadTasks();
        })
    );
  }

  loadTasks(): void {
    console.log('Loading tasks...');
    this.loading = true;
    this.error = null;

    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        console.log('Tasks loaded successfully:', tasks);
        this.tasks = tasks;
        this.calculateStats();
        
        // Force change detection and hide loading
        setTimeout(() => {
          this.loading = false;
          this.cdr.detectChanges();
          console.log('Loading finished, tasks displayed:', this.todoList.length, this.inProgressList.length, this.doneList.length);
        }, 100);
      },
      error: (error: any) => {
        console.error('Error loading tasks:', error);
        this.error = error.message || 'Failed to load tasks.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calculateStats(): void {
    console.log('--- calculateStats ---');
    console.log('Total tasks:', this.tasks.length);
    
    if (!this.tasks || this.tasks.length === 0) {
      this.todoList = [];
      this.inProgressList = [];
      this.doneList = [];
      this.totalTasks = 0;
      this.todoTasks = 0;
      this.inProgressTasks = 0;
      this.completedTasks = 0;
      return;
    }

    // Log each task's status for debugging
    this.tasks.forEach(t => 
      console.log(`  Task "${t.title}": status=${t.status} (${t.status === TaskStatus.TODO ? 'TODO' : t.status === TaskStatus.IN_PROGRESS ? 'IN PROGRESS' : 'DONE'})`)
    );

    this.todoList = this.tasks.filter(t => Number(t.status) === Number(TaskStatus.TODO));
    this.inProgressList = this.tasks.filter(t => Number(t.status) === Number(TaskStatus.IN_PROGRESS));
    this.doneList = this.tasks.filter(t => Number(t.status) === Number(TaskStatus.DONE));

    console.log('Filtered lists - Todo:', this.todoList.length, 'In Progress:', this.inProgressList.length, 'Done:', this.doneList.length);

    this.totalTasks = this.tasks.length;
    this.todoTasks = this.todoList.length;
    this.inProgressTasks = this.inProgressList.length;
    this.completedTasks = this.doneList.length;
  }

  openAddModal(): void {
    this.showAddModal = true;
    this.taskForm.reset({
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      dueDate: new Date()
    });
  }

  openEditModal(task: Task): void {
    this.selectedTask = task;
    this.showEditModal = true;
    this.taskForm.patchValue({
      ...task,
      tags: task.tags?.join(', ')
    });
  }

  closeModals(): void {
    this.showAddModal = false;
    this.showEditModal = false;
    this.selectedTask = null;
    this.taskForm.reset();
    this.error = null;
  }

  createTask(): void {
    if (this.taskForm.invalid) {
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.taskForm.value;
    const taskData = {
      ...formValue,
      tags: formValue.tags
        ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean)
        : []
    };

    this.loading = true;
    this.subscriptions.push(
      this.taskService.createTask(taskData).subscribe({
        next: () => {
          this.closeModals();
          this.successMessage = 'Task created successfully!';
          setTimeout(() => this.successMessage = null, 3000);
          this.taskService.triggerRefresh();
        },
        error: (error: any) => {
          this.error = error.message || 'Failed to create task.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      })
    );
  }

  updateTask(): void {
    if (!this.selectedTask || this.taskForm.invalid) return;

    const formValue = this.taskForm.value;
    const taskData = {
      ...formValue,
      tags: formValue.tags
        ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean)
        : []
    };

    this.loading = true;
    this.subscriptions.push(
      this.taskService.updateTask(this.selectedTask.id!, taskData).subscribe({
        next: () => {
          this.closeModals();
          this.successMessage = 'Task updated successfully!';
          setTimeout(() => this.successMessage = null, 3000);
          this.taskService.triggerRefresh();
        },
        error: (error: any) => {
          this.error = error.message || 'Failed to update task.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      })
    );
  }

  deleteTask(task: Task): void {
    if (!task.id) return;

    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.loading = true;
      this.subscriptions.push(
        this.taskService.deleteTask(task.id!).subscribe({
          next: () => {
            this.successMessage = 'Task deleted successfully!';
            setTimeout(() => this.successMessage = null, 3000);
            this.taskService.triggerRefresh();
          },
          error: (error: any) => {
            this.error = error.message || 'Failed to delete task.';
            this.loading = false;
            this.cdr.detectChanges();
          }
        })
      );
    }
  }

  onStatusChange(task: Task, newStatus: TaskStatus): void {
    this.subscriptions.push(
      this.taskService.updateTaskStatus(task.id!, newStatus).subscribe({
        next: () => {
          this.successMessage = 'Task status updated!';
          setTimeout(() => this.successMessage = null, 3000);
          this.taskService.triggerRefresh();
        },
        error: (error: any) => {
          this.error = error.message || 'Failed to update task status.';
          this.cdr.detectChanges();
        }
      })
    );
  }

  onDrop(event: CdkDragDrop<Task[]>, status: TaskStatus): void {
    const task = event.item.data as Task;
    console.log('Task dropped:', task.title, 'to status:', status);

    // Optimistic update
    const index = this.tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      this.tasks[index] = { ...this.tasks[index], status };
      this.calculateStats();
      this.cdr.detectChanges();
    }

    this.taskService.updateTaskStatus(task.id!, status).subscribe({
      next: () => {
        this.successMessage = 'Task moved successfully!';
        setTimeout(() => this.successMessage = null, 3000);
      },
      error: (error: any) => {
        console.error('Error updating task status:', error);
        // Revert on error
        if (index !== -1) {
          this.tasks[index] = task;
          this.calculateStats();
          this.cdr.detectChanges();
        }
        this.error = error.message || 'Failed to update task status.';
      }
    });
  }

  getPriorityColor(priority: string): string {
    const colors: Record<string, string> = {
      [Priority.LOW]: '#10b981',
      [Priority.MEDIUM]: '#f59e0b',
      [Priority.HIGH]: '#ef4444',
      [Priority.CRITICAL]: '#7f1d1d'
    };
    return colors[priority] || '#f59e0b';
  }

  getStatusColor(status: TaskStatus): string {
    const colors = {
      [TaskStatus.TODO]: '#ef4444',
      [TaskStatus.IN_PROGRESS]: '#f59e0b',
      [TaskStatus.DONE]: '#10b981'
    };
    return colors[status] || '#ef4444';
  }

  forceReload(): void {
    console.log('Manual reload triggered');
    this.loadTasks();
  }
}