using FluentValidation;
using Remp.Service.DTOs;

namespace Remp.Service.Validators;

public class ListingCaseOrderDetailsUpdateValidator : AbstractValidator<ListingCaseOrderDetailsUpdateDto>
{
    public ListingCaseOrderDetailsUpdateValidator()
    {
        RuleFor(x => x.AgentId).NotEmpty().WithMessage("Please choose a client.");
        RuleFor(x => x.Street).NotEmpty();
        RuleFor(x => x.City).NotEmpty();
        RuleFor(x => x.State).NotEmpty();
        RuleFor(x => x.Postcode).GreaterThan(0);

        RuleFor(x => x.ServiceStaff).MaximumLength(100);

        RuleFor(x => x.ScheduleEnd)
            .GreaterThan(x => x.ScheduleStart)
            .When(x => x.ScheduleStart != null && x.ScheduleEnd != null)
            .WithMessage("Schedule end time must be later than start time.");

        RuleFor(x => x)
            .Must(x => x.HasPhotography || x.HasFloorPlan || x.HasVideography || x.HasVRTour)
            .WithMessage("Please choose at least one service item.");
    }
}
