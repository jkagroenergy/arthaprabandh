package com.arthaprabandha.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@Tag(name = "Authentication Endpoint", description = "Dummy login endpoints to test web application integration.")
public class AuthController {

    // Login Request Payload DTO
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Schema(description = "User credential details for authentication")
    public static class LoginRequest {
        @Schema(description = "Registered email address", example = "yogesh@example.com", requiredMode = Schema.RequiredMode.REQUIRED)
        private String email;
        
        @Schema(description = "Account password", example = "password123", requiredMode = Schema.RequiredMode.REQUIRED)
        private String password;
    }

    // JSON Login Success DTO
    @Data
    @AllArgsConstructor
    @Schema(description = "Standard JSON Authentication Response")
    public static class LoginJsonResponse {
        @Schema(description = "Authentication outcome status", example = "success")
        private String status;
        
        @Schema(description = "Descriptive feedback message", example = "Logged in successfully")
        private String message;
        
        @Schema(description = "Simulated bearer JWT session token", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummySessionToken12345")
        private String token;
        
        @Schema(description = "User details")
        private UserInfo user;
    }

    @Data
    @AllArgsConstructor
    public static class UserInfo {
        private String email;
        private String name;
    }

    @Operation(summary = "Health check API", description = "Plain text check to verify if backend application is online.")
    @GetMapping(value = "/status", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> checkStatus() {
        return ResponseEntity.ok("ONLINE");
    }

    @Operation(
        summary = "Plain-text based Login", 
        description = "Logs in user using form/JSON credentials and returns simple plain-text SUCCESS string."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Successfully authenticated", content = @Content(mediaType = MediaType.TEXT_PLAIN_VALUE)),
        @ApiResponse(responseCode = "400", description = "Invalid credentials supplied", content = @Content(mediaType = MediaType.TEXT_PLAIN_VALUE))
    })
    @PostMapping(value = "/login-text", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> loginText(@RequestBody LoginRequest request) {
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty() && 
            request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            return ResponseEntity.ok("SUCCESS");
        }
        return ResponseEntity.badRequest().body("FAILED: Email and Password are required");
    }

    @Operation(
        summary = "Standard JSON-based Login", 
        description = "Logs in user and returns structured JSON containing session tokens and account details."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Successfully authenticated", content = @Content(schema = @Schema(implementation = LoginJsonResponse.class))),
        @ApiResponse(responseCode = "400", description = "Invalid credentials supplied")
    })
    @PostMapping(value = "/login-json", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<LoginJsonResponse> loginJson(@RequestBody LoginRequest request) {
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty() && 
            request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            
            UserInfo userInfo = new UserInfo(request.getEmail(), "Yogesh Kolhe");
            LoginJsonResponse response = new LoginJsonResponse(
                "success",
                "Logged in successfully",
                "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummySessionToken12345",
                userInfo
            );
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.badRequest().build();
    }
}
