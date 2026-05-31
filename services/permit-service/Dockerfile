FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["src/PermitService.csproj", "src/"]
RUN dotnet restore "src/PermitService.csproj"
COPY . .
WORKDIR "/src/src"
RUN dotnet build "PermitService.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "PermitService.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENV ASPNETCORE_URLS=http://+:8081
ENTRYPOINT ["dotnet", "PermitService.dll"]
