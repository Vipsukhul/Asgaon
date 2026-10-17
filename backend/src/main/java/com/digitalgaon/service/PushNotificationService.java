package com.digitalgaon.service;

import com.digitalgaon.dto.PushSubscriberDto;
import com.digitalgaon.model.PushSubscription;
import com.digitalgaon.model.User;
import com.digitalgaon.repository.PushSubscriptionRepository;
import nl.martijndwars.webpush.Encoding;
import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;
import nl.martijndwars.webpush.Utils;
import org.apache.http.Header;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.util.EntityUtils;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.PostConstruct;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.Security;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;

@Service
public class PushNotificationService {

    private static final Logger log = LoggerFactory.getLogger(PushNotificationService.class);

    private final PushSubscriptionRepository subscriptionRepository;
    private final com.digitalgaon.repository.UserRepository userRepository;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${vapid.public-key:}")
    private String configuredPublicKey;

    @Value("${vapid.private-key:}")
    private String configuredPrivateKey;

    @Value("${vapid.subject:mailto:admin@asgaon.digitalgaon.in}")
    private String subject;

    private String activePublicKey;
    private String activePrivateKey;
    private PushService pushService;

    public PushNotificationService(PushSubscriptionRepository subscriptionRepository,
                                   com.digitalgaon.repository.UserRepository userRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
    }

    @PostConstruct
    public void init() {
        if (Security.getProvider(BouncyCastleProvider.PROVIDER_NAME) == null) {
            Security.addProvider(new BouncyCastleProvider());
        }

        try {
            if (configuredPublicKey != null && !configuredPublicKey.isBlank() &&
                configuredPrivateKey != null && !configuredPrivateKey.isBlank()) {
                this.activePublicKey = configuredPublicKey.trim();
                this.activePrivateKey = configuredPrivateKey.trim();
                log.info("VAPID Keys loaded from configuration.");
            } else {
                java.io.File keyFile = new java.io.File(".vapid_keys");
                if (keyFile.exists()) {
                    java.util.Properties props = new java.util.Properties();
                    try (java.io.FileInputStream fis = new java.io.FileInputStream(keyFile)) {
                        props.load(fis);
                        this.activePublicKey = props.getProperty("publicKey");
                        this.activePrivateKey = props.getProperty("privateKey");
                        log.info("Loaded persistent VAPID keypair from .vapid_keys file.");
                    } catch (Exception ex) {
                        log.warn("Failed reading .vapid_keys, regenerating: {}", ex.getMessage());
                    }
                }

                if (this.activePublicKey == null || this.activePrivateKey == null) {
                    java.security.KeyPairGenerator kpg = java.security.KeyPairGenerator.getInstance("ECDSA", BouncyCastleProvider.PROVIDER_NAME);
                    org.bouncycastle.jce.spec.ECParameterSpec ecSpec = org.bouncycastle.jce.ECNamedCurveTable.getParameterSpec("prime256v1");
                    kpg.initialize(ecSpec);
                    KeyPair keyPair = kpg.generateKeyPair();
                    byte[] pubBytes = Utils.encode((org.bouncycastle.jce.interfaces.ECPublicKey) keyPair.getPublic());
                    byte[] privBytes = Utils.encode((org.bouncycastle.jce.interfaces.ECPrivateKey) keyPair.getPrivate());
                    this.activePublicKey = Base64.getUrlEncoder().withoutPadding().encodeToString(pubBytes);
                    this.activePrivateKey = Base64.getUrlEncoder().withoutPadding().encodeToString(privBytes);

                    try (java.io.FileOutputStream fos = new java.io.FileOutputStream(keyFile)) {
                        java.util.Properties props = new java.util.Properties();
                        props.setProperty("publicKey", this.activePublicKey);
                        props.setProperty("privateKey", this.activePrivateKey);
                        props.store(fos, "Persistent DigitalGaon Asgaon VAPID Keys");
                        log.info("Saved generated VAPID keypair to .vapid_keys file.");
                    } catch (Exception ex) {
                        log.warn("Could not write .vapid_keys file: {}", ex.getMessage());
                    }
                }
            }

            this.pushService = new PushService();
            this.pushService.setPublicKey(Utils.loadPublicKey(this.activePublicKey));
            this.pushService.setPrivateKey(Utils.loadPrivateKey(this.activePrivateKey));
            this.pushService.setSubject(this.subject);
        } catch (Exception e) {
            log.error("Failed to initialize Web Push service: {}", e.getMessage(), e);
        }
    }

    public String getPublicKey() {
        return this.activePublicKey;
    }

    public long getSubscriberCount() {
        return subscriptionRepository.count();
    }

