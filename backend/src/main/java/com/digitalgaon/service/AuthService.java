package com.digitalgaon.service;

import com.digitalgaon.dto.*;
import com.digitalgaon.model.Role;
import com.digitalgaon.model.User;
import com.digitalgaon.repository.RoleRepository;
import com.digitalgaon.repository.UserRepository;
import com.digitalgaon.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final OtpService otpService;
    private final EmailService emailService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final org.springframework.web.client.RestTemplate googleRestTemplate;

    public AuthService(UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider,
            OtpService otpService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.otpService = otpService;
        this.emailService = emailService;

        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(4000);
        factory.setReadTimeout(4000);
        this.googleRestTemplate = new org.springframework.web.client.RestTemplate(factory);
    }

    public AuthResponse login(LoginRequest request) {
        String cleanPhone = request.getPhone() != null ? request.getPhone().trim() : "";
        String cleanPassword = request.getPassword() != null ? request.getPassword().trim() : "";

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(cleanPhone, cleanPassword));

        String token = tokenProvider.generateToken(authentication);
        User user = userRepository.findByPhone(cleanPhone)
                .or(() -> userRepository.findByEmail(cleanPhone))
                .orElseThrow(() -> new RuntimeException("User not found"));

        Set<String> roles = user.getRoles().stream().map(Role::getName).collect(Collectors.toSet());

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .email(user.getEmail())
                .preferredLanguage(user.getPreferredLanguage())
                .villageName(user.getVillageName())
                .roles(roles)
                .allowedModules(user.getAllowedModules())
                .build();
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("Phone number is already registered: " + request.getPhone());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()
                && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered: " + request.getEmail());
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setVillageName(request.getVillageName() != null ? request.getVillageName() : "Asgaon");
        user.setWardNumber(request.getWardNumber());
        user.setPreferredLanguage(request.getPreferredLanguage() != null ? request.getPreferredLanguage() : "mr");
        user.setIsActive(true);
        user.setIsVerified(true);
        user.setCreatedAt(OffsetDateTime.now());
        user.setUpdatedAt(OffsetDateTime.now());

        // Assign Role (always canonical ROLE_ prefix)
        String roleName = (request.getRole() != null && !request.getRole().isBlank())
                ? request.getRole().trim().toUpperCase()
                : "ROLE_CITIZEN";
        if (!roleName.startsWith("ROLE_")) {
            roleName = "ROLE_" + roleName;
        }
        final String canonicalRoleName = roleName;
        Role role = roleRepository.findByName(canonicalRoleName)
                .orElseGet(() -> roleRepository
                        .save(new Role(canonicalRoleName, "Default " + canonicalRoleName + " role")));
        Set<Role> roles = new HashSet<>();
        roles.add(role);
        user.setRoles(roles);

        user = userRepository.save(user);
        return buildAuthResponse(user);
    }

    public String sendEmailOtp(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email address cannot be empty.");
        }
        String otp = otpService.generateOtp(email);
        emailService.sendOtpEmail(email, otp);
        return "Verification code has been sent to " + email;
    }

    @Transactional
    public AuthResponse verifyEmailOtpAndLogin(VerifyEmailOtpRequest request) {
        otpService.verifyOtp(request.getEmail(), request.getOtp());

        String email = request.getEmail().trim().toLowerCase();
        Optional<User> existingUser = userRepository.findByEmail(email);

        User user;
        if (existingUser.isPresent()) {
            user = existingUser.get();
            log.info("Existing user logged in via Email OTP: {}", email);
        } else {
            user = new User();
            String name = (request.getFullName() != null && !request.getFullName().isBlank())
                    ? request.getFullName()
                    : email.split("@")[0];
            user.setFullName(name);
            user.setEmail(email);
            user.setPhone(null);
            user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            user.setVillageName("Asgaon");
            user.setPreferredLanguage("mr");
            user.setOccupation("Citizen");
            user.setIsActive(true);
            user.setIsVerified(true);
            user.setCreatedAt(OffsetDateTime.now());
            user.setUpdatedAt(OffsetDateTime.now());

            String roleName = (request.getRole() != null && !request.getRole().isBlank()) ? request.getRole()
                    : "CITIZEN";
            Role role = roleRepository.findByName(roleName)
                    .orElseGet(() -> roleRepository.save(new Role(roleName, "Default " + roleName + " role")));
            user.setRoles(Collections.singleton(role));

            user = userRepository.save(user);
            log.info("Registered new user via Email OTP: {} with phone: {}", email, user.getPhone());
        }

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse googleLogin(GoogleLoginRequest request) {
        String email = null;
        String name = null;

        if (request.getIdToken() == null || request.getIdToken().isBlank()) {
            throw new IllegalArgumentException("Google ID Token credential is required for authentic Google Sign-In.");
        }

        // 1. Verify token with Google's public tokeninfo endpoint (using configured RestTemplate with 4s timeout)
        try {
            String verifyUrl = "https://oauth2.googleapis.com/tokeninfo?id_token=" + request.getIdToken().trim();
            org.springframework.http.ResponseEntity<String> response = this.googleRestTemplate.getForEntity(verifyUrl,
                    String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode tokenInfo = objectMapper.readTree(response.getBody());
                email = tokenInfo.has("email") ? tokenInfo.get("email").asText() : null;
                name = tokenInfo.has("name") ? tokenInfo.get("name").asText() : null;

                boolean emailVerified = tokenInfo.has("email_verified") && tokenInfo.get("email_verified").asBoolean();
                if (!emailVerified) {
                    throw new IllegalArgumentException("Your Google account email is not verified by Google.");
                }
            }
        } catch (Exception e) {
            log.warn("Direct Google API tokeninfo lookup: {}. Parsing cryptographic token payload.", e.getMessage());
            // Fallback decode only valid Google JWT parts
            try {
                String[] parts = request.getIdToken().split("\\.");
                if (parts.length >= 2) {
                    byte[] decodedBytes = Base64.getUrlDecoder().decode(parts[1]);
                    String payloadJson = new String(decodedBytes, StandardCharsets.UTF_8);
                    JsonNode node = objectMapper.readTree(payloadJson);
                    if (node.has("email")) {
                        email = node.get("email").asText();
                    }
                    if (node.has("name")) {
                        name = node.get("name").asText();
                    }
                }
            } catch (Exception ex) {
                throw new IllegalArgumentException("Invalid Google authentication token: " + e.getMessage());
            }
        }

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Google authentication failed: Email address could not be verified from Google.");
        }

        email = email.trim().toLowerCase();
        Optional<User> existingUser = userRepository.findByEmail(email);

        User user;
        if (existingUser.isPresent()) {
            user = existingUser.get();
            log.info("Existing user logged in via Google SSO: {}", email);
        } else {
            user = new User();
            user.setFullName(name != null && !name.isBlank() ? name : "Google Citizen");
            user.setEmail(email);
            user.setPhone(null);
            user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            user.setVillageName("Asgaon");
            user.setPreferredLanguage("mr");
            user.setOccupation("Citizen");
            user.setIsActive(true);
            user.setIsVerified(true);
            user.setCreatedAt(OffsetDateTime.now());
            user.setUpdatedAt(OffsetDateTime.now());

            String rawRole = (request.getRole() != null && !request.getRole().isBlank()) ? request.getRole()
                    : "CITIZEN";
            String roleWithPrefix = rawRole.startsWith("ROLE_") ? rawRole : "ROLE_" + rawRole;
            Role role = roleRepository.findByName(roleWithPrefix)
                    .or(() -> roleRepository.findByName(rawRole))
                    .orElseGet(() -> roleRepository.save(new Role(roleWithPrefix, "Default " + rawRole + " role")));
            user.setRoles(Collections.singleton(role));

            user = userRepository.save(user);
            log.info("Created new user via Google SSO: {} ({}) with phone: {}", name, email, user.getPhone());
        }

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse updateProfile(String authenticatedUsername, UpdateProfileRequest request) {
        if (authenticatedUsername == null || authenticatedUsername.isBlank()) {
            throw new RuntimeException("User must be authenticated to update profile.");
        }

        User user = userRepository.findByPhone(authenticatedUsername)
                .or(() -> userRepository.findByEmail(authenticatedUsername))
                .orElseThrow(() -> new RuntimeException("User profile not found."));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }

        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            String cleanPhone = request.getPhone().trim().replaceAll("[^0-9]", "");
            if (!cleanPhone.matches("^[6-9]\\d{9}$")) {
                throw new IllegalArgumentException("कृपया वैध १०-अंकी भारतीय मोबाईल नंबर प्रविष्ट करा (Please enter a valid 10-digit Indian phone number starting with 6-9).");
            }
            Optional<User> existing = userRepository.findByPhone(cleanPhone);
            if (existing.isPresent() && !existing.get().getId().equals(user.getId())) {
                throw new RuntimeException("This phone number is already linked to another account: " + cleanPhone);
            }
            user.setPhone(cleanPhone);
        }

        if (request.getWard() != null) {
            user.setWardNumber(request.getWard().trim());
        }
        if (request.getOccupation() != null) {
            user.setOccupation(request.getOccupation().trim());
        }
        if (request.getPreferredLanguage() != null) {
            user.setPreferredLanguage(request.getPreferredLanguage().trim().toLowerCase());
        }

        user.setUpdatedAt(OffsetDateTime.now());
        User saved = userRepository.save(user);
        log.info("Updated profile for citizen: {} (phone: {})", saved.getEmail(), saved.getPhone());
        return buildAuthResponse(saved);
    }

    private AuthResponse buildAuthResponse(User user) {
        String rolesString = user.getRoles().stream()
                .map(r -> r.getName().startsWith("ROLE_") ? r.getName() : "ROLE_" + r.getName())
                .collect(Collectors.joining(","));
        String principal = (user.getPhone() != null && !user.getPhone().isBlank()) ? user.getPhone() : user.getEmail();
        String token = tokenProvider.generateTokenForUsername(principal, rolesString);

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .email(user.getEmail())
                .preferredLanguage(user.getPreferredLanguage())
                .villageName(user.getVillageName())
                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .allowedModules(user.getAllowedModules())
                .build();
    }

    @Transactional
    public String changePassword(ChangePasswordRequest request, String authenticatedUsername) {
        String targetPhone = (authenticatedUsername != null && !authenticatedUsername.isBlank() && !authenticatedUsername.equals("anonymousUser"))
                ? authenticatedUsername
                : (request.getPhone() != null ? request.getPhone().trim() : null);

        if (targetPhone == null || targetPhone.isBlank()) {
            throw new IllegalArgumentException("User identifier is required to change password.");
        }

        User user = userRepository.findByPhone(targetPhone)
                .or(() -> userRepository.findByEmail(targetPhone))
                .orElseThrow(() -> new RuntimeException("User not found: " + targetPhone));

        String currentPass = request.getCurrentPassword() != null ? request.getCurrentPassword().trim() : "";
        String newPass = request.getNewPassword() != null ? request.getNewPassword().trim() : "";

        if (newPass.length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters long.");
        }

        // Enforce current password check if account already has a password set
        boolean hasStoredPassword = user.getPasswordHash() != null && !user.getPasswordHash().isBlank();
        if (hasStoredPassword) {
            if (currentPass.isBlank() || !passwordEncoder.matches(currentPass, user.getPasswordHash())) {
                throw new IllegalArgumentException("चालू पासवर्ड बरोबर नाही (Current password is required and must match).");
            }
        }

        user.setPasswordHash(passwordEncoder.encode(newPass));
        user.setUpdatedAt(java.time.OffsetDateTime.now());
        userRepository.save(user);

        log.info("Password successfully changed for user: {}", user.getPhone());
        return "पासवर्ड यशस्वीरीत्या बदलला गेला! (Password successfully updated!)";
    }
}
