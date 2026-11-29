FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY target/classes ./classes
COPY target/dependency* ./lib/
COPY target/*.jar ./app.jar

EXPOSE 8004
ENV JAVA_OPTS="-Xms64m -Xmx256m"

ENTRYPOINT ["sh", "-c", "if [ -f app.jar ] && [ $(stat -c%s app.jar 2>/dev/null || echo 0) -gt 1000000 ]; then java $JAVA_OPTS -jar app.jar; else java $JAVA_OPTS -cp 'classes:lib/*' com.klu.bookingservice.BookingServiceApplication; fi"]
