package com.example.customer.config;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.context.annotation.Bean;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.core.convert.converter.Converter;

@Configuration
public class SecurityConfig {
  @Bean
  @ConditionalOnProperty(prefix="app", name="securityDisabled", havingValue="true")
  SecurityFilterChain insecure(HttpSecurity http) throws Exception {
    http.csrf(csrf->csrf.disable()).authorizeHttpRequests(a->a.anyRequest().permitAll());
    return http.build();
  }
  @Bean
  @ConditionalOnProperty(prefix = "app", name = "securityDisabled", havingValue = "false", matchIfMissing = true)
  SecurityFilterChain secure(HttpSecurity http) throws Exception {
    http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(a -> a
                    .requestMatchers("/actuator/**").permitAll()
                    .requestMatchers("/api/products/**", "/api/customers/**", "/api/orders/**").hasAnyRole("ADMIN","CUSTOMER")
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .anyRequest().authenticated()
            )
            .oauth2ResourceServer(o -> o
                    .jwt(j -> j.jwtAuthenticationConverter(jwtAuthConverter())) // <-- подключили конвертер
            );
    return http.build();
  }
  @Bean
  Converter<Jwt, ? extends AbstractAuthenticationToken> jwtAuthConverter() {
    JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthorityPrefix(""); // важное: не добавляем "SCOPE_"
    roles.setAuthoritiesClaimName("realm_access.roles"); // берём роли Keycloak

    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(roles);
    return converter;
  }


}
