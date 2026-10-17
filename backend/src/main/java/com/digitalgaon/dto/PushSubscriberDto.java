package com.digitalgaon.dto;

import java.time.OffsetDateTime;

public class PushSubscriberDto {
    private Long id;
    private String endpointMasked;
    private String platform;
    private String userPhone;
    private String userName;
    private String userEmail;
    private String userWard;
    private String userRole;
    private String categories;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public PushSubscriberDto() {}

    public PushSubscriberDto(Long id, String endpointMasked, String platform, String userPhone,
                             String userName, String userEmail, String userWard, String userRole,
                             String categories, OffsetDateTime createdAt, OffsetDateTime updatedAt) {
        this.id = id;
        this.endpointMasked = endpointMasked;
        this.platform = platform;
        this.userPhone = userPhone;
        this.userName = userName;
        this.userEmail = userEmail;
        this.userWard = userWard;
        this.userRole = userRole;
        this.categories = categories;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEndpointMasked() { return endpointMasked; }
    public void setEndpointMasked(String endpointMasked) { this.endpointMasked = endpointMasked; }

    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }

    public String getUserPhone() { return userPhone; }
    public void setUserPhone(String userPhone) { this.userPhone = userPhone; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public String getUserWard() { return userWard; }
    public void setUserWard(String userWard) { this.userWard = userWard; }

    public String getUserRole() { return userRole; }
    public void setUserRole(String userRole) { this.userRole = userRole; }

    public String getCategories() { return categories; }
    public void setCategories(String categories) { this.categories = categories; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}
