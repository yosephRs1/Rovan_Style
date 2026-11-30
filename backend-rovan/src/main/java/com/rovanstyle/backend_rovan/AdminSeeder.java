package com.rovanstyle.backend_rovan;

import com.rovanstyle.backend_rovan.model.User;
import com.rovanstyle.backend_rovan.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminSeeder {

    @Bean
    CommandLineRunner initAdminUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            createMinimalAdminIfMissing(
                userRepository,
                passwordEncoder,
                "admin1@rovanstyle.com",
                "admin1"
            );

            createMinimalAdminIfMissing(
                userRepository,
                passwordEncoder,
                "admin2@rovanstyle.com",
                "admin2"
            );
        };
    }

    private void createMinimalAdminIfMissing(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            String email,
            String rawPassword
    ) {
        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            return;
        }

        User admin = new User();
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setViaGmail(false);
        admin.setRole("admin");
        admin.setPromo(false);
        userRepository.save(admin);
    }
}