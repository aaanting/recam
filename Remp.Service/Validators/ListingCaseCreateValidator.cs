using FluentValidation;
using Remp.Service.DTOs;

namespace Remp.Service.Validators;

public class ListingCaseCreateValidator : AbstractValidator<ListingCaseCreateDto>
{
    public ListingCaseCreateValidator()
    {
        // address
        RuleFor(x => x.Title).NotEmpty().MaximumLength(255);
        RuleFor(x => x.Street).NotEmpty();
        RuleFor(x => x.City).NotEmpty();
        RuleFor(x => x.State).NotEmpty();
        RuleFor(x => x.Postcode).GreaterThan(0);

        // property details can be 0 when the case is first created
        RuleFor(x => x.Bedrooms).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Bathrooms).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Garages).GreaterThanOrEqualTo(0);
        RuleFor(x => x.FloorArea).GreaterThanOrEqualTo(0);

        // order details
        RuleFor(x => x.ServiceStaff).MaximumLength(100);

        // end time must be later than start time (only checked when both are given)
        RuleFor(x => x.ScheduleEnd)
            .GreaterThan(x => x.ScheduleStart)
            .When(x => x.ScheduleStart != null && x.ScheduleEnd != null)
            .WithMessage("Schedule end time must be later than start time.");

        // at least one service item must be chosen
        RuleFor(x => x)
            .Must(x => x.HasPhotography || x.HasFloorPlan || x.HasVideography || x.HasVRTour)
            .WithMessage("Please choose at least one service item.");
    }
}
