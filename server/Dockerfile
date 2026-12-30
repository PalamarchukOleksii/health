FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY src/HealthApi .
RUN dotnet publish --use-current-runtime --self-contained false -o /app && dotnet nuget locals all --clear

FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "HealthApi.dll"]
