void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  pinMode(4, INPUT_PULLUP);
  pinMode(5, INPUT_PULLUP);
  pinMode(6, INPUT_PULLUP); // Button 5 (Skip)
}

void loop() {
  // Pin 2: Like
  if (digitalRead(2) == LOW) { Serial.println("{\"type\":\"like\"}"); delay(500); }
  
  // Pin 3: Follow (Previously Comment)
  if (digitalRead(3) == LOW) { Serial.println("{\"type\":\"follow\"}"); delay(500); }
  
  // Pin 4: Bookmark
  if (digitalRead(4) == LOW) { Serial.println("{\"type\":\"bookmark\"}"); delay(500); }
  
  // Pin 5: Share
  if (digitalRead(5) == LOW) { Serial.println("{\"type\":\"share\"}"); delay(500); }

  // Pin 6: Next Video
  if (digitalRead(6) == LOW) { Serial.println("{\"type\":\"next\"}"); delay(500); }
}