void setup() {
  Serial.begin(9600);
  
  // Initialize pins 2, 3, 4, 5 (Interactions)
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(4, INPUT_PULLUP);
  pinMode(5, INPUT_PULLUP);
  
  // ★ NEW: Initialize Pin 6 for "Next Video"
  pinMode(6, INPUT_PULLUP);
}

void loop() {
  // Existing buttons
  if (digitalRead(2) == LOW) { Serial.println("{\"type\":\"like\"}"); delay(500); }
  if (digitalRead(3) == LOW) { Serial.println("{\"type\":\"comment\"}"); delay(500); }
  if (digitalRead(4) == LOW) { Serial.println("{\"type\":\"bookmark\"}"); delay(500); }
  if (digitalRead(5) == LOW) { Serial.println("{\"type\":\"share\"}"); delay(500); }

  // ★ NEW: Check Button 6 (Next Video)
  if (digitalRead(6) == LOW) {
    Serial.println("{\"type\":\"next\"}"); // Send 'next' command
    delay(500); // Debounce to prevent skipping multiple videos at once
  }
}