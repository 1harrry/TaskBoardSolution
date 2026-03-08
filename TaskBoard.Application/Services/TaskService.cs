using Microsoft.EntityFrameworkCore;
using TaskBoard.Application.DTOs;
using TaskBoard.Application.Interfaces;
using TaskBoard.Domain.Entities;
using TaskBoard.Domain.Enums;

namespace TaskBoard.Application.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _taskRepository;

        public TaskService(ITaskRepository taskRepository)
        {
            _taskRepository = taskRepository;
        }

        public async Task<List<TaskItem>> GetTasksAsync()
        {
            return await _taskRepository.GetAllAsync();
        }

        public async Task<TaskItem?> GetTaskAsync(int id)
        {
            return await _taskRepository.GetByIdAsync(id);
        }

        public async Task<TaskItem> CreateTaskAsync(CreateTaskDto taskDto)
        {
            var task = new TaskItem
            {
                Title = taskDto.Title,
                Description = taskDto.Description,
                Status = TaskItemStatus.Todo,
                CreatedDate = DateTime.UtcNow
            };

            await _taskRepository.AddAsync(task);
            return task;
        }

        public async Task UpdateStatusAsync(int id, UpdateTaskStatusDto dto)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task == null)
                throw new KeyNotFoundException($"Task with ID {id} not found");

            task.Status = dto.Status;

            try
            {
                await _taskRepository.UpdateAsync(task);
            }
            catch (DbUpdateConcurrencyException)
            {
                throw new InvalidOperationException("Task was updated by another user.");
            }
        }

        public async Task DeleteTaskAsync(int id)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task != null)
            {
                await _taskRepository.DeleteAsync(task);
            }
        }

        public async Task<TaskItem?> UpdateTaskAsync(int id, UpdateTaskDto dto)
        {
            var task = await _taskRepository.GetByIdAsync(id);

            if (task == null)
                return null;

            // Update properties
            if (!string.IsNullOrWhiteSpace(dto.Title))
                task.Title = dto.Title;

            if (dto.Description != null) // Allow empty string to clear description
                task.Description = dto.Description;

            if (!string.IsNullOrWhiteSpace(dto.Status))
            {
                if (Enum.TryParse<TaskItemStatus>(dto.Status, true, out var status))
                    task.Status = status;
            }

            // Set RowVersion for concurrency check
            if (dto.RowVersion != null)
            {
                task.RowVersion = dto.RowVersion;
            }

            try
            {
                await _taskRepository.UpdateAsync(task);
            }
            catch (DbUpdateConcurrencyException)
            {
                throw new InvalidOperationException("Task was updated by another user.");
            }

            return task;
        }
    }
}