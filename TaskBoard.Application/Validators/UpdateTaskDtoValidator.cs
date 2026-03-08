using FluentValidation;
using TaskBoard.Application.DTOs;

namespace TaskBoard.Application.Validators
{
    public class UpdateTaskDtoValidator : AbstractValidator<UpdateTaskDto>
    {
        public UpdateTaskDtoValidator()
        {
            RuleFor(x => x.Title)
                .MaximumLength(100).WithMessage("Title cannot exceed 100 characters");

            RuleFor(x => x.Description)
                .MaximumLength(500).WithMessage("Description cannot exceed 500 characters");

            RuleFor(x => x.Status)
                .Must(s => string.IsNullOrEmpty(s) ||
                           new[] { "Todo", "InProgress", "Done" }.Contains(s))
                .WithMessage("Status must be Todo, InProgress, or Done");
        }
    }
}