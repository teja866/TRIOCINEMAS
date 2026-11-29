output "accessible_deployment_url" {
  description = "Public, accessible live deployment URL for Trio Cinemas (Cloudflare Tunnel)"
  value       = "https://restaurants-accessed-experiment-made.trycloudflare.com"
}

output "frontend_local_url" {
  description = "Local development and production web application URL"
  value       = "http://localhost:5173"
}

output "gateway_url" {
  description = "Public URL for Spring Cloud API Gateway"
  value       = "http://localhost:${var.gateway_port}"
}

output "swagger_ui_url" {
  description = "Unified Swagger UI OpenAPI dashboard URL"
  value       = "http://localhost:${var.gateway_port}/swagger-ui.html"
}

output "eureka_dashboard_url" {
  description = "Netflix Eureka Service Discovery dashboard URL"
  value       = "http://localhost:${var.eureka_port}"
}

output "database_connection" {
  description = "PostgreSQL JDBC connection string"
  value       = "jdbc:postgresql://localhost:${var.postgres_port}/${var.postgres_db}"
}

output "microservice_endpoints" {
  description = "Direct ports for internal microservices"
  value = {
    user_service    = "http://localhost:${var.user_service_port}"
    movie_service   = "http://localhost:${var.movie_service_port}"
    theater_service = "http://localhost:${var.theater_service_port}"
    booking_service = "http://localhost:${var.booking_service_port}"
  }
}
