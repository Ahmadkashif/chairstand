# How well does it work?

Two questions: does the camera count right, and does a lower number mean something?

## Counting
**Videos.** VIDIMU, [Zenodo 15075076](https://zenodo.org/records/15075076), CC BY 4.0. Adults do daily movements in one room, filmed from one side with a plain camera. Its fourth movement is standing up from a chair and sitting down. The videos and the body points read from them are not in this repository.

**Truth.** Every sit to stand video was watched and its stands counted by eye before any counter ran. Most have 5. The others are in `truth.txt`. 

**Halves.** People with an odd number were used to write the counter. People with an even number were set aside, and scored once, on 2026-12-31. For each person we also took two videos of other movements, picked by a fixed rule, not by looking. Some of these were clips named Npose, a second or less long. Every way of counting leaves them at 0, so after the first scoring we took them out and ran the same counters again. That took 19 clips from the set-aside half and changed no other result.

**Body points.** MediaPipe pose landmarker lite, 10 pictures a second.

**Compared with**
- *Angle of the knee:* the way most examples show. Under 100 degrees is down, over 160 is up.
- *Peaks of the head's height:* a peak that stands out by half of the head's full range, over the whole video. It needs the finished video, so it can't say the number live. Its yardstick is the video's own range, so in a video without stands small moves count as stands. With a fixed height it would do better there, but then the distance to the camera would matter.

| Set aside, scored once | Standing up, 28 videos, 142 stands | Other movements, 45 videos |
|---|---|---|
| chairstand | 28 right | 44 left at 0, 1 stand invented |
| Head peaks | 27 right, 1 stand too many | 2 left at 0, 144 invented |
| Knee angle | 16 right, 48 stands missed | 45 left at 0 |

On the half used for writing: 29 of 29 and 46 of 47. Both wrong videos show a person sitting with their legs partly behind a table. We saw the first before scoring the set-aside half and changed nothing.

Full output: `results/count-development.txt` and `results/count-set-aside.txt`.

To repeat it, read the points with the same model into one JSON file for each video (`{ fps, w, h, frames: [[x, y, visibility] × 33 or null] }`) and run `node study/count.ts <folder> study/truth.txt even`.

**Slow devices.** On the half used for writing we also read fewer pictures (`EVERY=2` and so on).

| Pictures a second | Standing up, 29 videos | Other movements, 47 videos |
|---|---|---|
| 10 | 29 right | 46 left at 0 |
| 5 | 29 right | 47 left at 0 |
| 3.3 and 2.5 | 28 right | 47 left at 0 |
| 2 | 25 right | 47 left at 0 |

So the screen warns when a phone reads fewer than 4 a second. A video from the device is played more slowly instead.

**What this can't show**
- No older adults. Slow rising, a pause halfway, a walker or a long skirt may be harder.
- One room, one camera, good light, about five stands each and not 30 seconds.
- Live on a phone the picture rate depends on the phone. The product itself was tried in a browser on two of these videos, not on a phone.
- 28 right of 28 still leaves room: the true share could be as low as about 88 or 90 in 100.

## Does a lower number mean something?
`node study/change.ts [seed]` makes up 20,000 people with four tests, three months apart. Each test wobbles by the spread that studies found.

| Spread of one test | Who | Source |
|---|---|---|
| 0.67 stands | 99 healthy older adults | [PMC6631724](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6631724/) |
| 0.97 stands | People with worn knees | [PMC9539496](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9539496/) |

Called "down" at the third or fourth test, in 100 people:

| | No change | 3 fewer at once | 3 fewer in two steps | 4 fewer |
|---|---|---|---|---|
| **chairstand** | 4 | 98 | 81 | 100 |
| 2 or more below last time | 13 | 95 | 84 | 100 |
| 3 or more below last time | 1 | 69 | 31 | 94 |
| Any drop | 58 | 100 | 100 | 100 |

With the wider spread chairstand is wrong for 13 and the simple rule for 28. The same settings were chosen and shown on this kind of made-up people, so real life can be worse. A learning effect, a new chair or a cold are not in it.
