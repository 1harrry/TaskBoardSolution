using TaskBoard.Domain.Entities;
using TaskBoard.Application.DTOs;

namespace TaskBoard.Application.Interfaces
{
    public interface ITaskService
    {
        Task<List<TaskItem>> GetTasksAsync();

        Task<TaskItem?> GetTaskAsync(int id);

        Task<TaskItem> CreateTaskAsync(CreateTaskDto taskDto);
        Task<TaskItem?> UpdateTaskAsync(int id, UpdateTaskDto dto);
        Task UpdateStatusAsync(int id, UpdateTaskStatusDto dto);
        Task DeleteTaskAsync(int id);
    }
}