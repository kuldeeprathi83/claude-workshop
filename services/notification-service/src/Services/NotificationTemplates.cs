namespace NotificationService.Services;

public static class NotificationTemplates
{
    private static readonly Dictionary<string, string> _templates = new()
    {
        ["permit.submitted.email.subject"] = "Building Permit Application Received — {PermitNumber}",
        ["permit.submitted.email.body"] =
            "Dear {ApplicantName},\n\n" +
            "Your building permit application has been received successfully.\n\n" +
            "Permit Number: {PermitNumber}\n" +
            "Property Address: {PropertyAddress}\n" +
            "Date of Submission: {SubmittedDate}\n\n" +
            "You will be notified of the review outcome via this registered contact.\n\n" +
            "Regards,\n{DepartmentName}\n{StateName} Government",

        ["permit.approved.email.body"] =
            "Dear {ApplicantName},\n\n" +
            "We are pleased to inform you that your building permit application {PermitNumber} " +
            "has been APPROVED.\n\n" +
            "You may proceed with construction as per approved plans. " +
            "Please retain this permit for inspection purposes.\n\n" +
            "Regards,\n{DepartmentName}\n{StateName} Government",

        ["permit.rejected.email.body"] =
            "Dear {ApplicantName},\n\n" +
            "Your building permit application {PermitNumber} has been REJECTED.\n\n" +
            "Reason: {Remarks}\n\n" +
            "You may submit a fresh application after addressing the above observations.\n\n" +
            "Regards,\n{DepartmentName}\n{StateName} Government",

        ["permit.submitted.sms"] =
            "Permit {PermitNumber} received. Track status on the {StateName} Building Permit Portal.",

        ["permit.approved.sms"] =
            "Permit {PermitNumber} APPROVED. Congratulations! Contact {DepartmentName} for next steps.",

        ["permit.rejected.sms"] =
            "Permit {PermitNumber} REJECTED. Login to portal for details. {DepartmentName}.",
    };

    public static string Render(string key, Dictionary<string, string> variables)
    {
        if (!_templates.TryGetValue(key, out var template))
            throw new KeyNotFoundException($"Template '{key}' not found.");

        foreach (var (k, v) in variables)
            template = template.Replace($"{{{k}}}", v);

        return template;
    }
}
