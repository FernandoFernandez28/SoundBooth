# :pencil: Summary

The TV app's stereo output has no sound when a new guest joins an existing session.


## :clapper: Steps to Replicate

---

```gherkin
Given The users have an existing jam session open
When A new user joins the session as a guest
And They attempt to interact with the session
Then Audio playback suddenly cuts off, sometimes with a loud "pop" noise, and does not come back online. Logs suggest that something called a "web audio context" was lost...?
```

### :scales: Expected vs Actual

---

- **Expected:** The new guest should be able to interact with the session without interruption
- **Actual:** The session is abruptly muted until the application is restarted

### :vertical_traffic_light: Priority

---

- [ ] :red_circle: P0 – Critical / Immediate
- [x] :orange_circle: P1 – High Priority
- [ ] :yellow_circle: P2 – Medium Priority
- [ ] :green_circle: P3 – Low Priority

### :repeat: Reproducibility

---

- 3/5 - Seems to only happen when the guest was already in another session before joining this one (more tests needed to confirm)

### :computer: Environment

---

- Build:

<table>
<tr>
<th></th>
<th>All platforms</th>
<th>AppleTV</th>
<th>AndroidTV</th>
<th>Samsung</th>
<th>LG</th>
<th>Hisense</th>
</tr>
<tr>
<td>

### **Tested on**

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
</tr>
<tr>
<td>

### **Observed on**

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
<td>

- [ ]

</td>
</tr>
</table>

### :paperclip: Evidence

(video and/or screenshot evidence of the issue goes here)

---

/label ~"Type::Bug"
/label ~"Device::TV"
/label ~"TV::All"
/label ~"Status:: 0. Todo"
