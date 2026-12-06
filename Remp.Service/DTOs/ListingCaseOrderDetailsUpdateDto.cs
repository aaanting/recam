using System;

namespace Remp.Service.DTOs;

public class ListingCaseOrderDetailsUpdateDto
{
	public string AgentId { get; set; }
	public string Street { get; set; }
	public string City { get; set; }
	public string State { get; set; }
	public int Postcode { get; set; }
	public string? ServiceStaff { get; set; }
	public DateTime? ScheduleStart { get; set; }
	public DateTime? ScheduleEnd { get; set; }
	public bool HasPhotography { get; set; }
	public bool HasFloorPlan { get; set; }
	public bool HasVideography { get; set; }
	public bool HasVRTour { get; set; }
}
