package com.fieldplus;

import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

/**
 * Enables deploying FieldPlus Grid Backend as fieldplus-api.war inside
 * external Apache Tomcat 10.1+ (Jakarta EE 10 / Servlet 6.0).
 */
public class ServletInitializer extends SpringBootServletInitializer {

    @Override
    protected SpringApplicationBuilder configure(SpringApplicationBuilder application) {
        return application.sources(FieldPlusApplication.class);
    }
}
