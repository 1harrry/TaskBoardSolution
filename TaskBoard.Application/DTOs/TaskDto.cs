using TaskBoard.Domain.Enums;

namespace TaskBoard.Application.DTOs
{
    public class TaskDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public TaskItemStatus Status { get; set; }
        public DateTime CreatedDate { get; set; }
        public byte[]? RowVersion { get; set; }
    }
}