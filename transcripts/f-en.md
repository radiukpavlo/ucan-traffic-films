The narration is in English. The text below is a transcript.

# From a camera to greener signals

Ukraine towards Carbon Neutrality
U_CAN · Grant Agreement 101148374

## 00:00:05.000

[Illustration]

Khmelnytskyi, western Ukraine. Waiting at red lights costs time and fuel and produces carbon dioxide.

## 00:00:12.867

[Simulation · Illustration]

The KhNU pilot team simulated ten signal-controlled junctions. Could smarter timings reduce all three?

P4 · Computer Modeling in Engineering & Sciences · accepted for publication, not yet published

## 00:00:21.767

[Illustration]

At Svobody and Prybuzka, two cameras recorded 24 minutes of traffic.

P3 · IET Cyber-Systems and Robotics · under review

## 00:00:26.800

[Illustration]

Software tracked each vehicle once, from entry to exit. Of 1 390 vehicles classified, 35 U-turns were set aside, leaving 1 355 to rebuild in the model.

[00:00:27.800 · A through vehicle has green. The counter excludes U-turns from demand reconstructed for the model.]

## 00:00:41.600

[Simulation · Illustration]

Traffic changes through the day. The studies use five designed patterns: morning, evening, Hrechany, mixed and low activity.

P1 · Future Transportation 5(4), 152 · 2025 · doi.org/10.3390/futuretransp5040152

## 00:00:51.900

[Simulation · Illustration]

Every ten minutes, vehicle counts by lane form a fingerprint. In simulated traffic, the method named the designed pattern with an average accuracy of 92.8 to 95.0%.

[00:00:56.433 · Brackets mark the queues at the stop lines. The bars compare simulated traffic patterns.]

## 00:01:05.667

[Simulation · Illustration]

From the camera counts, the team built a digital twin with the junction’s real turning mix.

## 00:01:12.800

[Simulation]

Here it runs the site’s fixed plan. The through signals turn amber. Left-turners have waited through their red, however long the queue, and go next.

[00:01:16.500 · One vehicle, one simulated run. The hourglass shows 95 s of waiting in the left-turn queue. The countdown shows 2 s to green.]

## 00:01:24.733

[Simulation]

In the twin, a trained controller adjusted green times according to queues. Against the fixed plan, it cut delay per vehicle by 18%. A tuned MaxPressure controller did at least as well.

[00:01:27.733 · The split screen follows one vehicle. The percentage compares mean delay across simulated demand under the fixed plan and the trained controller.]

## 00:01:39.100

[Simulation · Illustration · model study]

Next, a model junction on a 3.8-degree climb.

P2 · Future Transportation 6(2), 82 · 2026 · doi.org/10.3390/futuretransp6020082

## 00:01:44.067

[Simulation · Illustration · model study]

This street only illustrates the model. On a climb, a heavy truck that stops must restart against gravity, which costs extra fuel and carbon dioxide.

[00:01:47.967 · The elevation model estimates this street’s grade at 3.0°. The street only illustrates the model study. The 9 000 kg truck is from that study.]

## 00:01:54.967

[Simulation · Illustration · model study]

Rewarding fewer uphill stops cut modelled carbon dioxide 4.7% below a standard learning controller, with shorter trips and queues. The price: 6.46 seconds more waiting, on average.

[00:01:56.967 · A stopped truck and a rolling truck share a split screen. Counters compare modelled emissions.]

## 00:02:09.267

[Simulation · Illustration]

One fixed plan applies identical timings throughout the day. Another simulation study sought separate plans for each pattern.

## 00:02:18.733

[Simulation · Illustration]

Here, the evening plan shortens the cycle. Compared with starting plans, retiming ten junctions cut modelled network carbon dioxide by 2.90% with pattern plans and 2.41% with one all-day plan.

These percentages cover the whole simulated network, with 10 of 61 controllers retimed. The two cycles shown illustrate archived plans. A separate simulation of the archived pattern plans gave a network reduction of 2.75% from the starting plans.

[00:02:20.067 · Two bars compare the model’s all-day and evening signal cycles.]

## 00:02:35.633

[Simulation · Illustration]

All these results come from simulation. In the ten-junction model, the best detector-based controllers did better than the pattern plans. A field test would have to measure queues, delays and stops at real junctions.

[00:02:42.633 · Markers identify the approaches where a field test would have to measure waiting.]

## Credits

KhNU pilot team, Khmelnytskyi National University
City of Khmelnytskyi
ucan-ukraine.eu

All results are from simulation. No controller was tested on the street.

Funded by the European Union under HORIZON-MISS-2023-CIT-02 call, GA 101148374. Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or CINEA. Neither the European Union nor the granting authority can be held responsible for them.

An Adaptive Machine Learning Approach to Sustainable Traffic Planning: High-Fidelity Pattern Recognition in Smart Transportation Systems. Future Transportation 5(4), 152, 2025. DOI 10.3390/futuretransp5040152

Topography-Aware Deep Reinforcement Learning with Contextual Reward Engineering for Sustainable and Efficient Urban Traffic Control. Future Transportation 6(2), 82, 2026. DOI 10.3390/futuretransp6020082

From Urban Video to Adaptive Traffic Signals: Digital Twin and Deep Reinforcement Learning under Real-World Demand. IET Cyber-Systems and Robotics, revision R1. Under review; no volume, article number or DOI

Scenario-Oriented Optimization of Traffic Signal Control for CO₂ Emissions Based on Traffic Patterns. Computer Modeling in Engineering & Sciences. Accepted for publication 9 December 2026, not yet published; no volume, article number or DOI

Map data © OpenStreetMap contributors, openstreetmap.org/copyright (ODbL 1.0)

Elevation data: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30
