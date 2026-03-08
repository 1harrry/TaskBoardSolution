import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { Task, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'https://localhost:7171/api/Tasks';
  private refreshToken$ = new BehaviorSubject<boolean>(false);

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    })
  };

  constructor(private http: HttpClient) {}

  get refreshTrigger() {
    return this.refreshToken$.asObservable();
  }

  triggerRefresh() {
    this.refreshToken$.next(true);
  }

  private normalizeStatus(status: any): TaskStatus {
    if (status === null || status === undefined) return TaskStatus.TODO;
    if (status === 0 || status === 1 || status === 2) return status as TaskStatus;

    const strStatus = String(status).toLowerCase().replace(/[_\s]/g, '');

    const statusMap: Record<string, TaskStatus> = {
      '0':          TaskStatus.TODO,
      'todo':       TaskStatus.TODO,
      'pending':    TaskStatus.TODO,
      'new':        TaskStatus.TODO,
      '1':          TaskStatus.IN_PROGRESS,
      'inprogress': TaskStatus.IN_PROGRESS,
      'active':     TaskStatus.IN_PROGRESS,
      'doing':      TaskStatus.IN_PROGRESS,
      '2':          TaskStatus.DONE,
      'done':       TaskStatus.DONE,
      'completed':  TaskStatus.DONE,
      'finished':   TaskStatus.DONE,
      'closed':     TaskStatus.DONE,
    };

    const result = statusMap[strStatus];
    if (result === undefined) {
      console.warn(`Unknown status value: "${status}" (type: ${typeof status}) — defaulting to TODO`);
      return TaskStatus.TODO;
    }
    return result;
  }

  private normalizeTask(task: any): Task {
    return {
      ...task,
      dueDate:   task.dueDate   ? new Date(task.dueDate)   : null,
      createdAt: task.createdAt ? new Date(task.createdAt) : null,
      updatedAt: task.updatedAt ? new Date(task.updatedAt) : null,
      status:    this.normalizeStatus(task.status),
    };
  }

  getTasks(): Observable<Task[]> {
    return this.http.get<any>(this.apiUrl, this.httpOptions).pipe(
      map(response => {
        console.log('Raw API response:', response);

        let tasks: any[];
        if (response && response.data) {
          tasks = response.data;
        } else if (Array.isArray(response)) {
          tasks = response;
        } else {
          console.error('Unexpected response format:', response);
          tasks = [];
        }

        return tasks.map((task: any) => {
          const normalized = this.normalizeTask(task);
          console.log(`Task "${task.title}" raw status: ${task.status} (${typeof task.status}) → normalized: ${normalized.status}`);
          return normalized;
        });
      }),
      tap(tasks => {
        console.log('--- calculateStats debug ---');
        console.log('TODO enum value:', TaskStatus.TODO);
        console.log('IN_PROGRESS enum value:', TaskStatus.IN_PROGRESS);
        console.log('DONE enum value:', TaskStatus.DONE);
        tasks.forEach(t => console.log(`  "${t.title}" status=${t.status} type=${typeof t.status} matchesTODO=${t.status === TaskStatus.TODO}`));
      }),
      catchError(this.handleError)
    );
  }

  createTask(task: Partial<Task>): Observable<Task> {
    return this.http.post<any>(this.apiUrl, task, this.httpOptions).pipe(
      tap(newTask => console.log('Task created:', newTask)),
      map(task => this.normalizeTask(task)),
      catchError(this.handleError)
    );
  }

  updateTask(id: number, task: Partial<Task>): Observable<Task> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, task, this.httpOptions).pipe(
      tap(updatedTask => console.log('Task updated:', updatedTask)),
      map(task => this.normalizeTask(task)),
      catchError(this.handleError)
    );
  }

  updateTaskStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<any>(`${this.apiUrl}/${id}`, { status }, this.httpOptions).pipe(
      tap(updatedTask => console.log('Task status updated:', updatedTask)),
      map(task => this.normalizeTask(task)),
      catchError((error) => {
        if (error.status === 405) {
          console.log('PATCH not supported, trying PUT...');
          return this.getTaskById(id).pipe(
            map(fullTask => ({ ...fullTask, status }))
          );
        }
        return this.handleError(error);
      })
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      tap(() => console.log('Task deleted:', id)),
      catchError(this.handleError)
    );
  }

  getTaskById(id: number): Observable<Task> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, this.httpOptions).pipe(
      tap(task => console.log('Task fetched:', task)),
      map(task => this.normalizeTask(task)),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client Error: ${error.error.message}`;
      console.error('Client Error:', error.error.message);
    } else {
      errorMessage = `Server Error: ${error.status} - ${error.message}`;
      console.error(`Backend returned code ${error.status}, body: ${JSON.stringify(error.error)}`);
    }

    return throwError(() => ({
      message: errorMessage,
      status: error.status,
      timestamp: new Date().toISOString()
    }));
  }
}