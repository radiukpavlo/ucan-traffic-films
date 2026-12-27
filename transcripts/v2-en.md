The narration is in English. The text below is a transcript.

# From a camera to a digital twin

Ukraine towards Carbon Neutrality
U_CAN · Grant Agreement 101148374

## 00:00:03.000

[Illustration]

At Svobody and Prybuzka, two cameras recorded 24 minutes of traffic.

## 00:00:08.033

[Illustration]

Software tracked each vehicle once, from entry to exit. Of 1 390 vehicles classified, 35 U-turns were set aside, leaving 1 355.

[00:00:08.900 · A through vehicle has green. The counter excludes U-turns from demand reconstructed for the model.]

## 00:00:20.933

[Simulation · Illustration]

Here it runs the site’s fixed plan. The through signals turn amber. Left-turners have waited through their red, however long the queue, and go next.

[00:00:22.933 · One vehicle, one simulated run. A yellow ring marks a red car. The label shows 95 s of waiting in the left-turn queue and 2 s to green.]

## 00:00:32.867

[Simulation]

In the twin, a trained controller responded to queues. Against the site’s fixed plan, it cut delay per vehicle by 18%, and an exploratory measure showed 8% less modelled carbon dioxide. A tuned MaxPressure controller did at least as well.

[00:00:34.867 · The split screen goes back 20 s and shows the same red car: with the fixed plan it is still waiting, with the trained controller it has already gone. The percentage compares mean delay across simulated demand under the fixed plan and the trained controller.]

## Credits

KhNU pilot team, Khmelnytskyi National University
ucan-ukraine.eu

All results are from simulation. No controller was tested on the street.

Funded by the European Union under HORIZON-MISS-2023-CIT-02 call, GA 101148374. Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or CINEA. Neither the European Union nor the granting authority can be held responsible for them.

The KhNU pilot team used SUMO to compare a fixed plan and a trained controller in a digital twin of the junction of Svobody and Prybuzka.

18% less delay per vehicle: simulation · paper under review

Map data © OpenStreetMap contributors, openstreetmap.org/copyright (ODbL 1.0)

Elevation data: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30
