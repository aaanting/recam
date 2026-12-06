using FluentValidation;
using Remp.Service.DTOs;

namespace Remp.Service.Validators;

public class ListingCaseUpdateValidator : AbstractValidator<ListingCaseUpdateDto>
{
    public ListingCaseUpdateValidator()
    {
        RuleFor(x => x.SaleCategory).IsInEnum();
        RuleFor(x => x.PropertyType).IsInEnum();
        RuleFor(x => x.Bedrooms).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Bathrooms).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Garages).GreaterThanOrEqualTo(0);
        RuleFor(x => x.FloorArea).GreaterThanOrEqualTo(0);
    }
}
