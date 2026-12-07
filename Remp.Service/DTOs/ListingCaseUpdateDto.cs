using Remp.Models.Enums;

namespace Remp.Service.DTOs;

public class ListingCaseUpdateDto
{
	public string Street { get; set; }
	public string City { get; set; }
	public string State { get; set; }
	public int Postcode { get; set; }
	public SaleCategory SaleCategory { get; set; }
	public PropertyType PropertyType { get; set; }
	public int Bedrooms { get; set; }
	public int Bathrooms { get; set; }
	public int Garages { get; set; }
	public double FloorArea { get; set; }
}
