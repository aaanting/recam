using Remp.Models.Enums;

namespace Remp.Service.DTOs;

public class PublicPropertyDto
{
	public int Id { get; set; }
	public string? Description { get; set; }
	public string Street { get; set; } = string.Empty;
	public string City { get; set; } = string.Empty;
	public string State { get; set; } = string.Empty;
	public int Postcode { get; set; }
	public PropertyType PropertyType { get; set; }
	public SaleCategory SaleCategory { get; set; }
	public int Bedrooms { get; set; }
	public int Bathrooms { get; set; }
	public int Garages { get; set; }
	public double FloorArea { get; set; }
	public List<string> SectionOrder { get; set; } = new();
	public List<string> HiddenSections { get; set; } = new();
	public MediaAssetDto? Cover { get; set; }
	public List<MediaAssetDto> MediaAssets { get; set; } = new();
	public List<PublicContactDto> Contacts { get; set; } = new();
}