    @Transactional
    public PushSubscription subscribe(String endpoint, String p256dhKey, String authKey, String phone, String role) {
        PushSubscription sub = subscriptionRepository.findByEndpoint(endpoint)
                .orElse(new PushSubscription());
        sub.setEndpoint(endpoint);
        sub.setP256dhKey(p256dhKey);
        sub.setAuthKey(authKey);
        if (phone != null && !phone.isBlank()) sub.setUserPhone(phone);
        if (role != null && !role.isBlank()) sub.setUserRole(role);
        sub.setUpdatedAt(OffsetDateTime.now());
        return subscriptionRepository.save(sub);
    }

    @Transactional
    public void unsubscribe(String endpoint) {
        subscriptionRepository.deleteByEndpoint(endpoint);
    }

    public int broadcast(String title, String message, String actionUrl, String category) {
        return broadcast(title, message, actionUrl, category, null);
    }

    public int broadcast(String title, String message, String actionUrl, String category, String imageUrl) {
        List<PushSubscription> subscribers = subscriptionRepository.findAll();
        if (subscribers.isEmpty()) {
            log.info("No active web push subscriptions found to broadcast.");
            return 0;
        }

        String jsonPayload = String.format(
            "{\"title\":\"%s\",\"body\":\"%s\",\"url\":\"%s\",\"category\":\"%s\",\"image\":\"%s\",\"icon\":\"/notification-icon.png\",\"badge\":\"/notification-badge.png\"}",
            escapeJson(title),
            escapeJson(message),
            escapeJson(actionUrl != null ? actionUrl : "/"),
            escapeJson(category != null ? category : "all"),
            escapeJson(imageUrl != null ? imageUrl : "")
        );

        int sentCount = 0;
        for (PushSubscription sub : subscribers) {
            try {
                Notification notification = new Notification(
                    sub.getEndpoint(),
                    sub.getP256dhKey(),
                    sub.getAuthKey(),
                    jsonPayload.getBytes(StandardCharsets.UTF_8)
                );

                HttpPost post = pushService.preparePost(notification, Encoding.AES128GCM);
                byte[] bodyBytes = post.getEntity() != null ? EntityUtils.toByteArray(post.getEntity()) : new byte[0];

                HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(post.getURI().toString()))
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofByteArray(bodyBytes));

                for (Header header : post.getAllHeaders()) {
                    if (!header.getName().equalsIgnoreCase("content-length") &&
                        !header.getName().equalsIgnoreCase("host")) {
                        reqBuilder.header(header.getName(), header.getValue());
                    }
                }

                HttpResponse<String> response = httpClient.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();
                if (status == 200 || status == 201) {
                    sentCount++;
                    log.info("Push delivered successfully to: {}", sub.getEndpoint());
                } else if (status == 404 || status == 410) {
                    // Subscription expired or unregistered
                    subscriptionRepository.delete(sub);
                    log.info("Removed expired subscription endpoint: {}", sub.getEndpoint());
                } else {
                    log.warn("Push to {} returned status: {} body: {}", sub.getEndpoint(), status, response.body());
                }
            } catch (Exception e) {
                log.warn("Push delivery error for endpoint {}: {}", sub.getEndpoint(), e.getMessage());
            }
        }

        log.info("Web Push broadcast sent to {}/{} subscribers: {}", sentCount, subscribers.size(), title);
        return sentCount;
    }

    @Transactional(readOnly = true)
    public List<PushSubscriberDto> getAllSubscribers() {
        List<PushSubscription> list = subscriptionRepository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"
        ));

        List<PushSubscriberDto> dtos = new java.util.ArrayList<>();
        for (PushSubscription sub : list) {
            String userName = null;
            String userEmail = null;
            String userWard = null;

            if (sub.getUserPhone() != null && !sub.getUserPhone().isBlank()) {
                String phone = sub.getUserPhone().trim();
                java.util.Optional<User> uOpt = userRepository.findByPhone(phone)
                        .or(() -> userRepository.findByEmail(phone));
                if (uOpt.isPresent()) {
                    User u = uOpt.get();
                    userName = u.getFullName();
                    userEmail = u.getEmail();
                    userWard = u.getWardNumber();
                }
            }

            dtos.add(new PushSubscriberDto(
                    sub.getId(),
                    maskEndpoint(sub.getEndpoint()),
                    detectPlatform(sub.getEndpoint()),
                    sub.getUserPhone(),
                    userName,
                    userEmail,
                    userWard,
                    sub.getUserRole(),
                    sub.getCategories(),
                    sub.getCreatedAt(),
                    sub.getUpdatedAt()
            ));
        }
        return dtos;
    }

    @Transactional
    public PushSubscriberDto updateSubscriber(Long id, String categories, String userRole, String userPhone) {
        PushSubscription sub = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found with ID: " + id));

        if (categories != null) sub.setCategories(categories.trim());
        if (userRole != null && !userRole.isBlank()) sub.setUserRole(userRole.trim());
        if (userPhone != null) sub.setUserPhone(userPhone.trim());
        sub.setUpdatedAt(OffsetDateTime.now());

        PushSubscription saved = subscriptionRepository.save(sub);

        String userName = null;
        String userEmail = null;
        String userWard = null;
        if (saved.getUserPhone() != null && !saved.getUserPhone().isBlank()) {
            java.util.Optional<User> uOpt = userRepository.findByPhone(saved.getUserPhone().trim());
            if (uOpt.isPresent()) {
                User u = uOpt.get();
                userName = u.getFullName();
                userEmail = u.getEmail();
                userWard = u.getWardNumber();
            }
        }

        return new PushSubscriberDto(
                saved.getId(),
                maskEndpoint(saved.getEndpoint()),
                detectPlatform(saved.getEndpoint()),
                saved.getUserPhone(),
                userName,
                userEmail,
                userWard,
                saved.getUserRole(),
                saved.getCategories(),
                saved.getCreatedAt(),
                saved.getUpdatedAt()
        );
    }

    @Transactional
    public void deleteSubscriberById(Long id) {
        if (!subscriptionRepository.existsById(id)) {
            throw new RuntimeException("Subscription not found with ID: " + id);
        }
        subscriptionRepository.deleteById(id);
    }

    public boolean sendDirectPush(Long id, String title, String message, String actionUrl, String category, String imageUrl) {
        PushSubscription sub = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscriber not found with ID: " + id));

        String jsonPayload = String.format(
                "{\"title\":\"%s\",\"body\":\"%s\",\"url\":\"%s\",\"category\":\"%s\",\"image\":\"%s\",\"icon\":\"/notification-icon.png\",\"badge\":\"/notification-badge.png\"}",
                escapeJson(title),
                escapeJson(message),
                escapeJson(actionUrl != null ? actionUrl : "/"),
                escapeJson(category != null ? category : "all"),
                escapeJson(imageUrl != null ? imageUrl : "")
        );

        try {
            Notification notification = new Notification(
                    sub.getEndpoint(),
                    sub.getP256dhKey(),
                    sub.getAuthKey(),
                    jsonPayload.getBytes(StandardCharsets.UTF_8)
            );

            HttpPost post = pushService.preparePost(notification, Encoding.AES128GCM);
            byte[] bodyBytes = post.getEntity() != null ? EntityUtils.toByteArray(post.getEntity()) : new byte[0];

            HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(post.getURI().toString()))
                    .timeout(Duration.ofSeconds(10))
                    .POST(HttpRequest.BodyPublishers.ofByteArray(bodyBytes));

            for (Header header : post.getAllHeaders()) {
                if (!header.getName().equalsIgnoreCase("content-length") &&
                        !header.getName().equalsIgnoreCase("host")) {
                    reqBuilder.header(header.getName(), header.getValue());
                }
            }

            HttpResponse<String> response = httpClient.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofString());
            int status = response.statusCode();
            if (status == 200 || status == 201) {
                log.info("Direct push delivered to subscriber ID {}: {}", id, sub.getEndpoint());
                return true;
            } else if (status == 404 || status == 410) {
                subscriptionRepository.delete(sub);
                log.info("Direct push detected expired subscription; removed ID {}", id);
                return false;
            }
        } catch (Exception e) {
            log.warn("Direct push error for subscriber ID {}: {}", id, e.getMessage());
        }
        return false;
    }

    private String detectPlatform(String endpoint) {
        if (endpoint == null) return "Web Browser";
        String lower = endpoint.toLowerCase();
        if (lower.contains("fcm.googleapis.com") || lower.contains("android") || lower.contains("google.com")) {
            return "Google Chrome (Android / Desktop)";
        } else if (lower.contains("push.apple.com") || lower.contains("apple")) {
            return "Apple Safari (iOS / macOS)";
        } else if (lower.contains("mozilla.com") || lower.contains("firefox")) {
            return "Mozilla Firefox";
        } else if (lower.contains("notify.windows.com") || lower.contains("microsoft.com")) {
            return "Microsoft Edge / Windows";
        }
        return "Standard Web Push Client";
    }

    private String maskEndpoint(String endpoint) {
        if (endpoint == null || endpoint.length() < 30) return endpoint;
        int slashIndex = endpoint.indexOf("/", 8);
        if (slashIndex > 0) {
            String domain = endpoint.substring(0, slashIndex);
            String suffix = endpoint.substring(endpoint.length() - 8);
            return domain + "/.../" + suffix;
        }
        return endpoint.substring(0, 20) + "...";
    }

    private String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }
}
