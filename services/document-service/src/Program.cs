using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using DocumentService.Repositories;
using DocumentService.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IDocumentRepository, DocumentRepository>();
builder.Services.AddScoped<IStorageProvider, SupabaseStorageProvider>();
builder.Services.AddScoped<IDocumentService, DocumentServiceImpl>();

builder.Services.AddAuthentication("Bearer")
    .AddJwtBearer("Bearer", opts =>
    {
        opts.Authority = builder.Configuration["Supabase:Url"];
        opts.Audience = "authenticated";
    });
builder.Services.AddAuthorization();
builder.Services.AddHealthChecks();

var app = builder.Build();
app.UseSwagger(); app.UseSwaggerUI();
app.UseAuthentication(); app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");
app.Run();
