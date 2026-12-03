package com.fieldplus;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * FieldPlus Grid Enterprise SaaS Backend Entry Point
 * Supports both standalone JAR execution and Apache Tomcat 10.1+ WAR deployment.
 * Scans all 11 Primary Modules & 92 Feature endpoints across com.fieldplus and com.fieldpulse.fsm.
 */
@SpringBootApplication(scanBasePackages = {"com.fieldplus", "com.fieldpulse.fsm"})
public class FieldPlusApplication {

    public static void main(String[] args) {
        SpringApplication.run(FieldPlusApplication.class, args);
    }
}
