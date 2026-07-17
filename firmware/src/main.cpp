#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include "secrets.h"   // WIFI_SSID, WIFI_PASSWORD, ALERT_URL, API_KEY (gitignored)

#define PIR_PIN    16
#define BUZZER_PIN 25
#define BUZZER_CH  0

volatile bool motionDetected = false;

void IRAM_ATTR onMotion() {
    motionDetected = true;
}

void playAlert() {
    ledcWriteTone(BUZZER_CH, 1000);
    delay(100);
    ledcWriteTone(BUZZER_CH, 1400);
    delay(100);
    ledcWriteTone(BUZZER_CH, 0);
}

void sendAlert() {
    WiFiClientSecure client;
    client.setInsecure();
    HTTPClient http;
    http.begin(client, ALERT_URL);
    http.addHeader("x-api-key", API_KEY);
    int code = http.POST("");
    Serial.printf("Alert sent — HTTP %d\n", code);
    http.end();
}

void setup() {
    Serial.begin(115200);

    ledcSetup(BUZZER_CH, 2000, 8);
    ledcAttachPin(BUZZER_PIN, BUZZER_CH);

    pinMode(PIR_PIN, INPUT);
    attachInterrupt(digitalPinToInterrupt(PIR_PIN), onMotion, RISING);

    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    Serial.print("Connecting");
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWiFi connected");
}

void loop() {
    if (motionDetected) {
        motionDetected = false;
        Serial.println("Motion detected!");
        playAlert();
        sendAlert();
    }
}
