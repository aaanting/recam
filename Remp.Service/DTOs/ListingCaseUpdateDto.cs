using Remp.Models.Enums;

namespace Remp.Service.DTOs;

public class ListingCaseUpdateDto
{
	public SaleCategory SaleCategory { get; set; }
	public PropertyType PropertyType { get; set; }
	public int Bedrooms { get; set; }
	public int Bathrooms { get; set; }
	public int Garages { get; set; }
	public double FloorArea { get; set; }
}
