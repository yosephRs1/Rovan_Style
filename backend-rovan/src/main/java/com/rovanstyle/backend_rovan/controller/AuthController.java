package com.rovanstyle.backend_rovan.controller;

import com.rovanstyle.backend_rovan.model.User;
import com.rovanstyle.backend_rovan.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

   private Map<String, Object> safeUser(User u) {
        Map<String, Object> map = new java.util.LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("email", u.getEmail() != null ? u.getEmail() : "");
        map.put("viaGmail", u.isViaGmail());
        map.put("role", u.getRole() != null ? u.getRole() : "cliente");
        map.put("name", u.getName() != null ? u.getName() : "");
        map.put("last", u.getLastName() != null ? u.getLastName() : "");
        map.put("birth", u.getBirthDate() != null ? u.getBirthDate().toString() : "");
        map.put("phone", u.getPhone() != null ? u.getPhone() : "");
        map.put("city", u.getCity() != null ? u.getCity() : "");
        map.put("promo", u.isPromo());
        return map;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String name = String.valueOf(body.getOrDefault("name", "")).trim();
        String last = String.valueOf(body.getOrDefault("last", "")).trim();
        String password = String.valueOf(body.getOrDefault("password", ""));
        boolean viaGmail = Boolean.TRUE.equals(body.get("viaGmail"));

        if (email.isEmpty() || name.isEmpty() || last.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Completa correo, nombre y apellido."));
        }
        if (!viaGmail && password.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("error", "La contraseña debe tener al menos 8 caracteres."));
        }
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "Ya existe una cuenta con este correo."));
        }

        User user = new User();
        user.setEmail(email);
        user.setName(name);
        user.setLastName(last);
        user.setViaGmail(viaGmail);
        user.setRole("cliente");

        String rawSecret = viaGmail ? ("gmail:" + email + ":" + System.currentTimeMillis()) : password;
        user.setPasswordHash(passwordEncoder.encode(rawSecret));

        Object birthObj = body.get("birth");
        if (birthObj != null && !String.valueOf(birthObj).isBlank()) {
            try {
                user.setBirthDate(LocalDate.parse(String.valueOf(birthObj).trim()));
            } catch (Exception ignored) {}
        }

        Object phoneObj = body.get("phone");
        if (phoneObj != null) user.setPhone(String.valueOf(phoneObj).trim());

        Object cityObj = body.get("city");
        if (cityObj != null) user.setCity(String.valueOf(cityObj).trim());

        Object promoObj = body.get("promo");
        if (promoObj instanceof Boolean b) user.setPromo(b);

        User saved = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("user", safeUser(saved)));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body) {
        String email = String.valueOf(body.getOrDefault("email", "")).trim().toLowerCase();
        String password = String.valueOf(body.getOrDefault("password", ""));
        boolean viaGmail = Boolean.TRUE.equals(body.get("viaGmail"));

        Optional<User> opt = userRepository.findByEmail(email);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "No encontramos una cuenta con este correo."));
        }

        User user = opt.get();
        if (viaGmail) {
            if (!user.isViaGmail()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Esta cuenta usa correo y contraseña."));
            }
        } else {
            if (user.isViaGmail()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Esta cuenta se creó con Gmail."));
            }
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Contraseña incorrecta."));
            }
        }

        return ResponseEntity.ok(Map.of("user", safeUser(user)));
    }
}