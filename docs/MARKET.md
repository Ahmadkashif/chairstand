# Market

Pages were read on 2026-12-31. "Search summary" means we saw the figure in search results and did not open the page. "Our estimate" means we reasoned it out and nobody has tested it.

## Who buys
The person who runs fitness classes at a senior center, or the center's director. They need to show a funder that classes do something, and they want to notice whose count is going down.

- About 11,000 senior centers in the US serve more than one million older adults a day ([NCOA](https://www.ncoa.org/article/get-the-facts-on-senior-centers/), search summary).
- Cause IQ lists 6,218 nonprofit senior centers (search summary). The others are mostly run by cities and counties.
- SilverSneakers names about 17,000 places for its classes. That is the seller's own figure (search summary).

**Do they count chair stands?** Some do, on paper, because funders ask.
- Nebraska's June 2024 report on healthy aging programs says 71% of Bingocize members improved their chair stands ([report, PDF](https://elvphd.ne.gov/Portals/0/Healthy%20Seniors%20Project%20Report%20low%20res_1.pdf)).
- EnhanceFitness classes in South Florida went from 11.8 to 15.4 stands for 491 people ([study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5069376/)).
- Programs with federal falls prevention money put before and after answers into a national database.

We have not asked any center how it counts. That is the first thing to find out.

## What they use now
| Product | Price seen | What it does |
|---|---|---|
| Stopwatch, clipboard and a [form from the CDC](https://www.nj.gov/humanservices/doas/forms/STEADI-Assessment-30Sec-508.pdf) | Free | The real rival. One helper for each person tested |
| Senior Fitness Test Software 2.0 (Human Kinetics, search summary) | $141.60 once | Typed-in results, tables by age, reports |
| Movement Pod (search summary) | $350 a month | Movement tests by camera, for clinics and gyms |
| [Welbi](https://www.capterra.com/p/229714/Welbi/) (search summary) | From CA$250 a month | Activities and attendance in senior living |
| [ActivityPro](https://www.capterra.com/p/109771/ActivityPro/) (search summary) | CA$30 a user a month | Activity calendars and attendance |
| ZIBRIO (search summary) | $499 for the scale | A balance score from standing on a scale |
| VirtuSense (search summary) | Price on request | Balance and gait by a special camera, for clinics |
| Two phone apps called [Sit To Stand](https://apps.apple.com/us/app/id1215830072) and [another](https://apps.apple.com/us/app/id6450546794) | Not read | One person, one phone. No classes, no report |

## Where we are better, and where we are not
**Better:** the phone counts, so the instructor can watch the person. No video is kept. A drop is judged against that person's own ups and downs. In our simulation chairstand wrongly calls a drop for 4 in 100 unchanged people, "two fewer than last time" for 13. The report for a funder is one press.

**Not better:** no tables by age and sex, on purpose. Only this test and a one-leg stopwatch, not the whole set of senior fitness tests. The counter was measured on young adults, not on older people. A helper who counts carefully by eye is as good at counting.

**Real threat:** an activities program that already holds the class list could add a stopwatch and a chart in weeks. The camera counter would take longer.

## Price
![Our estimate of income by price](demand.svg)

The chart takes 1,000 centers that start a trial, and guesses how many still pay after a year at five prices for the main plan.

| Center plan | Still paying | Income a month | Why we think so |
|---|---|---|---|
| $29 | 8.0% | $2,320 | Few leave because of money |
| $49 | 7.0% | $3,430 | Can go on a staff card without a meeting |
| **$79** | **5.5%** | **$4,345** | **Under $1,000 a year, about one paid instructor hour a week** |
| $129 | 2.8% | $3,612 | Needs the director or the board in many places |
| $199 | 1.4% | $2,786 | Near the activity programs, which do much more |

All shares are our estimate. We chose **$79 a month for 500 people and 12 staff**, $29 for one hall with 100 people, and $199 for several sites. Public centers often buy by the year against an invoice, so the owner should be ready to send one.

**What one customer costs us.** Counting runs on the customer's phone, so there is no cost for video. Only names and numbers are stored. 500 people with four tests a year write under 1 MB. The counter is a 17 MB download the first time on each device, then kept by the browser. One small server at about $20 a month should hold well over a thousand centers (our estimate, not load tested). The card fee, about $2.60 on $79, is the largest cost, then support by email.

**Supply.** The body-point model is free for anyone. A good developer could count stands in a week. The tested counting rules, the consent, the rule for a drop and the report take longer. We should expect a copy if this sells.

## The first 100 customers
1. **State associations of senior centers and the NCOA's center program.** They hold yearly meetings with short talks. Do the test live on stage with a volunteer: the hall hears the count.
2. **Area Agencies on Aging.** There are several hundred (we did not look up the number). Many pay for classes in many centers and ask for the results. One agency can bring ten centers, on the plan for several sites.
3. **Trainers of evidence-based classes** (EnhanceFitness, Bingocize, Tai Chi for Arthritis). New instructors need a first test day. Offer free use for their first class.
4. **City recreation departments** with a senior program. Write to the person who leads the class, not to the city's main address.

First message, for the owner to send by hand:

> Hello [name], I saw that your center runs [class] on [day]. I have one question, and something to show you if it is useful.
>
> Do you count chair stands before and after a season? I built a tool that does the counting. You stand a phone in the hall, it counts out loud for 30 seconds, and the next person sits down. It keeps the number, never the video. Later it shows you who has dropped by more than their usual ups and downs, and it makes the page your funder asks for.
>
> You can try a made-up class on the first page, without signing up: [address]. If you use it for two test days, your center is free for a year, whatever you tell me. How do you count now?

## What the owner must supply
- A domain and a proper name check. A web search on 2026-12-31 found no product called chairstand. CHAIR and CHAIR GYM are trademarks of others. This was not a trademark search.
- A server with HTTPS (phones only open the camera on HTTPS), Stripe keys and three prices, an email account for sending (SMTP), and a support address.
- A lawyer to read the privacy page and terms, and to say whether a count of chair stands kept by a center is health data under state laws such as Washington's My Health My Data Act, and whether the words "more than chance" keep it outside medical device rules.
- A physical therapist or a certified senior fitness trainer to read the wording and the setup advice.
- Two or three centers for a trial. With people's consent, one helper counts by eye while the phone counts. That would be the first test on older adults.
