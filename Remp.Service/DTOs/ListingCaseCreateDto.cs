using System;
using Remp.Models.Enums;

namespace Remp.Service.DTOs;

public class ListingCaseCreateDto
{
	public string Title { get; set; }
	public string Description { get; set; }
	public string Street { get; set; }
	public string City { get; set; }
	public string State { get; set; }
	public int Postcode { get; set; }
	public decimal Longitude { get; set; }
	public decimal Latitude { get; set; }
	public double Price { get; set; }
	public int Bedrooms { get; set; }
	public int Bathrooms { get; set; }
	public int Garages { get; set; }
	public double FloorArea { get; set; }

	public PropertyType PropertyType { get; set; }
	public SaleCategory SaleCategory { get; set; }
	public ListcaseStatus ListcaseStatus { get; set; }

	// order details
	public string? AgentId { get; set; }
	public string? ServiceStaff { get; set; }
	public DateTime? ScheduleStart { get; set; }
	public DateTime? ScheduleEnd { get; set; }

	// service items
	public bool HasPhotography { get; set; }
	public bool HasFloorPlan { get; set; }
	public bool HasVideography { get; set; }
	public bool HasVRTour { get; set; }

}
