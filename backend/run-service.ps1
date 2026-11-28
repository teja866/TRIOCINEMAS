param(
    [string]$Service = "user-service"
)

$baseDir = "c:\Users\Teja\Desktop\SOAPROJECT\backend\$Service"
Set-Location $baseDir

$cp = Get-Content "cp.txt"
$mainClass = switch ($Service) {
    "user-service" { "com.klu.userservice.UserServiceApplication" }
    "api-gateway" { "com.klu.apigateway.ApiGatewayApplication" }
    "eureka-server" { "com.klu.eurekaserver.EurekaServerApplication" }
    "movie-service" { "com.klu.movieservice.MovieServiceApplication" }
    "theater-service" { "com.klu.theaterservice.TheaterServiceApplication" }
    "booking-service" { "com.klu.bookingservice.BookingServiceApplication" }
    default { throw "Unknown service $Service" }
}

$fullCp = "target\classes;" + $cp
& java -cp $fullCp $mainClass
