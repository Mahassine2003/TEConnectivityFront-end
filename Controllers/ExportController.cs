using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OfficeOpenXml; // besoin du package EPPlus
using System.IO;
using TEConnectivity.IT.Data;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("/planning/export")]
public class ExportController : ControllerBase
{
    private readonly AppDbContext _context;

    public ExportController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public IActionResult ExportPlanningToExcel([FromQuery] DateTime date, [FromQuery] string mode = "daily")
    {
        var plannings = _context.Plannings
            .Include(p => p.Plant)
            .Include(p => p.Assignments).ThenInclude(a => a.User)
            .Include(p => p.Assignments).ThenInclude(a => a.Shift)
            .Where(p => mode == "daily" ? p.Date.Date == date.Date : p.Date >= date && p.Date <= date.AddDays(6))
            .ToList();

        using var package = new ExcelPackage();
        var ws = package.Workbook.Worksheets.Add("Planning");

        ws.Cells[1, 1].Value = "Date";
        ws.Cells[1, 2].Value = "Plant";
        ws.Cells[1, 3].Value = "Technicien";
        ws.Cells[1, 4].Value = "Shift";
        ws.Cells[1, 5].Value = "Commentaire";

        int row = 2;
        foreach (var plan in plannings)
        {
            foreach (var assign in plan.Assignments)
            {
                ws.Cells[row, 1].Value = plan.Date.ToShortDateString();
                ws.Cells[row, 2].Value = plan.Plant.Code;
                ws.Cells[row, 3].Value = assign.User.FirstName + " " + assign.User.LastName;
                ws.Cells[row, 4].Value = assign.Shift.Name;
                ws.Cells[row, 5].Value = assign.Comment;
                row++;
            }
        }

        var stream = new MemoryStream(package.GetAsByteArray());
        return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "planning.xlsx");
    }
}