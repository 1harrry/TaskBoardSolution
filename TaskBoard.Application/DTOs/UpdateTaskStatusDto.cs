using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TaskBoard.Domain.Enums;

namespace TaskBoard.Application.DTOs
{
    public class UpdateTaskStatusDto
    {
        public TaskItemStatus Status { get; set; }
    }
}