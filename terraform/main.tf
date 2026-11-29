# ==============================================================================
# TRIO CINEMAS - TERRAFORM DOCKER BACKEND DEPLOYMENT
# ==============================================================================

# 1. NETWORK
resource "docker_network" "backend_network" {
  name   = "${var.project_name}-backend-network"
  driver = "bridge"
}

# 2. VOLUMES
resource "docker_volume" "postgres_data" {
  name = "${var.project_name}-postgres-data"
}

# 3. POSTGRES DATABASE
resource "docker_image" "postgres" {
  name         = "postgres:16-alpine"
  keep_locally = true
}

resource "docker_container" "postgres" {
  name  = "${var.project_name}-postgres"
  image = docker_image.postgres.image_id

  env = [
    "POSTGRES_USER=${var.postgres_user}",
    "POSTGRES_PASSWORD=${var.postgres_password}",
    "POSTGRES_DB=${var.postgres_db}"
  ]

  ports {
    internal = 5432
    external = var.postgres_port
  }

  volumes {
    volume_name    = docker_volume.postgres_data.name
    container_path = "/var/lib/postgresql/data"
  }

  volumes {
    host_path      = abspath("${path.module}/../infrastructure/database/01-init-databases.sh")
    container_path = "/docker-entrypoint-initdb.d/01-init-databases.sh"
  }

  volumes {
    host_path      = abspath("${path.module}/../infrastructure/database/init.sql")
    container_path = "/docker-entrypoint-initdb.d/02-init.sql"
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  restart = "unless-stopped"
}

# 4. MICROSERVICE IMAGES (Pre-built with Docker BuildKit)
resource "docker_image" "eureka_server" {
  name         = "trio/eureka-server:latest"
  keep_locally = true
}

resource "docker_image" "api_gateway" {
  name         = "trio/api-gateway:latest"
  keep_locally = true
}

resource "docker_image" "user_service" {
  name         = "trio/user-service:latest"
  keep_locally = true
}

resource "docker_image" "movie_service" {
  name         = "trio/movie-service:latest"
  keep_locally = true
}

resource "docker_image" "theater_service" {
  name         = "trio/theater-service:latest"
  keep_locally = true
}

resource "docker_image" "booking_service" {
  name         = "trio/booking-service:latest"
  keep_locally = true
}

# 5. EUREKA SERVER CONTAINER
resource "docker_container" "eureka_server" {
  name  = "${var.project_name}-eureka"
  image = docker_image.eureka_server.image_id

  ports {
    internal = 8761
    external = var.eureka_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  restart = "unless-stopped"
}

# 6. USER SERVICE CONTAINER
resource "docker_container" "user_service" {
  name  = "${var.project_name}-user-service"
  image = docker_image.user_service.image_id

  env = [
    "SPRING_DATASOURCE_URL=jdbc:postgresql://${var.project_name}-postgres:5432/cinepass_user_db",
    "SPRING_DATASOURCE_USERNAME=${var.postgres_user}",
    "SPRING_DATASOURCE_PASSWORD=${var.postgres_password}",
    "EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://${var.project_name}-eureka:8761/eureka/"
  ]

  ports {
    internal = 8001
    external = var.user_service_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  depends_on = [
    docker_container.postgres,
    docker_container.eureka_server
  ]

  restart = "unless-stopped"
}

# 7. MOVIE SERVICE CONTAINER
resource "docker_container" "movie_service" {
  name  = "${var.project_name}-movie-service"
  image = docker_image.movie_service.image_id

  env = [
    "SPRING_DATASOURCE_URL=jdbc:postgresql://${var.project_name}-postgres:5432/cinepass_movie_db",
    "SPRING_DATASOURCE_USERNAME=${var.postgres_user}",
    "SPRING_DATASOURCE_PASSWORD=${var.postgres_password}",
    "EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://${var.project_name}-eureka:8761/eureka/"
  ]

  ports {
    internal = 8002
    external = var.movie_service_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  depends_on = [
    docker_container.postgres,
    docker_container.eureka_server
  ]

  restart = "unless-stopped"
}

# 8. THEATER SERVICE CONTAINER
resource "docker_container" "theater_service" {
  name  = "${var.project_name}-theater-service"
  image = docker_image.theater_service.image_id

  env = [
    "SPRING_DATASOURCE_URL=jdbc:postgresql://${var.project_name}-postgres:5432/cinepass_theater_db",
    "SPRING_DATASOURCE_USERNAME=${var.postgres_user}",
    "SPRING_DATASOURCE_PASSWORD=${var.postgres_password}",
    "EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://${var.project_name}-eureka:8761/eureka/"
  ]

  ports {
    internal = 8003
    external = var.theater_service_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  depends_on = [
    docker_container.postgres,
    docker_container.eureka_server
  ]

  restart = "unless-stopped"
}

# 9. BOOKING SERVICE CONTAINER
resource "docker_container" "booking_service" {
  name  = "${var.project_name}-booking-service"
  image = docker_image.booking_service.image_id

  env = [
    "SPRING_DATASOURCE_URL=jdbc:postgresql://${var.project_name}-postgres:5432/cinepass_booking_db",
    "SPRING_DATASOURCE_USERNAME=${var.postgres_user}",
    "SPRING_DATASOURCE_PASSWORD=${var.postgres_password}",
    "EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://${var.project_name}-eureka:8761/eureka/"
  ]

  ports {
    internal = 8004
    external = var.booking_service_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  depends_on = [
    docker_container.postgres,
    docker_container.eureka_server
  ]

  restart = "unless-stopped"
}

# 10. API GATEWAY CONTAINER
resource "docker_container" "api_gateway" {
  name  = "${var.project_name}-api-gateway"
  image = docker_image.api_gateway.image_id

  env = [
    "USER_SERVICE_URL=http://${var.project_name}-user-service:8001",
    "MOVIE_SERVICE_URL=http://${var.project_name}-movie-service:8002",
    "THEATER_SERVICE_URL=http://${var.project_name}-theater-service:8003",
    "BOOKING_SERVICE_URL=http://${var.project_name}-booking-service:8004",
    "EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://${var.project_name}-eureka:8761/eureka/"
  ]

  ports {
    internal = 8000
    external = var.gateway_port
  }

  networks_advanced {
    name = docker_network.backend_network.name
  }

  depends_on = [
    docker_container.user_service,
    docker_container.movie_service,
    docker_container.theater_service,
    docker_container.booking_service
  ]

  restart = "unless-stopped"
}
