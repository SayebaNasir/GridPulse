# GridPulse – Design Related Notes

## How the layout answers the questions

**Network health:** The overview first shows healthy, attention, and critical station counts, open faults, and a priority-sorted station table. Clicking a station opens a detail view with chargers, faults, technician tickets, sessions, and a recent energy trend.
**Business performance:** The performance section compares revenue and energy across the selected and the previous period. The chart provides separate views for the current period, previous period, and both together.
**Demand and capacity:** The area-by-hour heatmap counts sessions active during each hour, including sessions that span hour boundaries, to show when charging demand is highest. A ranked list identifies stations with the lowest estimated utilization.


## Design decisions

1. I used a calm, status-first layout using light red, amber, green, and blue colors with pixel type of overall design instead of a dense complicated administration grid. This makes urgent stations easy to find.
   - **Alternative considered:** A large Dhaka area map was set aside because it could hide urgent operational information.
2. I used a table for station triage and a heatmap for hourly demand. This is clearer than adding extra charts, because a table is better for decisions and a heatmap is better for understanding peak time patterns.
   - **Alternative considered:** More charts were set aside because the table and heatmap are clearer for making decisions.

## Data handling

The app excludes 12 duplicate session IDs, 9 sessions with missing required values, 6 with negative energy, and 4 with invalid durations. It also removes sessions with unknown station/charger references and invalid revenue values, and keeps resolved and unresolved faults separate; technician tickets are not treated as faults unless a matching open fault exists.


The demand heatmap counts these overlapping records as they are present in the export; the overlap caveat applies to its active-session counts.

Station health is based on unresolved faults: critical faults are highest priority, high faults or two or more open faults need attention, and one lower-priority open fault also receives attention. Utilization is labeled as an estimate because the export does not provide real charger occupancy. It is calculated as sessions per charger per day, with 8 sessions per charger per day representing 100%.

## AI use

AI tools assisted with organizing the dashboard structure, inspecting and cleaning the exported data, suggesting implementation approaches, and reviewing the final build.

I made and verified the project decisions, code, and presentation against the requirements.
