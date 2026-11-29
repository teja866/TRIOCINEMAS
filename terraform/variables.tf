variable "project_name" {
  description = "Project name prefix for containers and networks"
  type        = string
  default     = "trio"
}

variable "postgres_user" {
  description = "PostgreSQL superuser username"
  type        = string
  default     = "postgres"
}

variable "postgres_password" {
  description = "PostgreSQL superuser password"
  type        = string
  default     = "Kl-2401110"
}

variable "postgres_db" {
  description = "Default database initialized by PostgreSQL"
  type        = string
  default     = "triocinemas"
}

variable "postgres_port" {
  description = "Host port exposed for PostgreSQL"
  type        = number
  default     = 5433
}

variable "gateway_port" {
  description = "Host port exposed for API Gateway"
  type        = number
  default     = 8000
}

variable "eureka_port" {
  description = "Host port exposed for Eureka Server"
  type        = number
  default     = 8761
}

variable "user_service_port" {
  description = "Host port exposed for User Service"
  type        = number
  default     = 8001
}

variable "movie_service_port" {
  description = "Host port exposed for Movie Service"
  type        = number
  default     = 8002
}

variable "theater_service_port" {
  description = "Host port exposed for Theater Service"
  type        = number
  default     = 8003
}

variable "booking_service_port" {
  description = "Host port exposed for Booking Service"
  type        = number
  default     = 8004
}
