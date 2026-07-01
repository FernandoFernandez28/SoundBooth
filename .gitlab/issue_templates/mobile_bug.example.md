# :pencil: Summary

The mobile app's microphone input has no sound when joining a new session as a guest.

## :clapper: Steps to Replicate

```gherkin
Given The user is joining a new session as a guest
When The user activates the microphone for recording
And Presses the record button
Then Recording begins, but no audio waveform is rendered and no sound is heard on playback after recording has ended
```

### :scales: Expected vs Actual

---

- **Expected:** The user should see the waveform visualising the microhone input in realtime when recording, and hear the recording when playing back the recorded file(s)
- **Actual:** No audio appears to be picked up by the microphone; attempting to capture recorded input produces silent/empty audio recordings

### :vertical_traffic_light: Priority

---

- [x] :red_circle: P0 – Critical / Immediate
- [ ] :orange_circle: P1 – High Priority
- [ ] :yellow_circle: P2 – Medium Priority
- [ ] :green_circle: P3 – Low Priority

### :repeat: Reproducibility

---

- 5/5

### :computer: Environment

---

- Build: 1.0.5
- Device: iOS

### :paperclip: Evidence

(video and/or screenshot evidence of the issue goes here)

---

/label ~"Type::Bug"
/label ~"Device::Mobile"
/label ~"Mobile::All"
/label ~"Status:: 0. Todo"
