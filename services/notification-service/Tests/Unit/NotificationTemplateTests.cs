using NotificationService.Services;
using Xunit;

namespace NotificationService.Tests.Unit;

public class NotificationTemplateTests
{
    [Fact]
    public void Render_SubmittedEmail_ContainsPermitNumber()
    {
        var vars = new Dictionary<string, string>
        {
            ["PermitNumber"] = "MH-BP-20240601-00001",
            ["ApplicantName"] = "Priya Nair",
            ["PropertyAddress"] = "Plot 12, Andheri West, Mumbai",
            ["SubmittedDate"] = "01-Jun-2024",
            ["DepartmentName"] = "Municipal Corporation",
            ["StateName"] = "Maharashtra",
        };

        var body = NotificationTemplates.Render("permit.submitted.email.body", vars);

        Assert.Contains("MH-BP-20240601-00001", body);
        Assert.Contains("Priya Nair", body);
        Assert.Contains("Maharashtra Government", body);
    }

    [Fact]
    public void Render_UnknownKey_ThrowsKeyNotFoundException()
    {
        Assert.Throws<KeyNotFoundException>(() =>
            NotificationTemplates.Render("nonexistent.key", new Dictionary<string, string>()));
    }

    [Theory]
    [InlineData("permit.submitted.sms")]
    [InlineData("permit.approved.sms")]
    [InlineData("permit.rejected.sms")]
    public void Render_AllSmsTemplates_DoNotThrow(string key)
    {
        var vars = new Dictionary<string, string>
        {
            ["PermitNumber"] = "KA-BP-20240601-00002",
            ["StateName"] = "Karnataka",
            ["DepartmentName"] = "BBMP",
        };
        var result = NotificationTemplates.Render(key, vars);
        Assert.NotEmpty(result);
    }
}
