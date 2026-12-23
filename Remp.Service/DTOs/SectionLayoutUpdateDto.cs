namespace Remp.Service.DTOs;

public class SectionLayoutUpdateDto
{
	public List<string> SectionOrder { get; set; } = new();
	public List<string> HiddenSections { get; set; } = new();
}
